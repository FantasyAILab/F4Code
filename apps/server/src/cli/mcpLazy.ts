import * as HostProcess from "@f4code/shared/HostProcess";
import * as Clock from "effect/Clock";
import * as Console from "effect/Console";
import * as Deferred from "effect/Deferred";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Option from "effect/Option";
import * as Path from "effect/Path";
import * as Predicate from "effect/Predicate";
import * as Queue from "effect/Queue";
import * as Schema from "effect/Schema";
import * as Stdio from "effect/Stdio";
import * as Stream from "effect/Stream";
import { Argument, Command } from "effect/cli";
import * as Digest from "effect/crypto/Digest";
import { ChildProcess } from "effect/process";

const parse = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown)),
);
const encode = Schema.encodeUnknownSync(Schema.fromJsonString(Schema.Unknown));
const maxAge = 15 * 60_000;
const maxBytes = 512 * 1024;

function isToolServer(result: unknown) {
  return (
    Predicate.isReadonlyObject(result) &&
    typeof result.protocolVersion === "string" &&
    result._meta === undefined &&
    Predicate.isReadonlyObject(result.serverInfo) &&
    Predicate.isReadonlyObject(result.capabilities) &&
    Object.keys(result.capabilities).every((key) => key === "tools") &&
    Predicate.isReadonlyObject(result.capabilities.tools)
  );
}

function isCompleteList(result: unknown) {
  return (
    Predicate.isReadonlyObject(result) &&
    result._meta === undefined &&
    !result.nextCursor &&
    Array.isArray(result.tools) &&
    result.tools.length > 0
  );
}

const openCatalog = Effect.fn("McpLazy.openCatalog")(function* (
  argv: readonly string[],
  initialize: unknown,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const digest = yield* Digest.Digest;
  const env = yield* HostProcess.Environment;
  const cwd = yield* HostProcess.WorkingDirectory;
  const home =
    env.F4CODE_HOME && path.isAbsolute(env.F4CODE_HOME)
      ? env.F4CODE_HOME
      : path.join(yield* HostProcess.HomeDirectory, ".f4");
  const directory = path.join(home, "cache", "mcp");
  // Different threads may share discovery, never a live process or a tool result.
  const variables = Object.keys(env)
    .filter((key) => key !== "F4CODE_THREAD_ID")
    .sort()
    .map((key) => [key, env[key]]);
  const key = yield* digest.digestHex(
    Digest.sha256,
    new TextEncoder().encode(encode([cwd, argv, initialize, variables])),
  );
  const file = path.join(directory, key);
  const forget = fs.remove(file, { force: true }).pipe(Effect.ignore);
  const saved = yield* fs.stat(file).pipe(
    Effect.flatMap((s) =>
      Number(s.size) <= maxBytes ? fs.readFileString(file) : Effect.succeed(""),
    ),
    Effect.map(parse),
    Effect.orElseSucceed(() => Option.none()),
  );
  const now = yield* Clock.currentTimeMillis;
  const cached = Option.getOrUndefined(saved);
  const catalog =
    cached &&
    typeof cached.time === "number" &&
    cached.time <= now &&
    now - cached.time < maxAge &&
    isToolServer(cached.handshake) &&
    isCompleteList(cached.list)
      ? cached
      : undefined;
  const save = Effect.fn("McpLazy.save")(
    function* (handshake: unknown, list: unknown) {
      const text = encode({ time: yield* Clock.currentTimeMillis, handshake, list });
      const secrets = [
        ...argv
          .slice(1)
          .map((value) =>
            value.replace(/^--?[^=]+=/, "").replace(/^(?:Authorization:\s*)?Bearer\s+/i, ""),
          ),
        ...Object.entries(env).flatMap(([name, value]) =>
          value &&
          /TOKEN|KEY|PASS|AUTH|SECRET|CREDENTIAL|DSN|DATABASE_URL|F4CODE_THREAD_ID/i.test(name)
            ? [value.replace(/^Bearer\s+/i, "")]
            : [],
        ),
      ];
      if (
        Buffer.byteLength(text) > maxBytes ||
        /\bBearer\s+\S+|:\/\/[^/\s]+@/i.test(text) ||
        secrets.some((value) => value && text.includes(encode(value).slice(1, -1)))
      )
        return yield* forget;
      yield* fs.makeDirectory(directory, { recursive: true, mode: 0o700 });
      const tmp = yield* fs.makeTempFileScoped({ directory });
      yield* fs.chmod(tmp, 0o600);
      yield* fs.writeFileString(tmp, text);
      yield* fs.rename(tmp, file);
    },
    Effect.scoped,
    (effect) => Effect.ignore(effect),
  );
  return { catalog, save, forget };
});

export class McpLazyError extends Schema.TaggedError<McpLazyError>()("McpLazyError", {}) {
  override get message(): string {
    return "MCP command failed. Check its configuration and restart the session.";
  }
}

