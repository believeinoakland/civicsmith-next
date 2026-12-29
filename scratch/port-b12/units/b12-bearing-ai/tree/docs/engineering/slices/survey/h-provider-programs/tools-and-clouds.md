# AI resellers, tools and clouds: sign-in programs, hosting terms, keyless routes
Read on 22 December 2026 (UTC).

## How to read this
- **[P]** = read on the provider's own page, or in the provider's own published repository or npm package.
- **[S]** = search summary only. The page was not opened; wording in quotes came through a search summary and must be checked before anyone relies on it.
- **[NF]** = not found.
- "Silent" means nothing was found that permits it. It is not permission.
- **Main gap.** The session's network settings refused most provider sites (cursor.com, opencode.ai, factory.ai, ampcode.com, augmentcode.com, jetbrains.com, ollama.com, kilo.ai, warp.dev, replit.com, poe.com, huggingface.co, vercel.com, devin.ai, cognition.ai, windsurf.com, zed.dev, tabnine.com, sourcegraph.com, cerebras.ai, docs.aws.amazon.com, docs.databricks.com, docs.snowflake.com, docs.oracle.com, cloud.ibm.com). WebFetch was refused too. So the legal terms of nearly every Part 1 provider are [S]. Exceptions read from the provider: OpenRouter terms (searched for the relevant clauses), OpenCode terms (from its public repository), Augment CLI licence, and the licence files in each npm package.
- No program was installed, signed in to, or run. Facts come from documents and published type files.

# Part 1

## Triage
| Group | Providers |
|---|---|
| Own program that uses the plan (went deep) | Cursor/Grok Build, OpenCode, Kilo, Ollama, Factory, Amp, Augment, Junie, Devin, Warp, Kiro, Tabnine |
| No agent program needed: OAuth that yields a token or key on the user's plan | OpenRouter, Hugging Face, Poe, Kilo (both) |
| Plan reached by a fixed key only | Cerebras Code, Fireworks Fire Pass, OpenCode Go (also has sign-in) |
| Winding down | Cline (sign-ups closed, works until 15 Jan 2027) [S docs.cline.bot] |
| No plan found usable from an outside program | Replit (AI Integrations scoped to apps built inside Replit [S]); Zed (plan is billed through Zed for Zed-hosted models; External Agent "No", Terminal Thread "No" [P zed repo docs/src/ai/use-an-existing-subscription.md]); Vercel (project OIDC only, see below) |
| Not found / not researched further | Together, Groq, NVIDIA (no subscription plan found in one search); Sourcegraph's own product other than Amp (not searched); GitHub Copilot, Synthetic, Chutes (seen, not researched) |

## Cursor, now "Grok Build"
- **Name.** Cursor was renamed Grok Build on 30 Nov 2026 after SpaceX bought it [S, several news sites]. The SDK package is still `@cursor/sdk` and already reads `GROK_BUILD_API_KEY` first [P npm @cursor/sdk 1.6.1]. Names, terms and packages may move.
- **Programs.** Cursor CLI (`agent`) and `@cursor/sdk` (local agents, or Cursor-hosted cloud agents).
- **(a) Sign-in.** CLI: `NO_OPEN_BROWSER=1 agent login` prints a link [S cursor.com/docs/cli/reference/authentication]. SDK: `Cursor.auth.login()` gives the login link through `onLoginUrl` and polls until the browser completes; `openBrowser: false` is supported [P auth/login.d.ts]. Or `CURSOR_API_KEY`.
- **(b) Storage.** SDK: `~/.cursor/sdk/auth.json`, mode 0600. Path can be changed (`FileCredentialStore(filePath)`), held only in memory, or replaced by an own store. It holds a minted user API key, default life 90 days; session tokens are dropped after minting [P]. Nothing renews it: the user signs in again. CLI file location [NF].
- **(c) Driving.** SDK in Node 22.13+, streams with `run.stream()`; CLI `agent -p` [S].
- **(d) Turning tools off.** `tools: []` allow-list and `disallowedTools` cover shell, read, edit, webFetch, webSearch, mcp and the rest; deny wins. Local agents only. Subagents keep their own tools, so also disallow `task`. `local.fs` swaps the disk for an in-memory tree and removes shell; `sandboxOptions` also exists [P options.d.ts, README]. Whether an empty `tools` list is accepted was not tested.
- **(e) Usage.** `agent.getUsage()` returns tokens and cost; `chargedCents` is 0 for plan-included use [P usage-types.d.ts].
- **(f)** Proprietary: "Use is subject to Cursor's Terms of Service" [P LICENSE.md]. SDK 26 MB plus 16 MB Linux part. 55 versions, last 18 Dec 2026. SDK auto-update: [NF]; CLI: [NF].
- **KEY POINT: conditions, not settled.**
  - The published SDK is built with this case in mind: "embedders (e.g. multi-tenant hosts holding one credential per end user) can implement their own" [P npm @cursor/sdk 1.6.1, dist/esm/auth/credential-store.d.ts]. This is a code comment, not a licence.
  - Forum, relayed by users: embedding Cursor as a backend AI service in a product is an intended use; the line is reselling Cursor itself or "Cursor-powered usage under your account" [S forum.cursor.com/t/159741 and /t/176778].
  - Terms bar renting, leasing, lending or selling the Service [S cursor.com/terms-of-service].
  - No answer found for customers signing in with their OWN accounts inside a product. Get it in writing.

