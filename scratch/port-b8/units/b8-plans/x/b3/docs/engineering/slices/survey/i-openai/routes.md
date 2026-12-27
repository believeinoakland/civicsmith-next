# OpenAI as first provider: routes, terms, data, models

Checked 22 December 2026. Nothing was run against a live account.

Labels: **[P]** read on the page. **[NF]** not found. **[I]** inference, mine.

**Revised the same day** after openai.com, help.openai.com and platform.openai.com were opened. The terms and policies are now quoted from source. All loaded without refusing automated reading. Still unread: dashboard screens behind a login (key permission dialog, workload identity screens), and community.openai.com (blocked).

This is a reading of published terms, not legal advice.

## Verdicts

| Route | Verdict |
|---|---|
| 1. API key stored in AI Gateway (BYOK), called through the Workers AI binding | **Works.** Documented path in which the Worker holds neither an OpenAI key nor a Cloudflare token. HTTP and streaming. WebSocket needs a Cloudflare token |
| 2. Cloudflare federated credential to OpenAI workload identity | **Works, with conditions.** No stored key at all. Goes beside AI Gateway, not through it. Only `api.openai.com`, so no regional endpoints |
| 3. Sign in with ChatGPT (SIWC), self-registered open-source flow | **Blocked for a team's cloud-hosted app under the published Terms.** Token storage "must be local ... not in a remote or managed environment"; requests may come only from "the user's local runtime or a remote runtime only that user controls" (section C3) |
| 4. SIWC as an approved partner | **Conditional on OpenAI's approval** (interest form). The Terms contain no partner exception, so approval would need to vary them in writing [I]. App still holds the token |
| 5. Codex app-server with a ChatGPT login | **Blocked** for commercial or hosted services |
| 6. `codex exec` / SDK with a personal ChatGPT login copied into a container | **Not a product route.** Documented only for "trusted private automation"; no permission found for a third party's app |
| 7. Codex access token or service account (Business, Enterprise) | **Conditional.** Documented for a workspace's own trusted automation. Not for general API calls; whether a third party's app counts is not stated |

By account type:

| Customer has | Use |
|---|---|
| OpenAI API organization, any size | Route 1 or 2 |
| ChatGPT Pro or Business | Route 1 or 2, paid partly by the free monthly API credits (section C7) |
| ChatGPT Go, Plus, Enterprise, Edu | Needs a separate, separately billed API organization, then route 1 or 2 |
| No OpenAI account | Cloudflare Unified Billing serves OpenAI models with no OpenAI account (section A6) |

---

## A. API key through AI Gateway (BYOK)

