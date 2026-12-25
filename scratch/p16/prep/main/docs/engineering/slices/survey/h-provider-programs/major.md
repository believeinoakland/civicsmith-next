# Provider-owned programs that run on a user's subscription: major providers

Read date for every page: 22 December 2026 (UTC).

Labels: **[P]** read on the provider's page (own docs site, own GitHub repository, or npm registry entry). **[S]** search summary only; the page was not opened, so quoted words may not be exact. **[NF]** not found. **[I]** my inference.

**Not reachable from this session** (network settings refuse the host): openai.com, kiro.dev, aws.amazon.com, docs.x.ai, x.ai, antigravity.google, dev.meta.ai, developers.googleblog.com. github.com terms and discussion pages returned 403. So the binding legal terms of OpenAI, xAI, Google Antigravity, Amazon Kiro, Meta and GitHub's Generative AI Services Terms were NOT read. OpenAI's docs, xAI's repository guide and GitHub's docs were read.

## Verdicts

| Provider | Hosting the unmodified program for users |
|---|---|
| Anthropic | Allowed with conditions for hosting Claude Code. Whether our own assistant UI may drive it on plan sign-in is unclear: get it in writing |
| OpenAI | Forbidden through Codex's own sign-in. Alternative: Sign in with ChatGPT, by approval |
| Google | Conflicting: terms reportedly allow the unmodified CLI behind another UI; FAQ and staff reportedly say no on consumer plans |
| GitHub | Documented and supported for multi-user apps (Copilot SDK); licence allows redistribution; service terms unread |
| Microsoft 365 Copilot | Preview, not on Linux; hosting silent |
| Amazon Kiro | Reported restriction on outside harnesses; hosted web app not addressed |
| xAI | No statement found in the repository guide; terms unread |
| Meta | Credential confined to Meta's harness [S]; hosting not addressed |
| Apple | Not applicable |

---

## 1. Anthropic: Claude Code and Claude Agent SDK

