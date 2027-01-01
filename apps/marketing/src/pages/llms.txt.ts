import type { APIRoute } from "astro";

import { GITHUB_REPOSITORY_URL, MOBILE_INSTALL_URL } from "../lib/site";
import { absoluteUrl, SITE_TAGLINE } from "../lib/seo";

// https://llmstxt.org: a plain index that tells AI agents which domain and links are official.
export const GET: APIRoute = () => {
  const body = `# F4code

> ${SITE_TAGLINE}. F4code is free, MIT-licensed, and built by F4code. It runs Claude Code, Codex, Cursor, OpenCode, Grok, Antigravity, and other coding agents from one desktop, web, and mobile app.

Download builds from ${GITHUB_REPOSITORY_URL}/releases or build from source.

## Official links

- [Installation guide](${GITHUB_REPOSITORY_URL}/blob/main/docs/user/install.md)
- [Source code](${GITHUB_REPOSITORY_URL})
- [Releases](${GITHUB_REPOSITORY_URL}/releases)
- [Mobile client](${MOBILE_INSTALL_URL})

## Policies

- [Security policy](${absoluteUrl("/security-policy")})
- [Privacy policy](${absoluteUrl("/privacy-policy")})
- [Terms of service](${absoluteUrl("/terms-of-service")})
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
