import { useGT } from "gt-react";
import type { EnvironmentId, InferenceStopReason, ThreadId } from "@f4code/contracts";
import type { ThreadRunSummary } from "@f4code/client-runtime/state/models";
import { useAtomValue } from "@effect/atom-react";
import * as AsyncResult from "effect/reactivity/AsyncResult";
import { Atom } from "effect/reactivity";
import { OctagonPauseIcon } from "lucide-react";

import { threadInferenceStopAtom } from "../../state/inference";
import { Button } from "../ui/button";
import type { ComposerBannerStackItem } from "./ComposerBannerStack";

const NO_STOP = Atom.make(AsyncResult.initial<{ readonly stop: null }>());

// A run that is still going may yet recover; the notice waits for it to end.
const SETTLED_RUN: ReadonlySet<ThreadRunSummary["status"]> = new Set([
  "completed",
  "interrupted",
  "failed",
  "cancelled",
]);

/** After F4's gateway stopped a runaway reply in the thread's latest run: why, and what next. */
export function useInferenceStopBannerItem(
  environmentId: EnvironmentId,
  threadId: ThreadId | undefined,
  latestRun: ThreadRunSummary | null | undefined,
  onContinue: () => void,
  onChooseModel: () => void,
): ComposerBannerStackItem | null {
  const gt = useGT();
  const runKey = latestRun ? `${latestRun.runId}:${latestRun.status}` : "none";
  const result = useAtomValue(
    threadId === undefined || latestRun == null
      ? NO_STOP
      : threadInferenceStopAtom({ environmentId, threadId, runKey }),
  );
  const stop = AsyncResult.getOrElse(result, () => null)?.stop ?? null;
  if (
    stop === null ||
    latestRun == null ||
    latestRun.startedAt === null ||
    !SETTLED_RUN.has(latestRun.status) ||
    Date.parse(stop.at) < Date.parse(latestRun.startedAt)
  ) {
    return null;
  }
  const { model, serverId } = stop;
  const info = {
    loop: {
      title: gt("Stopped a looping reply"),
      description: gt(
        "{model} on {serverId} kept repeating the same text, so F4code stopped it and freed the server.",
        { model, serverId },
      ),
    },
    "reasoning-limit": {
      title: gt("Stopped a reply that only reasoned"),
      description: gt(
        "{model} on {serverId} reasoned at length without answering, so F4code stopped it and freed the server.",
        { model, serverId },
      ),
    },
    idle: {
      title: gt("Stopped a reply that went silent"),
      description: gt(
        "{model} on {serverId} stopped sending anything, so F4code stopped it and freed the server.",
        { model, serverId },
      ),
    },
  } satisfies Record<InferenceStopReason, { title: string; description: string }>;
  return {
    id: `inference-stop:${latestRun.runId}`,
    group: "attention",
    variant: "warning",
    icon: <OctagonPauseIcon />,
    ...info[stop.reason],
    actions: (
      <>
        <Button size="xs" variant="ghost" onClick={onContinue}>
          {gt("Continue")}
        </Button>
        <Button size="xs" variant="ghost" onClick={onChooseModel}>
          {gt("Choose model")}
        </Button>
      </>
    ),
  };
}
