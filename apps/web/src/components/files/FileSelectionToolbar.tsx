import { COMPOSER_CONTEXT_REVIEW_DIFF_MAX_CHARS } from "@f4code/contracts";
import { useGT } from "gt-react";
import { QuoteIcon } from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import { Button } from "~/components/ui/button";
import {
  observeSelectionActions,
  resolveSelectionActionPosition,
  type SelectionActionPoint,
} from "~/lib/selectionActions";
import type { FileQuote } from "./sourceSelection";

export function FileSelectionToolbar(props: {
  surface: RefObject<HTMLDivElement | null>;
  text: string;
  readSelection: (root: ShadowRoot) => FileQuote | null;
  onQuote: (quote: FileQuote) => void;
}) {
  const gt = useGT();
  const button = useRef<HTMLButtonElement>(null);
  const [selection, setSelection] = useState<{
    quote: FileQuote;
    position: SelectionActionPoint;
    source: string;
  } | null>(null);
  const readSelection = useEffectEvent((root: ShadowRoot) => props.readSelection(root));
  // oxlint-disable-next-line f4code/no-unreasoned-state-sync -- Pierre's editor and the read-only shadow DOM own the active selection
  useEffect(() => {
    const element = props.surface.current;
    if (!element) return;
    const actions = observeSelectionActions({
      element,
      immediateMultiClick: true,
      getActionElement: () => button.current,
      onDismiss: () => setSelection(null),
      onSelection: (pointer) => {
        const container = element.querySelector("diffs-container");
        const viewport = container?.closest(".file-preview-virtualizer");
        const root = container?.shadowRoot;
        const quote = root && readSelection(root);
        if (!viewport || !root || !quote || !quote.selectedText.trim()) {
          setSelection(null);
          return;
        }
        const bounds = viewport.getBoundingClientRect();
        if (!bounds.width || !bounds.height) {
          setSelection(null);
          return;
        }
        const anchor = pointer
          ? null
          : (root.querySelector("[data-selection-range]") ??
            root.querySelector(`[data-line="${quote.endLine}"]`));
        const position = resolveSelectionActionPosition({
          bounds,
          pointer: pointer && { x: pointer.x, y: pointer.y + 8 },
          selectionRect: anchor?.getBoundingClientRect() ?? null,
          viewport: { width: window.innerWidth, height: window.innerHeight },
        });
        setSelection({ quote, position, source: props.text });
      },
    });
    const changed = () => {
      if (
        document.activeElement === document.body ||
        element.contains(document.activeElement) ||
        button.current
      ) {
        actions.selectionChanged();
      }
    };
    document.addEventListener("selectionchange", changed);
    element.addEventListener("keyup", changed);
    return () => {
      document.removeEventListener("selectionchange", changed);
      element.removeEventListener("keyup", changed);
      actions.dispose();
    };
  }, [props.surface, props.text]);

  // oxlint-disable-next-line f4code/no-unreasoned-state-sync -- clamp the measured button to the visible viewport
  useLayoutEffect(() => {
    const action = button.current;
    if (!action || !selection) return;
    action.style.left = `${Math.max(8, Math.min(selection.position.x, window.innerWidth - action.offsetWidth - 8))}px`;
    action.style.top = `${Math.max(8, Math.min(selection.position.y, window.innerHeight - action.offsetHeight - 8))}px`;
  }, [selection]);

  if (!selection || selection.source !== props.text) return null;
  const tooLong = selection.quote.selectedText.length > COMPOSER_CONTEXT_REVIEW_DIFF_MAX_CHARS;
  return createPortal(
    <Button
      ref={button}
      type="button"
      size="xs"
      variant="glass"
      className="fixed z-50 max-w-[calc(100vw-1rem)]"
      disabled={tooLong}
      aria-label={tooLong ? gt("Selection is too long to cite") : gt("Add to chat")}
      onPointerDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      onClick={() => {
        setSelection(null);
        document.getSelection()?.removeAllRanges();
        props.onQuote(selection.quote);
      }}
    >
      <QuoteIcon aria-hidden="true" className="size-3.5" />
      {tooLong ? gt("Shorten selection") : gt("Add to chat")}
    </Button>,
    document.body,
  );
}
