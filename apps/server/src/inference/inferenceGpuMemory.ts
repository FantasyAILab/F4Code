import type { InferenceServerSnapshot } from "@f4code/contracts";

interface MemorySample {
  usedBytes?: number;
  freeBytes?: number;
}

/** DCGM exporter switched its framebuffer gauges from MiB to bytes. Never combine the two. */
export function readGpuMemory(text: string): InferenceServerSnapshot["gpuMemory"] {
  if (!text.includes("DCGM_FI_DEV_FB_")) return undefined;
  const bytes = new Map<string, MemorySample>();
  const mib = new Map<string, MemorySample>();
  const gauge = /^DCGM_FI_DEV_FB_(USED|FREE)(_BYTES)?(\{[^}\n]*\})?[ \t]+(\S+)/gm;
  for (const [, kind, suffix, labels = "", value] of text.matchAll(gauge)) {
    const samples = suffix ? bytes : mib;
    const sample: MemorySample = samples.get(labels) ?? {};
    const key = kind === "USED" ? "usedBytes" : "freeBytes";
    if (sample[key] !== undefined) return undefined;
    sample[key] = Number(value) * (suffix ? 1 : 1024 ** 2);
    samples.set(labels, sample);
  }

  // A missing device reading must not pair with a different GPU's free or used counter.
  let used = 0;
  let free = 0;
  for (const { usedBytes, freeBytes } of (bytes.size ? bytes : mib).values()) {
    if (usedBytes === undefined || freeBytes === undefined || usedBytes < 0 || freeBytes < 0)
      return undefined;
    used += usedBytes;
    free += freeBytes;
  }
  if (!Number.isSafeInteger(used) || !Number.isSafeInteger(free) || used + free === 0)
    return undefined;
  return { usedBytes: used, freeBytes: free };
}
