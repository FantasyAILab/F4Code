# AUR packaging

This directory maintains the [`f4code-bin`](https://aur.archlinux.org/packages/f4code-bin) and
[`f4code-nightly-bin`](https://aur.archlinux.org/packages/f4code-nightly-bin) packages. Both
repackage the official x86_64 and ARM64 AppImages from GitHub Releases.

## Publishing

Run `packaging/aur/scripts/release.sh` manually with a release tag that includes both
AppImages and their checksums. A macOS-only release cannot be repackaged. The script
selects the stable or nightly package, builds it and regenerates `.SRCINFO`. It pushes
changes to the AUR only when `AUR_SSH_PRIVATE_KEY` is set.

To validate a release on Arch Linux:

```bash
sudo pacman -Syu --needed base-devel github-cli jq namcap
AUR_SSH_PRIVATE_KEY= GH_TOKEN=$(gh auth token) RELEASE_TAG=v0.1.7 \
  packaging/aur/scripts/release.sh
```