## OpenCode (Zen, Go plans)
- **Program.** `opencode`, MIT licence [P LICENSE], server, client and an embeddable SDK. Plans: Go $10, Go Plus $40, Go Teams $20 per member [P repo anomalyco/opencode, docs console/go.mdx].
- **Runs without a container.** `@opencode/sdk/workerd` runs OpenCode inside a Cloudflare Durable Object, and a `fetch` hook routes its outbound requests through a Service Binding [P docs build/sdk/cloudflare.mdx]. (That profile replaces the local file system and process services.)
- **(a)** `opencode auth login`; OAuth shows a URL or device code [P cli/providers.mdx].
- **(b)** SQLite: `~/.local/share/opencode/opencode.db`; `XDG_DATA_HOME` or `OPENCODE_DB` moves it. It saves and refreshes tokens itself. Go also works with an API key. `opencode auth export` prints credentials, so the folder and command must both be sealed [P].
- **(c)** `opencode serve` (HTTP server), TypeScript client, embedded SDK; event streams [P].
- **(d)** `permissions` rules, last match wins: `{action, resource, effect: "deny"}` for shell, read, webfetch and so on. No match means `ask` [P permissions.mdx]. One wildcard rule denying everything: not confirmed.
- **(e)** `opencode stats --json`; Go responses report `opencode.allowance` [P]. Limits: 5-hour, weekly, monthly.
- **(f)** Linux binary 216 MB; version 1.19.6 on npm, 17 Nov 2026; very frequent releases. `"update": "disable"` in global config turns updates off [P config.mdx].
- **KEY POINT: program allowed (MIT); plan use through a third party FORBIDDEN without written approval.**
  - "You will only use the Services for your own internal use, and not on behalf of or for the benefit of any third party" [P repo anomalyco/opencode, services/site/src/lib/legal/terms-of-service.ts, effective 25 Nov 2026; published at opencode.ai/legal/terms-of-service]. "You" is the organisation when someone agrees on its behalf [P same].
  - Barred: "resells, sublicenses, or otherwise makes the Services, or any account, API key, credentials, or Credits, available to any third party, except as expressly approved by OpenCode in writing" [P repo anomalyco/opencode, services/site/src/lib/legal/history.ts, added 25 Nov 2026].
  - Go is "designed for OpenCode and other coding agents that produce similar types of requests. Traffic is monitored for abuse" [P go.mdx]. A non-coding assistant may not fit.
  - Reading note: a customer using its own plan in its own cloud account may be "own internal use". That is our reading, not theirs.

## Kilo
- **Programs.** Kilo CLI (MIT, derived from OpenCode) and the Kilo AI Gateway. Kilo Pass is an optional credit subscription [S].
- **Best documented third-party route found.** "OAuth 2.1 for third-party apps ... an external app that acts for a user's Kilo account". "For self-service integrations, there is no client secret and no app review step" [P Kilo-Org/kilocode, packages/kilo-docs/pages/gateway/oauth.md = kilo.ai/docs/gateway/oauth]. PKCE and device code. Access token 10 minutes; refresh token rotates, 30 days idle, 90 days maximum; replaying an old refresh token revokes the whole grant. The user picks a personal or organisation account, which is billed. Hosted apps publish a metadata document at an HTTPS address. Scope `kilo-gateway:inference`; optional read-only balance scope.
  - In this route OUR code holds the token, unless a separate Worker or proxy holds it.
