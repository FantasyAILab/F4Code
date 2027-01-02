// @effect-diagnostics nodeBuiltinImport:off -- Verify the native downloader against real temporary files and an independently computed digest.
import * as HostProcess from "@f4code/shared/HostProcess";
import * as NodeCrypto from "node:crypto";
import * as NodeFSP from "node:fs/promises";
import * as NodeOS from "node:os";
import * as NodePath from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { checkGitHubDmg, selectDmgRelease } from "./GitHubDmg.ts";

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  showMessageBox: vi.fn(),
  openPath: vi.fn(),
  getPath: vi.fn(),
}));
vi.mock("electron", () => ({ net: mocks, dialog: mocks, shell: mocks, app: mocks }));

const data = "disk image";
const asset = {
  name: "F4-Code-0.10.0-arm64.dmg",
  size: data.length,
  digest: "sha256:" + NodeCrypto.createHash("sha256").update(data).digest("hex"),
};
const raw = {
  tag_name: "v0.10.0",
  body: "Improved startup",
  draft: false,
  prerelease: false,
  assets: [asset],
};
let directory: string;
const check = (manual = false) =>
  checkGitHubDmg({
    repository: "example/app",
    current: "0.9.9",
    stateDir: directory,
    manual,
    signal: new AbortController().signal,
    progress: async () => {},
  });

describe("GitHub DMG updates", () => {
  beforeEach(async () => {
    vi.resetAllMocks();
    directory = await NodeFSP.mkdtemp(NodePath.join(NodeOS.tmpdir(), "f4-dmg-test-"));
    mocks.getPath.mockReturnValue(directory);
    mocks.fetch.mockImplementation(async () => Response.json(raw));
  });
  afterEach(async () => NodeFSP.rm(directory, { force: true, recursive: true }));

  it("requires a newer stable version and matching digest-bearing Apple silicon asset", () => {
    expect(selectDmgRelease(raw, "0.10.0")).toBeNull();
    expect(selectDmgRelease(raw, "1.0.0")).toBeNull();
    expect(selectDmgRelease({ ...raw, prerelease: true }, "0.9.9")).toBeNull();
    expect(selectDmgRelease({ ...raw, draft: true }, "0.9.9")).toBeNull();
    for (const bad of [
      { ...asset, name: "F4-Code-0.10.0-x64.dmg" },
      { ...asset, digest: null },
    ]) {
      expect(() => selectDmgRelease({ ...raw, assets: [bad] }, "0.9.9")).toThrow();
    }
  });

  it("reminds later, persists a skip for just one version, and still checks manually", async () => {
    mocks.showMessageBox
      .mockResolvedValueOnce({ response: 1 })
      .mockResolvedValueOnce({ response: 2 })
      .mockResolvedValue({ response: 1 });
    await check();
    await check();
    await check();
    expect(mocks.showMessageBox).toHaveBeenCalledTimes(2);
    await check(true);
    expect(mocks.showMessageBox).toHaveBeenCalledTimes(3);
    mocks.fetch.mockResolvedValueOnce(
      Response.json({
        ...raw,
        tag_name: "v0.10.1",
        assets: [{ ...asset, name: "F4-Code-0.10.1-arm64.dmg" }],
      }),
    );
    await check();
    expect(mocks.showMessageBox).toHaveBeenCalledTimes(4);
    expect(mocks.openPath).not.toHaveBeenCalled();
  });

  it.runIf(HostProcess.Platform.defaultValue() === "darwin")(
    "opens only the verified disk image and shows the release notes",
    async () => {
      mocks.showMessageBox.mockResolvedValue({ response: 0 });
      mocks.openPath.mockResolvedValue("");
      mocks.fetch
        .mockResolvedValueOnce(Response.json(raw))
        .mockResolvedValueOnce(new Response(data));
      expect(await check()).toBe("opened");
      expect(mocks.showMessageBox.mock.calls[0]?.[0].detail).toContain(raw.body);
      expect(mocks.fetch.mock.calls[1]?.[0]).toBe(
        "https://github.com/example/app/releases/download/v0.10.0/" + asset.name,
      );
      const file = mocks.openPath.mock.calls[0]?.[0];
      expect(NodePath.basename(file)).toBe(asset.name);
      expect(await NodeFSP.readFile(file, "utf8")).toBe(data);
    },
  );

  it.each(["short", "wrong data", "disk image extra"])(
    "removes invalid bytes without opening them (%s)",
    async (bytes) => {
      mocks.showMessageBox.mockResolvedValue({ response: 0 });
      mocks.fetch
        .mockResolvedValueOnce(Response.json(raw))
        .mockResolvedValueOnce(new Response(bytes));
      await expect(check()).rejects.toThrow();
      expect(mocks.openPath).not.toHaveBeenCalled();
      expect(await NodeFSP.readdir(directory)).toEqual([]);
    },
  );
});
