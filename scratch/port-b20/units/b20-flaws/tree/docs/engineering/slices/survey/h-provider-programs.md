# AI providers' own programs, and how each account connects

**Superseded on terms (22 December 2026):** what this page says of whether a provider's terms allow a use is replaced by [`../PROVIDERS.md`](../PROVIDERS.md). What it says of technique stands.

Surveyed 22 December 2026 for harvest map §6 items 332 to 334. Three read-only surveys hold the evidence, with a label on every fact: [major providers](h-provider-programs/major.md), [other labs](h-provider-programs/labs.md), [resellers, coding tools and clouds](h-provider-programs/tools-and-clouds.md).

**How far to trust it.** Many providers' sites could not be opened from the session, so most plan terms outside Anthropic, OpenAI, GitHub, OpenRouter and Augment were read only in search summaries. No program was installed, signed in to or run. Silence is reported as silence, never as permission.

**Who hosts.** Each team runs its own copy of Civicsmith in its own hosting account, and each person signs in and pays for themselves. Most of the terms that bar "third parties" are written for a vendor serving its own customers. Whether they reach a team running a copy for itself is not answered by any page found.

## The routes

| Route | What holds the credential | For |
|---|---|---|
| 1. The provider's own program, run unmodified in a container for each sign-in | The program | A subscription, where the provider has a program (item 333) |
| 2. The keyholder | A small separate program in the team's account | A sign-in the provider gives to applications |
| 3. A key in Cloudflare's gateway | Cloudflare | An API key, or a plan with a fixed key |
| 4. Cloudflare's federated credentials | Nobody: a short-lived credential is made for each use, outside our code | An organization's own API account at Anthropic, OpenAI, Google Cloud or AWS |
| 5. Cloudflare's built-in AI | No credential | Any team |

## Route 1: providers with a program of their own

**Nothing found that bars this use.** Build an adapter for each.

| Provider | Program | Signs in without a browser on the host | Folder can be moved | Own tools can be switched off | What was found on hosting |
|---|---|---|---|---|---|
| GitHub Copilot | Copilot CLI, Copilot SDK | Device code | `COPILOT_HOME` | Yes | Documented for hosted products, on each user's subscription |
| xAI | Grok Build | Device code | `GROK_HOME` | Yes, by allowlist | Silent; terms not read |
| Mistral | Vibe CLI, `vibe-acp` | Device code | see report | see report | Others may drive it, by a third party's quotation of support; hosting silent |
| Nous | Hermes Agent, `hermes proxy` | Device code | see report | see report | A user's own outside applications allowed; hosting not found |
| MiniMax | `mmx`, MiniMax Code | Device code, or a plan key | see report | see report | Other tools allowed; hosting silent |
| Anthropic | Claude Code | By link | see report | Yes, `--tools ""` | Allowed for the unmodified program, each person signing in and paying; the same page bars routing requests through a person's plan on their behalf (item 334) |
| Alibaba | Qwen Code (Plus, Pro) | see report | see report | By a full deny list | Silent |
| Tencent | CodeBuddy Code | see report | see report | By naming each tool | Silent |
| ByteDance | TRAE CLI | Token for enterprise only | see report | see report | Silent |
| Ollama | Ollama server | see report | see report | It has none | Silent |
| Cursor | Cursor SDK and CLI (now part of Grok Build) | see report | The SDK takes a credential store of our own | see report | Embedding reported as intended; reselling barred |
| Amp | Amp CLI and SDK | see report | see report | see report | Reselling barred; hosting silent |
| Cognition | Devin CLI | see report | see report | see report | Reselling barred; hosting silent |
| Tabnine | Tabnine CLI | see report | see report | see report | Silent; terms not read |
| Kilo | Kilo CLI | Device code | see report | see report | Allowed with conditions |
| Google | Antigravity CLI; Gemini CLI for business plans | By link | Gemini CLI: `GEMINI_CLI_HOME` | Gemini CLI: allowlist. Antigravity: not found | Its December terms are reported to allow it, its FAQ to refuse it on personal plans |
| Meta | Muse Code | Device code | `XDG_CONFIG_HOME` | Not found | The subscription is reported usable only inside its own program, which this is |

**Published words against this use.** Whether to support these is before Bob (canon, on `wrnn3d`).

| Provider | Program | What it is reported to say | Read or summary |
|---|---|---|---|
| OpenAI | Codex | Its sign-in "has never been permitted for commercial or hosted services" | Read |
| Augment | auggie | Forbidden without explicit permission | Read |
| Amazon | Kiro CLI | Not permitted through outside tools | Summary |
| Moonshot | Kimi Code | "personal interactive use only" | Summary |
| Z.ai | ZCode | Written agreement needed | Summary |
| StepFun | Step Code | Not to be passed to third parties without permission | Summary |
| Xiaomi | MiMo Code | No application back ends | Summary |
| Factory | droid | Not "for the benefit of a third party" | Summary |
| JetBrains | Junie CLI | Only where expressly permitted | Summary |
| Warp | Warp and Oz CLI | The licensee only | Summary |
| OpenCode | Go and Zen plans | "only use the Services for your own internal use, and not on behalf of or for the benefit of any third party"; no key or credits passed to a third party without written approval. A team using its own plan in its own copy may be "own internal use"; its program itself is free to use | Read |
| Perplexity | Perplexity CLI | Automation barred by its consumer terms. Its agent also runs in Perplexity's own cloud, so it suits us poorly | Summary |

Microsoft 365 Copilot runs only on Windows and macOS, so not in our containers.

## Route 2: sign-ins the keyholder carries

| Provider | What it gives | Needs Civicsmith to be registered first? |
|---|---|---|
| OpenRouter | A key on the member's own account | None found |
| Kilo | A token | See report |
| Hugging Face | A token with the `inference-api` scope | See report |
| Poe | A key that spends the member's points | See report. Its 2023 API terms bar giving others access |
| GitHub | A token, through a GitHub OAuth app or GitHub App | **Yes, technically:** self-service, no approval step mentioned. Route 1 avoids it |
| OpenAI, "Sign in with ChatGPT" | A token renewed every hour | Open-source and locally run applications register themselves. A paid or remotely hosted one needs OpenAI's approval. Whether a team's own copy counts as remotely hosted is not said |

## Route 3: plans with a fixed key

A plan key fits the gateway. But these are reported to exclude application back ends: Alibaba's Coding and Token plans, Volcengine's, Tencent Cloud's, Baidu's, and Fireworks' Fire Pass. Cerebras Code is silent and reported sold out. DeepSeek, Cohere and Upstage have no plan, only metered API keys, which work as any key does.

## Route 4: an organization's own API account, with no stored key

Cloudflare's federated credentials cover Anthropic, OpenAI, Google Cloud and AWS, and serve containers too. They reach paid API organizations, not Claude or ChatGPT subscriptions. Each needs an administrator of that organization to set up a service account. Azure should work by the same means, untested. Databricks and Snowflake are not confirmed; no way was found for Oracle or IBM.

## What this asks of the design

- The program host takes any program by an adapter; each reports its sign-in, its folder, its stream, its use and its switches.
- A program whose own tools, file access and network calls can't be switched off is held in a container with nothing of the team's in it, and is given only what a step sends it.
- These programs change weekly. Each is pinned to a version, with its self-update off, and moved on deliberately.
- Several are large: Claude Code is about 326 MB unpacked, with 1 GiB of memory suggested for each.
- Development and trials use providers other than Anthropic (item 334).