1. **Program.** Claude Code (`claude`); Agent SDK (TypeScript, Python), which "spawns and supervises a `claude` CLI subprocess" [P, https://code.claude.com/docs/en/agent-sdk/hosting]. Proprietary: "All rights reserved. Use is subject to Anthropic's Commercial Terms of Service" [P, https://raw.githubusercontent.com/anthropics/claude-code/main/LICENSE.md].
2. **Plans.** Pro, Max, Ultra, Team, Enterprise [P, https://code.claude.com/docs/en/authentication].
3. **Machine use.** `claude -p`, JSON and stream-JSON, Agent SDK; container hosting documented [P].
4. **Sign-in storage and renewal.** Linux: `~/.claude/.credentials.json`, mode 0600. Claude Code refreshes it, but the login has a hard end date: "Using Claude Code doesn't extend the login." The page's example shows an end window (20-23 Nov 2026); the normal length is not stated [P].
5. **KEY POINT** [P, https://code.claude.com/docs/en/legal-and-compliance]
   - Allowed with conditions: "preinstalling or running Claude Code in your products or services (e.g. in hosted sandboxes or other agent infrastructure) requires agreeing to our Commercial Terms of Service and complying with the conditions below".
   - "The Claude Code binary must not be modified... customers may not remove, disable, or restrict any authentication method built into it".
   - "Customers may not pay for, resell, or intermediate Claude usage on their end users' behalf. Each end user must authenticate with their own..."
   - "Nor does it prevent an end user from signing in to the unmodified Claude Code binary with their own Claude subscription, including where a platform hosts Claude Code".
   - Against: "Anthropic does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users." Developers "including those using the Agent SDK, should use API key authentication". Also "developers may not collect, store, or intermediate Claude.ai credentials or session tokens".
   - Agent SDK page: "Unless previously approved, Anthropic does not allow third party developers to offer claude.ai login or rate limits for their products, including agents built on the Claude Agent SDK." [P, https://code.claude.com/docs/en/agent-sdk/overview]
   - Naming: plain text such as "runs Claude Code" is fine; no use of the name or logo in our product or feature name.
   - **Reading [I]:** a user signing in to the unmodified binary that we host is expressly covered. Our own chat screen feeding prompts to that binary sits between the two passages: it could be read as "routing requests on behalf of users". Agent SDK plus plan sign-in needs prior approval. Sealing the credentials file ourselves also comes close to "store". Ask Anthropic in writing (the page names its contact-sales form).
6. **Plan differences.** Consumer Terms cover Free/Pro/Max/Ultra; Commercial Terms cover Team/Enterprise/API. The "route requests" ban names Free, Pro, Max, Ultra and not Team/Enterprise; do not read that as permission. Consumer Terms bar automated access "Except when you are accessing our Services via an Anthropic API Key or where we otherwise explicitly permit it", and making the account available to others [P, https://www.anthropic.com/legal/consumer-terms].
7. **Limits.** "Advertised usage limits... assume ordinary, individual usage of Claude Code and the Agent SDK" [P]. SDK and `claude -p` draw from the plan's limits [P, https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan].
8. **Changing.** A changed treatment of Agent SDK usage was announced and paused 15 June 2026 ("For now, nothing has changed"). Since 7 Oct 2026 Max, Ultra and Team include monthly API credits usable with an API key [P, same page].

Added facts:
- (a) Prints a login URL; the browser shows a code to paste into the terminal. `claude setup-token` makes a one-year token for `CLAUDE_CODE_OAUTH_TOKEN`; it is printed, so our code or the user would handle it [P].
- (b) `CLAUDE_CONFIG_DIR` moves the folder, credentials included, one per user; the hosting page recommends this per tenant [P].
- (c) Command line or SDK over stdio; streams with `--output-format stream-json --include-partial-messages` [P].
- (d) `--tools ""` disables all built-in tools; `--disallowedTools "*"` removes every tool, MCP included; `--strict-mcp-config` ignores other MCP configuration. `--bare` is NOT usable: it does not read plan sign-in [P]. `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1` stops non-model traffic [P].
- (e) JSON result has `total_cost_usd` and per-model figures, a client-side estimate, not a bill [P].
- (f) npm 2.1.355 (22 Dec 2026); Linux x64 package about 326 MB unpacked; 21 stable releases in 30 days [P, npm registry]. Suggested host size 1 GiB RAM, 5 GiB disk, 1 CPU per agent. Native installs auto-update; can be disabled (the variable above also stops it); a "stable" channel exists [P, https://code.claude.com/docs/en/setup].

---

## 2. OpenAI: Codex CLI, app-server, Codex SDK

1. **Program.** Codex CLI (`codex`), `codex app-server`, `@openai/codex-sdk`. Apache-2.0 [P, https://github.com/openai/codex]. Docs now live at learn.chatgpt.com.
2. **Plans.** ChatGPT sign-in; pricing page covers Plus, Pro, Business, Enterprise, Edu [P, https://learn.chatgpt.com/docs/pricing].
3. **Machine use.** `codex exec --json`; app-server JSON-RPC over stdio; SDK. Docs show use in Docker [P].
4. **Storage and renewal.** `~/.codex/auth.json` (plaintext) or OS keyring. Codex refreshes it itself, about every 8 days or on a 401 [P, https://learn.chatgpt.com/docs/auth, .../auth/ci-cd-auth].
5. **KEY POINT: forbidden** [P, https://learn.chatgpt.com/docs/app-server, "Auth endpoints"]
   > "App-server authentication has never been permitted for commercial or hosted services. We launched Sign in with ChatGPT to support these use cases".

   Local or open-source applications may keep using it, though migration is recommended. The sentence names app-server authentication. No separate statement on hosting `codex exec` was found [NF]; do not treat that as a loophole. The CI guide limits stored sign-in to "trusted private automation" and says API keys are the right way for automation [P].

   **Alternative route: Sign in with ChatGPT** [P, https://developers.openai.com/siwc]. OAuth that can grant plan usage.
   - "If you're interested in offering it in a paid or remotely hosted app, complete the interest form" [P, .../siwc/token-sharing-open-source].
   - Open-source and locally run apps can self-register without approval. A self-hosted VM guide exists for open-source apps [P, .../self-hosted-vms]. Whether a non-open-source app run in each customer's own cloud account counts is not addressed; "remotely hosted" suggests approval is needed [I].
   - Codex app-server can still be the engine, but then OUR code holds and refreshes the token: "Manage token renewal in your app" [P, .../codex-app-server]. This breaks the "never touches the token" aim.
   - Partners with plan usage include Notion, Vercel, Warp, Devin, Amp [P, https://learn.chatgpt.com/docs/sign-in-with-chatgpt].
6. **Plan differences.** Partner apps: Go, Plus, Pro, Business; Business admins must allow each app [P]. The developer quickstart still says Plus and Pro [P]. Enterprise not listed [P]. Codex access tokens for automation exist for Business and Enterprise only, for "trusted" internal workflows [P, https://learn.chatgpt.com/docs/enterprise/access-tokens].
7. **Limits.** App use counts against the plan; user or admin can set a weekly percentage cap per app [P].
8. **Changing.** Commercial Sign in with ChatGPT is a "limited trial" [P].
   OpenAI's Terms of Use were not read (host blocked).

Added facts:
- (a) `codex login --device-auth` (beta; must be enabled in ChatGPT security or workspace settings); app-server `chatgptDeviceCode` [P].
- (b) `CODEX_HOME` moves the folder; `cli_auth_credentials_store = file | keyring | auto | ephemeral` [P].
- (c) Command line, SDK, app-server; streams JSONL events and message deltas [P].
- (d) `features.shell_tool=false`; `web_search="disabled"`; `sandbox_mode="read-only"` (default for `codex exec`); `sandbox_workspace_write.network_access`. One switch that disables everything: [NF].
- (e) `turn.completed` carries token usage; app-server `account/rateLimits/read` and `account/usage/read` [P].
- (f) npm 0.179.0 (17 Dec 2026), 12 stable releases in 30 days [P]. Installed size: [NF]. `check_for_update_on_startup=false` stops the check [P].

---

## 3. Google

### 3a. Antigravity CLI (`agy`), the current program for individuals
1. **Program.** Antigravity CLI [P, https://github.com/google-antigravity/antigravity-cli]. Licence: [NF].
2. **Plans.** Free, Google AI Pro and Ultra, or Google Cloud [P, Gemini CLI README]. Sign-in with Google.
3. **Machine use.** `agy -p`, JSON and stream-JSON, and ACP [S, https://antigravity.google/docs/cli/headless/]. Container use: a forum reply reportedly recommends "one agy task at a time" on a cloud server [S].
4. **Storage.** "authenticates via the system keyring" [P]. Headless container file path: [NF].
5. **KEY POINT: sources conflict, terms not read.**
   - Terms rewritten about 1 Dec 2026: reported to permit running the unmodified harness through supported interfaces, including a third-party UI over ACP and the headless CLI [S, https://thenewstack.io/google-antigravity-orchestration-terms/ and others; binding text https://antigravity.google/terms].
   - Same reports: barred are using its OAuth tokens in third-party software, modifying the runtime, using it as a raw model proxy, and pooling or reselling entitlements [S].
   - The FAQ is reported still to say that wrapping `agy` inside third-party agents or applications is not supported on consumer plans [S]. Forum threads report both answers: orchestration from one's own scripts is fine; a third-party app on a personal plan is not [S, https://discuss.ai.google.dev/t/190447, /183051].
   - A hosted multi-user web app: [NF].
   - **Reading [I]:** not safe without a written answer from Google.
6. **Plan differences.** Workspace, Gemini Enterprise and Cloud use follow the terms the administrator signed [S].
7. **Limits.** Orchestrated sessions share the normal plan quota [S].
8. **Changing.** Terms and FAQ are out of step, so expect movement.

Added: (a) over SSH "prints an authorization URL to complete login locally" [P]. (b) relocation setting [NF]. (c) command line and ACP; stream-JSON [S]. (d) turning off all tools [NF]. (e) usage report [NF]. (f) install size, update rate, update switch [NF].

### 3b. Gemini CLI
- Apache-2.0. Now "Enterprise Code Assist only: Designed for Gemini Code Assist Standard / Enterprise licenses"; Google AI Pro/Ultra "moved to Antigravity CLI on June 18, 2026" [P, https://github.com/google-gemini/gemini-cli]. The older authentication page in the same repository still describes individual sign-in.
- "Directly accessing the services powering Gemini CLI... using third-party software, tools, or services (for example, using OpenClaw with Gemini CLI OAuth) is a violation of applicable terms" [P, .../docs/resources/tos-privacy.md]. That concerns calling the service directly; hosting the unmodified CLI is **silent**.
- For headless mode the docs recommend an API key or Vertex AI, not Google sign-in [P].
- Added: (a) browser sign-in; device code [NF]. (b) `GEMINI_CLI_HOME` relocates user configuration [P]. (d) `tools.core` allowlist and `tools.exclude` [P]. (f) npm 0.74.1 (17 Dec 2026), 122 MB unpacked, 7 stable releases in 30 days; `general.enableAutoUpdate` [P]. (c) streaming and (e) usage: not checked.

### 3c. Jules, Gemini Code Assist
Jules: one search returned nothing on third-party hosting or plan sign-in [NF]. Code Assist reaches the terminal through Gemini CLI above.

---

## 4. GitHub Copilot CLI and Copilot SDK (becoming Microsoft Copilot SDK)

1. **Program.** Copilot CLI, GitHub's own licence; Copilot SDK, MIT [P, https://github.com/github/copilot-cli, https://github.com/github/copilot-sdk].
2. **Plans.** "An active Copilot subscription", including a limited free tier for the SDK; organisation owners can disable the CLI [P].
3. **Machine use.** `-p`, `--output-format json`, `--acp`, SDK in six languages, and an official container image run "as a headless server for Copilot SDK clients": `ghcr.io/github/copilot-cli` [P].
4. **Storage and renewal.** OS keychain, or with consent plaintext `~/.copilot/config.json` on a headless server [P]. In the SDK's multi-user pattern "Your application is responsible for token storage, refresh, and expiration handling" [P].
5. **KEY POINT: documented as supported.**
   - GitHub OAuth setup page: "Best for: Multi-user apps, internal tools with org access control, SaaS products"; "Copilot requests are made on behalf of each authenticated user, using their Copilot subscription." [P, https://github.com/github/copilot-sdk/blob/main/docs/setup/github-oauth.md]
   - Licence: right "to reproduce and redistribute unmodified copies of the Software as part of an application or service", if it adds "material functionality beyond the Software itself" [P, https://github.com/github/copilot-cli/blob/main/LICENSE.md].
   - Container guide has a "Serving multiple users" section and advises a separate container, `COPILOT_HOME`, credentials and secret for each untrusted tenant [P, .../container/README.md].
   - Caveats: these are developer docs, not service terms. The Generative AI Services Terms (Business, Enterprise) returned 403 and were not read.
   - **Token point:** in the documented multi-user route our backend holds the user's GitHub token. To avoid this, run one container per user and let the CLI do its own device-code sign-in; the SDK then "uses their stored credentials" [P for each part; I for the combination]. The docs also describe "runtime-managed sign-in" with our own OAuth app ID; not explored.
6. **Plan differences.** Business/Enterprise under the Generative AI Services Terms, or Microsoft's Product Terms if bought there; everyone else under section J of the GitHub Terms of Service [P]. Administrators can block use.
7. **Limits.** Each prompt counts toward the user's allowance; per-user rate limits apply [P]. "a single login may not be shared by multiple people" [P, GitHub Terms of Service].
8. **Changing.** The SDK is moving to the Microsoft organisation; "No immediate changes are required" [P].

Added: (a) device code, chosen automatically in remote or headless settings; `--device-code` forces it [P]. (b) `COPILOT_HOME` [P]. (c) command line, SDK, local server, ACP; `--stream on` [P]. (d) `--available-tools`, `--excluded-tools`, `--disable-builtin-mcps`; SDK `mode: "empty"` with `availableTools: []`, shown in the container guide [P]. (e) `account.getQuota()` in the SDK [P]. (f) npm 1.0.129 (18 Dec 2026), Linux x64 package about 258 MB, 15 stable releases in 30 days; `COPILOT_AUTO_UPDATE=false` or `--no-auto-update`; the image is pinned with updates off [P].

### Microsoft 365 Copilot
Copilot CLI can sign in with Microsoft Entra and use a Microsoft 365 Copilot licence: public preview, Frontier customers only, administrator settings and usage-based billing required, **Windows and macOS only** [P, GitHub docs repository, authenticate-copilot-cli.md]. No Linux container route today. Linux reported to follow [S, github.blog changelog 17 Nov 2026]. Third-party hosting: [NF].

---

## 5. Amazon: Kiro CLI (successor to Amazon Q Developer CLI)

1. **Program.** Kiro CLI, "a closed-source product"; the open-source Q CLI gets only critical security fixes [P, https://github.com/aws/amazon-q-developer-cli]. Licence text: [NF].
2. **Plans.** Headless API keys for Pro, Pro+, Pro Max and Power; administrators must enable them where they manage the plan [S, https://kiro.dev/docs/cli/headless/].
3. **Machine use.** `kiro-cli chat --no-interactive`; `kiro-cli acp` (JSON-RPC over stdio) [S].
4. **Storage and renewal.** [NF].
5. **KEY POINT: restricted, by search summary only.** The FAQ is reported to say that using a subscription through outside tools such as OpenClaw, which routes requests outside Kiro's native interfaces, "is not permitted", and to list what is covered: Kiro's own apps, "ACP compatible IDEs", and automation in software development [S, https://kiro.dev/faq/]. A hosted web app is not on that list. No approval route found [NF].
6. **Plan differences.** Administrator control of keys only [S].
7. **Limits.** Credits by plan [S]; specific to hosting [NF].
8. **Changing.** Amazon Q Developer IDE plugins and paid subscriptions end support 30 April 2027 [S, https://aws.amazon.com/blogs/devops/amazon-q-developer-end-of-support-announcement/]; whether that covers the old CLI is unclear.

Added: (a) `kiro-cli login --use-device-flow` [S]. (b) [NF]. (c) command line and ACP; streaming [NF]. (d) `--trust-tools=` limits pre-approval [S]; full switch-off [NF]. (e) [NF]. (f) closed source; size, update rate, update switch [NF].

Note: a Kiro API key drawn from the subscription is a key, so it could suit an ordinary key store technically; the FAQ restriction would still apply [I].

---

## 6. xAI: Grok Build (`grok`)

1. **Program.** Grok Build, Apache-2.0, source published [P, https://github.com/xai-org/grok-build].
2. **Plans.** SuperGrok or X Premium+ [S]. Sign-in through auth.x.ai [P].
3. **Machine use.** "headlessly for scripting/CI, or embedded in editors via the Agent Client Protocol"; the headless guide says to use it to "build integrations" [P]. Linux binary [P].
4. **Storage and renewal.** `~/.grok/auth.json`, mode 0600; Grok refreshes in the background [P].
5. **KEY POINT: nothing found on hosting in the README or the authentication and headless guides [P]; terms not read.** The Acceptable Use Policy is reported to bar "unauthorized" automated access [S, https://ai.info/policies/xai/acceptable-use-policy/2026-12-01]. An X post by the Grok bot says an unmodified CLI with the user's own login fits intended use; that is a chatbot answer and carries no weight.
   Third-party OAuth: community projects report using a shared xAI sign-in for outside programs; no official xAI programme found [S / NF].
6. **Plan differences.** Customer single sign-on for organisations [P]; otherwise [NF].
7. **Limits.** [NF].
8. **Changing.** [NF].

Added: (a) `grok login --device-auth` [P]. (b) `GROK_HOME` [P]. (c) command line, `grok agent stdio` (ACP); `streaming-json` [P]. (d) `--tools` allowlist and `--disallowed-tools` (headless); MCP meta-tools stay on unless denied [P]. (e) `usage` and `modelUsage` in JSON; cost is often left out on plan sign-in [P]. (f) npm 1.0.116 (17 Dec 2026), 25 stable releases in 30 days; `--no-auto-update` or `auto_update = false` [P]. Size [NF].

---

## 7. Meta: Muse Code (`muse`)

1. **Program.** Muse Code CLI, launched August 2026; SDK in developer preview [S]. Licence [NF].
2. **Plans.** Its own subscriptions, reported at $5, $15, $50 and $200 a month; Meta's help page is reported to say three plans [S, https://dev.meta.ai/help/subscriptions/what-is-a-muse-code-subscription].
3. **Machine use.** `muse exec --json`; SDK over stdio [S].
4. **Storage.** `~/.config/muse/auth.json` or under `$XDG_CONFIG_HOME` [S]. Renewal [NF].
5. **KEY POINT: hosting not addressed in what was found; credential confined.** Terms section 3.2 is reported to say the subscription credential may be used only within the coding harness, not outside it or to get around limits [S, https://dev.meta.ai/legal/terms-of-service]. A GitHub issue quotes the terms as barring use of the Services "on behalf of any third party" [S]. Server-side enforcement since 29 Oct 2026 is a single blog's claim [S].
6. to 8. [NF].

Added: (a) `muse login` device code [S]. (b) `$XDG_CONFIG_HOME` [S]. (c) command line, SDK; JSONL events [S]. (d), (e), (f) [NF].
The Llama API is key-based as far as known; not researched further.

---

## 8. Apple

Not applicable [S, https://developer.apple.com/private-cloud-compute]. Private Cloud Compute access is built into Apple's operating systems for apps by eligible small developers. No program for a Linux container was found.

---

## Providers offering a sign-in for third-party applications

| Provider | Route | Access |
|---|---|---|
| OpenAI | Sign in with ChatGPT with plan usage | Open-source/local: self-service. Paid or hosted: interest form and approval [P] |
| GitHub | GitHub OAuth App or GitHub App plus Copilot SDK | Self-service, documented; no approval step mentioned [P] |
| Anthropic | None; claude.ai login in third-party products barred unless previously approved [P] | By approval |
| Google, Amazon, Meta | None found | [NF] |
| xAI | Community reports only | [S] |

## Before building
1. Anthropic: ask whether our own chat screen may drive an unmodified, hosted Claude Code signed in by each user, whether turning its tools off by flags is acceptable, and whether we may keep its credentials folder encrypted.
2. OpenAI: submit the Sign in with ChatGPT interest form. Do not host Codex sign-in.
3. Google: ask about a hosted, multi-user web application. Read the live terms and FAQ first.
4. Have someone read the blocked pages listed at the top, xAI, Kiro, Meta and GitHub terms above all.
