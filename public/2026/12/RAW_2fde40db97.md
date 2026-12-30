---
id: "RAW_2fde40db97"
title: "暴露的 Docker API 就是一扇友好的 root Shell：如何保护流水线中的远程 Docker 主机"
url: "https://cloudnativenow.com/contributed-content/an-exposed-docker-api-is-a-root-shell-with-a-friendly-interface-securing-remote-docker-hosts-in-your-pipeline/"
source: "Cloud Native Now"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-12T04:11:58.000Z"
score: 85
read_time_min: 4
---

# 暴露的 Docker API 就是一扇友好的 root Shell：如何保护流水线中的远程 Docker 主机

> 文章指出，未经过身份验证便暴露 Docker 守护进程的 TCP 监听端口，会让攻击者获得 root Shell 权限；文章还介绍了真实发生的加密货币挖矿攻击，并给出 SSH 上下文、双向 TLS 和定期扫描等实用防护措施。

## 核心要点

- **未经过身份验证便将 Docker 守护进程的 TCP 监听端口暴露在 2375 端口上，就相当于向任何能够连接主机的人授予 root Shell 权限。**：Docker 守护进程以 root 身份运行，而未经身份验证的 API 可以完全控制容器的生命周期，包括以特权设置启动容器、挂载主机目录和执行任意命令。
- **现实中的攻击者曾利用暴露的 Docker API 发起加密货币挖矿活动，获取主机文件系统访问权限，并通过 cron 任务和 SSH 配置变更建立持久化机制。**：Datadog 2024 年的报告记录了攻击者访问暴露的 Docker API、利用容器读取主机文件、添加 cron 条目以维持访问、修改 SSH 配置并部署加密货币挖矿恶意软件的案例。
- **在云构建主机上，root 权限与 IAM 角色相结合，可能让攻击者通过实例元数据服务窃取凭证，进而访问云资源。**：如果 EC2 实例拥有 root 权限的进程并关联了 IAM 角色，该进程就能查询元数据服务以获取临时凭证，随后便可在该角色的权限范围内访问 AWS 资源。
- **安全访问远程 Docker 应使用 SSH 上下文，或通过客户端证书验证的双向 TLS，并结合防火墙限制和无 root 模式。**：SSH 上下文无需暴露 TCP 端口，双向 TLS 可验证客户端。防火墙可以将访问限制在可信的运行器范围内，而无 root 模式则能降低守护进程漏洞造成的影响。
- **持续监控和定期扫描对于发现并防止守护进程未经授权地暴露至关重要。**：定期从外部和内部网络运行 curl 与 docker 命令，可以确认不应响应的地方没有守护进程响应；针对可疑容器行为设置告警，也有助于及早发现入侵。

## 正文

文章警告，未经过身份验证便暴露 Docker 守护进程的 TCP 端口 2375，实际上就等于交出了 root Shell，因为守护进程以 root 身份运行，允许不受限制地操作容器。文章引用 Datadog 2024 年的报告，介绍了一起加密货币挖矿活动：攻击者利用暴露的 Docker API 获取主机文件系统访问权限、建立持久化机制并部署恶意软件。文章还说明，攻击者如何通过云构建主机上的实例元数据服务，进一步获取云凭证。文中提供了一分钟自查方法，使用 curl 和 docker 命令进行检查，并建议通过 SSH 上下文、使用客户端证书的双向 TLS、防火墙限制、无 root 模式，以及监控可疑的容器挂载或 SSH 配置变更来保护远程 Docker。文章最后强调，应让安全配置成为默认选择。

---
原文链接：https://cloudnativenow.com/contributed-content/an-exposed-docker-api-is-a-root-shell-with-a-friendly-interface-securing-remote-docker-hosts-in-your-pipeline/