- **CLI (a)** `kilo account login --device`, chosen automatically when no browser can open. **(b)** Local CLI auth file; exact path and mover setting [NF]. **(c)** `kilo serve`, `kilo run --format json`, `kilo acp`, `@kilocode/sdk`. **(d)** `permission` config with `"deny"` per tool. **(e)** `kilo stats`; per-request cost in gateway billing. **(f)** Linux binary 343 MB; 7.10.0 on 18 Dec 2026, roughly 300 versions; auto-update switch [NF].
- **KEY POINT: allowed with conditions for the gateway.** Docs invite third-party apps [P]. Terms: "If you use the Kilo Gateway API to make the Services available through your application or other service ("Your Service") ... you are solely responsible for ensuring that end users of Your Service understand and comply with these Terms" [S kilo.ai/terms]. Use of Kilo Pass credits specifically: silent.

## Ollama (cloud plans)
- **Program.** `ollama`, MIT [P LICENSE]; official Docker image `ollama/ollama` [P docs/docker.mdx].
- **Close to ideal for "our code never touches the credential".** After sign-in, our code calls `http://localhost:11434` with no key and Ollama signs the cloud request itself: "Ollama authenticates cloud requests for you" [P docs/api/authentication.mdx].
- **(a)** `ollama signin` prints/opens a link of the form `https://ollama.com/connect?name=..&key=..` (public key only); the local API also returns `signin_url` with a 401 [P server/routes.go].
- **(b)** A key pair, `~/.ollama/id_ed25519` (Linux service: `/usr/share/ollama/.ollama`). No setting to move it was found in the code read; it follows the home folder, so give each user their own `HOME` [P auth/auth.go, cmd/cmd.go]. No expiry or renewal seen in the pages read.
- **(c)** Local HTTP server; streams; also OpenAI- and Anthropic-compatible. **(d)** It is a model server, not an agent: nothing in the API read runs shell or files on its own; tool calls come back to the caller. The server also offers cloud web search; `OLLAMA_NO_CLOUD=1` turns off web search and cloud models together. **(e)** `GET https://ollama.com/api/usage` and `/api/balance`, but both need an API key. **(f)** Container image size [NF]; desktop apps auto-update, Linux updates are manual.
- Cloud models "currently do not support structured outputs" [P docs/cloud.mdx].
- **KEY POINT: silent.** Program is MIT. No clause on resale or third-party use of a plan was surfaced from ollama.com/terms [S]; the full terms were not read. Individual model licences can restrict hosted services [S].

## Factory (droid)
- **Programs.** `droid` CLI (proprietary, "UNLICENSED" on npm; repository says all rights reserved), `@factory/droid-sdk` (Apache-2.0) [P]. Pro $20, Plus $100, Max $200, all listing CLI and SDK [P docs/pricing.mdx].
- **(a)** Browser sign-in or `/login`; `FACTORY_API_KEY` for headless use. Device code [NF]. **(b)** `~/.factory`, files `auth.v2.file`, `auth.v2.key` [S, third-party tool]; keyring can be disabled with `FACTORY_DISABLE_KEYRING` [P release notes]; mover setting [NF].
- **(c)** `droid exec` with json or a JSON-RPC stream over stdin/stdout; `droid daemon`; SDK `run()`. Streams. Docs describe building "Web, desktop, or IDE agent experiences with your own UX" [P droid-exec/overview.mdx]. **(d)** `--restrict-tools`, `--disabled-tools`, `--disable-builtin-skills`; read-only by default. In JSON-RPC mode launch flags do NOT limit the session; set limits in the session request [P]. **(e)** `/limits`, OpenTelemetry, token usage events. **(f)** Linux binary 182 MB; 1.39.0 on 22 Dec 2026, over 300 versions. `FACTORY_DROID_AUTO_UPDATE_ENABLED=false`; npm build has auto-update off [P].
- **KEY POINT: forbidden on the terms surfaced.** Individual plans bar use "for timesharing or service bureau purposes or otherwise for the benefit of a third party" [S factory.ai/legal/terms-individual]. Product Terms 1.4 bar use "on behalf of, or to provide any product or service to, third parties" [S factory.ai/legal/terms].

