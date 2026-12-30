---
id: "RAW_e4ed270df8"
title: "你的 IaC 流水线也是安全边界：HashiCorp CI 事件带来的教训"
url: "https://spacelift.io/blog/lessons-from-the-hashicorp-ci-incident"
source: "Managing Infrastructure at Scale | Spacelift Blog"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-12T00:42:39.000Z"
score: 86
read_time_min: 8
---

# 你的 IaC 流水线也是安全边界：HashiCorp CI 事件带来的教训

> 本文分析 HashiCorp CI 事件，阐释 IaC 流水线为何是关键安全边界，并提供保护基础设施编排平台的可行建议。

## 核心要点

- **IaC 流水线是关键安全边界，需要采取纵深防御策略**：基础设施即代码平台持有敏感凭证、云访问密钥，以及包含网络拓扑图和安全策略的状态文件，因此是需要全面保护的高价值目标，不能只依赖传统供应链验证。
- **签名基础设施遭到入侵时，传统校验和验证会失效**：如果攻击者控制了发布签名基础设施，被替换的制品仍会带有有效签名，并与校验和匹配，导致源代码验证失去作用。信任应建立在事件发生前的制品之上。
- **六项安全实践有助于保护 IaC 平台免受供应链攻击**：启用全面的日志记录；通过 OIDC 消除长期有效的密钥；梳理通往核心资产的执行路径；加密状态文件并实施访问控制；固定依赖版本而非自动升级；维护经过测试的紧急访问流程。
- **短期凭证和状态文件所有权管理能够缩小影响范围**：使用 OIDC 令牌访问云服务并进行 Vault 身份验证，通过适当的加密和访问控制管理状态文件，并通过中心化角色分配平台访问权限，有助于快速响应事件并限制潜在损害。

## 正文

