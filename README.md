<h1 align="center">
  <a href="./docs/user/install.md">
    <img src="./pics/features/f4code.webp" width="100%" alt="Install F4Code — the panda pilot flies into the sunset" />
  </a>
</h1>

<p align="center">
  <strong>Codex writes the code. Claude Code reviews it. You check the diff on your phone.</strong>
</p>

**F4Code** brings the coding agents you already subscribe to into one workspace. Pass context
between agents and pick up the same thread on another device to review changes or approve an
action. Your project and running tasks stay on the machine you choose.

<p align="center">
  <a href="https://github.com/FantasyAILab/F4Code/releases/latest"><strong>Download for macOS</strong></a> ·
  <a href="./docs/user/install.md#build-from-source">Run from source</a> ·
  <a href="./docs/README.md">Docs</a> ·
  <a href="./README.zh-CN.md">简体中文</a>
</p>

## Why F4Code?

- **Keep your subscriptions.** Use the Codex, Claude Code or Cursor accounts you already sign in
  with. The desktop and web sidebar shows [remaining quotas](./docs/user/usage.md#track-subscription-limits)
  when providers report them.
- **Hand work to another agent.** In threads that support [handoffs](./docs/user/portable-handoffs.md),
  the next agent receives the original request, recent messages and key results. You can pick up
  where you left off without copying a transcript.
- **Choose where work runs.** Keep the project on your computer or a remote server and connect
  from [desktop, web or mobile](./docs/user/remote-access.md). Run [local models](./docs/user/local-models.md)
  with Ollama or LM Studio. F4Code collects no product telemetry. [See network calls](./docs/user/network-calls.md).

## Get started

1. On an Apple silicon Mac, download the latest `arm64.dmg`. The app is unsigned, so macOS may
   ask for approval. On other platforms, [run from source](./docs/user/install.md#build-from-source).
2. Open **Settings → Providers** and enable an agent you've signed in to. For DeepSeek Harness
   or WorkBuddy Code, use the [local ACP presets](./docs/user/providers-acp.md#add-a-local-command).
3. Open a project and select an agent in the composer. To keep working toward an outcome across
   turns, select the target icon for [Goal mode](./docs/user/composer.md#goals).

[Updates](./docs/user/updating.md) · [Review and commit changes](./docs/user/source-control.md) · [FAQ](./docs/user/faq.md)

## Credits and license

F4Code is an unofficial fork of [T3 Code](https://github.com/pingdotgg/t3code) by T3 Tools Inc.
and its contributors. It retains the upstream copyright notice and is independent of T3 Tools,
which does not endorse this fork. The [MIT License](./LICENSE) covers source code only. Both
projects retain their respective trademarks and branding.

[Upstream trademark policy](./TRADEMARK.md) · [Third-party notices](./third-party-licenses)
