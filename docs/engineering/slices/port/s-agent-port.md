# `fleet/agent`, and the tester by its adapters: port

23 December 2026, branch `claude/s-agent`. No provider was called, and no form was tried with a key.

## Done
1. **`fleet/agent` is written to its contract**: the table, the bounds, the rules and instructions, the adapters, the desk's two sides, the client, and the worker (`src/worker/`), one class of object for a run, a question asked once and a sign-in.
2. **Adapters**: OpenAI's Responses, chat completions, Anthropic's Messages, a ChatGPT plan's form, the built-in AI, and one for each of the 28 programs of `programCatalog`.
3. **`fleet/ai-tester` tests by those adapters** (`OWED.md`); its own three are gone. `dist/ai-scorer` goes by them through `TEST_ADAPTERS`, unchanged.

**Not done, of what waited for this package:** `found/ai-gate` taking `instructionsFor`'s words, and its items for judging pairs and for hypotheses (a new gate version); a program's own search (`Ask` in `fleet/provider-programs`, `fleet/keyholder`), so every program's `search` is `none`; testing an AI in a provider's program, which needs the tester to reach a sign-in. The rows stay in `OWED.md`.

## Tests
| Package | Old | Kept | Now |
|---|---|---|---|
| `fleet/agent` | five modules | none copied | 119 reported (77 in Node, 39 cases in workerd, 3 lines for their files), all pass |
| `fleet/ai-tester` | 115 | see below | 118, all pass |

Of the old: `agent-model` (33) and `agent-harness` (55) were triaged by title; `agent-runner` (79), `agent-steps` and `agent-worker` by file name alone, their bodies not read. All drive the old table, door, runner or one provider's form, which the contract replaces. What they showed and is proved anew: a refusal is not a silence, a figure not stated is null, record text only in results, one handing back, no secret in anything kept, a picture unchanged, a stop at any point.
In `ai-tester`: one test changed since the field it was about is no longer sent; the settings test and `stream` follow the shared adapter; a test of streams and two refusals added; half of one test dropped (the retry without that field).

## Contract changes
| Item | Why | Users |
|---|---|---|
| `Answered.cost` added | `CallTold.cost` had no source, and some plans' money is "reported" | none but this package; `slice/assistant` picks other fields |
| `AgentConfiguration.accounts` (`ACCOUNTS`) added | Nothing said which bindings are accounts, so `version` couldn't list them and a name could have reached the desk | none |
| Words: `Answered` (stopped for `calls` with none), `Incoming` (`date`), `ADAPTERS` (one for each program), `Presents` (a key that starts a program) | what the adapters and the worker do | `slice/assistant` type-checks |
| ai-tester: words of `OwnRun.settings`, `TEST_ADAPTERS` | settings are those the shared adapter takes; `model`, `store`, `tool_choice` and labels are now refused, not ignored | `dist/ai-scorer` type-checks |

## Notices
`fleet/agent`: `ny6ms3pbc` (a word in `Presents`), `n2eknfge0` (nothing to change). `fleet/ai-tester`: `n0j7gx1fj`, `ngsmn4z17`, `njk5d5fv0`, `n72hg54px`, `nkhjg223m`, `nwercstgg`, `nh9e970m1` (read; nothing to change). Closed on landing.

