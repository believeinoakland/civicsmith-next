# Subscription sign-in programs: Mistral, Perplexity, Chinese labs, Nous and others

Read 22 December 2026 (UTC).

## How far to trust this

- **[P] = read on the provider's page**: here, always the provider's own GitHub repository or npm/PyPI package (docs, source, changelog), read directly.
- **[S] = search summary only**: the provider's website or terms were NOT opened. This session's network blocks docs.z.ai, kimi.com, docs.mistral.ai, platform.minimax.io, qwen.ai, alibabacloud.com and similar hosts, in both the shell and the fetch tool. Wording marked [S] is what a search tool returned for the named page; it may be paraphrase. Do not quote it as contract text.
- **[3] = a third party's statement.**
- **Not found** = not found, never "allowed".
- **No provider's legal terms were read in full.** Every hosting verdict below needs a person to open the terms page. No provider was found that expressly allows a third party to host its program for that third party's users.

## 1. Who sells a subscription usable from a program

| Yes, gone into below | Fixed key or partial | None found |
|---|---|---|
| Mistral, Perplexity, Moonshot/Kimi, Alibaba/Qwen, Z.ai, MiniMax, Xiaomi MiMo, StepFun, Tencent CodeBuddy, ByteDance TRAE, Nous | Alibaba Coding/Token Plan, Volcengine Ark, Tencent Cloud, Baidu Qianfan, Sakana (API platform subscription), Kuaishou KwaiKAT and iFlytek (third-party lists only) | DeepSeek (no plan as of Dec 2026; [S] a "Coding Plan" string seen in its web code, unannounced), Cohere, Upstage: only metered API found [S]. AI21, Reka, Aleph Alpha, Naver, LG: one combined search returned nothing; absence not proven |

## 2. Providers with their own program and account sign-in

### 2.1 Mistral: Vibe CLI (`vibe`, `vibe-acp`)
1. **Program**: Mistral Vibe, Apache-2.0 [P]. https://github.com/mistralai/mistral-vibe ; docs https://docs.mistral.ai/vibe/code/cli/
2. **Sign-in**: "sign in with your Mistral account or an API key" [P README]. Plans: Pro and Team named in Mistral's 2.0 announcement [S]; same key also works in Free mode [S].
   - (a) Without a browser: device code (RFC 8628) for SSH, containers and headless sessions, also in `vibe-acp` [P changelog, source]. `VIBE_CLI_OIDC_FLOW=device` forces it [P].
3. **Driving it (c)**: `vibe -p` with `--output text|json|streaming` (newline-delimited JSON per message); `vibe-acp` (Agent Client Protocol over stdio); an app server, JSON-RPC 2.0 over stdio or local socket. Exit codes, `--time-limit`, `--max-tokens` documented [P docs/programmatic-mode.md, docs/reference/app-server-protocol.md]. Linux wheels for x86_64, aarch64 and musl [P PyPI].
4. **Storage and renewal (b)**: system keyring, else file `oidc_tokens.json` (0600) under `VIBE_HOME` (default `~/.vibe`). `VIBE_TOKEN_STORE` = keyring, file or memory. `VIBE_HOME` moves it. Vibe refreshes it [P]. A fixed plan key also exists (`MISTRAL_API_KEY` or `~/.vibe/.env`) [P/S].
   - (d) Tools off: `--enabled-tools` "in programmatic mode, this disables all other tools"; `--disabled-tools` accepts patterns; settings `enabled_tools`/`disabled_tools` [P]. A blank `enabled_tools` entry no longer turns every tool off [P changelog], so use `--disabled-tools` with a match-all pattern and TEST it. Model calls, MCP and hooks still use the network.
   - (e) Use: `/usage` shows weekly and monthly limits; `--output-dir` export.json gives tokens, cost, steps [P]. [3] cost reads 0.0 for plan models.
   - (f) Wheel 88.6 MB on Linux x86_64; 3.2.7 on 18 Dec, 3.2.8 on 22 Dec; six releases in 12 days. Update: the changelog says Vibe "asks at launch before installing a newer version"; setting `enable_update_checks` [P].
