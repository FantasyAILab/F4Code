// @effect-diagnostics nodeBuiltinImport:off -- Stream the disk image to a private download directory and set macOS quarantine before opening it.
import * as NodeChildProcess from "node:child_process";
import * as NodeCrypto from "node:crypto";
import * as NodeFSP from "node:fs/promises";
import * as NodePath from "node:path";
import * as NodeUtil from "node:util";
import { compareSemverVersions } from "@f4code/shared/semver";
import * as Schema from "effect/Schema";
import * as Electron from "electron";
import { msg } from "gt-i18n";
import { m } from "../i18n/messages.ts";

const decodeRelease = Schema.decodeUnknownSync(
  Schema.Struct({
    tag_name: Schema.String,
    draft: Schema.Boolean,
    prerelease: Schema.Boolean,
    body: Schema.NullOr(Schema.String),
    assets: Schema.Array(
      Schema.Struct({
        name: Schema.String,
        size: Schema.Number,
        digest: Schema.optional(Schema.NullOr(Schema.String)),
      }),
    ),
  }),
);

export function selectDmgRelease(raw: unknown, current: string) {
  const release = decodeRelease(raw);
  if (release.draft || release.prerelease) return null;
  const version = /^v(\d+\.\d+\.\d+)$/.exec(release.tag_name)?.[1];
  if (!version) throw new Error("Invalid stable release tag");
  if (compareSemverVersions(version, current) <= 0) return null;
  const name = `F4-Code-${version}-arm64.dmg`;
  const asset = release.assets.find((item) => item.name === name);
  if (
    !asset ||
    !Number.isSafeInteger(asset.size) ||
    asset.size <= 0 ||
    asset.size > 2_147_483_648 ||
    !asset.digest ||
    !/^sha256:[a-f0-9]{64}$/.test(asset.digest)
  ) {
    throw new Error("Missing or invalid Apple silicon DMG metadata");
  }
  return {
    version,
    name,
    size: asset.size,
    digest: asset.digest,
    notes: release.body?.trim() ?? "",
  };
}

type Release = NonNullable<ReturnType<typeof selectDmgRelease>>;

async function saveVerifiedDmg(
  release: Release,
  body: ReadableStream<Uint8Array>,
  downloads: string,
  progress: (percent: number) => Promise<void>,
) {
  const directory = await NodeFSP.mkdtemp(NodePath.join(downloads, "F4Code-"));
  const partial = NodePath.join(directory, "download.part");
  const destination = NodePath.join(directory, release.name);
  try {
    const hash = NodeCrypto.createHash("sha256");
    let received = 0;
    let lastPercent = 0;
    const file = await NodeFSP.open(partial, "wx", 0o600);
    try {
      const reader = body.getReader();
      try {
        while (true) {
          const chunk = await reader.read();
          if (chunk.done) break;
          received += chunk.value.length;
          if (received > release.size) throw new Error("Oversized DMG");
          hash.update(chunk.value);
          await file.writeFile(chunk.value);
          const percent = Math.floor((received * 100) / release.size);
          if (percent >= lastPercent + 1 && percent < 100) {
            await progress(percent);
            lastPercent = percent;
          }
        }
      } finally {
        await reader.cancel().catch(() => {});
      }
    } finally {
      await file.close();
    }
    if (received !== release.size || `sha256:${hash.digest("hex")}` !== release.digest) {
      throw new Error("DMG verification failed");
    }
    const stamp = Math.floor((await NodeFSP.stat(partial)).mtimeMs / 1000).toString(16);
    await NodeUtil.promisify(NodeChildProcess.execFile)("/usr/bin/xattr", [
      "-w",
      "com.apple.quarantine",
      `0083;${stamp};F4Code;`,
      partial,
    ]);
    await NodeFSP.rename(partial, destination);
    return destination;
  } catch (error) {
    await NodeFSP.rm(directory, { recursive: true, force: true });
    throw error;
  }
}

const request = async (url: string, signal: AbortSignal, timeout: number) => {
  const response = await Electron.net.fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(timeout)]),
    cache: "no-store",
    credentials: "omit",
    headers: { "User-Agent": "F4Code-Desktop" },
  });
  if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
  return response;
};

export async function checkGitHubDmg(input: {
  repository: string;
  current: string;
  stateDir: string;
  manual: boolean;
  signal: AbortSignal;
  progress: (version: string, percent: number) => Promise<void>;
}) {
  const { repository, current, signal } = input;
  const response = await request(
    `https://api.github.com/repos/${repository}/releases/latest`,
    signal,
    20_000,
  );
  const release = selectDmgRelease(await response.json(), current);
  if (!release) return "current";
  const { version, notes, name } = release;
  const skipped = NodePath.join(input.stateDir, "skipped-dmg-version");
  if (!input.manual && (await NodeFSP.readFile(skipped, "utf8").catch(() => "")) === version)
    return "ignored";
  const { response: choice } = await Electron.dialog.showMessageBox({
    type: "info",
    message: m(msg("F4code {version} is available."), { version }),
    detail: [
      m(msg("You're running F4code {version}."), { version: current }),
      m(
        msg(
          "After the download, drag F4Code to Applications to install it. Running tasks will continue until you quit.",
        ),
      ),
      notes.length > 700 ? notes.slice(0, 697) + "…" : notes,
    ]
      .filter(Boolean)
      .join("\n\n"),
    buttons: [
      m(msg("Download", { $context: "button, downloads an app update" })),
      m(msg("Later")),
      m(msg("Skip this version")),
    ],
    defaultId: 0,
    cancelId: 1,
  });
  signal.throwIfAborted();
  if (choice === 2) await NodeFSP.writeFile(skipped, version);
  if (choice !== 0) return "ignored";
  await input.progress(version, 0);
  const download = await request(
    `https://github.com/${repository}/releases/download/v${version}/${name}`,
    signal,
    30 * 60_000,
  );
  if (!download.body) throw new Error("Empty DMG response");
  const file = await saveVerifiedDmg(
    release,
    download.body,
    Electron.app.getPath("downloads"),
    (percent) => input.progress(version, percent),
  );
  signal.throwIfAborted();
  const failure = await Electron.shell.openPath(file);
  if (failure) {
    Electron.shell.showItemInFolder(file);
    throw new Error(failure);
  }
  return "opened";
}
