import { scopeThreadRef } from "@f4code/client-runtime/environment";
import { isAtomCommandInterrupted } from "@f4code/client-runtime/state/runtime";
import { ThreadId, type EnvironmentId, type RunId } from "@f4code/contracts";
import * as Haptics from "expo-haptics";
import { useGT } from "gt-react-native";
import { useRef, useState } from "react";
import * as Dialog from "../../components/ui/Dialog";
import { uuidv4 } from "../../lib/uuid";
import { threadEnvironment } from "../../state/threads";
import { useAtomCommand } from "../../state/use-atom-command";
import { useSelectWorkspaceDetail } from "../layout/workspace/useSelectWorkspaceDetail";
import { waitForThreadShell } from "./threadForkNavigation";

export function useForkFromResponse() {
  const gt = useGT();
  const inFlight = useRef(false);
  const forkFromRun = useAtomCommand(threadEnvironment.forkFromRun, "fork from response");
  const selectDetail = useSelectWorkspaceDetail();
  const [busy, setBusy] = useState(false);

  function fork({
    environmentId,
    sourceThreadId,
    sourceTitle,
    runId,
  }: {
    readonly environmentId: EnvironmentId;
    readonly sourceThreadId: ThreadId;
    readonly sourceTitle: string;
    readonly runId: RunId;
  }) {
    if (inFlight.current) return;
    inFlight.current = true;
    const targetThreadId = ThreadId.make(uuidv4());
    setBusy(true);
    void Haptics.selectionAsync();
    void forkFromRun({
      environmentId,
      input: {
        sourceThreadId,
        targetThreadId,
        runId,
        title: `${sourceTitle} fork`,
        creationSource: "mobile",
      },
    })
      .then(async (result) => {
        if (isAtomCommandInterrupted(result)) return;
        if (result._tag !== "Success") {
          Dialog.alert(
            gt("Could not confirm fork"),
            gt("Reconnect and check the thread list before trying again."),
          );
          return;
        }
        const targetThreadReady = await waitForThreadShell(
          scopeThreadRef(environmentId, targetThreadId),
        );
        if (!targetThreadReady) {
          Dialog.alert(
            gt("Fork created"),
            gt(
              "Its thread data did not reach this client. Reconnect and try opening it from the thread list.",
            ),
          );
          return;
        }
        selectDetail({
          name: "Thread",
          params: { environmentId, threadId: targetThreadId },
        });
      })
      .finally(() => {
        inFlight.current = false;
        setBusy(false);
      });
  }
  return { busy, fork };
}