const relay = Effect.fn("McpLazy.relay")(
  function* (argv: readonly [string, ...string[]]) {
    const stdio = yield* Stdio.Stdio;
    const stopped = yield* Deferred.make<void, string>();
    const ready = yield* Deferred.make<void>();
    const inbox = yield* Queue.bounded<string>(16);
    const send = (line: string) => Queue.offer(inbox, line + "\n");
    const reply = (line: string) =>
      Stream.run(Stream.make(line + "\n"), stdio.stdout({ endOnDone: false }));
    let started = false;
    let cache: Effect.Success<ReturnType<typeof openCatalog>> | undefined;
    let initialize: { id: unknown; line: string } | undefined;
    let initialized: string | undefined;
    let tools: { id: unknown; line: string } | undefined;
    let handshake: unknown;
    let replay: "initialize" | "tools/list" | undefined;

    const receive = Effect.fnUntraced(function* (line: string) {
      const response = Option.getOrUndefined(parse(line));
      if (cache && response) {
        if (response.method === "notifications/tools/list_changed") {
          yield* cache.forget;
          if (replay) return yield* Effect.fail("MCP tools changed. Restart the session.");
          cache = undefined;
        } else if (response.id !== undefined && !response.method) {
          if (initialize && response.id === initialize.id) {
            handshake = response.result;
            initialize = undefined;
            if (replay === "initialize") {
              if (
                !isToolServer(handshake) ||
                encode(handshake) !== encode(cache.catalog?.handshake)
              ) {
                yield* cache.forget;
                return yield* Effect.fail("MCP initialization changed. Restart the session.");
              }
              if (initialized) yield* send(initialized);
              if (tools) {
                replay = "tools/list";
                yield* send(tools.line);
              } else {
                replay = undefined;
                yield* Deferred.succeed(ready, undefined);
              }
              return;
            }
          } else if (tools && response.id === tools.id) {
            tools = undefined;
            if (isToolServer(handshake) && isCompleteList(response.result)) {
              yield* cache.save(handshake, response.result);
            } else yield* cache.forget;
            if (replay === "tools/list") {
              if (
                !isCompleteList(response.result) ||
                encode(response.result) !== encode(cache.catalog?.list)
              ) {
                return yield* Effect.fail("MCP tools changed. Restart the session.");
              }
              replay = undefined;
              yield* Deferred.succeed(ready, undefined);
              return;
            }
          }
        }
      }
      yield* reply(line);
    });
    const start = Effect.gen(function* () {
      const child = yield* ChildProcess.make(argv[0], argv.slice(1), {
        stdin: Stream.fromQueue(inbox).pipe(Stream.encodeText),
        stderr: "inherit",
        forceKillAfter: "2 seconds",
      });
      started = true;
      yield* child.stdout.pipe(
        Stream.decodeText(),
        Stream.splitLines,
        Stream.runForEach(receive),
        Effect.mapError(() => "MCP server connection failed."),
        Deferred.into(stopped),
        Effect.forkScoped,
      );
      if (cache?.catalog && initialize) {
        // Hold the first call until this process confirms the catalog shown to the agent.
        replay = "initialize";
        yield* send(initialize.line);
        yield* Deferred.await(ready).pipe(Effect.timeout("30 seconds"));
      }
    });

    const forward = Effect.fnUntraced(function* (line: string) {
      const request = Option.getOrUndefined(parse(line));
      if (!started && !initialize && request?.method === "initialize" && request.id !== undefined) {
        initialize = { id: request.id, line };
        cache = yield* openCatalog(argv, request.params);
        if (cache.catalog)
          return yield* reply(
            encode({ jsonrpc: "2.0", id: request.id, result: cache.catalog.handshake }),
          );
      } else if (!started && cache?.catalog && request?.method === "notifications/initialized") {
        initialized = line;
        return;
      } else if (
        !started &&
        cache?.catalog &&
        request?.method === "ping" &&
        request.id !== undefined
      ) {
        return yield* reply(encode({ jsonrpc: "2.0", id: request.id, result: {} }));
      } else if (
        cache &&
        request?.method === "tools/list" &&
        request.id !== undefined &&
        (!request.params ||
          (Predicate.isReadonlyObject(request.params) && Object.keys(request.params).length === 0))
      ) {
        tools = { id: request.id, line };
        if (!started && cache.catalog)
          return yield* reply(
            encode({ jsonrpc: "2.0", id: request.id, result: cache.catalog.list }),
          );
      }
      if (!started) yield* start;
      yield* send(line);
    });
    yield* stdio.stdin.pipe(
      Stream.decodeText(),
      Stream.splitLines,
      Stream.runForEach(forward),
      Effect.raceFirst(Deferred.await(stopped)),
    );
  },
  Effect.scoped,
  Effect.mapError(() => new McpLazyError()),
  (effect) => Effect.tapError(effect, (error) => Console.error(error.message)),
);

export const mcpLazyCommand = Command.make("mcp-lazy", {
  executable: Argument.String("command"),
  args: Argument.String("args").pipe(Argument.variadic()),
}).pipe(
  Command.withDescription(
    "Start a stdio MCP tool server on demand. Supply -- followed by the executable and arguments.",
  ),
  Command.withHandler(({ executable, args }) => relay([executable, ...args])),
);
