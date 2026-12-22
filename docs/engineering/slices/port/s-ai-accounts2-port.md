# AI accounts: the open notices, plans kept to the time their person is there, and the doors where a key is taken

22 December 2026, branch `claude/s-ai-accounts2`. No provider, gateway or Cloudflare account was called; providers' public pages were read. Typecheck, Biome and all tests of both packages pass.

## Done
1. **`slice/ai-accounts`' twelve notices are taken** (below).
2. **Item 369 (e), for keys and any other way.** A plan in the list may carry its provider's words that keep it to the time its person is there, each for the ways it binds (`ListedPlan.whilePresent`). `choose` and `chooseToExplore` then refuse unattended work with `while_present_only` and those words. The member's own asking is served as usual. Work goes on along the accounts as past a limit: to the same payer's next, and to another payer's only once agreed, that refusal carrying the words too.
3. **Where each provider takes a key: `keyDoors` of `fleet/keyholder`,** 27 rows. Before, nothing said how the gateway names a provider or at which address it is asked, so no plan but by a hand-made function could connect by key. A plan names its door (`keyDoor`), `gatewayKeys` takes the gateway's name from it, and `Chosen.door` tells the caller where to ask.

## The doors, each read on its provider's own page
| | Doors |
|---|---|
| Known to Cloudflare's gateway (11) | OpenAI, Anthropic, Amazon Bedrock (us-east-1), Cerebras, Cohere, DeepSeek, Google, Mistral, OpenRouter, Perplexity (its Orchestrator, the way to a model alone), xAI |
| Told to it at installation (16) | Alibaba, Fireworks, Hugging Face, Kilo, Meta, MiniMax, Moonshot, Kimi Code, Nous, Ollama, OpenCode, OpenCode Go, Poe, StepFun, Xiaomi, Z.ai |
| None: the key only starts the provider's own agent | Amp, Cursor, Devin, Factory, Tabnine, Warp (question 1) |
| None: the account names its own address and model | Azure. A listed AI names an exact version (`c14wnp`), and a deployment's name says none. It fits a team's own AI, which has an address |

A door is an address, not leave: plan keys the terms bar (Alibaba, Xiaomi, Meta's Muse Code, Fire Pass, Cohere's trial, Z.ai and StepFun plans) are for the list to leave out. **Not proved:** that a named key works for a provider told to the gateway; and the gateway's forwarding of Google's and Cohere's OpenAI form, DeepSeek's Anthropic form and Bedrock's `/openai/v1`. Google's page names no field that bounds an answer (`bound: null`). xAI's bound leaves out reasoning.

## Notices
- `slice/ai-accounts`, words changed: `n49jw9akg`, `n7tmqe9zr`. Nothing to change, read against the code: `nxqaz9pz3`, `n4yymygkp`, `nfhjtjepn`, `njqq114vy`, `nq8pa60sz`, `n84wdtmnd`, `nqn5s3syh`, `nmnbf4a91`, `ndxpn3z9h`. **`n6e3vspzf` is done on `claude/s-leaks2`** (`7a9f7513`, `nameUnchecked`), which must change `dist/ai-list` with it; repeating it here would break that package.
- `fleet/keyholder`'s six (`n2yvn8qpw`, `n3ax069xs`, `na8skjmbs`, `nmbwhntkk`, `nsbgyxm92`, `nxdzfyxr1`) are all item 370, which `claude/s-keyholder-programs` builds. Not taken.

## Tests
`slice/ai-accounts` 226 → 234, `fleet/keyholder` 88 → 92. All kept, none dropped or weakened; 12 new (`presence.cases.ts`, `key-doors.test.ts`, one each in `list`, `gateway-keys` and `keys.cases`). The old code has none of this. The addresses and the 12 answers in `key-doors.test.ts` are recorded from the pages.

## Contract changes
| Item | Change | Users |
|---|---|---|
| keyholder: `keyDoors`, `KeyDoor`, `KeyDoorId`, `CallForm` | new | `slice/ai-accounts` |
| `ListedPlan.keyDoor?`, `.whilePresent?`; `WhilePresent` | new, may be left out, so `dist/ai-list` compiles and an older list reads | `dist/ai-list` |
| `gatewayKeys`' `named` | may be left out: then by door | composition root |
| `Chosen.door`; `movedFrom.why` and `ChooseCode` gain `while_present_only`; `ChooseDetail.whilePresent?` | new | `slice/assistant` (type-checks) |

## Owed by others
- **`dist/ai-list`'s data:** `keyDoor` for each plan by key, and `whilePresent` for: OpenCode Go Teams' key ("any processes that run or are activated while you are not logged into the Services", `opencode.ai/legal/terms-of-service`; "Service accounts are not covered by Go Teams.", its Go page); Kimi Code, key and program ("Kimi Code subscriptions are for personal interactive use only.", its community guidelines); Tabnine's regular account ("For automated workflows, use a Service Account rather than a regular user account.", its page on service accounts); Mistral's sign-in ("You need a Mistral API key only for non-Mistral providers, automation, troubleshooting, or a custom key."). All read 22 December 2026.
- **The installation** tells the gateway of each `custom` before a key is given.
- **`slice/assistant`, `fleet/agent`:** hand `Chosen.door` to the worker, which finds the form by its adapter's name; send `conversation`'s header; show the words with the refusal.
- **`slice/ai-accounts` with `dist/ai-list`:** the adapter by plan (`contracts/agent.md`), left alone since `dist/ai-list` is another unit's.
- **Canon, to fold:** `jhjpfs` ("as any account does") and `n9zdvd` ("They restrict nothing") each need: except where the provider's own words keep the plan to the time its person is there. No entry says so yet, so the code cites `avjdqm` and `jhjpfs`.

## Decisions, with tradeoffs
1. **The words are data in the list, by way.** *Against:* a list that forgets them lets unattended work through. *For:* a provider that changes its words needs no release, and programs' plans need no code.
2. **Unattended is:** a standing question, exploring, any call of the scheduler's, or one for a member who is away. *Against:* a run its member asked for and then left counts as attended (question 2).
3. **It is passed like a limit, not refused outright.** *Against:* the same payer's next account is charged without asking, as at a limit.
4. **An API key goes to the gateway, never the keyholder's own rows** (`1yvbjm`). *Against:* 16 providers to tell the gateway of.
5. **Bedrock's stored "key" is AWS's fields as JSON,** as Cloudflare asks, for one region a door. *Against:* harder to paste; the guide must show it.
6. **Alibaba's older common address,** since the new ones differ by workspace. *Against:* Alibaba recommends moving off it.

## Questions
1. **`mcrxm7`, for the coordinator to judge whether it is Bob's:** `PROVIDERS.md` says "yes" by key for Amp, Cursor, Devin, Factory, Tabnine and Warp, but their keys only start that provider's own agent. *Recommend:* use the key inside the provider's program where there is one (Amp, Cursor, Tabnine, Devin; Factory's to be added), once item 370 is built; and not offer Warp's and Devin's cloud agents, whose tools and reach nothing here can hold. Followed meanwhile: no door.
2. **Technical, `slice/assistant`:** a run that goes on after its member has left. *Recommend* that it ask with `use: "standing"` once it resumes by itself.