## Found, and to be tried on a live account
- **The gateway takes no caller without a token** (new gateways can't turn that off), and this worker has no secret. So calls go by `env.AI.gateway(id).run()`, which the platform authenticates. That endpoint is deprecated, and **no page says that it heeds `cf-aig-byok-alias`**. If it doesn't, calls are refused, not charged to credits (`cf-aig-no-wholesale`). *This is the first thing to try: every pasted key rests on it.* One place: `byGateway` in `send.ts`.
- **Who paid** has no field in the gateway's log. Its pages say it writes of a call told not to be logged only where credits paid; so each call asks for no log, and an entry found later means credits. *Against:* the gateway's own log shows no use.
- **A team's own AI with a pasted key can't be called:** nothing tells the worker the gateway's name for its provider (`door` is `null`). It is told as `credential_refused`. `slice/ai-accounts` would have to hand that name on.
- **No page defines how a store adds a secret** (`reference`). It is sent the provider's request with the secret's name in `x-secret-name`; a listed AI in the chat form needs `base` in its settings.
- Pages not found, so not covered: MiniMax's, Meta's and Mistral's own searches by key, and Moonshot's in the chat form. A cost of OpenRouter's is taken only beside its `cost_details`.

## Decisions, each with its tradeoff
- *A failed call is tried again three times*, so four calls at most. `agent.md` says "three tries"; the contract's "tried again, three times at most" was followed.
- *Nothing is asked to be cached with a provider,* since `write` must ask that nothing be kept. *Against:* long conversations by Anthropic's form cost more, since each call sends the whole again at full price. Worth a question on the contract.
- *Streams by default* in the Responses and Messages forms, and by a setting in the chat form, so a long answer isn't cut by an idle limit.
- *A plain-word answer from a program that doesn't say it was whole counts as cut.* *Against:* such programs serve steps with a form better.
- *A program that tries its own tool is tried again,* as a brief failure that is no trouble of the account's.
- *Words in no form, said to the opening statement, count as an objection,* so the owner sees them.
- *The figures of `PART_BOUNDS` are chosen, not measured.* `INSTRUCTIONS_VERSION` is a digest, so it changes by itself.
- *The run's random name for its conversation is kept 25 hours,* for a later stretch.

## For Bob
**The words of `RULES`** (`packages/fleet/agent/src/rules.ts`, 23 rules) await his approval (`mhtmea`), as `agent.md` says they would. Until he gives it they are a draft. Raised on landing: `qhmz6s7f4`. No other question for him.
Technical: `251ejq` still says one adapter per provider (already listed).

## Fixes
After the blind verification (`s-agent-verify.md`): 22 findings, 21 fixed, 1 fixed in part (V16). Each was checked against the code, the canon or the provider's page, read again on 23 December 2026.

| Finding | Outcome | Why |
|---|---|---|
| V1 | fixed | Each form has a closed table of reasons. One that says the answer broke off is no answer; one not known, or none, is `length_unknown`, and no call in it is acted on. |
| V2 | fixed | The chat form sends `store: false`. `store: null` in the settings leaves it out, for a provider that refuses the field. |
| V3 | fixed | A search still to be made is told with the answer that brings it. `read` takes the turns, to give its words. |
| V4 | fixed | The search tool is offered while a search waits, up to the number waiting, whatever the new leave allows. |
| V5 | fixed | As many searches are told as the usage states, 100 at most. |
| V6 | fixed | Calls are taken only where they are the whole of what a program said, or all of it in one fence. |
| V7 | fixed | A tool not in `StepOrder.tools` is refused in the worker, and the AI is told that it is not offered. |
| V8 | fixed | The limit ends every wait: the keyholder's call and its body, and a program's beginning. |
| V9 | fixed | The log's name is kept from the answer's head on, and a statement's call that brought no answer is asked about too. |
| V10 | fixed | One writing holds all that is known of a call, in a stretch and in `askOnce`. |
| V11 | fixed | A stage `given` stands in storage, so that the end of a stretch tells such a call as unsent; so is one whose leave arrives after the end. |
| V12 | fixed | A claim not let go of lapses, and the answer stands. One that can't be made is told as unsent. |
| V13 | fixed | An account with an address that can't be used is not listed, so its calls are `credential_refused`. |
| V14 | fixed | The use stated with a failure is told. |
| V15 | fixed | `answer-unreadable` has unknown figures and no trouble of the account's. It is tried again, as a brief failure. |
| V16 | in part | What binds in `SAID` is now a rule of `RULES` (`answer_form`), quoted, and a test checks it. **Not changed:** `SAID` stays of the worker's build. The contract has the adapters describe tools and forms in words, and `StepOrder` has no place for them. See below. |
| V17 | fixed | The digest (`src/version.ts`) covers all told words and each adapter's tool form; its value is held by a test. |
| V18 | fixed | The case asserts that every call is told; another stops before each writing. |
| V19 | fixed | Cases for the lapse, the limit, unknown reasons and a tool not offered. |
| V20 | fixed | `src/worker/claim.ts` is given its clock. |
| V21 | fixed | The addresses stand in their adapters (`HOMES` of `src/adapters/index.ts`). |
| V22 | fixed | Cases wait for the event itself, and polling is gone. |

The tests of `fleet/agent` are now 137, all passing.

**Contract changes**, all used by this package alone; `fleet/ai-tester`, `dist/ai-scorer` and `slice/assistant` type-check:
- `Adapter.read` takes the turns, optionally (V3).
- Words of `Adapter`: a waiting search is still offered (V4).
- Words of `Answered`: `length_unknown` also for a provider that gives no known reason, and it has no calls (V1).

**Decisions**
- *`store: false` by default.* Against: a provider with a closed form refuses it, as Mistral's published form would (`additionalProperties: false`), so whoever writes the list of AIs must give `store: null` there. A refusal is seen; a kept conversation is not. Which other providers refuse it isn't known, as none was tried.
- *A waiting search is finished under a leave that allows none,* since the leave it was called under allowed it. The other way, taking it out of the AI's own turn, would send that turn back changed.
- *An answer that says it broke off is told with no figures,* though it may state some: `Unread` has no place for them.

**Not covered:** OpenRouter's own field for refusing providers that keep data (`provider.data_collection`) is not sent.

**For the coordinator** (not a question raised with Bob): should `StepOrder` carry the words the worker adds, or a run keep the worker's build? Until then, where the two programs are of different builds, the version a run keeps isn't of those few sentences.
**For Bob:** `RULES` has 23 rules now, `answer_form` being new: "Give the answer in the form asked for, and nothing else." It awaits his approval with the rest (`qhmz6s7f4`).

## Landing

23 December 2026. `main` was merged in (pull request 308) with no conflict; it had changed only pages of `docs/`. The whole tree type-checks. No test was run again, since no package was changed by both sides; `ci` runs them.

**Read about and never tried: every provider.** No adapter has asked a real AI anything.
- *By key or by Cloudflare:* OpenAI (Responses, chat completions), a ChatGPT plan's form, Anthropic's Messages, the built-in AI (Workers AI), and those that take one of these forms: Z.ai, OpenRouter, Mistral, MiniMax and Perplexity, whose own pages were read for what differs. The gateway's handling of a pasted key, of who paid and of a federated account is known from pages alone too.
- *In a provider's own program, all 28:* Codex, Copilot, Grok Build, Vibe, Hermes, MMX, Claude Code, Qwen Code, CodeBuddy, Ollama, Cursor, Amp, Devin, Tabnine, Kilo, Gemini, Antigravity, Muse, ZCode, DeepSeek Harness, Junie, Kimi Code, OpenCode, Poe Code, Step Code, MiMo Code, Droid and Oz. What this package adds, the text a program is given and the calls read out of its answer, was tried only on written-out answers.

**What `slice/assistant`'s code still waits for.** From this package, nothing. Every package it imports has its code but three, which are contracts alone: `slice/plans`, `slice/projects` and `slice/understanding`. They wait in turn for `slice/import` and `slice/docket`. Without them it could be built but for a run for options as a reply is recorded, the intake interview and a run over a project's objective, and what it gives to understanding. A run that members could use also waits for the composition root (`AssistantDesk`, the worker's bindings) and a live trial of a pasted key. Judging pairs and hypotheses waits for the gate's items.

**Settled on landing** (technical, item 208)
- *`SAID` stays of the worker's build,* so `StepOrder` carries no more words. What binds in it is a rule, and the two programs are released together. *Against:* while a team's update is half done, a run may record a version that differs in those few sentences.
- *Nothing is asked to be cached with a provider,* as written above, until a run's cost has been measured.
- *The gateway's deprecated way is kept* until it is tried. *Against:* it may be withdrawn, and `byGateway` is then rewritten.

**For the coordinator:** none.

## Text for harvest map §6

> **The assistant's worker, and an adapter for each AI provider, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-agent-port.md`, which holds every other point with its tradeoff). No provider was called: every adapter is written from the provider's pages. (a) *A pasted key is used through Cloudflare's gateway by the way the platform itself authenticates,* since a new gateway takes no caller without a token and the worker holds no secret. *Tradeoff:* that way is deprecated, and no page says that it finds a key by its name; if it doesn't, calls are refused, never charged to credits. (b) *Every call asks that nothing of it be logged or kept.* *Tradeoff:* a provider with a closed form may refuse the request until the list says so, the gateway's log shows no use, and long conversations cost more, since nothing is cached. (c) *An answer whose provider doesn't say it is whole counts as cut, and no call to a tool in it is acted on.* *Tradeoff:* some good answers are asked for again. (d) *A brief failure is tried again three times,* four calls at most. (e) *The tester asks an AI by these same adapters;* a provider's own program can't be tested yet, so nothing is offered through one. (f) *The few sentences the worker adds are of its own build.* *Tradeoff:* a half-done update may record another version of them. The 23 rules an AI is told are a draft until Bob approves them (`mhtmea`; question `qhmz6s7f4`).