[General](https://spacelift.io/blog/general)
![](https://secure.gravatar.com/avatar/6e15f92cf0afd8b3f6e188c66af221408c4f55451c506177450e7721a6eb3080?s=96&d=mm&r=g)

[Wojciech Syrkiewicz-Trepiak](https://spacelift.io/blog/author/wst) 11 Dec 2026·9 min read

![](https://spacelift.io/wp-content/uploads/2026/12/Lessons-From-the-HashiCorp-CI-Incident.png)

- [https://twitter.com/intent/tweet?text=Your%20IaC%20Pipeline%20Is%20Part%20of%20Your%20Perimeter%3A%20Lessons%20From%20the%20HashiCorp%20CI%20Incident&tw_p=tweetbutton&url=https%3A%2F%2Fspacelift.io%2Fblog%2Flessons-from-the-hashicorp-ci-incident](https://twitter.com/intent/tweet?text=Your%20IaC%20Pipeline%20Is%20Part%20of%20Your%20Perimeter%3A%20Lessons%20From%20the%20HashiCorp%20CI%20Incident&tw_p=tweetbutton&url=https%3A%2F%2Fspacelift.io%2Fblog%2Flessons-from-the-hashicorp-ci-incident)
- [https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fspacelift.io%2Fblog%2Flessons-from-the-hashicorp-ci-incident](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fspacelift.io%2Fblog%2Flessons-from-the-hashicorp-ci-incident)
- [https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fspacelift.io%2Fblog%2Flessons-from-the-hashicorp-ci-incident&t=Your%20IaC%20Pipeline%20Is%20Part%20of%20Your%20Perimeter%3A%20Lessons%20From%20the%20HashiCorp%20CI%20Incident](https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fspacelift.io%2Fblog%2Flessons-from-the-hashicorp-ci-incident&t=Your%20IaC%20Pipeline%20Is%20Part%20of%20Your%20Perimeter%3A%20Lessons%20From%20the%20HashiCorp%20CI%20Incident)
- [https://reddit.com/submit?url=https%3A%2F%2Fspacelift.io%2Fblog%2Flessons-from-the-hashicorp-ci-incident&title=Your%20IaC%20Pipeline%20Is%20Part%20of%20Your%20Perimeter%3A%20Lessons%20From%20the%20HashiCorp%20CI%20Incident](https://reddit.com/submit?url=https%3A%2F%2Fspacelift.io%2Fblog%2Flessons-from-the-hashicorp-ci-incident&title=Your%20IaC%20Pipeline%20Is%20Part%20of%20Your%20Perimeter%3A%20Lessons%20From%20the%20HashiCorp%20CI%20Incident)

## Table of contents

- [What happened, briefly](#what-happened-briefly)
- [Why this one was different](#why-this-one-was-different)
- [What we did at Spacelift](#what-we-did-at-spacelift)
- [Your IaC platform is a crown jewel. Treat it like one.](#your-iac-platform-is-a-crown-jewel-treat-it-like-one)
- [Final thought](#final-thought)

Your infrastructure platform can change every cloud account you own. It holds the credentials, it reads your state, and it runs code it downloaded from the internet a few minutes ago. Most days that is exactly what you want. Last week it was the thing every security team had to question first.

On December 5, HashiCorp detected malicious activity in its continuous integration (CI) systems. By December 9, it had also found unauthorized access inside HCP Terraform (formerly Terraform Cloud) and suspended the service to contain it.

I want to be clear up front: this post is not about blaming HashiCorp. Their team published indicators of compromise early, shared what they knew and what they didn’t, and pulled a production service offline when containment required it. That is a hard call, and it was the right one. Every vendor in this space, Spacelift included, runs CI systems, signs artifacts, and stores secrets for customers. Any of us could be writing the next bulletin.

So instead of a postmortem of someone else’s incident, here is what we did for our customers, and what I think every team running IaC should take from it.

## What happened, briefly

Here is the timeline, taken from HashiCorp’s bulletin:

- **December 5:** HashiCorp identified malicious activity in its CI systems and started containment.
- **December 7:** Security researchers at Aikido published their findings, and HashiCorp confirmed the incident the same day in [HCSEC-2026-64](https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems-updated-december-9-2026/78844), with indicators of compromise and restricted new software releases as a precaution, reported no evidence that published releases were compromised and recommended pinning dependencies with lock files and holding automated upgrades.
- **December 8:** It reported no evidence that published releases or its release signing key were compromised.
- **December 9:** It reported unauthorized access within HCP Terraform and suspended the service. Self-managed products, including Terraform and Vault, are not affected. HashiCorp verified releases on releases.hashicorp.com and its own Terraform providers for integrity.

Some questions are still open, including how the attacker got in and whether the CI activity and the HCP Terraform access are connected. HashiCorp has said it will notify any customer whose data is affected.

## Why this one was different

Most supply chain advice comes down to one rule: download from the official source and verify the checksum. That rule assumes the signing process is trustworthy.

In the first days of this incident, nobody outside HashiCorp could rule out that the release signing infrastructure was exposed. If an attacker controls the signing key, a replaced artifact arrives with a valid signature and a matching checksum. Verifying against the source tells you nothing, because the source is the thing in question.

HashiCorp later reported no evidence that the key was compromised. But the lesson holds: when the signer is in doubt, trust has to anchor on something recorded **before** the incident window. For this incident, that meant hashes and artifacts published before December 5.

## What we did at Spacelift

Spacelift was not affected by this incident. We still acted as if we could be, because that is the only safe assumption while an investigation is open.

- **December 7:** We pinned every internal repository that pulls from HashiCorp to pre-incident versions, and published customer guidance on our status page the same evening.
- **December 8:** We shipped a fingerprint check for every Terraform version we support (up to 1.5.7). Our launcher verifies each binary against SHA-256 checksums published before December 5 and refuses anything that doesn’t match. It is live in SaaS and released for self-hosted.

Here is what that means for you, depending on where your runs execute:

- **Public workers:** no action needed.
- **Private workers on VMs: **cycle the worker pool&nbsp;to pick up the new launcher with the pinned hashes.
- **Private workers on Kubernetes:** no action needed, unless you override the launcher version.
- **Self-hosted Spacelift:** the pinned hashes ship in the latest release. Upgrade to get them.

We also recommend four steps for every stack:

- **Commit ****`.terraform.lock.hcl`** in every root module, so provider hashes are fixed in version control.
- **Don’t run ****`init -upgrade`** until the investigation closes.
- **Clear cached providers and plugins** so nothing fetched during the incident window gets reused.
- **Verify hashes in a ****`before_init`**** hook**, and make sure the values and artifacts you trust were published before December 5.

A `before_init` hook is the easiest place to enforce this, because it runs on every run, before any provider gets downloaded. A minimal version:

```
# Spacelift before_init hook
set -euo pipefail

# Fail the run if the lock file is missing
test -f .terraform.lock.hcl || { echo "Missing .terraform.lock.hcl"; exit 1; }

# Never reuse providers cached during the incident window
rm -rf .terraform/providers

# Download providers and verify them against the committed hashes.
# -lockfile=readonly fails the run if anything isn't already locked.
terraform init -backend=false -input=false -lockfile=readonly
```

If you build custom runner images, apply the same rule to the image: pin the tool and provider versions you bake in, and record their hashes.

### How the OpenTofu registry responded

The OpenTofu team shared their response with us, and it is worth knowing if you run OpenTofu on Spacelift:

- OpenTofu maintains a fork of every hashicorp-namespaced provider, synced when HashiCorp pushes a tag, with its own build process on top. GitHub Actions workflows from the upstream repos are stripped out and can’t run in the fork.
- They disabled syncing, refreshing, and updating of every possibly affected provider and module until more information is available.
- All registry metadata is public on GitHub. Anyone who wants to re-release a provider version has to do it in the open, under the [registry’s version immutability policy](https://github.com/opentofu/registry/blob/main/POLICY.md#version-immutability).

That last point matters. An append-only, publicly auditable registry turns a silent artifact swap into a visible pull request.

## Your IaC platform is a crown jewel. Treat it like one.

[Masterpoint’s write-up on the incident](https://masterpoint.io/blog/terraform-cloud-security-incident/) lays out what an IaC platform typically holds, and it is a good checklist to run against your own setup:

- **Workspace variables:** API keys, tokens, and passwords.
- **Cloud access:** static keys, plus roles that trust the platform and are often admin-level across many accounts.
- **State files:** plaintext secrets, generated private keys, and a full map of your networks, security groups, and IAM policies.

The incident-specific steps above close this particular gap. They won’t help with the next one. These do.

### 1. See everything, and answer fast

When a bulletin drops with a list of IP addresses and domains, the only question that matters is: did any of my systems talk to these? If answering takes a week, you are guessing in the meantime.

- Turn on network logging, such as VPC flow logs and DNS query logs, everywhere your runs execute.
- Send it to your SIEM or CNAPP and make it queryable in minutes. If you query it through an AI assistant or MCP, validate the answer deterministically before you trust it.
- Forward the **Spacelift audit trail** to the same place, so runs, policy changes, and access changes sit next to your cloud and network logs.
- Run on **Spacelift private workers** inside your own VPC if you need full network visibility. Every connection a run makes then shows up in your flow logs, under your egress rules.

### 2. Leave nothing long-lived to steal

The cheapest secret to rotate is the one that expires on its own.

- Replace static cloud keys with **Spacelift cloud integrations** for AWS, Azure, and GCP. Each run gets short-lived credentials through OpenID Connect (OIDC), scoped to that stack.
- Use Spacelift’s OIDC tokens to authenticate to Vault and other systems, instead of storing their credentials.
- Keep the secrets you can’t remove in a secrets manager, and give the platform only an identity that can read them.
- Keep an inventory of everything that could leak. If a secret has to live in Spacelift, put it in a **context** so you know exactly where it is attached. When rotation day comes, a list beats an archaeology project.
- Route platform access through one central role that assumes roles in your other accounts. Revoking a vendor then becomes one change, not 40.

### 3. Know your execution path, then cut it

Map what a compromised run could reach, and which of those things are your crown jewels. Then make the path as short as you can.

- Tighten cloud permissions, and add explicit denies on encryption keys. A role that can’t decrypt your data can’t exfiltrate it, even if it is stolen.
- Use **Spacelift plan and approval policies** to block high-risk changes, such as edits to IAM trust relationships or new OIDC providers, unless a human approves them.
- Tune your detection rules to your environment, and consume alerts from a CNAPP with anomaly detection. A runner that suddenly calls an API it has never called before is a signal.

### 4. Own your state

State is the most valuable file in your infrastructure, and it is often the least protected.

- Spacelift can manage state for you, or you can **bring your own backend** and keep state in a bucket you control, with encryption, versioning, access controls, and audit logs.
- If you run OpenTofu, turn on **state encryption** with a key you own, such as one in AWS Key Management Service (KMS). Masterpoint now treats this as a default for its clients, and so should you.
- Use OpenTofu ephemeral resources and write-only attributes, where your providers support them, to keep secrets out of state entirely.

### 5. Upgrade on purpose, not on autopilot

Automatic upgrades are a gift to anyone who compromises an upstream release.

- Pin the Terraform or OpenTofu version per stack in Spacelift, and commit lock files everywhere.
- Bump dependencies with a cooldown period, so a fresh release has time to be scrutinized before it reaches production.

### 6. Keep a tested break-glass path

If your IaC platform goes dark, can you still ship an urgent fix? Owning your state is what makes the answer yes. A small, named group should be able to run plan and apply outside automation, and they should practice it before they need it.

## Final thought

Attackers now run automated tooling that probes for weak spots around the clock and moves fast on whatever it finds. HashiCorp is a large, careful company, and it still happened to them. Assume it can happen to you, and build so that when it does, the blast radius is small.

Incidents like this are not a reason to stop trusting vendors. They are a reason to design so that trusting any single vendor, including us, is never your only control. Short-lived credentials, state you own, pinned dependencies, and logs you can query in minutes turn a scary bulletin into a routine afternoon.

### Solve your infrastructure challenges

Spacelift is an infrastructure orchestration platform built for IaC. It brings collaboration, automation, and governance into a single workflow, so your team can provision cloud infrastructure faster without losing control.

[Learn more : Solve your infrastructure challenges](https://spacelift.io/how-it-works)

### Written by

![](https://secure.gravatar.com/avatar/6e15f92cf0afd8b3f6e188c66af221408c4f55451c506177450e7721a6eb3080?s=96&d=mm&r=g)

### Wojciech Syrkiewicz-Trepiak

Wojciech is the VP of Security at Spacelift responsible for cloud security, infrastructure protection, and regulatory compliance. He is responsible for ensuring that Spacelift’s Infrastructure Orchestration Platform meets the most stringent regulatory, commercial, and government standards. He has 10+ years in Information Security covering cloud security audits, penetration testing, vulnerability assessment, and security architecture. Active speaker at conferences and fascinated with small single-board computers that can be configured for use in cyber attack.

- [https://www.linkedin.com/in/wojciech-syrkiewicz-trepiak-6013a0118/](https://www.linkedin.com/in/wojciech-syrkiewicz-trepiak-6013a0118/)

### Read also

[https://spacelift.io/blog/terraform-vulnerability](https://spacelift.io/blog/terraform-vulnerability)[Terraform](https://spacelift.io/blog/terraform)11 min read

[#### What Are Terraform Vulnerabilities and How to Scan Them](https://spacelift.io/blog/terraform-vulnerability)

[https://spacelift.io/blog/what-makes-spacelift-secure](https://spacelift.io/blog/what-makes-spacelift-secure)[Product](https://spacelift.io/blog/product)19 min read

[#### What Makes Spacelift Secure](https://spacelift.io/blog/what-makes-spacelift-secure)

[https://spacelift.io/blog/vulnerability-remediation](https://spacelift.io/blog/vulnerability-remediation)[General](https://spacelift.io/blog/general)14 min read

[#### Vulnerability Remediation: Process & Best Practices](https://spacelift.io/blog/vulnerability-remediation)

---
原文链接：https://spacelift.io/blog/lessons-from-the-hashicorp-ci-incident
