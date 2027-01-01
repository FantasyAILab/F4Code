import { InferenceServerId, ThreadId, type InferenceServerSnapshot } from "@f4code/contracts";
import { describe, expect, it } from "vite-plus/test";

import {
  formatThreadInferenceActivity,
  formatThreadInferenceWait,
  threadInferenceActivity,
  threadInferenceWait,
} from "./inferenceActivity.ts";

const thread = ThreadId.make("thread-1");
const other = ThreadId.make("thread-2");

function server(
  id: string,
  waiting: NonNullable<InferenceServerSnapshot["gatewayQueue"]>["waiting"],
): InferenceServerSnapshot {
  return {
    id: InferenceServerId.make(id),
    displayName: id,
    baseUrl: `http://${id}:8888/v1`,
    enabled: true,
    status: "ready",
    checkedAt: null,
    models: [],
    gatewayQueue: { capacity: 1, active: [], waiting },
  };
}

describe("threadInferenceWait", () => {
  it("finds the thread's queued request and ignores other threads and background work", () => {
    const servers = [
      server("rtx", [
        { threadId: other, purpose: "interactive", position: 0 },
        { purpose: "background", position: 1 },
        { threadId: thread, purpose: "interactive", position: 2 },
      ]),
    ];
    expect(threadInferenceWait(servers, thread)).toEqual({
      serverId: "rtx",
      serverName: "rtx",
      ahead: 2,
    });
    expect(threadInferenceWait(servers, ThreadId.make("thread-3"))).toBeNull();
    expect(threadInferenceWait(null, thread)).toBeNull();
  });

  it("reports the request closest to running when the thread waits on several servers", () => {
    const servers = [
      server("rtx", [{ threadId: thread, purpose: "interactive", position: 3 }]),
      server("spark", [{ threadId: thread, purpose: "interactive", position: 1 }]),
    ];
    expect(threadInferenceWait(servers, thread)?.serverName).toBe("spark");
  });
});

describe("threadInferenceActivity", () => {
  it("shows the destination and measured values for the active thread after fallback", () => {
    const origin = server("rtx", []);
    const target = server("spark", [{ threadId: other, purpose: "interactive", position: 0 }]);
    const servers = [
      { ...origin, displayName: "Studio" },
      {
        ...target,
        displayName: "GPU",
        gatewayQueue: {
          capacity: 1,
          waiting: target.gatewayQueue!.waiting,
          active: [
            {
              threadId: thread,
              purpose: "interactive" as const,
              fallbackFrom: origin.id,
              ttftMs: 1200,
              decodeTokensPerSecond: 32.5,
            },
          ],
        },
      },
    ];
    expect(formatThreadInferenceActivity(threadInferenceActivity(servers, thread)!)).toBe(
      "Studio → GPU · TTFT 1.2 s · 33 tok/s",
    );
    expect(formatThreadInferenceActivity(threadInferenceActivity(servers, other)!)).toBe(
      "Waiting for GPU · next",
    );
    expect(threadInferenceActivity([origin, server("spark", [])], thread)).toBeNull();
  });

  it("omits unavailable metrics and keeps identical server labels distinguishable", () => {
    const target = server("spark", []);
    const activity = threadInferenceActivity(
      [
        { ...server("rtx", []), displayName: "GPU" },
        {
          ...target,
          displayName: "GPU",
          gatewayQueue: {
            capacity: 2,
            waiting: [],
            active: [
              { threadId: other, purpose: "interactive", ttftMs: 300 },
              { threadId: thread, purpose: "scheduled" },
            ],
          },
        },
      ],
      thread,
    );
    expect(formatThreadInferenceActivity(activity!)).toBe("F4 → GPU (spark)");
  });
});

describe("formatThreadInferenceWait", () => {
  it("says how many requests are ahead, or next when none are", () => {
    const wait = { serverId: InferenceServerId.make("rtx"), serverName: "rtx", ahead: 2 };
    expect(formatThreadInferenceWait(wait)).toBe("Waiting for rtx · 2 ahead");
    expect(formatThreadInferenceWait({ ...wait, ahead: 0 })).toBe("Waiting for rtx · next");
  });
});
