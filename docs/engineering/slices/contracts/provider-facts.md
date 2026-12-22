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

**The number of gateways.** The contract makes a key place "one gateway to a connecting of an account", because the binding reads only the default key. With 20 gateways in a paid account, no more than about 20 provider keys can be connected in a whole team, members' and projects' together, and a key entered again briefly takes a second. One way out is on the pages: several keys in one gateway under names of their own, called through the providers' own endpoints with `cf-aig-byok-alias` and not through the binding. The other is a form to ask for a higher limit. This is a technical choice for whoever fills `KeyStore`; no type in the contract changes, since a `KeyPlace` is opaque.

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

## Still not confirmed

- **OpenAI.** `developers.openai.com/codex/auth` and `/codex/app-server` now redirect to `learn.chatgpt.com`, which this environment does not allow. Not read: signing in with a ChatGPT plan or a key, sign-in by code, and whether a hosted application may use a member's plan. All stay search summaries.
- **Google.** `ai.google.dev/gemini-api/terms` now redirects to `aistudio.google.com`, not allowed either; the Gemini CLI terms on `github.com` were refused here. Not read: what unpaid use allows Google, and use of the CLI's sign-in by other software. Both stay search summaries.
- **Who was charged, in the gateway's log.** The log can be filtered by `wholesale` and `authentication`, which look like it, but no page read says what they mean, and the example answer has neither. How soon an entry appears is not stated.
- **Not looked at:** which providers sell a subscription by key, and those plans' terms; xAI, Mistral and others.

To finish: allow `learn.chatgpt.com` and `aistudio.google.com` in the environment.
