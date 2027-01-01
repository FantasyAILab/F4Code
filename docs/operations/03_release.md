# F4Code releases

## Publish an Apple silicon build

The [macOS workflow](../../.github/workflows/desktop-macos-arm64-release.yml) builds an unsigned DMG.
Run it manually on `main` after checking the desktop version is unused and the bundled server
version matches. The publish job creates the corresponding GitHub release at the exact commit
that was built and marks it latest. Download the DMG and check that it opens and starts the server.

This workflow publishes no CLI archives, checksums, npm packages or automatic update feed. Before
offering automatic SSH installation, provide the matching platform archives and `SHA256SUMS`
at the configured release source. Use the same F4Code version on both machines.

## Review upstream changes

[Review upstream changes](../../.github/workflows/upstream-sync.yml) lists the latest stable
T3 Code release and recent commits in the Actions summary. Run it manually with a PR number to
check a patch against the selected F4Code revision. It has read access only.

Review dependencies and migration numbers before porting a change. The two repositories have
independent histories, and some migration numbers already identify different operations.
After a port run `bash scripts/check-fork-invariants.sh`, `bash scripts/check-fork-protected.sh HEAD`
against the uncommitted diff, and focused tests for the affected modules. Inspect any intentional
changes to protected files before committing.

## Windows payload topology and update validation

Windows packages the bundled server and its unpacked native modules in `resources/server.asar` (+ `server.asar.unpacked`) and embeds the matching-architecture Linux CLI archive as `resources/wsl-runtime.tar.gz` + SHA-256 sidecar (passed via `--wsl-runtime`). Avoid whole-package smart unpacking (keeps unpacked file counts and NSIS differential blockmaps bounded). `scripts/build-desktop-artifact.ts` enforces all structural, native-load, and WSL archive checks at build time.

### Apple signing and notarization (macOS)

- **Secrets:** `CSC_LINK` (base64 `.p12`), `CSC_KEY_PASSWORD`, `APPLE_API_KEY` (raw `.p8`), `APPLE_API_KEY_ID`, `APPLE_API_ISSUER`, `MACOS_PROVISIONING_PROFILE` (base64 profile for `com.f4code.f4code` with Associated Domains).
- **Variables:** `APPLE_TEAM_ID`, optional `CLERK_PASSKEY_RP_DOMAINS`.
- The packager only enables passkey entitlements (`keychain-access-groups`, `com.apple.developer.web-browser.public-key-credential`) present in the provisioning profile; regenerate and re-upload `MACOS_PROVISIONING_PROFILE` after Apple approves managed capabilities. Complete Clerk AASA setup per [Connect setup](./02_connect-setup.md#desktop-passkeys).