5. **Hosting / other tools**:
   - **Driving Mistral's own program from another product**: favourable but informal. A third-party package author quotes Mistral support, 25 Nov 2026: "Using Mistral's own Vibe agent through ACP inside another editor is allowed ... `vibe -p` counts the same way: headless mode is still the Vibe CLI, so scripting it doesn't move it to the API allowance." [3] source: npm `@juanbenjumea/pi-vibe-acp`, docs/metering.md. The author calls it "a support statement, not a published rule". It speaks of a user's own editor, NOT of a third party hosting it.
   - **Calling the API directly with the Vibe key**: since 1 Dec 2026 counts against the smaller API allowance, not the Vibe allowance [3, several sources agree].
   - **Account terms**, as quoted by a third party from the EU consumer terms (effective 8 Oct 2026): "Your account is intended for your individual use only, and you may not share your account with any other person. [...] You may not make your account credentials available to third parties, [...] or resell or lease access to your account." Commercial terms s2.2, same source: may not "grant any third party access to the Mistral AI Products without our prior written authorization". [3] github.com/Classic298/mistral-gateway README. The first point is partly confirmed by [S] for https://legal.mistral.ai/terms
   - **Hosting for users: not found (silent), with the two clauses above cutting against it.** Verdict: CONDITIONS / unclear. Ask Mistral in writing.
6. **Plan differences**: consumer terms cover personal use; business use falls under commercial terms [3]. Sign-in lets the user pick organisation and workspace [P].
7. **Limits**: weekly and monthly windows [P]; [3] example: API allowance €25.50 on one plan, roughly a tenth of the Vibe allowance.
8. **Changes**: the 1 Dec 2026 split; account sign-in (OIDC) replaced the minted long-lived key as the default this autumn [P].

### 2.2 Perplexity: Perplexity CLI (`perplexity`)
1. **Program**: Perplexity Computer in a terminal. Docs Apache-2.0; "The Perplexity CLI software, released binaries, and Perplexity services are proprietary" [P]. https://github.com/perplexityai/perplexity . NOT the same as `pplx` (Search API, API key).
2. **Sign-in**: "Perplexity Pro, Max, or Enterprise account with access to Computer"; account, not API key [P].
   - (a) `perplexity login --device-auth` "Approve the sign-in from another device"; also `--email-code`. "Approving needs a person." [P]
3. **Driving (c)**: `perplexity computer exec --json` streams NDJSON events; exit codes; `--resume`. No SDK or local server found. Linux x86_64 and ARM64. Docs describe CI on a self-hosted runner [P]. Containers: not found.
4. **Storage (b)**: private file by default under `~/.perplexity`; `PPLX_HOME` moves settings, sign-ins and transcripts and is documented for keeping two accounts apart; `PERPLEXITY_CLI_CREDENTIAL_STORE=keychain` optional [P]. Renewal: not stated in the pages read.
   - (d) Tools off: no switch found. **The agent itself runs in Perplexity's cloud**, not in our container; `--account-only` sign-in avoids registering the container as a device.
   - (e) `--usage` reports credits per turn; `perplexity computer usage` shows balance [P].
   - (f) Install size not found. Changelog begins 22 Dec 2026. Auto-update hourly while a device connection runs; off with `perplexity update --auto-update off` or `PERPLEXITY_CLI_DISABLE=update-check` [P].
5. **Hosting**: CLI docs silent. Consumer terms reported to bar bots, automated tools and non-personal use (s5.2) [S, secondary sources], which sits oddly with an official CI mode. Terms: https://www.perplexity.ai/hub/legal/terms-of-service . Verdict: SILENT in docs, terms likely against. Fit is poor in any case: it is a whole cloud agent, not a model to sit under our assistant.
6-7. Enterprise: admin decides access; per-seat monthly credits [P]. Credits shared with the web product [P].
8. Brand new; expect change.

