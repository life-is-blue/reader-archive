---
id: "RAW_322988dced"
title: "攻击者利用 HTML 验证器高危漏洞入侵 W3C，窃取密码哈希等敏感数据"
url: "https://mp.weixin.qq.com/s?__biz=MjM5NjA0NjgyMA==&mid=2651353702&idx=4&sn=c48e714e8012fa30cb45dbf573c6b73c"
source: "FreeBuf"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-24T20:37:00.000Z"
score: 90
read_time_min: 6
---

# 攻击者利用 HTML 验证器高危漏洞入侵 W3C，窃取密码哈希等敏感数据

> 攻击者利用 W3C HTML 验证器漏洞入侵其系统，窃取密码哈希并重置所有账号。

## 核心要点

- **HTML 验证器漏洞可导致远程命令执行**：攻击者在请求中指定外部 schema，验证器通过内置 Saxon 组件自动拉取并执行脚本，造成命令执行风险。
- **攻击者利用窃取的凭证横向移动并访问内部资源**：利用被盗 SSH 密钥和系统密码，攻击者在内部网络中扩散，访问配置管理、备份服务器和源代码仓库等关键系统。
- **敏感数据包括密码哈希、内部邮件及源代码等被窃取**：攻击者复制了账号凭证目录，窃取密码哈希并搜索财务、银行等关键词，可能导致后续钓鱼或其他牟利活动，但未发现资金被盗。
- **修复措施包括移除 Saxon 依赖并限制 schema 请求**：26.12.22 版本删除 Saxon、仅使用预加载 schema、禁用 Schematron，阻断不可信 schema 参数，同时重置凭证并暂停服务。

## 正文

FreeBuf 2026-12-24 20:37 上海

![](https://media.bestblogs.dev/20261224220605_44661a7.jpeg)

W3C遭黑客入侵，账号密码哈希被窃，所有账号密码已重置。

![](https://media.bestblogs.dev/20261224220605_337461e.gif)

![](https://media.bestblogs.dev/20261224220605_1862dda.png)

攻击者利用万维网联盟（W3C）公开HTML验证器的一处高危漏洞入侵其内部基础设施，窃取账号密码哈希并访问敏感记录。

此次入侵发生在2026年12月19日至20日，持续约32小时，随后W3C检测到攻击并切断了攻击者的访问路径。目前W3C已重置所有账号密码，开始重建受影响的系统。

攻击者首先在部署Nu HTML Checker的服务器上执行命令。攻击者利用窃取的SSH密钥和系统密码横向移动到其他系统，包括支撑配置管理、备份服务和内部源代码仓库的基础设施。

Part01

HTML验证器高危漏洞细节披露

内部配置放大攻击影响

该漏洞编号为GHSA-h42g-x9f9-rgvr，严重等级评分9.8，属于最高严重级别。公告显示26.12.22之前的版本均受影响。未授权攻击者可利用该漏洞，以检查器服务账号的权限执行命令、读取该账号有权访问的文件。目前未给出对应的CVE编号。

漏洞出在服务接收schema的逻辑上——schema的作用是定义文档检查的规则。攻击者可以在请求中指定外部schema，检查器会自动拉取并处理这些文件。检查器内置的Saxon组件允许特定schema调用Java函数，原本的文档验证流程因此变成了执行服务器命令的通道。该漏洞的相关缺陷还允许攻击者读取本地文件。

漏洞的实际影响取决于部署方式。使用内置Saxon版本的Web服务会面临命令执行风险，采用Saxon-HE的Maven配置仍存在文件读取风险。独立运行的命令行检查器本身不会直接对外暴露攻击面，但如果有服务将不可信的schema转发给它，仍可能受到影响。

由于内部网络连通性较强、凭证长期未更换，初始入侵得以进一步扩散。这一点至关重要：仅修复公开服务无法清除被盗凭证带来的非法访问权限。针对被盗凭证与过度权限问题的相关报道曾分析过，合法访问权限往往会导致入侵范围扩大。

Part02

密码哈希等敏感数据泄露

官方公布修复方案

攻击者复制了W3C的账号凭证目录，目录中存储的是密码哈希而非明文密码。凡是攻击者拥有读取权限的位置，相关数据均可能已泄露，包括内部数据库、成员与参与者记录、员工及董事会邮箱、支持工单、受限文档、源代码和服务器凭证。目前公告未披露受影响账号的总数量。

攻击者对窃取的邮件内容进行了搜索，关键词包括支付、银行、加密货币相关术语，表明其攻击动机为牟利。不过W3C目前未发现任何资金被非法挪用的证据，也没有发现攻击者利用其系统发送邮件的痕迹。已公开发布的规范和文档未被篡改。此外，针对财务邮箱支付欺诈的相关报道显示，真实的发票沟通记录往往会被骗子利用，成为可信度极高的诈骗素材。

26.12.22版本已修复该漏洞。修复后的版本将服务限制为仅使用预加载schema，移除了Schematron支持，同时删除了内置的Saxon依赖。暂时无法升级的管理员应阻断不可信访问，或严格过滤与schema相关的请求参数，包括POST请求体中提交的此类参数。

目前W3C已吊销所有泄露的密钥、令牌和会话，封禁了攻击者的IP地址，并开始更换全系统的凭证。公告显示，恢复期间所有验证服务已暂停运行。

普通用户应设置全新的独立密码，对突如其来的付款请求务必通过独立渠道核实。部署了公网暴露检查器实例的管理员，应排查系统是否存在入侵痕迹，更换服务账号可访问的所有凭证。W3C后续也将强化网络隔离，部署专门的密钥管理系统，提升攻击告警的响应速度。

参考来源：

Hackers Breach W3C Through Critical HTML Validator Flaw, Steal Password Data

[https://cybersecuritynews.com/w3c-html-validator-breach/](https://cybersecuritynews.com/w3c-html-validator-breach/)

### 推荐阅读

[https://mp.weixin.qq.com/s?__biz=MjM5NjA0NjgyMA==&mid=2651353489&idx=1&sn=0005115b9af437bf8cd24b7c74a7b06c&scene=21&poc_token=HNisLGujUYqPdjpaePZ1S4qDMcHt4NDTqAYF9Pmc#wechat_redirect](https://mp.weixin.qq.com/s?__biz=MjM5NjA0NjgyMA==&mid=2651353489&idx=1&sn=0005115b9af437bf8cd24b7c74a7b06c&scene=21&poc_token=HNisLGujUYqPdjpaePZ1S4qDMcHt4NDTqAYF9Pmc#wechat_redirect)

### 电报讨论

![](https://media.bestblogs.dev/20261027173328_bdd1361.png)

###

[阅读原文](https://www.freebuf.com/news/519870.html)

---
原文链接：https://mp.weixin.qq.com/s?__biz=MjM5NjA0NjgyMA==&mid=2651353702&idx=4&sn=c48e714e8012fa30cb45dbf573c6b73c