## Amp
- **Programs.** `@ampcode/cli`, `@ampcode/sdk` ("Amp Commercial License"). Subject to ampcode.com/terms [P LICENSE.md].
- **(a)** `amp login` [S]; `AMP_API_KEY` for the SDK [P]. Browser-free sign-in [NF]. **(b)** [NF]; `AMP_HOME` and `AMP_SETTINGS_FILE` appear in the SDK code, effect not confirmed. **(c)** SDK `execute()` streams; `amp -x`. **(d)** `enabledTools` option; permissions through a plugin [P README, types]. **(e)** `usage` on messages [P types]. **(f)** Linux binary 158 MB; several builds a day; auto-update switch [NF].
- Threads default to being visible to the whole workspace; set `visibility: 'private'` [P README].
- README: use the SDK to "programmatically deploy the Amp agent anywhere you run TypeScript" [P].
- **KEY POINT: conditions / unclear.** Terms bar directly reselling a subscription's quotas, and the licence is "non-transferable, non-sublicensable"; free usage may not be used as raw inference or a generic model backend outside Amp [S ampcode.com/terms, /terms/aup]. Hosting for users who sign in themselves: silent.

## Augment (auggie)
- **KEY POINT: FORBIDDEN without permission, read on the provider's own page.** "The CLI may not be embed or integrate the into commercially sold or distributed software or services without explicit permission. Internal scripting and automation are permitted." and "Commercial use of the CLI requires a separate licensing agreement." [P github.com/augmentcode/auggie LICENSE.md, and the same clauses in npm @augmentcode/auggie 1.3.1] (wording is theirs). The separate `@augmentcode/auggie-sdk` is MIT [P], but the CLI and the service are not.
- **(a)** `auggie login --no-tui`; `auggie auth login --json`, finishing by pasting JSON from the browser. **(b)** `~/.augment/session.json`; `--augment-cache-dir` / `AUGMENT_CACHE_DIR` moves it; `AUGMENT_SESSION_AUTH` supplies it. **(c)** `--print`, `--mode stream`, `--acp`, SDK. **(d)** `--no-tools` "Disable all built-in tools"; permissions in settings.json. **(e)** `/stats`. **(f)** 18 MB; 1.3.1 on 21 Dec 2026, over 900 versions; `AUGMENT_DISABLE_AUTO_UPDATE=1` [P package and changelog].

## JetBrains Junie
- **Program.** `@jetbrains/junie`, proprietary, "Use is subject to JetBrains AI Service Terms of Service" [P LICENSE.md].
- **(a)** JetBrains Account OAuth, or `JUNIE_API_KEY`. "Headless runs never open a browser login" [P hermes-plugin/skills/junie/SKILL.md]. Device code [NF]. **(b)** Sign-in file [NF]; program data `~/.local/share/junie`, moved by `JUNIE_DATA`. **(c)** Command line, `--output-format json-stream`; ACP. **(d)** `--plan` is read-only; switch for all tools [NF]. **(e)** `/usage`. **(f)** npm part is a small launcher that downloads the program, size [NF]; 58 npm versions; `--skip-update-check` or `JUNIE_SKIP_UPDATE_CHECK`.
- **KEY POINT: forbidden unless JetBrains expressly permits.** Reported ban on reselling JetBrains AI or giving outsiders access to it [S jetbrains.com/legal/docs/terms/jetbrains-ai-service/]; exact current wording not read. Embedding with the customer's own account: silent.

## Devin CLI (Cognition; Windsurf is now "Devin Desktop")
- **(a)** `devin auth login --force-manual-token-flow` pastes a token. **(b)** `$XDG_DATA_HOME/devin/credentials.toml`, else `~/.local/share/devin/`; does not expire by default. `WINDSURF_API_KEY` for the ACP server. **(c)** `devin -p`, ACP. **(d), (e), (f)** [NF]. All [S docs.devin.ai/cli].
- **KEY POINT: conditions.** Acceptable Use Policy: "Users must not reproduce, duplicate, copy, sell, or resell any portion of our Services" [S cognition.com/legal/acceptable-use-policy]. Hosting for users who sign in: silent.

