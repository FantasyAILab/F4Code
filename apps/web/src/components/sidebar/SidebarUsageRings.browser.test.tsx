import {
  EnvironmentId,
  ProviderDriverKind,
  ProviderInstanceId,
  type ServerProvider,
} from "@f4code/contracts";
import { expect, it } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import "~/index.css";
import { render } from "../../../test/render";
import { SettingsIcon, ChartNoAxesColumnIcon, RefreshCwIcon } from "lucide-react";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from "../ui/sidebar";
import { UsageRings } from "./SidebarUsageRings";

const checkedAt = "2026-10-25T16:00:00.000Z";
function provider(driver: string, windows: Record<string, number>): ServerProvider {
  return {
    instanceId: ProviderInstanceId.make(driver),
    driver: ProviderDriverKind.make(driver),
    enabled: true,
    installed: true,
    version: "1",
    status: "ready",
    auth: { status: "authenticated" },
    checkedAt,
    models: [],
    slashCommands: [],
    skills: [],
    usageLimits: {
      checkedAt,
      windows: Object.entries(windows).map(([id, usedPercent]) => ({
        id,
        label: id,
        kind: "weekly",
        usedPercent,
        resetsAt: "2026-10-26T16:00:00.000Z",
      })),
    },
  };
}

function footer(providers: ServerProvider[]) {
  const presentations = new Map([
    [
      EnvironmentId.make("desk"),
      { entry: { target: { label: "Desk" } }, serverConfig: { providers } },
    ],
  ]);
  return (
    <SidebarProvider>
      <div className="fixed bottom-0 left-0 w-80 bg-sidebar p-2">
        <SidebarMenu className="flex-row items-center">
          <SidebarMenuItem>
            <SidebarMenuButton size="icon">
              <SettingsIcon />
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton size="icon">
              <ChartNoAxesColumnIcon />
            </SidebarMenuButton>
          </SidebarMenuItem>
          <UsageRings presentations={presentations} now={Date.parse(checkedAt)} />
          <SidebarMenuItem>
            <SidebarMenuButton size="icon">
              <RefreshCwIcon />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </div>
    </SidebarProvider>
  );
}

it("shows the tightest visible limit per provider and expands every quota on click", async () => {
  await using screen = await render(
    footer([
      provider("codex", { Weekly: 67 }),
      provider("cursor", { autoPercentUsed: 3, apiPercentUsed: 71, totalPercentUsed: 99 }),
    ]),
  );
  const button = screen.getByRole("button", { name: "Usage limits" });
  await expect.element(button).toBeVisible();
  expect(
    Array.from(button.element().querySelectorAll("circle[stroke-dasharray]"), (circle) =>
      circle.getAttribute("stroke-dasharray"),
    ),
  ).toEqual(["33 100", "29 100"]);
  await button.click();
  await expect.element(page.getByText("33% left")).toBeVisible();
  await expect.element(page.getByText("97% left")).toBeVisible();
  await expect.element(page.getByText("29% left")).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await screen.rerender(footer([]));
  await expect.element(button).not.toBeInTheDocument();
});
