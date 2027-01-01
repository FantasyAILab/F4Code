import type { InferenceServerId, InferenceServerSnapshot, ThreadId } from "@f4code/contracts";
import { mFallback, msg } from "gt-i18n";
import type { MFunctionType } from "gt-i18n/types";

import {
  formatMeasuredSeconds,
  formatTokensPerSecond,
  inferenceServerSnapshotName,
} from "./inferencePresentation.ts";

/** A thread's request held in F4's gateway queue for a busy inference server. */
export interface ThreadInferenceWait {
  readonly serverId: InferenceServerId;
  readonly serverName: string;
  /** Requests the gateway will start before this one. */
  readonly ahead: number;
}

/** The thread's queued request closest to running, or null when none is waiting. */
export function threadInferenceWait(
  servers: ReadonlyArray<InferenceServerSnapshot> | null | undefined,
  threadId: ThreadId,
): ThreadInferenceWait | null {
  let best: ThreadInferenceWait | null = null;
  for (const server of servers ?? []) {
    for (const entry of server.gatewayQueue?.waiting ?? []) {
      if (entry.threadId !== threadId) continue;
      if (best === null || entry.position < best.ahead) {
        best = { serverId: server.id, serverName: server.displayName, ahead: entry.position };
      }
    }
  }
  return best;
}

export type ThreadInferenceActivity =
  | { readonly kind: "waiting"; readonly wait: ThreadInferenceWait }
  | {
      readonly kind: "active";
      readonly destination: string;
      readonly fallbackFrom: string | undefined;
      readonly ttftMs: number | undefined;
      readonly decodeTokensPerSecond: number | undefined;
    };

export function threadInferenceActivity(
  servers: ReadonlyArray<InferenceServerSnapshot> | null | undefined,
  threadId: ThreadId,
): ThreadInferenceActivity | null {
  for (const server of servers ?? []) {
    const request = server.gatewayQueue?.active.find(
      (entry) => entry.threadId === threadId && entry.purpose !== "background",
    );
    if (request) {
      return {
        kind: "active",
        destination: inferenceServerSnapshotName(servers, server.id),
        fallbackFrom:
          request.fallbackFrom === undefined
            ? undefined
            : inferenceServerSnapshotName(servers, request.fallbackFrom),
        ttftMs: request.ttftMs,
        decodeTokensPerSecond: request.decodeTokensPerSecond,
      };
    }
  }
  const wait = threadInferenceWait(servers, threadId);
  return wait === null ? null : { kind: "waiting", wait };
}

/** "Waiting for rtx · 2 ahead"; "next" once nothing is ahead. */
export function formatThreadInferenceWait(
  wait: ThreadInferenceWait,
  resolve: MFunctionType = mFallback,
): string {
  return wait.ahead === 0
    ? resolve(msg("Waiting for {server} · next", { server: wait.serverName }))
    : resolve(
        msg("Waiting for {server} · {count} ahead", { server: wait.serverName, count: wait.ahead }),
      );
}

export function formatThreadInferenceActivity(
  activity: ThreadInferenceActivity,
  resolve: MFunctionType = mFallback,
): string {
  if (activity.kind === "waiting") return formatThreadInferenceWait(activity.wait, resolve);
  return [
    `${activity.fallbackFrom ?? "F4"} → ${activity.destination}`,
    activity.ttftMs === undefined ? null : `TTFT ${formatMeasuredSeconds(activity.ttftMs)}`,
    activity.decodeTokensPerSecond === undefined
      ? null
      : formatTokensPerSecond(activity.decodeTokensPerSecond),
  ]
    .filter((part) => part !== null)
    .join(" · ");
}
