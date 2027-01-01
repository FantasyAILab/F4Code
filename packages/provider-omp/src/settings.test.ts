import * as Schema from "effect/Schema";
import { expect, it } from "vite-plus/test";

import { OmpSettings } from "./settings.ts";

const decode = Schema.decodeUnknownSync(OmpSettings);

it("keeps OMP opt-in and restores its own executable when the path is cleared", () => {
  expect(decode({})).toMatchObject({ enabled: false, binaryPath: "omp" });
  expect(decode({ enabled: true, binaryPath: "  " })).toMatchObject({
    enabled: true,
    binaryPath: "omp",
  });
});

it("normalizes a custom launch command and preserves the selected tool profile", () => {
  expect(
    decode({
      binaryPath: "  /opt/Oh My Pi/omp  ",
      launchArgs: " --model local  ",
      toolProfile: "lean",
    }),
  ).toMatchObject({
    binaryPath: "/opt/Oh My Pi/omp",
    launchArgs: "--model local",
    toolProfile: "lean",
  });
  expect(() => decode({ toolProfile: "unknown" })).toThrow();
});