## Warp
- **Program.** Oz CLI (`oz`), being replaced by the Warp Agent CLI (`warp`) [S docs.warp.dev]. Client code AGPL-3.0, UI crates MIT [P github.com/warpdotdev/warp README].
- **(a)** Device-code sign-in exists in the source [P]; `WARP_API_KEY` for headless and containers [S]. **(b)** [NF]. **(c)** `oz agent run --prompt`. **(d), (e)** [NF]. **(f)** size and auto-update [NF].
- **KEY POINT: forbidden.** May not "make the Services or Documentation available to, or use the Services or Documentation for the benefit of, anyone other than Licensee"; service bureau use barred [S warp.dev/legal/terms-of-service and enterprise licence; which of the two the quote comes from was not confirmed].

## Kiro (AWS)
- **Program.** Kiro CLI; `KIRO_API_KEY` headless mode for Pro, Pro+, Pro Max and Power; usage comes from plan credits [S kiro.dev/docs/cli/headless]. Device code, storage, (d), (f) [NF].
- **KEY POINT: forbidden for wrappers.** Use "through third-party automation harnesses (such as OpenClaw) that route requests outside of Kiro's native interfaces is not permitted" [S kiro.dev/faq].

## Tabnine
- Tabnine CLI, moving to a Tabnine plugin for OpenCode. OAuth, or a personal access token (`TABNINE_TOKEN` / `TABNINE_KEY`) in headless mode; an admin must enable Agents [S docs.tabnine.com]. (b), (d), (e), (f) [NF]. **KEY POINT:** terms not read; silent.

## Routes without a program
| Provider | Route | What the provider says |
|---|---|---|
| OpenRouter | OAuth PKCE; returns an API key on the user's account, with prefilled spending limit and expiry | "Let users bring their own OpenRouter API key and pay for their own inference" [P openrouter.ai/docs/guides/overview/auth/oauth]. Terms (updated 31 Aug 2026) bar access "for purposes of reselling API access to Models or otherwise developing a competing service" [P openrouter.ai/terms]. Prepaid credits, not a flat plan. No agent program: `@openrouter/cli` is a telemetry viewer and v1 removed its proxy [P npm]. **Allowed, with that condition.** |
| Hugging Face | OAuth, including device code and public apps without a secret; scope `inference-api`: "Make inference requests to Inference Providers on behalf of the user" [P hub-docs repo, hub/oauth.md] | PRO includes only $2.00 of monthly credits, then pay as you go [P pricing.md]. Our code receives the token. `hf auth login` also has device code, storing in `~/.cache/huggingface`. Terms on resale [NF]. **Route documented for apps; commercial use silent.** |
| Poe | "Sign in with Poe", OAuth with PKCE, scope `apikey:create`; spends the user's own points | External apps query "on behalf of that user, spending the user's points in the process" [S creator.poe.com/docs/external-applications/external-application-guide]. Older API Terms (3 Oct 2023) bar users to "redistribute, rent, lease, sell, syndicate or otherwise provide access to the APIs" [S poe.com/api_terms]; they are written around bots. **Conditions; the two texts pull apart.** |
| Vercel AI Gateway | Project OIDC token, no stored key, for code running on Vercel | No grant found that lets an outside app spend a user's credits [S]. No use to an app on Cloudflare. |
| Cerebras Code | Fixed key; Pro $50, Max $200 | Works with "any AI-friendly editor or agent that accepts your API key"; reported sold out, October 2026 [S]. Third-party hosting: silent. |
| Fireworks Fire Pass | Fixed `fpk_` key | "Personal, non-production agentic coding" [S docs.fireworks.ai/firepass]. **Forbidden for this use**; reported closed to new subscribers. |

# Part 2: clouds

## Cloudflare Workers federated credentials
Read in full or in part: the overview and the aws, google-cloud, anthropic, openai, oidc-tokens, custom-provider-gateways and oidc-identity pages under developers.cloudflare.com/workers/configuration/federated-credentials/ [P].