### 2.3 Moonshot: Kimi Code CLI (`kimi`)
1. **Program**: MIT [P]. https://github.com/MoonshotAI/kimi-code . The older Python `kimi-cli` is archived and "will stop working" [P].
2. **Sign-in**: Kimi Code account sign-in, or a platform API key. Paid membership needed for some features [P]; up to 5 fixed keys from the Kimi Code console for other tools [S].
   - (a) `kimi login`: device code (RFC 8628), prints URL and code, no TUI [P].
3. **Driving (c)**: `kimi -p --output-format stream-json`; `kimi acp`; `kimi web` / KAP server with REST and WebSocket, OpenAPI and AsyncAPI documents, `--json` startup. A `node-sdk` package is in the repository; not found on npm under the name in its README [P]. The docs' integration table lists "Embed Kimi Code into another client such as an IDE or custom client" via ACP [P].
4. **Storage (b)**: `$KIMI_CODE_HOME/credentials/<name>.json`, folder 0700, file 0600; `KIMI_CODE_HOME` moves everything including sign-in [P]. The program renews.
   - (d) `[tools] enabled = ["*"]` "disables every tool"; `KIMI_CODE_TOOLS_DISABLED` env var for containers; managed policy can force it; "enforced again before execution" [P]. Best documented tool shut-off of the group.
   - (e) `/usage` shows tokens and quota [P].
   - (f) npm package 58.4 MB unpacked; 2.10.2 on 21 Dec, near-daily canary builds. `tui.toml` `[upgrade] auto_install = false` turns auto-update off [P].
5. **Hosting / other uses**: Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html [S]: subscriptions are for "personal interactive use only"; scripted batch execution is beyond normal use; repackaging Kimi Code as a product to sell "bypasses our pricing and service structure"; sharing an account through a reverse proxy is a violation. Changing the client identifier (User-Agent) is a violation [S]. Resale and hosting inside a product we sell: FORBIDDEN on this reading. A user's own instance, driven interactively: unclear, conditions.
6-7. Quota shared across devices and keys [S].
8. Replaced kimi-cli this year [P].

### 2.4 Alibaba: Qwen Code (`qwen`)
1. **Program**: Apache-2.0 [P]. https://github.com/QwenLM/qwen-code
2. **Sign-in, three separate things** [P docs/users/configuration/auth.md]:
   - **Qwen Account with Subscription**: chat.qwen.ai Plus or Pro, account sign-in.
   - **QwenCloud Token Plan** (Personal, Team): fixed key `sk-sp-`.
   - **Alibaba ModelStudio Coding Plan** (fixed key `sk-sp-`) and **Token Plan** (fixed key).
   - (a) The source uses a device-code flow with a completable link [P]. But the docs say: "For non-interactive environments where you cannot complete the browser sign-in flow, such as CI or unattended containers, use an API-key-based authentication method instead." [P]
3. **Driving (c)**: `qwen -p --output-format stream-json --include-partial-messages`; `qwen serve` (HTTP and server-sent events); ACP; SDKs in TypeScript (`@qwen-code/sdk`), Python, Java [P]. `qwen serve` is "single-operator": use separate daemons for independent users [P].
4. **Storage (b)**: `subscription_credentials.json` (0600) under `QWEN_HOME` (default `~/.qwen`) [P source]. The program renews.
   - (d) `permissions.deny` whole-tool rules remove tools from the registry (MCP exempt); `tools.core` is deprecated; `--max-tool-calls 0` stops running tools but leaves their schemas; "`--safe-mode` ... is not a text-only mode" [P]. So: possible, needs a full deny list.
   - (e) `usage` in the JSON result [P].
   - (f) 166 MB unpacked; 0.31.0 on 22 Dec; 781 published versions. `general.enableAutoUpdate: false` [P].
