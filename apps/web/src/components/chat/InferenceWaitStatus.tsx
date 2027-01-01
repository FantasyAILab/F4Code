import { useAtomValue } from "@effect/atom-react";
import type { ScopedThreadRef } from "@f4code/contracts";
import { formatThreadInferenceActivity } from "@f4code/client-runtime/state/inference-activity";
import { useMessages } from "gt-react";

import { threadInferenceActivityAtom } from "../../state/inference";

export function InferenceWaitStatus({
  threadRef,
  className,
}: {
  readonly threadRef: ScopedThreadRef;
  readonly className?: string;
}) {
  const messages = useMessages();
  const activity = useAtomValue(
    threadInferenceActivityAtom({
      environmentId: threadRef.environmentId,
      threadId: threadRef.threadId,
    }),
  );
  if (activity === null) return null;
  const status = formatThreadInferenceActivity(activity, messages);
  return (
    <span role="status" className={className}>
      {status}
    </span>
  );
}