- **Built-in providers:** AWS, Google Cloud, Anthropic, OpenAI. "Cloudflare proves your Worker's identity and attaches short-lived credentials outside your Worker so your code never sees a secret."
- **Any other OIDC service** (Azure named): `oidc_tokens` binding. Here `getToken()` DOES put a token in Worker memory. Cloudflare's advice is a small private gateway Worker that alone holds it.
- **Containers:** supported pattern. "When calling AWS, Google Cloud, Anthropic, OpenAI, or another OIDC-capable API from an outbound handler, forward validated requests through a federated credential binding ... Neither the container nor your Worker holds credentials" [P developers.cloudflare.com/containers/platform-details/outbound-traffic/]. Start the container with `enableInternet: false`; only HTTP and HTTPS can be intercepted.
- **Beta status:** no beta label on any page read. The pages do not state general availability either.
- **Limits:** no Version URLs for Workers with these bindings; bindings must be declared again in each Wrangler environment; not for user Workers in Workers for Platforms dispatch namespaces; no local signer (test on a Preview); identity is the Worker, not a person; JWT lives five minutes. Pin the trust rule to `worker:<WORKER_ID>` without a wildcard, and trust only the `/federated` issuer.
- **It reaches paid API accounts, not subscriptions.** The Anthropic and OpenAI bindings map to an API organisation's service account. A Claude or ChatGPT plan is not usable this way on these pages.

| Provider | Account and role needed | Limits |
|---|---|---|
| AWS (Bedrock) | AWS account; right to create an IAM OIDC provider and role; role needs `bedrock:InvokeModel` for the model | 15-minute sessions. No bidirectional HTTP/2 streams, SigV4a, role chaining, China or GovCloud. Raw `fetch()` needs a body hash; AWS SDK v3 with `handle()` avoids that |
| Google Cloud (Vertex) | Project, workload identity pool and provider; grant the Worker's principal a role. `roles/aiplatform.user` exists for Vertex [P Google access-control page]; the Cloudflare page's own example is BigQuery, so Vertex is our application of it | Direct token cached about 3 minutes; service-account impersonation gives one hour |
| Anthropic | Organisation **Admin**; service account (developer role); issuer; rule with scope `workspace:inference` | `api.anthropic.com` only |
| OpenAI | Organisation right to manage Workload Identity Providers and service-account mappings | `api.openai.com` only; some paths blocked |

## Each cloud
| Cloud | No stored key? | What is needed | Mark |
|---|---|---|---|
| Azure / Foundry | Yes, through `oidc_tokens` with `alg: RS256` in a gateway Worker | Entra app or user-assigned managed identity with a federated credential; **Cognitive Services User** role on the Foundry resource; an Owner or User Access Administrator to assign it. Entra supports RS256 only, exact case-sensitive match, 20 federated credentials per identity | [P] learn.microsoft.com and Cloudflare; the join of the two not tested |
| Google Vertex AI | Yes, built in | See above | [P] |
| AWS Bedrock | Yes, built in | See above | [P] Cloudflare; AWS pages not opened |
| Databricks | Yes, through `oidc_tokens` | Account admin; service-principal federation policy naming issuer and subject; RS256 or ES256. Whether Foundation Model APIs accept it: not confirmed | [S] docs.databricks.com |
| Snowflake | Yes, through `oidc_tokens` | `CREATE USER ... TYPE = SERVICE WORKLOAD_IDENTITY = (TYPE = OIDC, ISSUER, SUBJECT, OIDC_AUDIENCE_LIST)`. Cortex role and REST acceptance: not confirmed | [S] docs.snowflake.com |
| Oracle | [NF] for inbound federation to OCI Generative AI | One search, nothing on point | [NF] |
| IBM watsonx | Not confirmed; examples start from an API key. A customer post says trusted profiles do not work in watsonx.ai SaaS | | [S] |
| Cloudflare Workers AI | Yes: a plain `AI` binding in the customer's own account; no key at all | The account the app already runs in | [P] developers.cloudflare.com/workers-ai/configuration/bindings/ |

For providers with only a static key, Cloudflare AI Gateway can hold it in Secrets Store and add it to requests [P developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/].

# What to settle next
1. Open the refused sites (or have a person read them) and confirm every [S] quotation, first Cursor, Kilo and Ollama.
2. Ask Cursor and OpenCode in writing: may a product run the program in the CUSTOMER'S own cloud account, signed in by the customer, on the customer's plan? Many clauses above are aimed at a vendor serving third parties from its own account; whether the customer-hosted case falls inside them is a legal reading nobody has given.
3. Test before relying on: Cursor `tools: []`; Ollama sign-in inside a container with a separate `HOME`; Azure through `oidc_tokens`.
