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

[![F4Code workspace with project threads on the left, Goal mode in the composer and Git controls on the right](./pics/goal-mode.png)](./pics/goal-mode.png)

## From a bug report to a pull request

Suppose a customer reports that refreshing the page empties their shopping cart.
Here's how to work through the fix in one thread.

1. **Ask Codex to reproduce and fix the bug.** Select Codex and click the target beside the
   composer for [Goal mode](./docs/user/composer.md#goals). Give it a testable outcome.
   “Write a failing test first. Then fix the cart so every item and quantity survives a refresh.”
2. **Switch to Claude Code for review.** In threads that support [handoffs](./docs/user/portable-handoffs.md),
   switch agents in the model picker. The next agent receives the original request, recent messages
   and key results. Ask a follow-up like “If someone signs out, can the next user see their cart?”
3. **Step away from your desk.** Keep the host running and open the same thread on your
   [phone or browser](./docs/user/remote-access.md) to inspect changes, answer questions or
   approve the next action.
4. **Review and ship.** Check what changed in a single turn or compare the entire branch against
   its base. From the thread details panel, [commit, push and open a pull request](./docs/user/source-control.md).

Want to try two fixes in parallel? Give each thread its own Git worktree. Each agent edits a
separate checkout so you can test both approaches before choosing one.

## Use your subscriptions or run a local model

**Existing subscriptions.** F4Code runs agents you're already signed in to, including Codex,
Claude Code and Cursor. When providers report limits, hover over or click the rings in the desktop
or web sidebar to see [remaining quotas and reset times](./docs/user/usage.md#track-subscription-limits).

**Local inference.** Already running Ollama, LM Studio or llama.cpp? Open **Settings → Inference →
Use a local model**. Pick a model and a compatible agent such as Pi to make it the default for new
threads. You can also [connect an inference server manually](./docs/user/local-models.md).

<table>
  <tr>
    <th>Discover local models</th>
    <th>Choose an inference server for your agent</th>
  </tr>
  <tr>
    <td width="50%"><a href="./pics/use-local-model.png"><img src="./pics/use-local-model.png" alt="Select a model found on this machine and the agent to use with it" width="100%" /></a></td>
    <td width="50%"><a href="./pics/provider-inference-link.png"><img src="./pics/provider-inference-link.png" alt="Select a server running GLM for Pi in provider settings" width="100%" /></a></td>
  </tr>
</table>

Run the project on your own computer or a remote server. F4Code collects no product telemetry.
Cloud agents still send requests to the providers you choose. [See network calls](./docs/user/network-calls.md)
and [remote encryption options](./docs/user/encrypted-remote-control.md).

## Get started

1. On an Apple silicon Mac, download the latest `arm64.dmg`. The app is unsigned, so macOS may
   ask for approval. On other platforms, [run from source](./docs/user/install.md#build-from-source).
2. Open **Settings → Providers** and enable an agent you've signed in to. For DeepSeek Harness
   or WorkBuddy Code, use the [local ACP presets](./docs/user/providers-acp.md#add-a-local-command).
3. Open a project, choose an agent and try “Find the test command for this project, run it and
   tell me which tests failed.”

[Updates](./docs/user/updating.md) · [Review and commit changes](./docs/user/source-control.md) · [FAQ](./docs/user/faq.md)

## Credits and license

F4Code is an unofficial fork of [T3 Code](https://github.com/pingdotgg/t3code) by T3 Tools Inc.
and its contributors. It retains the upstream copyright notice and is independent of T3 Tools,
which does not endorse this fork. The [MIT License](./LICENSE) covers source code only. Both
projects retain their respective trademarks and branding.

[Upstream trademark policy](./TRADEMARK.md) · [Third-party notices](./third-party-licenses)