**1. Endpoint** [P, https://developers.cloudflare.com/ai-gateway/usage/providers/openai/]
- `https://gateway.ai.cloudflare.com/v1/{account_id}/{gateway_id}/openai/responses`
- A cURL example is headed "Responses API with Stored Keys (BYOK) / Unified Billing" and sends only `cf-aig-authorization: Bearer {CF_AIG_TOKEN}`.

**2. Do not send an OpenAI authorization header** [P, https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/]
> "AI Gateway substitutes the stored provider key only when the provider authorization header is absent. ... Placeholder values cause a provider authentication error."

The OpenAI SDK always sends one. The provider page's SDK example puts the Cloudflare token in `apiKey`, which does not sit easily with that sentence; test it, or strip the header.

**3. No credential in our code, not even Cloudflare's** [P]
> "Requests made through bindings are **pre-authenticated** within the associated Cloudflare account." (https://developers.cloudflare.com/ai-gateway/configuration/authentication/)

Cloudflare's `createAI` (Agents SDK, `agents/models/ai-sdk`) takes a vendor model object such as `openai.responses("...")` and "sends the same request, with the same method, headers, and body, through the binding to AI Gateway's provider-native endpoint"; "By default, the provider removes the vendor's credential header ... so AI Gateway supplies the key" (https://developers.cloudflare.com/agents/models/ai-sdk/). It has a `byokAlias` option.

Plain `env.AI.run("openai/...")` is a different path: `createAI` sends catalog models "in the OpenAI chat completions format", and only the `default` key alias is consulted. Prefer the model-object path for the Responses API.

**4. Feature by feature**

| Feature | Status through the gateway |
|---|---|
| Streaming | Supported. Timeout counts to first part only: "As long as the first part of the response returns within the specified timeframe ... your gateway will wait" [P, .../configuration/request-handling/] |
| Tool calls, structured outputs | Body is passed through on the provider-native endpoint [I from A3]. No OpenAI-specific page says so [NF] |
| Background mode (`background: true`, then `GET /responses/{id}`) | [NF]. The gateway's own "background" option belongs to `/ai/run`, a different feature. Trial needed for the GET, cancel and resume calls |
| WebSocket | Supported: `wss://gateway.ai.cloudflare.com/v1/<account_id>/<gateway>/openai/responses`. "A stored BYOK key must use the `default` alias". Page says you must include `cf-aig-authorization`, so a Cloudflare token is needed. No binding route for WebSocket found [P, .../usage/websockets-api/realtime-api/] |
| Files upload (`/openai/files`) | Not documented for OpenAI. `createAI` says "Multipart bodies ... work" [P]. Trial needed |

OpenAI side: WebSocket "Connections last up to 60 minutes" and mode is "compatible with both Zero Data Retention (ZDR) and `store=false`" [P, https://developers.openai.com/api/docs/guides/websocket-mode]. Background mode "temporarily stores response data even when you set `store` to `false`" [P, .../guides/background].

**5. Two gateway settings that matter**
- **Silent fallback to Cloudflare billing.** If the stored key is missing, Unified Billing can serve the request on Cloudflare's credentials. "Turn on **Require provider credentials**" (`byok_only: true`) to stop it; failure is then HTTP 400, code 2044 [P, .../features/unified-billing/].
- **Gateway logs hold prompts and answers by default.** "Logs are enabled by default for each gateway." `cf-aig-collect-log-payload: false` keeps metadata only [P, .../observability/logging/].
- Also: any account-wide `AI Gateway Run` token can spend stored keys; scope tokens to one gateway [P, .../configuration/authentication/].

**6. Unified Billing** needs no OpenAI account: "You do not need to supply your own API keys" [P, .../usage/worker-binding-methods/]. "A 5% fee is applied to all credits purchased"; 200 requests per 60 seconds per account; optional ZDR routing for these requests only [P].

**7. Keys and narrowest permission**
- "A deployed application ..." should use "A project service account and its API key" [P, https://developers.openai.com/api/docs/guides/api-keys].
- "Key scopes can restrict what the key can do, but they don't grant permissions that the user or service account doesn't have." A service account with no default role cannot make model requests until permissions are assigned [P].
- Permission table: "Responses API | Create responses | `Read`, `Write`"; custom-role eligible [P, .../guides/rbac].
- **Narrowest set [I]:** Responses API Write. Add Responses Read for background polling and stored responses, List models Read for a model picker or a free connection test, Files Read/Write only if files are uploaded. The exact labels in the key dialog, and whether Write alone is enough or "Model capabilities: Request" is also needed, could not be checked (dashboard blocked). The table describes Model capabilities as "chat completions, audio, embeddings, and images", which suggests it is not needed.
- Keys can be given an expiry; administrators can cap lifetimes [P, changelog and .../guides/production-best-practices].

**8. Limits: both kinds exist** [P, https://developers.openai.com/api/docs/guides/spend-limits]
- "Spend alerts do not enforce a cap."
- "Hard spend limit | Affected API requests return a `429` error", at organization, project or **API key** level, monthly.
- "Enforcement is not instantaneous, so recorded spend can slightly exceed the configured amount."
- Error codes: `organization_spend_limit_exceeded`, `project_spend_limit_exceeded`, `api_key_spend_limit_exceeded`; separately `organization_usage_limit_exceeded` and `credit_balance_exhausted`.
- AI Gateway has its own budgets, now called Policies (spend limits are deprecated); works with BYOK "for models with known pricing"; "eventually consistent" [P, .../features/spend-limits/, .../features/policies/].

---

## B. Workload identity through a Cloudflare federated credential

Main page [P]: https://developers.cloudflare.com/workers/configuration/federated-credentials/openai/ (dated 16 Dec 2026).

**1. Setup**
1. Deploy the Worker once to get its permanent Worker ID.
2. In OpenAI: Organization Settings > Security > Workload Identity Provider. Issuer `https://oidc.cloudflare.com/accounts/<ACCOUNT_ID>/federated`, audience `https://api.openai.com/v1`.
3. Create a service account mapping matching `sub` = `worker:<WORKER_ID>` exactly; also require `execution` = `deployed`. Restrict its permissions.
4. Add the binding: `federated_credentials` with `provider: "openai"`, `identity_provider_id`, `service_account_id`. **These two IDs are not secrets.**
5. Call `env.OPENAI.fetch(...)`, or give the OpenAI SDK a placeholder key and that fetch.

**2. Our code never sees a credential**
> "neither the OIDC JSON Web Token (JWT) nor the temporary provider credential enters your Worker's memory" [P, .../federated-credentials/]

**3. Role needed.** "You need permission to manage Workload Identity Providers and service account mappings for the organization" [P, https://developers.openai.com/api/docs/guides/workload-identity-federation]. In the role table, OIDC configuration is Read/Write for **organization owners only** and is not available to custom roles [P, .../guides/rbac]. So the customer needs an organization owner, once.

**4. Endpoints**
- "**Allowed host:** `https://api.openai.com` only." So `eu.api.openai.com` and other residency hosts cannot be used through the binding [I, direct consequence].
- Blocked: `/v1/organization`, `/v1/realtime/client_secrets`, `/v1/realtime/sessions`, `/v1/realtime/transcription_sessions`, `/v1/chatkit/sessions`.
- OpenAI also refuses these tokens on Admin API, `DELETE /v1/models/{id}` and `POST /v1/images/request_audit` [P, https://developers.openai.com/api/reference/workload-identity-federation].
- The Responses API is the page's own example. Streaming: the binding "streams request and response bodies without buffering" [P, .../oidc-identity/]. Background, files: nothing blocks them [I]. **WebSocket through the binding: [NF].**

**5. Limits**
- Provider call times out "after 60 minutes".
- OpenAI default quota: 1,000 providers per organization, 1,000 mappings per provider.
- Access token lasts at most one hour and "never outlives its external subject token"; Cloudflare's token lasts five minutes. Cloudflare renews it.
- Exactly one enabled mapping must match.
- No local development signer and `wrangler dev --remote` is rejected: test on a Preview or deployed Worker with its own mapping (Preview subject is `worker:<WORKER_ID>:preview:<PREVIEW_ID>`).
- Workers with the binding get no Version URLs. "Workers for Platforms: Not supported on user Workers".
- Deleting and recreating the Worker changes its ID and breaks the trust. Renaming does not.
- Our deploy step has to write each team's two IDs into its configuration.

**6. Status.** OpenAI released workload identity federation in May 2026 [P, changelog]; no beta label on the API path. Cloudflare's page has no beta label either; explicit "generally available" wording [NF]. (Codex's own workload identity **is** "in beta and must be enabled for your workspace" [P].)

**7. Through or beside AI Gateway: beside.** The binding reaches only `api.openai.com`, so the request never passes the gateway [I from the host rule]. No documented way to give AI Gateway a federated OpenAI identity [NF]. Consequences: no gateway logs, gateway budgets or routing. Use OpenAI's hard limit at project level instead; the key-level limit has no key to attach to [I].

A workaround exists (an `oidc_tokens` binding in a separate gateway Worker of ours, sending the token on to AI Gateway) but our code would then hold a token.

---

## C. ChatGPT subscriptions

### C1. Who may register for SIWC [P]
- "Sign in with ChatGPT is currently available to selected commercial partners through a limited trial. ChatGPT plan usage is available to **all open-source partners and selected private clients**." (https://developers.openai.com/siwc/quickstart)
- "These docs explain ChatGPT plan usage for open-source and locally hosted apps. If you're interested in offering it in a **paid or remotely hosted app**, complete the interest form." (.../siwc/token-sharing-open-source)
- Cookbook: "available for open-source tools and **personal projects that run locally**. If you're building a paid or remotely hosted app, join the waitlist to request access **before offering it to users**." (https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt)
- Self-registration is automatic: first sign-in uses `client_id=dynamic_agent_client`, no secret, no partner key, and returns a client ID bound to that user and workspace.
- The official kit is "for developers building open-source apps **that run on a user's own machine**", under a **Noncommercial License**: excludes operation "by or for a business, employer, or client"; "Nonprofit status alone does not make a purpose noncommercial" [P, https://github.com/openai/sign-in-with-chatgpt-devkit]. The kit cannot be shipped in a product; writing our own client is not covered by that licence.

### C2. Definitions
The SIWC Terms define only "SIWC", "your application" ("an application you develop or maintain") and "Authentication Tokens". **"Remotely hosted", "paid", "open-source" and "partner" are not defined** in the Terms, Service Terms, help articles, interest form or developer pages [NF]. The Terms make no distinction between open-source and partner apps.

### C3. An open-source app each customer runs in its own cloud account
**SIWC Terms**, effective 4 November 2026 [P, https://openai.com/policies/sign-in-with-chatgpt-terms/]. They also incorporate the consumer Terms of Use and the Service Terms.

Section 1, on tokens, in full:
> "Obtain and use SIWC access and refresh tokens ("Authentication Tokens") only through OpenAI's supported sign-in flow and as authorized by the user. Do not ask users for their ChatGPT passwords or session cookies, or other data that is not necessary to provide your app's functionality through SIWC."
>
> "Keep account information and Authentication Tokens secure. **Any persistent storage of Authentication Tokens must be local and under the user's control, not in a remote or managed environment.**"

Section 3.1, for plan usage. You must not enable or encourage:
> "Pooling, transferring, reselling, gifting, or sharing ChatGPT plan usage or Authentication Tokens, except for token handling expressly permitted by these Terms."
>
> "Using one user's subscription to fulfill another user's requests."

The app must meet:
> "User control. Requests must originate from the user's local runtime or **a remote runtime only that user controls**."
>
> "User authorization. Requests must be for the authenticated user and arise from their activity or expressly authorized automations or background processes. Obtain express consent before background use. **Another user's activity must not trigger requests to the authenticated user's account.**"
>
> "Connected application only. ... Do not provide general-purpose API access for other tools or unrelated requests."
>
> "No charge. Users must be able to use their ChatGPT plan through SIWC without paying you or upgrading to a paid version of your application."

**Does this bar a small separate program in the team's own Cloudflare account from holding and refreshing a member's token? Yes, on the plain words [I]:**
1. A refresh token kept in a Durable Object, secret store or container disk is persistent storage in a remote environment. Making it a separate program does not change where it is stored.
2. A team account with more than one administrator is not "a remote runtime only that user controls".
3. Shared team work would let one member's activity spend another's plan.

**What the Terms leave open [I]:**
- One person, alone, whose own Cloudflare account only they control: requests from there meet the "remote runtime" test, but the refresh token still may not be stored there. The rule is on *persistent* storage, so a program on the person's own computer could keep the refresh token and pass one-hour access tokens to the remote runtime, held in memory only. This is narrow, stops when the computer is off, and is a reading, not something OpenAI states.
- OpenAI's own self-hosted VM guide has the user copy `refresh_token` to a VM and says "Let the VM own later refreshes" [P, https://developers.openai.com/siwc/token-sharing-open-source/self-hosted-vms]. That conflicts with section 1. The guide covers one user's VM, not a team's account. Only OpenAI can settle it.

Redirect limits [P, .../sign-in]: "Use an HTTP loopback callback on `127.0.0.1` ... only the port may vary ... Do not substitute with `localhost`." A web application cannot complete this sign-in in the browser alone; each user would need a local helper. No device-code option for SIWC found [NF].

Interest form [P, https://openai.com/form/sign-in-with-chatgpt-interest/]: work email, name, company, website, whether "Sign in only" or "Sign in and ChatGPT plan use for AI requests", and a description of each product.

### C4. Who holds the token
The app does, always. "Manage token renewal in your app" (.../codex-app-server). Access token: one hour. Refresh token: 30 days, replaced at each refresh. OpenAI "does not currently notify your tool when a user disconnects". This contradicts "our code never has access to a credential" unless a separately owned component holds it.

### C5. Plans, models, limits
- Plans: Go, Plus, Pro, Business on the user page (https://learn.chatgpt.com/docs/sign-in-with-chatgpt) [P]; the help article agrees for "participating commercial apps" and adds "Supported open-source tools remain available to all ChatGPT users" [P, https://help.openai.com/en/articles/20001542]. The developer quickstart still says "Plus and Pro" [P]. Enterprise and Edu are not listed for plan usage.
- Business: an admin must set "Use ChatGPT plan" to **Allowed** for each app. How a self-registered app appears in that list: [NF].
- Models: read per account from `GET /v1/models` with the user's token (entries with `visibility: "list"`). Examples use `gpt-6.1-sol` and `gpt-6.2-sol`. No fixed list.
- Usage: counts against the plan. Plus shares one five-hour limit across all apps; "does not apply for Pro users". Per-app weekly cap from 10% to 100%. Estimates for Plus and Standard Business per five hours: GPT-6.3 Astra 18-150 messages, GPT-6.2 Sol 17-180 (https://learn.chatgpt.com/docs/pricing).

### C6. Request limits on this route [P, .../preview-limitations]
- "Set `store: false` and `stream: true`."
- "Omit `background`, `conversation`, `max_output_tokens`, `max_tool_calls`, `metadata`, `moderation`, `multi_agent`, `prompt`, `prompt_cache_retention`, **`safety_identifier`**, `temperature`, `top_logprobs`, `top_p`, `truncation`, and `user`."
- No `previous_response_id` over HTTP.
- "Unsupported tools: Image generation, file search, Code Interpreter, native computer use, hosted MCP/connectors, and Responses `tool_search`." Function tools must be grouped in namespaces or sent through `additional_tools`.
- No Files upload API. Text, images and inline files are accepted.
- Structured outputs are not in the unsupported list and not confirmed either: trial.
- So an adapter written for the API route will not run unchanged on this route.

### C7. The better answer for Pro and Business subscribers: free API credits [P]
Sources: https://help.openai.com/en/articles/20001626 and https://developers.openai.com/api/docs/guides/chatgpt-api-credits

| Plan | Monthly API credit |
|---|---|
| Pro $100 / $200 / $500 | $100 / $200 / $500 |
| Business Standard | $20 per paid seat, pooled |
| Business Premium | $100 per paid seat, pooled |

- **Cap:** Business $500 per workspace per month, or $6,000 per annual cycle if paid annually (granted at once).
- **Not eligible:** Plus, Go, Free, free trials. "Enterprise, Edu and legacy Codex seats are not established eligible plans or seats for this offer."
- **Conditions:** paid and active at least 7 days; same email on both accounts; the claimant must **own** both the subscription or workspace and the receiving API organization ("Workspace membership or an admin role alone is not enough"). "Availability also depends on the enabled cohort and country."
- **Claim:** ChatGPT Settings > Billing (Business: workspace billing or Admin Console), or API Platform > Billing. Renews automatically after that.
- **Where it lands:** "The grant funds one linked API organization", chosen at claim time from those the person owns, or their Personal API organization. One subscription to one organization, and "an API organization can have only one such active link". So a team cannot stack several members' credits in one organization.
- **Expiry:** end of each billing cycle, no rollover; first grant is prorated.
- **Fragile:** unlinking destroys unused credits at once, and neither side can relink until the period ends. For Business, the link is removed if the linking owner leaves. "The benefit may change or be removed in the future."
- **Runs out:** purchased credits are used next if there are any; otherwise HTTP 429 `credit_balance_exhausted`. No payment method is required.
- **Covers:** Responses, Chat Completions, Agents, built-in tools. Not Codex through API keys.
- Service Credits are "non-transferable" [P, https://openai.com/policies/service-credit-terms/].

**Recommended setup [I]:** the team has its own API organization. A subscriber who is also an owner of that organization links their subscription to it. The team's key or federated credential belongs to the team. Avoid using a key from a member's Personal organization for the team: the member would be the contracting customer, and the Services Agreement forbids transferring API keys "from, to, or with a third party".

### C8. Codex
**Full wording** [P, https://learn.chatgpt.com/docs/app-server, "Auth endpoints"]:
> "If you've built a local or open-source application using Codex app-server authentication, you can continue using it, though we recommend migrating to Sign in with ChatGPT so users have greater control over and visibility into their usage. ... App-server authentication has never been permitted for commercial or hosted services. We launched Sign in with ChatGPT to support these use cases, and we're excited to see what you build. Join our partner waitlist here."

**What it covers.** The words name app-server authentication only. The pages for `codex exec`, the SDK, authentication and the GitHub Action contain no equivalent sentence, for or against [NF]. The intent (hosted services go through SIWC) is plain, so this is not a gap to build on [I].

**A user or organization running Codex for itself**
- Personal login: the CI guide is "an advanced workflow for enterprise and other **trusted private automation**"; "The right way to authenticate automation is with an API key"; "Do not use this workflow for public or open-source repositories"; one `auth.json` per runner, never shared across machines (https://learn.chatgpt.com/docs/auth/ci-cd-auth).
- Containers: the docs show copying `auth.json` into a Docker container (https://learn.chatgpt.com/docs/auth).
- Device code: `codex login --device-auth`, beta; must first be enabled in the user's security settings or by the workspace admin.
- "Don't expose Codex execution in untrusted or public environments."
- **Access tokens:** "currently supported for ChatGPT Business and Enterprise workspaces" (https://learn.chatgpt.com/docs/enterprise/access-tokens). For "`codex exec` jobs that run from trusted automation", "Trusted app-server-based automation". Passed as `CODEX_ACCESS_TOKEN`. "general OpenAI API calls require Platform API keys". The authentication page mentions only Enterprise for these tokens, so pages differ.
- **Service accounts:** non-human workspace identities, "only on pay-as-you-go plans", token life under one year (.../enterprise/service-accounts).
- **Codex workload identity:** beta, on request, for a managed workspace.

**Terms** [P]: the Service Terms section "Codex and Code Generation" says only that generated code may carry third-party licences. Nothing in the Service Terms, Services Agreement, Terms of Use or the help article on Codex (11369540) addresses `codex exec`, the SDK, access tokens or a customer's own cloud [NF]. General rules still apply: consumer Terms of Use, "You may not share your account credentials or make your account available to anyone else"; Services Agreement 3.1, "Customer will not share Account access credentials or individual login credentials between multiple users." So one personal Codex login cannot serve a team [I].

So an organization may run Codex for its own work in its own cloud on Business or Enterprise. None of these pages addresses a third party's application doing it on the customer's behalf [NF]. The Codex process would hold the token inside the container.

---

## D. Data handling

### D1. API [P, https://developers.openai.com/api/docs/guides/your-data]
- **Training:** "data sent to the OpenAI API is not used to train or improve OpenAI models (unless you explicitly opt in to share data with us)."
- **Abuse logs:** "generated for all API feature usage and retained for up to 30 days, unless longer retention is required by law, or is reasonably necessary to protect our services or any third party from harm." They may contain prompts and responses.
- **Stored responses:** 30 days "by default, or when the `store` parameter is set to `true`".
- **`store: false`** stops that stored copy. It does **not** remove the abuse log. The page says this outright for Chat Completions ("It doesn't change abuse monitoring retention"); for Responses it follows from the endpoint table.
- **Zero data retention / Modified Abuse Monitoring:** "subject to prior approval by OpenAI and acceptance of additional requirements"; through sales. Set per organization or project. Not covered: Conversations, Files, vector stores, Agents API, Batches. Those are kept until deleted.
- **Prompt cache:** encrypted, on GPU machines, not kept past 24 hours.
- **Human access** [P, https://openai.com/enterprise-privacy/]: "Our access to API business data stored on our systems is limited to (1) authorized employees that require access for engineering support, investigating potential platform abuse, and legal compliance and (2) specialized third-party contractors who are bound by confidentiality and security obligations, solely to review for abuse and misuse." Suspected child-abuse images are kept for manual review even under zero data retention.
- **Contract** [P, Services Agreement 4.2]: "OpenAI will not use Customer Content to develop or improve the Services, unless Customer explicitly agrees to such use."
- **Exception to know about** [P, https://help.openai.com/en/articles/5722486]: "For a limited subset of API customers who do not have modified retention enabled and are not managed by our sales team, **we may use API content to train safety classifiers and conduct safety evaluations** that help detect and prevent abuse. This use is separate from foundation model training and does not require an opt-in". A small team could be in that subset [I]. So say "not used to train OpenAI's models", not "never used for any training".
- **Zero data retention eligibility:** "if you have a qualifying use-case" [P, enterprise privacy]; prior approval through sales. Assume an ordinary small team will not have it [I].
- **API credits:** they fund ordinary API use in an API organization, so API rules apply, not ChatGPT-plan rules [I; the credits page says the benefit is "subject to API terms and policies"].
- **Residency** [P, .../guides/data-residency]: chosen per project at creation; "Contact sales ... to become eligible"; 10% uplift on models released on or after 5 March 2026. Storage regions: US, Europe, Australia, Canada, Japan, India, Singapore, South Korea, UK, UAE. In-region processing: US, Europe, Australia, Japan, India, UAE. Needs a regional host name, so **not reachable by route 2**; for route 1, a custom provider in AI Gateway would be needed [I].
- **Automated monitoring:** "Misalignment monitoring" reviews reasoning and actions asynchronously and can stop a conversation (HTTP 403, `misalignment_policy_violation`) when persisted reasoning, WebSocket or OpenAI compaction is used [P, .../safety-checks/misalignment-monitoring].

### D2. ChatGPT-plan use
- **Plan-funded API calls through SIWC:** no page read says which training, retention or review rules apply [NF]. The SIWC Terms incorporate the consumer Terms of Use, which say "We may use Content to provide, maintain, develop, and improve our Services" with an opt-out [P]. Do not promise API-style handling.
- **Individuals** [P, https://help.openai.com/en/articles/5722486]: "When you use our services for individuals (Free, Plus, Pro), we may use your content to train our models." Opt out with "Improve the model for everyone". "When you use Codex with a personal ChatGPT account, your ChatGPT model-training preference applies". Submitting feedback can put the whole conversation into training even after opting out.
- **Business, Enterprise, Edu** [P]: not used to improve models by default.
- Codex with a ChatGPT login follows the workspace's settings; with an API key it follows the API organization's [P, https://learn.chatgpt.com/docs/auth].
- Zero data retention is an API control. Enterprise retention and residency controls are Enterprise only [P, pricing table].

---

## E. Use policies and contract terms

All [P]. Usage Policies effective **17 December 2026**: https://openai.com/policies/usage-policies/. They bind every route.

### E1. Exact wording

**People.** You cannot use the services for:
- "threats, intimidation, harassment, or **defamation**"
- "building or offering AI tools that provide others with **tailored advice that requires a license, without appropriate involvement by a licensed professional**. You also may not state or imply that the AI itself holds professional credentials or authorization."
- "national security, law enforcement, or intelligence purposes without our review and approval"

**Privacy.**
> "People are entitled to privacy. So, we don't allow attempts to compromise the privacy of others, including to aggregate, monitor, profile, or distribute individuals' **private or sensitive information** without their authorization."

"And, you may never use our services for":
- "facial recognition databases without data subject consent"
- "real-time remote biometric identification in public spaces"
- "**evaluation or classification of individuals based on their social behavior, personal traits, or biometric data (including social scoring, profiling, or inferring sensitive attributes)**" (current text; my earlier report wrongly called this an old version)
- "assessment or prediction of the risk of an individual committing a criminal offense based solely on their personal traits or on profiling"

**Politics.** Not allowed: "political campaigning, lobbying, foreign or domestic election interference, or demobilization activities". "Lobbying" is not defined [NF]. Help article [P, https://help.openai.com/en/articles/20001255]:
- Campaigning "covers the generation or distribution of scaled campaign messaging ... that advocates for or against a candidate, political party, or ballot measure. Advocacy may be direct or implied".
- Allowed for campaigns, election bodies "and advocates": "Summarizing research, **public records**, polling, survey results, and other information for internal use"; "Organizing or analyzing data, such as data used for campaign operations, budgeting, policy development, and trend analysis"; helping a person draft remarks that a person will deliver.
- Not allowed: campaign emails, texts, posts or comments at scale; segmented campaign messages "even if a human reviews them before they are sent"; public-facing campaign chatbots; "fake voter letters, fake comments".
- "our campaign messaging restrictions apply to all users".

**High-stakes.** Not allowed: "automation of high-stakes actions in sensitive areas **without human review**. This includes actions, decisions, transactions, **submissions**, and other steps that materially affect a person's rights, safety, access to essential services, or other consequential interests in areas such as": employment, **legal**, **essential government services**, "national security, intelligence, and law enforcement", and others.

**Images** (Service Terms section 6, https://openai.com/policies/service-terms/): "You may not use Visual Capabilities to assist in identifying a person nor to solicit or infer private or sensitive information about a person."

**Model access:** approval is needed to let third parties "directly access OpenAI models"; "This requirement does not apply solely because an application integrates OpenAI models to power its features or functionality."

**Exemptions:** none is written for journalism, research into officials, civic or public-interest work [NF]. Public officials are not mentioned at all [NF]. The policies do say "intellectual freedom to explore, debate, and create", and offer case-by-case exceptions to "specific partners".

### E2. Tested against the use case (my reading [I])

| Activity | Reading | Guard to build in |
|---|---|---|
| Investigating contracts and spending from public records | Permitted. Close to the listed examples | None special |
| Timelines of named officials' public acts | Permitted: no ban on naming people, and official acts are not "private or sensitive information" | Limit to official conduct with a source per entry. Keep out home addresses, family, health, personal accounts. No scoring, ranking, trait inference or "likely corrupt" ratings |
| Drafting published findings | Permitted | Defamation is named expressly: every claim cited, person approves before publishing |
| Findings timed to an election, or on a candidate or ballot measure | Risk. Implied advocacy at scale counts as campaigning | No mass or segmented messages; no public chatbot on candidates or measures |
| Records requests | Permitted; a person sends them | Human sends. No bulk automatic filing |
| Complaints to an ethics body, auditor or court | Permitted as drafting. "Submissions" that affect a person's rights need human review | Human review and human filing, always. No tailored legal advice on whether the user has a case; suggest a lawyer |
| Letters urging a council vote | Unclear, because "lobbying" is undefined | Keep mass-letter tools out until clarified |
| Photos or video in records | Reading documents is fine; asking who is pictured is not | Block identify-this-person requests |
| A customer that is itself a police, prosecution or intelligence body | Needs OpenAI's approval | Ask at setup |

### E3. Contract terms for the API route
Services Agreement, effective 1 January 2026 [P, https://openai.com/policies/services-agreement/]. It covers the APIs, ChatGPT Business and Enterprise.
- **Our case is expressly allowed** (2.2): "the right to use OpenAI's API to integrate the Services into Customer Applications and to make Customer Applications available to End Users."
- **Who may be an end user:** anyone "who uses Customer Applications", including "employees, consultants, customers, agents, representatives, students or any other person authorized by Customer". Volunteers fit. They need no OpenAI account.
- **Keys** (3.3 g): Customer will not "buy, sell, or transfer API keys from, to, or with a third party". The team keeps its own key in its own Cloudflare account; it must never be sent to us [I].
- **Logins** (3.1): no sharing of "Account access credentials or individual login credentials between multiple users"; no reselling or leasing the account.
- **Content** (4.1): Customer keeps Input and "owns all Output".
- **Responsibility** (4.3): "Customer is solely responsible for all use of the Outputs". Customer indemnifies OpenAI for claims about Customer Applications and Customer Content (13.2). A team should know a defamation claim over its findings falls on the team [I].
- **Minors** (3.3 c): not "without consent from their parent or guardian".
- **OpenAI's name** (10): no use of the other party's name or logo in marketing without written permission.
- Supported countries only (16.12).
- No restriction specific to civic or accountability work found.

### E4. A second reason to avoid the ChatGPT-plan route
The consumer Terms of Use [P, https://openai.com/policies/row-terms-of-use/], which the SIWC Terms incorporate, say:
> "You must not use any Output relating to a person for any purpose that could have a legal or material impact on that person, such as making credit, educational, employment, housing, insurance, legal, medical, or other important decisions about them."

Complaints or findings about a named official could be read as caught. The Services Agreement, which governs the API, has no such clause. Those consumer Terms also bar users from "Automatically or programmatically extract data or Output".

---

## F. Models (prices per 1M tokens, Standard, up to 272,000 input tokens)

All [P], from https://developers.openai.com/api/docs/models and each model's page.

| Model ID | Role | Input / cached / output | Knowledge to |
|---|---|---|---|
| `gpt-6.3-astra` | Flagship | $8 / $0.40 / $40 | 18 May 2026 |
| `gpt-6.2-sol` | Everyday, agents | $2 / $0.10 / $10 | 1 Jun 2026 |
| `gpt-6.1-terra` | Fast, clear writing, visual reasoning | $1 / $0.05 / $5 | 1 Jun 2026 |
| `gpt-6-luna` | High volume | $0.10 / $0.01 / $0.50 | 18 May 2026 |

- All four: 1,050,000-token context, 922,000 maximum input, 128,000 maximum output; streaming, structured outputs, function calling, file search, web search, prompt caching.
- Above 272,000 input tokens the **whole request** costs double for input and 1.5 times for output. Cost cliff for long documents.
- Batch is half price. Background windows `2h` and `8h` are 30% and 40% off (public beta).
- For tools use the Responses API: "Tool calling requires the Responses API" (Terra). Sol rejects reasoning effort `none`.
- **Suggested starting point [I]:** Sol as default, Astra for hard investigations, Luna for sorting and extraction. Needs our own citation tests.

**Citations** [P, https://developers.openai.com/api/docs/guides/citation-formatting]: OpenAI recommends citing blocks. "For most systems, block-level citations are the best default"; line ranges are "More difficult for the model". "the model should emit the source ID, while your system resolves or renders the locator." No feature guarantees a quotation is exact: our code must check each quote against the stored source.

**PDFs:** the API extracts both text and page images from PDFs [P, .../guides/file-inputs].

**Retirement** [P, https://developers.openai.com/api/docs/deprecations]
- No retirement date is announced for the four models above.
- Notice: "Generally available models: At least 6 months"; specialised variants 3 months; preview models perhaps 2 weeks.
- Avoid: `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `gpt-4.1-mini` stop **14 January 2027**; `gpt-5.1`, `gpt-5.3-codex`, `gpt-5.4-nano` stop 1 April 2027; `gpt-5`, `o3` stopped 11 December 2026. **Cloudflare's OpenAI federated example still uses `gpt-4.1-mini`**, so do not copy its model name.

**Version pinning:** the GPT-6 pages list only the undated name; Terra and Luna give "Default snapshot" equal to that name. Dated snapshots existed through GPT-5.5 (for example `gpt-5.5-2026-04-23`). Whether an undated GPT-6 name can change underneath us is not stated [NF]. Record the returned `model` and re-run citation tests.

---

## G. Identifiers and account type

- **`safety_identifier`:** "optional, but OpenAI recommends them for products where individual users interact with a model" [P, https://developers.openai.com/api/docs/guides/safety-best-practices]. Unique string per user, at most 128 characters. "Hash the username or email address to avoid sending personal information." A keyed hash is safer than a plain one, since emails can be guessed [I].
- Why it matters: without it OpenAI "may not be able to limit enforcement to that user", and repeated violations can restrict the whole organization. A blocked identifier cannot be unblocked [P, .../guides/safety-checks].
- **`user`:** "being replaced by `safety_identifier` and `prompt_cache_key`" [P, Responses reference].
- Neither may be sent on the SIWC route.
- **Account type of a credential:** no API endpoint that says individual, business or enterprise for an API key or workload identity was found [NF]. Codex app-server `account/read` returns `planType` (for example `pro`) for a ChatGPT login only [P]. SIWC identity gives name, email and picture; its token metadata is opaque, "Email and `sub` are not workspace identifiers", and an ineligible account shows up as `subscription_sharing_user_not_eligible` (403) [P]. **So ask the customer at setup.**

---

## What only a live trial can settle

Route 1 (BYOK)
1. Full path through the binding with a stored key: streaming, function calls, strict structured output, with `byok_only` on.
2. Background: create, `GET /responses/{id}`, cancel, resume a stream.
3. File upload and PDF input through the gateway; largest request accepted.
4. Smallest key permission that works (Responses Write alone?).
5. Whether the OpenAI SDK's own Authorization header breaks key substitution.
6. Whether new OpenAI models are priced by the gateway, so its budgets count them.

Route 2 (federated)
7. End-to-end on a real organization; which roles see the settings page.
8. WebSocket through the binding.
9. Streams and background polling longer than five minutes, when the token rolls over.
10. Whether the same binding works from Durable Objects, and how a Container reaches it (through its Worker).

Models
11. Citation accuracy on our own long documents, per model.
12. Refusals or stopped conversations on investigations naming real officials.

Only OpenAI can answer
13. Will OpenAI vary the SIWC storage and "only that user controls" rules in writing for a team-owned Cloudflare account? As published they bar it.
14. Which data rules apply to plan-funded API calls?
15. May a third party's app use a Business or Enterprise Codex access token in the customer's cloud?

16. What "lobbying" covers for community groups addressing a city council.

## Still unread
- Key permission dialog and workload identity screens on platform.openai.com (need a login).
- community.openai.com (blocked).
