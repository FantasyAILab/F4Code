import * as Effect from "effect/Effect";
import { FetchHttpClient, HttpClient } from "effect/http";

// A redirect could escape the configured host, including the loopback-only boundary.
export const inferenceHttpClient = Effect.gen(function* () {
  const client = yield* HttpClient.HttpClient;
  return client.pipe(
    HttpClient.transformResponse(
      Effect.provideService(FetchHttpClient.RequestInit, { redirect: "manual" }),
    ),
  );
});
