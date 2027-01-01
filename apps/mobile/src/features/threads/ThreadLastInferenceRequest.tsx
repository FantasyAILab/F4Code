import { useAtomValue } from "@effect/atom-react";
import type { EnvironmentId, ThreadId } from "@f4code/contracts";
import { formatThreadInferenceActivity } from "@f4code/client-runtime/state/inference-activity";
import {
  formatLastInferenceRequestMeasures,
  formatLastRequestServer,
  inferenceServerSnapshotName,
  lastRequestObservations,
} from "@f4code/client-runtime/state/inference-presentation";
import * as AsyncResult from "effect/reactivity/AsyncResult";
import { useGT, useMessages } from "gt-react-native";
import { View } from "react-native";

import { AppText as Text } from "../../components/ui/AppText";
import { inferenceAtoms, serverEnvironment } from "../../state/server";

interface ThreadKey {
  readonly environmentId: EnvironmentId;
  readonly threadId: ThreadId;
}

/** Measured numbers for the thread's latest request through F4's gateway, read when the sheet opens. */
export function ThreadLastInferenceRequest(props: ThreadKey) {
  const hasServers = useAtomValue(inferenceAtoms.hasInferenceServersAtom(props.environmentId));
  const canRead = useAtomValue(
    serverEnvironment.getThreadInferenceRequest.permissionAtom(props.environmentId),
  );
  return hasServers && canRead ? <Request {...props} /> : null;
}

function Request(props: ThreadKey) {
  const gt = useGT();
  const messages = useMessages();
  const activity = useAtomValue(inferenceAtoms.threadInferenceActivityAtom(props));
  if (activity === null) return <LastRequest {...props} />;
  return (
    <>
      <Text className="px-5 pb-2 pt-2 text-sm font-f4-medium text-foreground-muted">
        {gt("Current request")}
      </Text>
      <View className="mx-4 mb-3 rounded-2xl bg-grouped-card px-4 py-3">
        <Text className="text-sm tabular-nums text-foreground">
          {formatThreadInferenceActivity(activity, messages)}
        </Text>
      </View>
    </>
  );
}

function LastRequest(props: ThreadKey) {
  const gt = useGT();
  const result = useAtomValue(inferenceAtoms.threadInferenceRequestAtom(props));
  const servers = useAtomValue(serverEnvironment.inferenceServersValueAtom(props.environmentId));
  const last = AsyncResult.getOrElse(result, () => null)?.last ?? null;
  if (last === null) return null;
  return (
    <>
      <Text className="px-5 pb-2 pt-2 text-sm font-f4-medium text-foreground-muted">
        {gt("Last request")}
      </Text>
      <View className="mx-4 mb-3 gap-1 rounded-2xl bg-grouped-card px-4 py-3">
        <Text className="text-sm tabular-nums text-foreground">
          {formatLastInferenceRequestMeasures(last)}
        </Text>
        <Text className="text-sm text-foreground-muted">
          {`${last.model} · ${formatLastRequestServer(last, (id) =>
            inferenceServerSnapshotName(servers, id),
          )}`}
        </Text>
        {lastRequestObservations(last).map((observation) => (
          <Text key={observation} className="text-sm text-foreground-muted">
            {observation}
          </Text>
        ))}
        <Text className="text-xs text-foreground-muted">{gt("Measured by F4's gateway")}</Text>
      </View>
    </>
  );
}
