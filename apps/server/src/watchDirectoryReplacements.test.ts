import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as Queue from "effect/Queue";
import * as Stream from "effect/Stream";
import * as TestClock from "effect/testing/TestClock";

import { watchDirectoryIdentity } from "./watchDirectoryReplacements.ts";

it.effect("backs off stopped watches for an unchanged linked directory", () =>
  Effect.gen(function* () {
    let identity = "first";
    const events = yield* Queue.unbounded<"probe" | "refresh">();
    yield* watchDirectoryIdentity(
      Queue.offer(events, "probe").pipe(Effect.map(() => identity)),
      Stream.succeed(undefined),
      Effect.succeed(false),
      (contents) => contents,
    ).pipe(
      Stream.runForEach(() => Queue.offer(events, "refresh")),
      Effect.forkScoped,
    );
    // Each acquire stats too: the first, a retry after 1 tick, then after 2 more.
    assert.deepEqual(yield* Queue.takeN(events, 3), ["probe", "probe", "refresh"]);
    yield* TestClock.adjust("3 seconds");
    assert.deepEqual(yield* Queue.clear(events), [
      "probe",
      "probe",
      "refresh",
      "probe",
      "probe",
      "probe",
      "refresh",
    ]);

    identity = "second";
    yield* TestClock.adjust("1 second");
    assert.deepEqual(yield* Queue.clear(events), ["probe", "probe", "refresh"]);
  }),
);

it.effect("rebuilds when a probe sees a tree other than the one the watches were acquired on", () =>
  Effect.gen(function* () {
    // Probe A, acquire A, probe B, swap back and acquire A, then B returns for the next probe.
    const identities = ["a", "a", "b", "a", "b", "b"];
    const refreshes = yield* Queue.unbounded<void>();
    yield* watchDirectoryIdentity(
      Effect.sync(() => identities.shift() ?? "b"),
      Stream.concat(Stream.succeed(undefined), Stream.never),
      Effect.succeed(false),
      (contents) => contents,
    ).pipe(
      Stream.runForEach(() => Queue.offer(refreshes, undefined)),
      Effect.forkScoped,
    );
    yield* Queue.take(refreshes);
    yield* TestClock.adjust("2 seconds");
    assert.equal(yield* Queue.size(refreshes), 2);
    assert.deepEqual(identities, []);
  }),
);
