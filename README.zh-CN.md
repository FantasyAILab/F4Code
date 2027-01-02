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

[![F4Code 工作区，左侧是项目与会话，中间是已开启目标模式的输入框，右侧是 Git 操作](./pics/goal-mode.png)](./pics/goal-mode.png)

## 从一个 Bug 到一次合并请求

假设用户反馈，刷新页面后购物车里的商品会消失。你可以在同一条会话里完成下面几步。

1. **让 Codex 复现并修复。** 选择 Codex，点击输入框旁的靶心，开启[目标模式](./docs/user/composer.md#goals)。写下验收条件，例如「先写一个能复现问题的测试，再修复购物车，确保刷新后商品和数量都保留」。
2. **换 Claude Code 做审查。** 在支持[交接](./docs/user/portable-handoffs.md)的会话中，从模型选择器切换助手。新助手会收到原始需求、近期对话和关键执行结果。你可以直接追问「用户退出登录后，下一个账号能看到上个人的购物车吗？」
3. **离开电脑后继续。** 保持运行项目的机器在线，从[手机或浏览器](./docs/user/remote-access.md)打开同一条会话，查看改动、回复问题或批准下一步操作。
4. **检查差异，提交代码。** 在差异面板里按轮次查看助手改了什么，或与目标分支比较全部改动。确认后，在会话详情中[提交、推送并创建 PR](./docs/user/source-control.md)。

要同时试两种修复方案，可以为每条会话创建独立的 Git worktree。两位助手各自修改一份工作区，你可以分别运行测试，再决定采用哪一版。

## 沿用订阅，也能接入本地模型

**已有订阅。** F4Code 直接调用你已登录的 Codex、Claude Code、Cursor 等助手。提供方上报额度时，桌面和网页侧栏会显示用量圆环。悬停或点击即可查看[剩余额度和重置时间](./docs/user/usage.md#track-subscription-limits)。

**本地推理。** 如果你已在电脑上运行 Ollama、LM Studio 或 llama.cpp，打开「设置 → 推理 → 使用本地模型」。选好模型和兼容的助手（例如 Pi）后，新会话就能默认使用这个模型。也可以[手动指定推理服务器](./docs/user/local-models.md)。

<table>
  <tr>
    <th>发现本地模型</th>
    <th>为助手选择推理服务器</th>
  </tr>
  <tr>
    <td width="50%"><a href="./pics/use-local-model.png"><img src="./pics/use-local-model.png" alt="选择本机找到的模型和要使用的编程助手" width="100%" /></a></td>
    <td width="50%"><a href="./pics/provider-inference-link.png"><img src="./pics/provider-inference-link.png" alt="在提供方设置中为 Pi 选择运行 GLM 的服务器" width="100%" /></a></td>
  </tr>
</table>

项目可以留在本机，也可以在远程服务器上运行。F4Code 不收集产品遥测。使用云端助手时，请求仍会发送给你选择的提供方。[查看网络请求](./docs/user/network-calls.md) · [远程连接与加密](./docs/user/encrypted-remote-control.md)

## 开始使用

1. Apple 芯片 Mac 用户可下载最新的 `arm64.dmg`。安装包未签名，首次打开时 macOS 可能要求确认。其他平台可[从源码运行](./docs/user/install.md#build-from-source)。
2. 打开「设置 → 提供方」，启用已登录的助手。DeepSeek Harness 和 WorkBuddy Code 可通过[本地 ACP 预设](./docs/user/providers-acp.md#add-a-local-command)接入。
3. 打开项目，选择助手，先试一句「找到这个项目的测试命令，运行一次，告诉我哪些测试失败了」。

[版本更新](./docs/user/updating.md) · [审查与提交代码](./docs/user/source-control.md) · [常见问题](./docs/user/faq.md)

## 致谢与许可

F4Code 是 T3 Tools Inc. 及其贡献者开发的 [T3 Code](https://github.com/pingdotgg/t3code) 的非官方分支，保留上游版权声明，与 T3 Tools 无从属关系，亦未获其背书。[MIT 许可](./LICENSE)仅适用于源代码，不涵盖双方的商标与品牌。

[上游商标政策](./TRADEMARK.md) · [第三方声明](./third-party-licenses)
