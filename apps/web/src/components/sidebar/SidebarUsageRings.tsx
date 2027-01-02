import { useAtomValue } from "@effect/atom-react";
import type { ProviderDriverKind } from "@f4code/contracts";
import {
  collectHttpQuotaSources,
  collectLimitAccounts,
  collectLimitPools,
  displayLimitWindows,
  remainingPercent,
  type LimitPresentations,
} from "@f4code/shared/usageLimits";
import { cursorUsageWindowDetails, formatResetsIn } from "@f4code/shared/usageLimitsCopy";
import { useGT, useMessages } from "gt-react";

import { useNowMinute } from "../../hooks/useNowMinute";
import { environmentPresentations } from "../../state/presentation";
import { ProviderInstanceIcon } from "../chat/ProviderInstanceIcon";
import { providerClients } from "../settings/providerDriverMeta";
import { Popover, PopoverPopup, PopoverTrigger } from "../ui/popover";
import { SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar";

export function SidebarUsageRings() {
  const presentations = useAtomValue(environmentPresentations.presentationsWithProvidersAtom);
  const minute = useNowMinute();
  return <UsageRings presentations={presentations} now={Date.parse(minute + ":00Z")} />;
}

function UsageRing({
  driver,
  label,
  left,
}: {
  driver: ProviderDriverKind | undefined;
  label: string;
  left: number;
}) {
  return (
    <span className="relative grid size-6 shrink-0 place-items-center" aria-hidden>
      <svg
        viewBox="0 0 24 24"
        className="absolute inset-0 size-full -rotate-90"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="11" className="opacity-15" />
        {left > 0 && (
          <circle
            cx="12"
            cy="12"
            r="11"
            pathLength="100"
            strokeDasharray={`${left} 100`}
            strokeLinecap="round"
          />
        )}
      </svg>
      {driver ? (
        <ProviderInstanceIcon
          driverKind={driver}
          displayName={label}
          indicatorBackground="var(--sidebar)"
          className="size-3.5"
          iconClassName="size-3.5 opacity-75"
        />
      ) : (
        <span className="text-xs">{label.slice(0, 1)}</span>
      )}
    </span>
  );
}

export function UsageRings({
  presentations,
  now,
}: {
  presentations: LimitPresentations;
  now: number;
}) {
  const gt = useGT();
  const m = useMessages();
  const groups = [
    ...collectLimitPools(collectLimitAccounts(presentations), now).map((pool) => ({
      key: pool.driver,
      driver: pool.driver,
      label: providerClients.get(pool.driver)?.label ?? String(pool.driver),
      rows: displayLimitWindows(pool).map((window) => ({
        key: window.kind + ":" + window.id,
        label:
          (pool.driver === "cursor" ? cursorUsageWindowDetails(window.id, pool, m)?.label : null) ??
          window.label,
        left: window.remainingPercent,
        reset: window.resets.find((reset) => reset.at > now)?.member.window,
      })),
    })),
    ...collectHttpQuotaSources(presentations).map((source) => ({
      key: source.key,
      driver: undefined,
      label: source.label,
      rows:
        source.quotaAccounts?.flatMap((account) =>
          account.windows.map((window) => ({
            key: account.id + ":" + window.id,
            label: account.label + " · " + window.label,
            left: remainingPercent(window),
            reset: window,
          })),
        ) ?? [],
    })),
  ]
    .filter((group) => group.rows.length > 0)
    .map((group) => ({
      ...group,
      left: Math.min(...group.rows.map((row) => row.left)),
    }));
  if (!groups.length) return null;
  return (
    <SidebarMenuItem className="min-w-0 flex-1">
      <Popover>
        <PopoverTrigger
          openOnHover
          aria-label={gt("Usage limits")}
          render={<SidebarMenuButton size="icon" className="w-fit max-w-full" />}
        >
          <span className="flex h-8 flex-wrap items-center gap-2 overflow-hidden px-1 text-muted-foreground">
            {groups.slice(0, 4).map((group) => (
              <span key={group.key} className="flex h-8 items-center">
                <UsageRing driver={group.driver} label={group.label} left={group.left} />
              </span>
            ))}
            {groups.length > 4 && <span className="text-xs">+{groups.length - 4}</span>}
          </span>
        </PopoverTrigger>
        <PopoverPopup side="top" width="sm" aria-label={gt("Usage limits")}>
          <div className="space-y-3 wrap-anywhere">
            {groups.map((group) => (
              <section key={group.key} className="space-y-1.5">
                <h3 className="flex items-center gap-2 text-sm font-medium">
                  <UsageRing driver={group.driver} label={group.label} left={group.left} />
                  {group.label}
                </h3>
                {group.rows.map((row) => (
                  <div
                    key={row.key}
                    className="flex items-baseline justify-between gap-2 text-xs tabular-nums"
                  >
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="ml-auto shrink-0 font-medium">
                      {gt("{left}% left", { left: row.left })}
                    </span>
                    {row.reset && (
                      <span className="shrink-0 text-muted-foreground">
                        {formatResetsIn(row.reset, now, m, "refill")}
                      </span>
                    )}
                  </div>
                ))}
              </section>
            ))}
          </div>
        </PopoverPopup>
      </Popover>
    </SidebarMenuItem>
  );
}
