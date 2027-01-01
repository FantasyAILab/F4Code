import * as NodeReadline from "node:readline";

function originOf(value: unknown) {
  if (typeof value !== "string" || !/^https?:\/\/[^/?#@\s\\]+\/?$/iu.test(value)) return null;
  const url = URL.parse(value);
  if (!url || !/^[a-z0-9.:[\]-]+$/iu.test(url.hostname)) return null;
  if (["0.0.0.0", "[::]"].includes(url.hostname)) return null;
  return url;
}

export async function discoverEndpoints(directory: string, input: string): Promise<string[]> {
  const url = originOf(directory);
  if (
    !url ||
    (url.protocol !== "https:" && !["127.0.0.1", "[::1]", "localhost"].includes(url.hostname))
  ) {
    throw new Error("Use the trusted directory's HTTPS origin or an HTTP loopback address.");
  }
  const code = input.trim().toUpperCase();
  if (!/^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/u.test(code)) {
    throw new Error(
      "Enter a discovery code in the form XXXX-XXXX-XXXX. Never enter a client pairing token here.",
    );
  }
  const response = await fetch(new URL("/v1/pairing/redeem", url), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code }),
    redirect: "error",
    credentials: "omit",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "The discovery code is invalid, expired or already used."
        : "The directory could not redeem this discovery code.",
    );
  }
  const result: unknown = await response.json();
  const env = result && typeof result === "object" && "environment" in result && result.environment;
  if (!env || typeof env !== "object" || !("endpoints" in env) || !Array.isArray(env.endpoints)) {
    throw new Error("The directory returned an invalid environment.");
  }
  // The directory is only a source of candidate origins. Never probe its answers or infer grants.
  const origins = new Set<string>();
  for (const item of env.endpoints) {
    const endpoint = originOf(item);
    if (endpoint) origins.add(endpoint.origin);
  }
  if (origins.size === 0)
    throw new Error("No usable origins were registered for this environment.");
  return [...origins];
}

if (import.meta.main) {
  const directory = process.argv[2];
  if (!directory || process.argv.length !== 3) {
    console.error("Usage: node apps/f4-server/src/discover.ts <directory-origin>");
    process.exitCode = 1;
  } else {
    const lines = NodeReadline.createInterface({ input: process.stdin });
    try {
      if (process.stdin.isTTY) process.stderr.write("Discovery code (XXXX-XXXX-XXXX): ");
      const line = await lines[Symbol.asyncIterator]().next();
      const endpoints = await discoverEndpoints(directory, line.value ?? "");
      console.log(
        "Verify an address independently before running f4 pair --url <address> on the host.",
      );
      for (const endpoint of endpoints) console.log(endpoint);
    } catch (error) {
      console.error(
        error instanceof Error && error.name === "Error"
          ? error.message
          : "Could not reach the directory or read its response.",
      );
      process.exitCode = 1;
    } finally {
      lines.close();
    }
  }
}
