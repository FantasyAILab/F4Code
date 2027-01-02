<h1 align="center">
  <a href="./docs/user/install.md">
    <img src="./pics/features/f4code.webp" width="100%" alt="安装 F4Code — 飞向落日的熊猫飞行员" />
  </a>
</h1>

<p align="center">
  <a href="./README.md">English</a> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="./docs/user/install.md"><strong>安装</strong></a> ·
  <a href="./docs/README.md">文档</a> ·
  <a href="./docs/operations/00_development.md#first-checkout">从源码构建</a> ·
  <a href="./docs/user/faq.md">常见问题</a>
</p>

**F4Code** 让你自由选择编程助手、模型和运行代码的机器。你可以沿用已有的订阅，也可以直接用自己电脑上的模型。

F4Code 的 Node.js 服务通过 WebSocket 把桌面、网页和手机连接到同一组会话。它能调用你安装的
Codex、Claude Code、Cursor、Grok、OpenCode、Antigravity、Kiro、Pi、Muse Code 和 fx。
要接入 **DeepSeek Harness** 或 **WorkBuddy Code**，可以在添加提供方时选择[本地 ACP 预设](./docs/user/providers-acp.md#add-a-local-command)。

## 切换编程助手，选择常用 IDE

![三个代表编程助手的按键连到同一个编辑器，选中的按键亮起。](./pics/features/agents-and-editors.webp)

在「设置 → 智能体提供方」中为项目启用需要的编程助手，再从输入框的模型选择器切换。
在网页或桌面端打开选择器后，按 **⌘/Ctrl + Shift + ↑/↓** 就能切到另一个助手。
在支持交接的会话中，新助手会收到之前的对话上下文。[了解会话交接](./docs/user/portable-handoffs.md)

想亲手改几行代码时，可以从「打开方式…」里选择已安装的 Cursor、VS Code 或 Zed，打开当前工作区。

## 你能得到什么

- **你自己的订阅。** F4Code 不转售 token，它驱动的是你本来就登录好的 agent。
- **[目标模式](./docs/user/composer.md#goals)。** 点击输入框旁的靶心，写下希望达成的结果。Codex、Claude Code 和支持该功能的 OpenCode 版本可以跨轮次持续执行。
- **剩余额度。** 桌面和网页版的侧栏圆环显示各提供方剩余比例最低的一项额度。悬停或点击圆环，可查看各项额度和重置时间。
- **本地模型优先。** 在机器上发现一个服务端，把 agent 链过去，它的模型就成为默认。见[下文](#本地模型优先)。
- **桌面、网页、手机。** 一个服务器，所有客户端看到同一批 thread。iOS 和 Android 都有应用。
- **为远程而做。** agent 可以跑在任意机器上，通过局域网、Tailscale、SSH 或隧道连接。支持端到端加密。
- **内置 Git。** 每个 thread 可以在自己的 worktree 里工作。看完 diff，直接提交、推送、开 PR。
- **没有产品遥测。** 不收集分析、崩溃报告、追踪数据或安装 ID。模型目录和价格请求、更新检查，以及你主动连接的提供商与环境仍会产生网络流量。

## 界面一览

<p align="center">
  <img src="./pics/use-local-model.png" alt="「使用本地模型」对话框，列出发现的服务端，并推荐了一种 agent 组合" />
</p>

<p align="center"><em>选一个应用在这台机器上发现的服务端，再选驱动它的 agent。</em></p>

<p align="center">
  <img src="./pics/inference-servers.png" alt="设置 → 推理，列出两个本地服务端，其中一个标记为无法连接" />
</p>

<p align="center"><em>设置 → 推理。每个服务端都会报告它实际能做什么。</em></p>

<p align="center">
  <img src="./pics/local-model-image.png" alt="一个 thread 用本地模型回答关于所附图的问题" />
</p>

<p align="center"><em>本地模型在读所附的图片，输入框里标着模型名和它所在的服务器。</em></p>

## 本地模型优先

![笔记本电脑内的芯片运行本地模型，生成的代码出现在屏幕上。](./pics/features/local-models.webp)

- **一步接入本地模型。** 从首次运行、设置、模型选择器或命令面板开始，F4Code 会找到你机器上的服务
  端（Ollama、LM Studio、llama.cpp、vLLM、SGLang、TensorFold），把 agent 链到你选的那个，并把它的
  模型设为新 thread 的默认值。
- **修好它，而不是显示「无法连接」。** 服务端不再响应时，**查找服务端**会找出它挪到了哪里并迁过去，
  名字、密钥和已链接的 agent 都保留。
- **绝不偷偷上云。** **仅用本地模型**在任何本地模型配置好之前就已生效；链到服务端的 Codex 实例会等
  它，而不是回退到云端登录。
- **后台写作留在本地。** thread 标题、提交信息、PR 文案、分支名和语音清理都用本地模型；**设置 →
  Threads → 文本生成回退**默认是**仅用本地模型**，所以你的 diff 不会自己离开这台机器。
- **选择器会标明模型在哪跑**，本地模型显示 **Local** 而不是云端价格。

<p align="center">
  <img src="./pics/provider-inference-link.png" alt="提供商 → Pi 已链接到指定的推理服务端，下拉框用于选择哪一个" />
</p>

<p align="center"><em>把提供商链到服务端一次，该 agent 的每个 thread 都跟着走。</em></p>

完整说明见[本地模型](./docs/user/local-models.md)。

## 三个界面，一个服务器

![台式机、笔记本电脑和手机上显示同一段编程对话。](./pics/features/cross-device.webp)

- **网页** —— 由 `f4` 命令在本地提供，或指向你自己运行的任意环境。
- **桌面** —— Electron 应用，打包了 server runner，可以充当远程连接的宿主。
- **移动** —— iOS 和 Android 的 React Native 应用，可以驱动任意 F4Code 服务器。

## 从审阅改动到发起 PR

![熊猫飞行员乘着终端键帽，飞过代码差异和已合并的 Git 分支。](./pics/features/git-workflow.webp)

打开差异面板，就能看到助手在这一轮改了哪些文件。要提交、推送或发起 PR，在会话详情中展开对应的仓库即可。[了解源代码管理](./docs/user/source-control.md)

## 远程工作，需要时加密

通过局域网、Tailscale、SSH 或隧道连接。在 **设置 → 共享与访问** 里，**仅私有传输**（拒绝隧道、代理
和明文局域网）与**端到端加密**都已提供，默认关闭。限制说明见[加密远程控制](./docs/user/encrypted-remote-control.md)。

<p align="center">
  <img src="./pics/e2ee-sharing-access.png" alt="端到端加密开关，显示可供核对的会话指纹" />
</p>

## 没有产品遥测

这个 fork 的遥测、分析、追踪和身份采集是从代码里删掉的，而不是关掉的：没有分析、没有崩溃上报、没有
安装 ID。唯一的网络流量是你自己产生的 —— 你的 prompt 和文件发给你配置的模型提供商、链接环境时的隧道
流量、模型目录与价格拉取，以及更新检查。完整清单在
[docs/user/network-calls.md](./docs/user/network-calls.md)。

## 安装

最新的 macOS Apple 芯片桌面版本发布在 [GitHub Releases](https://github.com/FantasyAILab/f4code/releases/latest)。
Apple 芯片 Mac 请选择文件名带有 `arm64` 的 `.dmg`。F4Code 目前还没有发布到包管理器或应用商店，
其他平台请从源码运行：

要求 Node 26 和 pnpm 12（`pnpm install -g pnpm@12`；仓库锁定 `pnpm@12.14.0`）。

```sh
pnpm install
pnpm dev          # 服务器 + 网页；会打印一个配对链接
```

其他入口：

```sh
pnpm dev:web      # 只启动网页客户端
pnpm dev:desktop  # Electron 外壳
pnpm typecheck    # 整个 monorepo
```

你至少需要装好并登录一个 agent。[安装 F4Code](./docs/user/install.md) 讲了每个提供商的配置，
[提供商设置](./docs/user/providers-acp.md) 讲 ACP agent。

### 构建桌面应用

Linux AppImage（需要较新的 Rust、`libsecret-1-dev` 和 ImageMagick）：

```sh
vp i
vp run dist:desktop:linux   # 产物落在 release/
```

Apple 芯片 Mac 的未签名稳定版会在启动后及每四小时检查一次 GitHub Releases。
发现新版本后，可查看更新说明、下载、稍后提醒或跳过该版本。手动检查仍会显示跳过的版本。
客户端下载并校验 DMG 后会自动打开它。请等任务结束后退出 F4Code，再将新版拖到“应用程序”中替换旧版。
使用 v0.1.14 或更早版本时，请先从 GitHub Releases 手动安装一次新版。

## 文档

- [安装与首次运行](./docs/user/install.md)
- [本地模型](./docs/user/local-models.md)
- [从手机或另一台机器远程访问](./docs/user/remote-access.md)
- [权限模式](./docs/user/permission-modes.md)
- [源代码管理](./docs/user/source-control.md)
- [通过 MCP 接入外部 agent](./docs/user/outside-agents.md)
- [常见问题](./docs/user/faq.md)

完整列表在[全部文档](./docs/README.md)。

## 代码结构

| 路径                      | 内容                                                                             |
| ------------------------- | -------------------------------------------------------------------------------- |
| `apps/server`             | WebSocket 服务器、提供商适配器、编排、检查点                                     |
| `apps/web`                | React/Vite 客户端                                                                |
| `apps/desktop`            | 包住网页客户端的 Electron 外壳                                                   |
| `apps/mobile`             | React Native 客户端                                                              |
| `apps/marketing`          | 官网                                                                             |
| `packages/contracts`      | 所有客户端与服务器共享的通信契约                                                 |
| `packages/client-runtime` | web 与 mobile 共享的连接与领域状态                                               |
| `packages/provider-*`     | 每个 agent 一个适配器                                                            |
| `docs/`                   | [用户文档](./docs/user)、[内部文档](./docs/internals)、[运维](./docs/operations) |

`AGENTS.md` 记录了这个代码库的维护约定；`MIA_CHANGELOG.md` 记录这个 fork 改了什么，最新的在前。

## 致谢与许可

F4Code 是 [T3 Code](https://github.com/pingdotgg/t3code) 的非官方 fork，由 T3 Tools Inc. 及其贡献者
构建。本 fork 保留他们的版权声明，与 T3 Tools 无从属关系、也未获其背书；本 fork 遵循他们的品牌政策，
所以这里的名称、字标和图标都是 F4Code 自己的。[TRADEMARK.md](./TRADEMARK.md) 收录了上游关于 T3 商标
的政策。

以 [MIT 许可](./LICENSE) 发布，与上游一致。该许可只覆盖源代码，不覆盖任一项目的商标或品牌。第三方声明
在 [third-party-licenses](./third-party-licenses)。

<p align="center">
  <img src="./assets/prod/logo.svg" width="112" alt="F4Code 熊猫飞行员" />
</p>
