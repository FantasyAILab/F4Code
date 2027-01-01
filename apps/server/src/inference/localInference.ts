import type { ModelSelection, ProviderInstanceConfig, ServerSettings } from "@f4code/contracts";

export function isLoopbackInferenceUrl(baseUrl: string): boolean {
  const url = URL.parse(baseUrl);
  return (
    url !== null &&
    (url.protocol === "http:" || url.protocol === "https:") &&
    !url.username &&
    !url.password &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]")
  );
}

export function hasLoopbackGateway(
  settings: ServerSettings,
  instance: ProviderInstanceConfig | undefined,
) {
  if (instance?.inferenceServerId === undefined) return false;
  const server = settings.inferenceServers[instance.inferenceServerId];
  return (
    server?.enabled === true &&
    isLoopbackInferenceUrl(server.baseUrl) &&
    ["codex", "pi", "omp", "opencode"].includes(instance.driver)
  );
}

// Pi and OpenCode can still list models from other accounts alongside the gateway's models.
export function allowsInference(settings: ServerSettings, selection: ModelSelection): boolean {
  if (!settings.localInferenceOnly) return true;
  const instance = settings.providerInstances[selection.instanceId];
  if (!instance || !hasLoopbackGateway(settings, instance)) return false;
  return (
    instance.driver === "codex" || selection.model.startsWith(`f4-${instance.inferenceServerId}/`)
  );
}
