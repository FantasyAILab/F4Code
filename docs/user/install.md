# Install F4code

F4code runs coding agents on your computer and lets you control them from its
desktop, web, or mobile app. Set up the machine where the agents will work first.

## Requirements

You need an installed, authenticated provider before starting a thread. You can
launch F4code and configure providers afterwards.

## Command line

Check [F4Code releases](https://github.com/melonlee/f4code/releases) first. A
standalone install needs both `SHA256SUMS` and an `f4-<version>-<platform>`
archive. A release with only a macOS disk image includes the CLI in the
desktop app. For other machines, [build from source](#build-from-source).

When your platform has an archive, run the installer for macOS or Linux.

```bash
curl -fsSL https://raw.githubusercontent.com/melonlee/f4code/main/scripts/install.sh | sh
```

On Windows, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/melonlee/f4code/main/scripts/install.ps1 | iex
```

This installs the `f4` command to `~/.local/bin`. If that folder is not on your
`PATH` yet, the installer says so and, for zsh, bash on Linux, and fish, prints
a command to add it. On Windows, `f4` works in the same PowerShell window right
away; add the folder to your `PATH` for new windows. If a `f4` that the
installer or the desktop app did not create is already there, it leaves that
one alone and stops. Set `F4CODE_CHANNEL=nightly` to install the nightly train, or
`F4CODE_VERSION` to pin an exact version.

| Task                                  | Command                                                                 |
| ------------------------------------- | ----------------------------------------------------------------------- |
| Start the server and open the web app | `f4`                                                                    |
| Start the server without a browser    | `f4 serve`                                                              |
| Use it from your other devices        | `f4 up` ([details](./remote-access.md))                                 |
| Keep it running in the background     | `f4 service install` ([details](./background-service.md))               |
| Move to the newest release            | `f4 update`                                                             |
| Reclaim database space                | `f4 doctor` ([details](./background-service.md#reclaim-database-space)) |
| Remove it again                       | `f4 uninstall`                                                          |

Run `f4 help` or `f4 --help` for the full reference. To start in a new working
directory, use an explicit path such as `f4 ./my-project`. A bare directory name
is accepted only if it already exists.

If `f4` or `f4 start` reports an already running server, run the `f4 pair`
command it names and open the pairing URL to connect to that server. Stop it
before starting a replacement, or use a different `--base-dir` for an
independent server.

### Build from source

Install Git, Node 26 and pnpm 12. Clone the F4Code repository and build the server.

```bash
git clone https://github.com/melonlee/f4code.git
cd f4code
pnpm install
pnpm run build:desktop
node apps/server/dist/bin.mjs --version
```

Run `node apps/server/dist/bin.mjs` to start. For SSH, check out the matching
release tag (for example `git checkout v0.1.13`) before installing dependencies.
Make the following executable script available as `f4` on the remote shell's
`PATH`, using the absolute path to your checkout.

```sh
#!/bin/sh
exec node "/absolute/path/to/f4code/apps/server/dist/bin.mjs" "$@"
```

Check that `ssh your-host f4 --version` prints the expected version. A desktop
can also use a mirror of the standalone release archives by setting
`F4CODE_RELEASE_BASE_URL` to the mirror's download root. The mirror must serve
`v<version>/SHA256SUMS` and the corresponding archives.

For a source build, update by checking out the new tag and repeating the
install and build steps. Restart the server after rebuilding.

## Desktop app

Download the Apple silicon `arm64.dmg` from
[GitHub Releases](https://github.com/melonlee/f4code/releases). On other
platforms without a matching installer, [build from source](#build-from-source).

### The `f4` command

The desktop app includes the `f4` command-line tool. A new install sets it up
on first launch; after an update, or any time, choose **Install** next to
**f4 command** in **Settings → About**. On macOS and Linux it adds a `f4` link
in `~/.local/bin` (or `~/bin`); on Windows it adds the app's command folder to
your `PATH`. Open a new terminal afterwards. If the folder is not on your
`PATH`, **Add to PATH** on the Welcome page or in **Settings → About** adds one
line to your shell's startup file. **Remove** takes it off, and the app does not
add it again. If you already have another `f4`, it stays as it is.

### Windows Subsystem for Linux

Choose a WSL distro in **Settings → Sharing & access** to run agents and projects
there. Install the provider CLIs inside that distro. F4code installs its own
server runtime there automatically; the first launch after an app update can
take longer.

### Open a project from a terminal

With the desktop app already running on the same machine:

```bash
f4 app
```

This opens a new thread for the current directory, adding the project if needed.
Pass a path, such as `f4 app ../my-project`, to open another directory. It requires
the desktop app, so a standalone server or an SSH session is not enough. If the
command cannot reach the app, start or update the desktop app and try again.

### Drop a folder on the sidebar

Drag one or more folders from Finder, Explorer, or your file manager onto the
sidebar. Each one opens as a project on this computer, the same as `f4 app`.
Files dropped on a thread still attach to that thread. Browsers do not share
folder paths, so in the web app use **Add project** instead.

## Mobile app

Build the [mobile client from source](../../apps/mobile/README.md). The phone
connects to a server on another machine. Follow [remote access](./remote-access.md)
to pair with your server.

If the app crashes during launch, open Settings → Diagnostics on the next launch
that succeeds. It lists startup crashes from the last 7 days with the error and
component stack that store crash reports leave out. Copy the report and paste it
into a GitHub issue. Error messages can quote values from the app, so read it over
before sharing.

## Providers

Open **Settings → Providers** in the web or desktop app, select the environment,
and enable the provider you want. Installation, login, and configuration belong
to that environment's machine, even when you connect from a phone or another
computer. Codex, Claude, OpenCode and Pi have dedicated entries. Open **Add provider** for
other agents. Your configured instances stay visible even when turned off.

| Provider            | Install and authenticate                                                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local model         | Point Pi, OpenCode, Claude, or Codex at your inference server, then mark the instance as local. See [Local models](./local-models.md).                    |
| Codex               | [Connect with ChatGPT](./providers-codex.md#connect-with-chatgpt), or install [Codex CLI](https://developers.openai.com/codex/cli) and run `codex login`. |
| Claude              | Install [Claude Code](https://claude.com/product/claude-code), then run `claude auth login`.                                                              |
| Cursor              | Install [Cursor CLI](https://cursor.com/cli), then run `agent login`.                                                                                     |
| Grok Build          | Install [Grok Build CLI](https://x.ai/cli), then run `grok login`.                                                                                        |
| Kiro                | Install [Kiro CLI](https://kiro.dev/docs/cli/), then run `kiro-cli login`.                                                                                |
| OpenCode            | Install [OpenCode](https://opencode.ai), then run `opencode auth login`.                                                                                  |
| Antigravity         | Install and sign in with Google from F4code's provider settings.                                                                                          |
| Pi                  | Install [Pi](./providers-pi.md#set-up-pi) with Node.js 22.19 or newer, then run `pi` and `/login`.                                                        |
| Muse Code           | Install [Muse Code](https://dev.meta.ai/docs/muse-code) on the server, run `muse login`, then enable it in Settings → Providers.                          |
| fx                  | Install [fx](https://fx.sh) with `curl -fsSL https://fx.sh/setup.sh \| bash`, then run `fx login`.                                                        |
| ACP Registry agents | Add GitHub Copilot and other [ACP agents](./providers-acp.md#add-an-agent) from **Settings → Providers → Add provider → Show more**.                      |

Provider CLIs must be on the server's `PATH`. If F4code cannot find one, set its
**Binary path** in provider settings, especially when using a version manager.
Cursor's executable is `cursor-agent`, although its login command is
`agent login`. Codex connected through ChatGPT and Antigravity can use their
managed runtimes without a `PATH` entry.

F4code warns when a provider version has known compatibility problems with your
release. Check **Settings → Providers** on that environment for the recommended
version or range. When its package manager supports installing a specific version,
you can install the recommendation there. Otherwise use the provider's installer
on the environment's machine. An unlisted version is unverified.

When a provider CLI is behind its latest release, its provider card shows the
available version. **Update now** runs the installer that owns the CLI
(Homebrew, mise, or a global npm, pnpm, Yarn, Bun, Volta, or Vite+ install), or
the CLI's own update command when F4code cannot tell. Claude, Codex, and
OpenCode installs F4code cannot identify stay manual: update them through the
installer you used. F4code runs `mise upgrade`
only for a tool your mise config requests as `latest` when the provider's binary
path is a mise shim or under the tool's `installs/<tool>/latest` link; update a
pinned version, or a path into one version's directory, through mise yourself.
Update a CLI installed with Nix through Nix.
Cursor and Antigravity update with F4code. Homebrew and Chocolatey installs
compare against the version their package manager offers, which can trail the
npm release; update Claude installed with Chocolatey through Chocolatey.

The managed runtimes for Antigravity and for Codex connected through ChatGPT
first install the release F4code tested. When F4code finds a newer compatible
release, their setup in **Settings → Providers** offers an update.

Add another provider instance for a separate account or configuration. Each
instance can have its own environment variables, such as API keys or a custom
base URL. Mark secret values as sensitive; after saving, F4code does not display
their original values.

For provider-specific setup and accounts, see [Local models](./local-models.md), [Codex](./providers-codex.md),
[Claude](./providers-claude.md), [OpenCode](./providers-opencode.md),
[Antigravity](./providers-antigravity.md), [Kiro](./providers-kiro.md),
[Pi](./providers-pi.md), [Muse Code](./providers-muse.md), [fx](./providers-fx.md), and
[NoName](./providers-noname.md), and [ACP Registry agents](./providers-acp.md).

### Provider check timeouts

If a provider works in its CLI but F4code reports a timeout while checking it,
allow more time in the F4 server's environment. For example, give Codex and
Claude readiness checks 60 seconds:

```bash
F4CODE_CODEX_PROBE_TIMEOUT_MS=60000 F4CODE_CLAUDE_PROBE_TIMEOUT_MS=60000 f4 serve
```

For a remote environment, set these on the machine running the F4 server.
Keep them in your launcher or service configuration to retain them across
updates, then restart the server. For systemd, add
`Environment=F4CODE_CODEX_PROBE_TIMEOUT_MS=60000` under `[Service]` in a service
override, reload systemd, and restart the service. Provider instances can also
set their own overrides in Settings → Providers.

Each variable extends that provider's readiness-probe deadlines; a phase whose
default is already longer keeps its default. Providers with several phases can
take longer than one deadline in total. Values must be whole milliseconds no
greater than 2147483647; unset or invalid values keep the defaults.

| Provider            | Environment variable                   |
| ------------------- | -------------------------------------- |
| Codex               | `F4CODE_CODEX_PROBE_TIMEOUT_MS`        |
| Claude              | `F4CODE_CLAUDE_PROBE_TIMEOUT_MS`       |
| Cursor              | `F4CODE_CURSOR_PROBE_TIMEOUT_MS`       |
| Antigravity         | `F4CODE_ANTIGRAVITY_PROBE_TIMEOUT_MS`  |
| Grok                | `F4CODE_GROK_PROBE_TIMEOUT_MS`         |
| Kiro                | `F4CODE_KIRO_PROBE_TIMEOUT_MS`         |
| fx                  | `F4CODE_FX_PROBE_TIMEOUT_MS`           |
| Pi                  | `F4CODE_PI_PROBE_TIMEOUT_MS`           |
| Muse Code           | `F4CODE_MUSE_PROBE_TIMEOUT_MS`         |
| OpenCode            | `F4CODE_OPENCODE_PROBE_TIMEOUT_MS`     |
| ACP Registry agents | `F4CODE_ACP_REGISTRY_PROBE_TIMEOUT_MS` |

Longer deadlines also take longer to report a stalled check. These overrides
cover readiness and discovery, including OpenCode server startup. Usage and
config enrichment retain their own shorter limits. Turn execution, package
installation, update checks, and shutdown limits keep their existing behavior.

## Next steps

- [Working with threads](./thread-sidebar.md): start tasks and organize parallel work.
- [Permission modes](./permission-modes.md): choose when agents ask before acting.
- [Remote access](./remote-access.md): connect from another device.
- [Running in the background](./background-service.md): keep a host available.
- [Updating F4code](./updating.md): update the app and connected servers.
- [Managed policy](./managed-policy.md): configure F4code for everyone on a machine.
