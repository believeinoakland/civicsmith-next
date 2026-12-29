# What AI providers say on their own pages

Each fact in the contract of `slice/ai-accounts` ("Provider facts") that rested on a search result's summary, read on the provider's own page on **22 December 2026**. Quotations are the pages' words. Pages change: read each again before it goes into the list of AIs.

## Cloudflare's built-in AI

A question for Bob, the built-in AI's first limit, rests on these.

| Fact | Its words | Page |
|---|---|---|
| Free each day | "Our free allocation allows anyone to use a total of **10,000 Neurons per day at no charge**." | [pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) |
| The day | "All limits reset daily at 00:00 UTC." | same |
| Past it, on the Workers Paid plan: it goes on, and is charged | "On Workers Paid, you will be charged at $0.011 / 1,000 Neurons for any usage above the free allocation of 10,000 Neurons per day." | same |
| Past it, on the free plan: it stops until the next day | "To use more than 10,000 Neurons per day, you need to sign up for the Workers Paid plan"; the error, code 3036, status 429: "You have used up your daily free allocation of 10,000 neurons." | pricing; [errors](https://developers.cloudflare.com/workers-ai/platform/errors/) |
| When it is billed | "Standard billing charges your Cloudflare account at the end of each billing cycle." | [manage a gateway](https://developers.cloudflare.com/ai-gateway/configuration/manage-gateway/) |
| Content | "Cloudflare does not use Customer Content processed by Workers AI to train AI models"; for ordinary requests it "does not retain inputs or outputs after they are no longer needed to process the request and deliver the response", but for legal and safety exceptions | [data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/) |

**What differs.** The amounts are as the contract has them. New:

- A free account's built-in AI does not run up a bill: it is refused until 00:00 UTC. Only a paid account goes on at a cost. These pages describe no cap for a paid account's standard billing.
- "Some models require a paid billing method", ten of them named. A free account is refused those (code 5035, status 403) unless it has bought gateway credits.
- The allowance is small on a large model and different for each: the page prices every model in neurons. For scale, `llama-3.2-3b-instruct` costs 4,625 neurons per million tokens in and 30,475 out, so 10,000 neurons are about 328,000 tokens out on that small model, with nothing counted for what goes in.
- The page says "If you exceed any one of the above limits, further operations will fail with an error" without saying for which plan. Beside the sentence on the paid plan, it can only be the free one; that is a reading.

## Cloudflare's gateway

| Fact | Its words | Page | Against the contract's notes |
|---|---|---|---|
| Where keys are kept | "The keys are stored securely with Secrets Store" | [stored keys](https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/) | as noted |
| Who pays first | The key on the request; then the stored key "under the `default` alias"; then, "if neither of the above applies and Unified Billing fallback is allowed", credits | [unified billing](https://developers.cloudflare.com/ai-gateway/features/unified-billing/) | as noted |
| Another name on the binding | "only the BYOK key stored under the `default` alias prevents fall-through to Unified Billing" | same | as noted. New: a request straight to a provider's own endpoint may name another key (`cf-aig-byok-alias`) |
| Refusing in place of credits | "Include `byok_only: true`"; without a key such requests "return an HTTP `400` response" | same | as noted. New: "Workers AI requests do not use provider credentials. This setting does not block these requests" |
| Anthropic's messages endpoint | "AI Gateway does not recognize `Authorization: Bearer` as provider credentials on this endpoint. A bearer header alone does not prevent stored-key lookup or Unified Billing fallback." | same | **new**: a Claude credential sent as a bearer token there may be passed over and credits charged, unless `byok_only` is on |
| Price of credits | "A 5% fee is applied to all credits purchased"; the balance may, "in rare instances", go negative and be charged | same | new |
| Counts without content | `cf-aig-collect-log-payload: false`: "Payload storage is skipped. Metadata-only log entries are still saved." | [logging](https://developers.cloudflare.com/ai-gateway/observability/logging/) | as noted |
| Credits are always logged | "always logged, even when logs are turned off […] The log entry includes metadata and billing details, but not the request and response bodies." | same | as noted; payments by `x402` too |
| How long logs are kept | Accounts whose first gateway came on or after 24 September 2026: "7 days". Older accounts: "persists stored logs until you delete them" | [datasets](https://developers.cloudflare.com/observability/logs/datasets/); [older logs](https://developers.cloudflare.com/ai-gateway/observability/logging/legacy-logs/) | **was unconfirmed.** A new team's gateway keeps its record of use for a week, so counts must be taken before then |
| Its cost figure | "The cost metric is an **estimation** based on the number of tokens sent and received" | [costs](https://developers.cloudflare.com/ai-gateway/observability/costs/) | **new**: a cost read from the log is not what the provider charged |
| Storing a key by API | "Account Secrets Store Edit" to create a secret and to bind it to a gateway, a secret whose scopes include `ai_gateway`, named `{gateway_id}_{provider_slug}_{alias}`; "AI Gateway - Edit" to make a gateway | [access control](https://developers.cloudflare.com/secrets-store/access-control/); stored keys; manage a gateway | **was unconfirmed** |
| A provider it does not know | A custom provider: "any AI provider that has an HTTPS API endpoint"; its best practices say "Store provider API keys securely using BYOK" | [custom providers](https://developers.cloudflare.com/ai-gateway/configuration/custom-providers/) | **was unconfirmed**: yes, the store can hold such a key |
| **How many gateways** | "Gateways free plan: 10 per account"; "Gateways paid plan: 20 per account" | [limits](https://developers.cloudflare.com/ai-gateway/reference/limits/) | **new, and it matters**: see below |

**The number of gateways.** The contract makes a key place "one gateway to a connecting of an account", because the binding reads only the default key. With 20 gateways in a paid account, no more than about 20 provider keys could be connected in a whole team, members' and projects' together, and a key entered again briefly takes a second.

**Recommendation for `slice/ai-accounts`: one gateway for the whole team, and one named key in it for each connecting.** A `KeyPlace` is the key's alias, not a gateway. No type in the contract changes; what fills `KeyStore`, and the calls `fleet/agent` makes, do.

1. **The place.** Each connecting gets a new random alias, never `default`, which stays empty for every provider. `put` makes the secret `{gateway_id}_{provider_slug}_{alias}` with the scope `ai_gateway`, then the gateway's provider entry of the same alias; `remove` takes both away. So a key entered again still has a place of its own.
2. **The call.** Always the provider's own endpoint on the gateway (`env.AI.gateway(id).getUrl(provider)`), with `cf-aig-byok-alias` naming the place and no provider credential of ours. **Never `env.AI.run()` for an outside AI**: on that path the alias is not consulted and credits pay. The built-in AI is called through the binding as before.
3. **No paying by credits.** `byok_only` on for the gateway, and `cf-aig-no-wholesale: true` on every call as well. With `default` empty, a call that loses its alias is refused (error 2044), not charged to another account.
4. **Costs and limits apart.** Civicsmith keeps both itself, by account, as the contract already has it: the room held before each step, and each call reported with its account. The gateway's own spend policies are not used: their windows are fixed to UTC and their costs are estimates. Each call carries the hold's id in `cf-aig-metadata`, an opaque id and never a name, so the gateway's log entry can be matched to its account within its 7 days. Content stays out of the log by `cf-aig-collect-log-payload: false`.
5. **The new ceiling is 100 keys.** "Customers who create a secrets store in the open beta can have up to 100 secrets per account", and one store per account ([secrets](https://developers.cloudflare.com/secrets-store/manage-secrets/)), shared with anything else the team keeps there. At the ceiling, connecting by key refuses and says so (`key_refused`); no account already connected is touched. Sign-ins and references do not use the store.

*Tradeoffs:* one gateway's settings and limits serve every account, and the calls follow each provider's own form where the binding would have offered one. *To prove on a real account before relying on it, since no page says so outright:* that a named key works for a custom provider as for a listed one, and that a call naming an alias that does not exist is refused rather than served by `default`.

## Anthropic

The API facts were read on the provider's page before. Read again on [pricing](https://platform.claude.com/docs/en/about-claude/pricing), they stand: "The Claude API has no free tier or self-serve trial"; "If you have a Claude Max, Ultra, or Team plan, claim the monthly API credits it includes."

## GitHub Copilot

| Fact | Its words | Page |
|---|---|---|
| Each user's own sign-in, and their plan pays | "Each user authenticates with their own GitHub account"; "Copilot usage is billed to each user's subscription" | [GitHub OAuth](https://docs.github.com/en/copilot/how-tos/copilot-sdk/setup/github-oauth) |
| Hosted applications may | "Best for: Multi-user apps, internal tools with org access control, SaaS products, apps where users have GitHub accounts." | same |
| Keeping the sign-in | "Token management is your responsibility", which is to "Store, refresh, and handle expiration" | same |

As the contract has it. New: hosted products are named among the uses it is best for, and the application itself keeps and renews the token, which needs the exchange of secrets the contract asks of `kernel/credentials`.

## OpenRouter

| Fact | Its words | Page |
|---|---|---|
| The sign-in gives a key of the member's own | "your app receives an API key tied to their account. Their requests are billed to their own OpenRouter credits" | [OAuth](https://openrouter.ai/docs/guides/overview/auth/oauth) |
| Hosts can be pinned | `only`: "List of provider slugs to allow for this request." | [provider routing](https://openrouter.ai/docs/guides/routing/provider-selection) |
| Hosts that keep data can be excluded | `data_collection: "deny"`; `zdr: true`: "the request will only be routed to ZDR endpoints, plus Safety Retention endpoints if your settings allow them" | same; [zero data retention](https://openrouter.ai/docs/guides/features/zdr) |

**What differs.** `zdr: true` alone does not exclude every host that keeps data. "If you haven't chosen, self-serve accounts allow Safety Retention", under which prompts may be kept, "whether flagged or not", to prevent abuse. The member must choose "ZDR only" in their own OpenRouter settings, and most Google models then become unavailable. OpenRouter also screens every request for child sexual abuse material, and what is flagged may be kept for human review. The member may set the key's spending limit and its expiry as they authorize it, so a key may lapse by itself.

## OpenAI: a member's ChatGPT plan

Read on 22 December 2026, once `learn.chatgpt.com` was allowed. **A hosted application may use a member's plan only if OpenAI approves it.** Codex's own sign-in is not the way.

| Fact | Its words | Page |
|---|---|---|
| Codex's sign-in, for others' applications | "App-server authentication has never been permitted for commercial or hosted services. We launched Sign in with ChatGPT to support these use cases" | [app server](https://learn.chatgpt.com/docs/app-server) |
| The way that is offered | Sign in with ChatGPT: "eligible ChatGPT Go, Plus, Pro, and Business subscribers can also choose to use their ChatGPT plan for AI requests." The developers' pages name Plus and Pro only | [for members](https://learn.chatgpt.com/docs/sign-in-with-chatgpt); [for developers](https://developers.openai.com/siwc) |
| Who may offer it | "ChatGPT plan usage is available to all open-source partners and selected private clients." "If you're interested in offering it in a paid or remotely hosted app, complete the interest form" | [quickstart](https://developers.openai.com/siwc/quickstart); [plan usage](https://developers.openai.com/siwc/token-sharing-open-source) |
| Open source, on a machine the user runs elsewhere | "A `127.0.0.1` callback reaches the computer running the browser, not the remote VM. Complete OAuth locally", then move the credentials over | [self-hosted VMs](https://developers.openai.com/siwc/token-sharing-open-source/self-hosted-vms) |
| The tokens | "Access tokens are valid for one hour"; "Refresh tokens are valid for 30 days. Each successful refresh returns a replacement" | [tokens](https://developers.openai.com/siwc/token-sharing-open-source/token-reference) |
| Limits | It draws on the plan's own allowance; the member may cap an application at a share of their week, and a Business administrator must allow it | for members |
| What a call may not have | Among others `temperature`, `max_output_tokens`, file search and hosted tools; `store: false` and `stream: true` are required | [preview limits](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations) |
| By key | "OpenAI bills API key usage through your OpenAI Platform account at standard API rates." | [sign-in](https://learn.chatgpt.com/docs/auth) |

**What it means.** The contract's note, that Codex's app server "offers a sign-in by code", is true and does not help: that sign-in is not permitted to a hosted service. Civicsmith needs OpenAI's approval, asked for on its [interest form](https://openai.com/form/sign-in-with-chatgpt-interest/), which **only Bob can send**. The open-source route does not plainly cover a team's copy: it answers at an address on the member's own computer, and whether a copy in a team's own hosting account is "remotely hosted" is OpenAI's to say. Until then a member connects OpenAI by key. No sentence was found limiting what the key may be used in. A token renewed every hour and replaced each time needs the exchange of secrets asked of `kernel/credentials`. `max_output_tokens` being refused, a step's room in tokens cannot be enforced in the call on this route.

## Google: the Gemini API's terms

Read on 22 December 2026 at [aistudio.google.com/docs/terms](https://aistudio.google.com/docs/terms), where the old address now leads.

| Fact | Its words |
|---|---|
| Unpaid use | "Google uses the content you submit to the Services and any generated responses to provide, improve, and develop Google products"; "human reviewers may read, annotate, and process your API input and output"; "Do not submit sensitive, confidential, or personal information" |
| Paid use | "Google doesn't use your prompts […] or responses to improve our products"; it logs them "for a limited period of time, solely for detecting and preventing violations" |
| What counts as paid | "only when accessing the API through a Cloud Project associated with an active billing account" |
| Europe | "You may use only Paid Services when making API Clients available to users in the European Economic Area, Switzerland, or the United Kingdom." |
| Age | Not for use "as part of a website, application, or other service […] that is directed towards or is likely to be accessed by individuals under the age of 18" |
| For whom | "for developers building with Google AI models for professional or business purposes, not for consumer use" |

**A hosted application using a person's sign-in: these terms do not speak of it**, neither allowing nor forbidding it. Google's [OAuth page](https://aistudio.google.com/docs/oauth) shows signing in to this API through a Google Cloud project, not through a consumer Gemini plan. The rule against other software using the Gemini CLI's sign-in is in that program's own terms, on `github.com`, which could not be read here: it stays a search summary. So a member connects Google by key.

**What differs.** The contract's note on unpaid and paid use stands. New: whether a key is paid depends on its project's billing, which the key does not show, so the member must be asked; and the age and Europe clauses.

## Still not confirmed

- **OpenAI:** whether it would approve Civicsmith, on what terms, and whether a team's own copy counts as hosted.
- **Google:** the Gemini CLI's terms.
- **Who was charged, in the gateway's log.** The log can be filtered by `wholesale` and `authentication`, which look like it, but no page read says what they mean, and the example answer has neither. How soon an entry appears is not stated.
- **Not looked at:** which providers sell a subscription by key, and those plans' terms; xAI, Mistral and others.
