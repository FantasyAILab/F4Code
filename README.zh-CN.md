<h1 align="center">
  <a href="./docs/user/install.md">
    <img src="./pics/features/f4code.webp" width="100%" alt="安装 F4Code — 飞向落日的熊猫飞行员" />
  </a>
</h1>

<p align="center">
  <strong>让 Codex 写代码，交给 Claude Code 审查，在手机上看结果。</strong>
</p>

**F4Code** 把你已订阅的编程助手放进同一个工作区。切换助手时可以交接上下文，换到手机也能在原会话里查看差异、批准操作。项目和任务继续在你选的机器上运行。

<p align="center">
  <a href="https://github.com/FantasyAILab/F4Code/releases/latest"><strong>下载 macOS 版</strong></a> ·
  <a href="./docs/user/install.md#build-from-source">从源码运行</a> ·
  <a href="./docs/README.md">文档</a> ·
  <a href="./README.md">English</a>
</p>

## 为什么用 F4Code

- **沿用已有订阅。** 直接调用你已登录的 Codex、Claude Code、Cursor 等助手。桌面和网页侧栏可查看助手上报的[剩余额度](./docs/user/usage.md#track-subscription-limits)。
- **同一条会话，多个助手接力。** 在支持[会话交接](./docs/user/portable-handoffs.md)的会话中，新助手能读到原始需求、近期对话和关键执行结果，省去复制聊天记录的麻烦。
- **自己决定代码和模型在哪里跑。** 把项目放在电脑或远程服务器上，从[桌面、网页或手机](./docs/user/remote-access.md)接入。也可以用 Ollama、LM Studio 等运行[本地模型](./docs/user/local-models.md)。F4Code 不收集产品遥测。[查看网络请求](./docs/user/network-calls.md)

## 开始使用

1. Apple 芯片 Mac 用户可下载最新的 `arm64.dmg`。安装包未签名，首次打开时 macOS 可能要求确认。其他平台可[从源码运行](./docs/user/install.md#build-from-source)。
2. 打开「设置 → 提供方」，启用已登录的助手。DeepSeek Harness 和 WorkBuddy Code 可通过[本地 ACP 预设](./docs/user/providers-acp.md#add-a-local-command)接入。
3. 打开项目，在输入框选择助手。想让它持续推进任务，可以点击靶心开启[目标模式](./docs/user/composer.md#goals)。

[版本更新](./docs/user/updating.md) · [审查与提交代码](./docs/user/source-control.md) · [常见问题](./docs/user/faq.md)

## 致谢与许可

F4Code 是 T3 Tools Inc. 及其贡献者开发的 [T3 Code](https://github.com/pingdotgg/t3code) 的非官方分支，保留上游版权声明，与 T3 Tools 无从属关系，亦未获其背书。[MIT 许可](./LICENSE)仅适用于源代码，不涵盖双方的商标与品牌。

[上游商标政策](./TRADEMARK.md) · [第三方声明](./third-party-licenses)
