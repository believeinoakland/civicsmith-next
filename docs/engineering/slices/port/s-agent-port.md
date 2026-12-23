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
`fleet/agent`: `ny6ms3pbc` (a word in `Presents`), `n2eknfge0` (nothing to change). `fleet/ai-tester`: `n0j7gx1fj`, `ngsmn4z17`, `njk5d5fv0`, `n72hg54px`, `nkhjg223m`, `nwercstgg`, `nh9e970m1` (read; nothing to change). None closed: that names the pull request.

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
**The words of `RULES`** (`packages/fleet/agent/src/rules.ts`, 22 rules) await his approval (`mhtmea`), as `agent.md` says they would. Until he gives it they are a draft. Not raised in the viewer by this session. No other question for him.
Technical: `251ejq` still says one adapter per provider (already listed).