5. **Hosting**:
   - Coding Plan and Token Plan keys: interactive use in coding tools only; "automated scripts" and "application backends" excluded; key may be suspended [S, repeated across Alibaba's own pages]. https://www.alibabacloud.com/help/en/model-studio/coding-plan and .../token-plan-faq . FORBIDDEN for us, even though Qwen Code's own docs show the key in CI and containers.
   - Qwen Plus/Pro: governed by https://qwen.ai/termsservice [P]; no hosting clause found [S]. SILENT.
6-8. Coding Plan has a weekly quota [P]. Token Plan has Personal and Team editions [P].

### 2.5 Zhipu / Z.ai: ZCode (`zcode`) and the GLM Coding Plan
1. **Program**: ZCode, desktop, web and CLI, Apache-2.0 [P]. https://github.com/zai-org/ZCode . Current source dated 7 Dec 2026 (v4.2.0) [P].
2. **Sign-in**: `zcode login` (account), or Coding Plan fixed key in other tools.
   - (a) `zcode login --no-browser` prints the URL, but the docs warn the browser callback may still need to be on the same machine as the CLI [P, translated]. [3] open issues report that headless `-p` on a Coding Plan failed after `zcode login` (zai-org/zai-coding-plugins #34, #44); not checked for v4.2.0.
3. **Driving (c)**: `--prompt` with `--output-format json|stream-json`; `app-server` protocol; `--web` [P]. Headless default permission mode is `yolo` (everything allowed) [P]; must be overridden.
4. **Storage (b)**: `.zcode/v2/credentials.json` under `ZCODE_DATA_BASE_DIR` [P]. NOTICE says the built-in account adapter does not implement refresh-token exchange [P, translated], so expect re-sign-in.
   - (d) `--disallowed-tools` removes named tools at registration; no allowlist or all-off switch documented; no OS sandbox by default [P].
   - (e) JSON result usage; details not checked. (f) Size not found; several releases a month; auto-update switch not found.
5. **Hosting**: Subscription terms, https://docs.z.ai/legal-agreement/subscription-terms [S]: unless agreed in writing the plan may not be resold, sub-resold, proxied or offered to third parties, nor used to provide model capabilities as a service; SDK-based access or third-party integrations may restrict benefits. Usage policy https://docs.z.ai/devpack/usage-policy [S]: "may only be used within officially supported tools and products"; no account sharing or multi-user access. FORBIDDEN without written agreement.
6. Individual plan is one natural person [S]; Team plan by seat [3].
7. More than three violations may mean a ban [S].

### 2.6 MiniMax: MiniMax Code and `mmx`
1. **`mmx`**: "official CLI for the MiniMax AI Platform", MIT [P]. https://github.com/MiniMax-AI/cli . A model client (text, image, speech, search), not an agent. MiniMax Code (the agent) signs in with the account, no key [S]; its licence and automation not found.
2. **Sign-in**: Token Plan (now "M Plan"). (a) Device code with PKCE [P]. Or a subscription key, separate from pay-as-you-go keys [S].
3. **(c)** `mmx text chat --output json`, streaming; SDK.md in the repository; Node 18+ [P].
4. **(b)** `~/.mmx/config.json`; `MMX_CONFIG_DIR` moves it and is documented for "a subprocess, service, or CI job"; tokens refresh automatically; `mmx auth refresh` [P].
   - (d) Not an agent: no file or shell tools seen in the README. (e) `mmx quota` [P]. (f) 0.5 MB unpacked; 1.0.31 on 4 Dec; 30 versions since April. Auto-update: not found.
5. **Hosting**: official pages allow the key in "other AI tools you already use" [S]. No clause found on hosting or resale. [3] MiniMax's FAQ is said to describe the plan as for individual, interactive developer use. SILENT on hosting. https://platform.minimax.io/docs/m-plan/intro ; usage rules page not opened: https://platform.minimax.io/docs/m-plan/usage-rules
7. 5-hour and weekly windows [3]. 8. Renamed Token Plan to M Plan [S].

Technically the cleanest fit in this list: tiny, no tools, device code, movable store, self-renewing.

### 2.7 Xiaomi: MiMo Code (`mimo`)
1. MIT, fork of OpenCode, plus separate "Use Restrictions" [P]. https://github.com/XiaomiMiMo/MiMo-Code
2. Browser sign-in that returns a **fixed key** (often a Token Plan key, `tp-` [3]) with its endpoint; the code can be pasted, so it works remotely (a) [P source].
3. (c) `mimo run`, `mimo serve` (HTTP) [P].
4. (b) `auth.json` in the data folder, moved by `MIMOCODE_HOME` [P]. No renewal needed: it is a key. (d) `deny` permission rules [P]; an all-off switch was not verified. (e) not found. (f) launcher on npm 0.1.18 of 27 Nov; repository active 21 Dec; `MIMOCODE_DISABLE_AUTOUPDATE` [P source].
5. Token Plan docs [S]: quota only for programming tools; automated scripts and custom application backends excluded; key may be blocked. https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription . Team edition the same. FORBIDDEN for an application backend.

### 2.8 StepFun: Step Code (`step`)
1. MIT [P]. https://github.com/stepfun-ai/Step-Code
2. Step Plan (Mini, Plus, Pro, Max): "Browser OAuth; credentials refresh automatically" [P]. (a) The source says the login "never prompts for a callback URL or opens a local port" [P], so a link opened elsewhere should work; not tested.
3. (c) `step -p`; `--mode json`, `--mode rpc`, `--mode acp` [P].
4. (b) `~/.stepcode/auth.json`, 0600; config folder `STEP_CODING_AGENT_DIR`; whether that moves the sign-in was not verified. (d) `--no-tools` disables all tools, plus `--no-extensions`, `--no-skills`, `--no-context-files` [P]. (e) not checked. (f) size not found; first release 22 Sept 2026; `step update`; auto-update switch not found.
5. Step Plan Paid Service Agreement [S]: no passing subscribed services to third parties in any form without permission; personal use of the subscribing account; the Chinese version also bars unlisted tools and interfaces. https://platform.stepfun.ai/docs/en/step-plan/paid-service-agreement . FORBIDDEN without permission.
8. Credit-based billing since 24 July 2026 [S].

### 2.9 Tencent: CodeBuddy Code (`codebuddy`) and Agent SDK
1. SDK package marked MIT, CLI "SEE LICENSE IN README.md" (text not seen) [P]. https://www.codebuddy.ai/docs/cli/ ; npm `@tencent-ai/codebuddy-code`, `@tencent-ai/agent-sdk`.
2. Account sign-in; personal key `CODEBUDDY_API_KEY`; enterprise client-credentials [P].
   - (a) **The SDK has its own sign-in call**: `authenticate()` returns `auth_url` to show the user, then waits (300 s default) [P]. This is the nearest thing found to a sign-in made for an embedding application. Note that the TypeScript result includes a `token` field, so our code WOULD see a token by that route.
3. (c) `-p --output-format stream-json --include-partial-messages`; `--serve` (HTTP), `--acp`; SDKs in TypeScript and Python [P].
4. (b) `CODEBUDDY_CONFIG_DIR` moves configuration and data; the exact sign-in file was not identified [P]. (d) `--tools ""` "disables all built-in tools"; `--strict-mcp-config`; the SDK loads no settings files by default [P]. (e) `usage_update` events with tokens and credits [P]. (f) SDK 258 MB, CLI 294 MB unpacked; 1,526 versions; `DISABLE_AUTOUPDATER=1` [P].
5. Hosting: service agreement https://www.codebuddy.ai/document/term , no clause found either way [S]. SILENT.
6. Enterprise OAuth needs CodeBuddy Code Premium [P]. Separate from Tencent Cloud's Coding Plan, below.

### 2.10 ByteDance: TRAE CLI (`traecli`)
1. https://docs.trae.cn/cli_about-trae-cli-2 [S]. Proprietary status and licence not found. (`bytedance/trae-agent` on GitHub is a separate API-key research agent.)
2. Account sign-in for personal and enterprise; personal access token for enterprise only; prints a URL where no browser is available [S].
3. `traecli exec`, ACP [S]; JSON lines output [3].
4. (b), (d), (e), (f): not found. 5. Hosting: not found. SILENT.

### 2.11 Nous Research: Hermes Agent and Nous Portal
1. MIT [P]. https://github.com/NousResearch/hermes-agent
2. Nous Portal subscription, device code, no tunnel needed (a) [P]. Sign-in lapses after 30 days without a refresh and at most one year from approval [P].
3. (c) `hermes chat -q ... --format stream-json`, `hermes acp`, an API server, **and `hermes proxy start`: a local OpenAI-compatible endpoint** [P].
4. (b) `$HERMES_HOME/auth.json`; refreshed by Hermes [P]. (d) The proxy is "raw model inference ... No [tools] - passthrough only" [P]. (e) `hermes portal info` for subscription; per-call accounting not checked. (f) version 1.0.6, repository active daily; size and auto-update switch not found (`hermes update` is a manual command).
5. **Other apps**: the docs' stated purpose is "Use your Nous Portal subscription ... as an OpenAI-compatible endpoint for external apps" [P apps/docs/content/en/user-guide/features/subscription-proxy.md]. Also a static Portal API key [P]; API-key requests may bill as pay-as-you-go [3]. ALLOWED for a user's own external apps. **Hosting by a third party: not found**; terms bar sharing credentials [S] https://portal.nousresearch.com/terms . Verdict: ALLOWED WITH CONDITIONS / ask.
   - Sign-in for third-party applications: a Nous reference file says plainly there is none: "There is no 'Sign in with Nous Portal' SSO that third-party apps can register as clients against." [P]
   - One subscription reaches 300+ models from many labs [P].

## 3. Fixed-key plans (a key a cloud gateway could hold)

| Provider | Key | Rule on application use | Source |
|---|---|---|---|
| Alibaba Coding Plan, Token Plan | `sk-sp-` | Forbidden: scripts, application backends, non-interactive | [S] alibabacloud.com/help/en/model-studio/coding-plan |
| Volcengine Ark Coding Plan (ByteDance, Doubao) | Ark key + plan address | Only AI coding or agent tools; "not for API calls" | [S] docs.volcengine.com/docs/ark/coding-plan-personal-plan-overview |
| Tencent Cloud Coding Plan | `sk-sp-` [3] | Forbidden: scripts, custom application backends | [S] cloud.tencent.com/document/product/1823/130092 |
| Baidu Qianfan Coding Plan | plan-only key | Forbidden: same wording | [S] cloud.baidu.com/doc/qianfan/s/imlg0beiu |
| Z.ai GLM Coding Plan | plan key | Forbidden outside supported tools; no resale or proxy | [S] see 2.5 |
| Kimi Code | up to 5 keys | Personal interactive use | [S] see 2.3 |
| MiniMax M Plan | subscription key | Other tools yes; hosting silent | [S] see 2.6 |
| Xiaomi Token Plan | `tp-` | Forbidden: application backends | [S] see 2.7 |
| Mistral Vibe key | plan key | Works, bills the API allowance since 1 Dec 2026 | [3] see 2.1 |
| Sakana API platform ($20 to $200 a month) | API key | Not found. It is an API subscription, so the likeliest to suit an application; read its terms | [S] console.sakana.ai/pricing |

**A key being technically able to sit in a gateway does not make it permitted:** most of the plans above expressly exclude application backends.

## 4. Sign-in offered to third-party applications

None found that a third party can register for. Nearest: Tencent's SDK `authenticate()` (2.9) and Nous's local proxy (2.11).

## 5. Open, needing a person or an unblocked network

1. Read the actual terms pages listed above, first Mistral (commercial and consumer), MiniMax usage rules, Nous Portal, CodeBuddy, Sakana.
2. Written answers from Mistral, MiniMax and Nous on this exact case: the customer's own cloud account runs the program, each user signs in personally, our application drives it.
3. Test with real subscriptions; nothing here was installed, signed in or run. The all-tools-off settings, and Step Code's movable store, need a real check.
