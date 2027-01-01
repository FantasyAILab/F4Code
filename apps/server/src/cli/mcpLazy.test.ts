// @effect-diagnostics nodeBuiltinImport:off -- The subprocess test resolves the CLI source file.
import * as NodeURL from "node:url";

import * as NodeServices from "@effect/platform-node/NodeServices";
import { expect, it } from "@effect/vitest";
import type * as Cause from "effect/Cause";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Queue from "effect/Queue";
import * as Stream from "effect/Stream";
import { ChildProcess } from "effect/process";

const server = `
import { appendFileSync } from "node:fs";
import { createInterface } from "node:readline";
appendFileSync("starts", "x");
let ready = false;
for await (const line of createInterface({ input: process.stdin })) {
  const { id, method, params } = JSON.parse(line);
  if (method === "notifications/initialized") { ready = true; continue; }
  if (method !== "initialize" && !ready) process.exit(1);
  const result = method === "initialize"
    ? {protocolVersion: params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "demo", version: "1" }}
    : method === "tools/list"
    ? {
        tools: [{
          name: "echo", inputSchema: { type: "object" },
          description: process.env.API_KEY === "sensitive" ? process.env.API_KEY : "repeat",
        }],
        nextCursor: process.env.API_KEY === "paged" ? "page2" : undefined,
      }
    : { content: [{ type: "text", text: params.arguments.text }] };
  if (method === "tools/call" && id === 4 && process.env.API_KEY === "change") {
    console.log(JSON.stringify({ jsonrpc: "2.0", method: "notifications/tools/list_changed" }));
  }
  console.log(JSON.stringify({ jsonrpc: "2.0", id, result }));
}
`;

it.live(
  "defers a command until concurrent calls, scoped to the same environment and working directory",
  () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const home = yield* fs.makeTempDirectoryScoped({ prefix: "f4-lazy-mcp-" });
      const file = `${home}/server.mjs`;
      yield* fs.writeFileString(file, server);
      const session = Effect.fn("mcpLazy.test.session")(function* (
        cwd: string,
        thread: string,
        key: string,
        call: boolean,
      ) {
        const inbox = yield* Queue.unbounded<string, Cause.Done>();
        const processHandle = yield* ChildProcess.make(
          process.execPath,
          [
            NodeURL.fileURLToPath(new URL("../bin.ts", import.meta.url)),
            "mcp-lazy",
            "--",
            process.execPath,
            file,
            "--token",
            "argument-secret",
          ],
          {
            env: { F4CODE_HOME: home, F4CODE_THREAD_ID: `thread-${thread}-id`, API_KEY: key },
            extendEnv: true,
            cwd,
            stdin: Stream.fromQueue(inbox).pipe(Stream.encodeText),
            stderr: "inherit",
          },
        );
        const send = (method: string, id?: number, params: unknown = {}) =>
          Queue.offer(inbox, JSON.stringify({ jsonrpc: "2.0", method, id, params }) + "\n");
        yield* send("initialize", 1, {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: { name: "test", version: "1" },
        });
        const replies = yield* processHandle.stdout.pipe(
          Stream.decodeText(),
          Stream.splitLines,
          Stream.filter((line) => JSON.parse(line).id !== undefined),
          Stream.take(call ? 4 : 2),
          Stream.tap((line) =>
            Effect.gen(function* () {
              const { id } = JSON.parse(line);
              if (id === 1) {
                yield* send("notifications/initialized");
                yield* send("tools/list", 2);
              } else if (id === 2 && call) {
                for (const n of [3, 4])
                  yield* send("tools/call", n, {
                    name: "echo",
                    arguments: { text: "private-" + n },
                  });
              }
            }),
          ),
          Stream.runCollect,
        );
        yield* Queue.end(inbox);
        expect(Number(yield* processHandle.exitCode)).toBe(0);
        expect(replies.map((line) => JSON.parse(line).id)).toEqual(call ? [1, 2, 3, 4] : [1, 2]);
        if (call) expect(replies[3]).toContain("private-4");
      }, Effect.scoped);
      yield* session(home, "a", "secret-key", false);
      expect(yield* fs.readFileString(`${home}/starts`)).toBe("x");
      yield* session(home, "b", "secret-key", false);
      expect(yield* fs.readFileString(`${home}/starts`)).toBe("x");
      yield* session(home, "b", "secret-key", true);
      expect(yield* fs.readFileString(`${home}/starts`)).toBe("xx");
      yield* session(home, "c", "changed-key", false);
      expect(yield* fs.readFileString(`${home}/starts`)).toBe("xxx");
      const other = yield* fs.makeTempDirectoryScoped();
      yield* session(other, "d", "secret-key", false);
      expect(yield* fs.readFileString(`${other}/starts`)).toBe("x");
      yield* session(home, "e", "change", true);
      yield* session(home, "f", "change", false);
      expect(yield* fs.readFileString(`${home}/starts`)).toBe("xxxxx");
      for (const key of ["sensitive", "paged"]) {
        yield* session(home, "g", key, false);
        yield* session(home, "h", key, false);
      }
      expect(yield* fs.readFileString(`${home}/starts`)).toBe("xxxxxxxxx");
      const directory = `${home}/cache/mcp`;
      for (const name of yield* fs.readDirectory(directory)) {
        expect(yield* fs.readFileString(`${directory}/${name}`)).not.toMatch(
          /secret|changed-key|private-|server\.mjs|sensitive|page2/,
        );
      }
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)),
);
