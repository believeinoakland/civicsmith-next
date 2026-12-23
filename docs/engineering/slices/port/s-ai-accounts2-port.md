# AI accounts: the open notices, plans kept to the time their person is there, and the doors where a key is taken

22 December 2026, branch `claude/s-ai-accounts2`. No provider, gateway or Cloudflare account was called; providers' public pages were read. Typecheck, Biome and all tests of both packages pass.

**Items 376 and 378 have replaced what this report says of unattended work** ("Done" 2, and `whilePresent` throughout): every plan states whether it allows such work, and none is refused for it at present. `s-ai-accounts3-port.md` says how.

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

A door is an address, not leave: plan keys the terms bar (Alibaba, Xiaomi, Meta's Muse Code, Fire Pass, Cohere's trial, Z.ai and StepFun plans) are for the list to leave out. **Not proved:** that a named key works for a provider told to the gateway; and the gateway's forwarding of Google's and Cohere's OpenAI form, DeepSeek's Anthropic form and Bedrock's `/openai/v1`. Google's, OpenCode's and Kimi Code's pages name no field that bounds an answer in the chat form (`bound: null`). xAI's bound leaves out reasoning.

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
2. **Unattended is:** a standing question, exploring, any call of the scheduler's, or one whose caller says that nobody is there (`present`). *Against:* the caller's word is all there is.
3. **It is passed like a limit, not refused outright.** *Against:* the same payer's next account is charged without asking, as at a limit.
4. **An API key goes to the gateway, never the keyholder's own rows** (`1yvbjm`). *Against:* 16 providers to tell the gateway of.
5. **Bedrock's stored "key" is AWS's fields as JSON,** as Cloudflare asks, for one region a door. *Against:* harder to paste; the guide must show it.
6. **Alibaba's older common address,** since the new ones differ by workspace. *Against:* Alibaba recommends moving off it.

## Questions
1. **`mcrxm7` (settled at landing, below):** `PROVIDERS.md` says "yes" by key for Amp, Cursor, Devin, Factory, Tabnine and Warp, but their keys only start that provider's own agent. *Recommend:* use the key inside the provider's program where there is one (Amp, Cursor, Tabnine, Devin; Factory's to be added), once item 370 is built; and not offer Warp's and Devin's cloud agents, whose tools and reach nothing here can hold. Followed meanwhile: no door.
2. Settled by `UseAsked.present` (Fixes, V3).

## Fixes

After the blind verification (`s-ai-accounts2-verify.md`), 22 December 2026. Eleven findings fixed, V4 fixed in part and otherwise rejected; one half of V7 rejected.

| Finding | | Why |
|---|---|---|
| V1 | fixed | `credential` judges presence again: it takes `present`, a hold remembers that it was given for an unattended step (`use_hold.unattended`), and the scheduler's call is always unattended. Refused `while_present_only`, with the words. A newer list's words stop an unattended step's next call. |
| V2 | fixed | Every refusal of `choose` names each account passed for this and gives its provider's words, whoever's account ended the search. |
| V3 | fixed | `UseAsked.present`, stated by the caller at each step and required, so none can leave it out unseen. This replaces question 2's recommendation of `use: "standing"`, which would have asked for another permission. |
| V4 | in part | Fixed: a plan with a door, connected by a key at the gateway, serves only an AI whose adapter is one of the door's forms (`needs_newer_release` otherwise). Rejected: writing requests and reading answers is `fleet/agent`'s (`ADAPTERS`, declared in its merged contract; the keyholder makes no such call), so a second set here would be a copy. Rejected: the seven with no door, for the reasons above (question 1 stands). |
| V5 | fixed | A test holds each door's bounding field and the one required header against the pages. |
| V6 | fixed | `KeyDoor.forms` and `Room` say that some doors have no bound and that xAI's leaves out reasoning. |
| V7 | half | Fixed: `Chosen.door` is `null` for an account the gateway holds no key for. Rejected: a door on a plan by `reference` alone stays malformed; by `b0zwn2` that key is added by the store that has it, and `fleet/agent` calls through that store and not the gateway, so it passes no door. The contract says so and a test holds it. |
| V8 | fixed | `AiAccount.whilePresent` has the words, so both settings and every look at one's accounts answer them; `ActEstimate.notServed` carries them; `ServedBy` says that it is of the caller's own asking. |
| V9 | fixed | Kimi Code's Anthropic form added; the row says it is the overseas address. |
| V10 | fixed | Each chat bound's page is named above its row. Found for Bedrock, DeepSeek, Hugging Face, Meta and OpenAI. None for Kimi Code, OpenCode and OpenCode Go, whose chat bound is now `null`. The other two forms have the form's own field, which the header and contract say. |
| V11 | fixed | The contract says that no door was tried; the rows and the test say where Cloudflare's words and examples differ, and which paths its pages don't show. |
| V12 | fixed | (a) An away context cannot choose at all (its look at the team's time zone is refused, a defect that throws), so `away` in `workOf` was dead: removed there and from the contract, with a test. `instead` and `others` are tried with a kept plan. (b) The comments are wrapped. |

**Contract changes by the fixes.** `slice/ai-accounts`: `UseAsked.present` and `credential`'s third argument (new, required; V1, V3); `credential` may answer `while_present_only` (V1); `ChooseDetail.whilePresent` names the account with its words, and `ActEstimate.notServed` has it (V2, V8); `AiAccount.whilePresent` and `PresenceWords` (new; V8). Used by the contract of `slice/assistant` (`AccountsForWork`, `ActEstimate`, `ChooseDetail`), which type-checks. `fleet/keyholder`: words alone.

**Tests.** `fleet/keyholder` 93 and `slice/ai-accounts` 238 (from 92 and 234). The last run of all had two failing cases, both the tests' own: an account's whole form lacked the new `whilePresent`, and the away case expected a refusal where the call throws. Mended, those two files alone were run again and pass.

**Owed besides.** `slice/assistant` says `present` at each step and at each call, from what it knows of its member's connection, and on `while_present_only` from `credential` chooses again. `fleet/agent` names its adapters as `CallForm` does, for doors go by that name; a door with no bound takes no limit on an answer until its field is learned from a first call.

## Landing

Main merged in at `5d41dd7f`, which holds the keyholder that runs the providers' own programs. Three files of `fleet/keyholder` conflicted (`CLAUDE.md`, the contract's first comment, the list of files in `src/tsconfig.json`); both sides stand in each. The whole tree type-checks. Only the two packages that both sides had changed were tested again: `fleet/keyholder` 101 and `slice/ai-accounts` 240, all passing.

- **Added:** a case in `presence.cases.ts` for a plan connected by its provider's own program, which `s-keyholder-programs-port.md` left for this branch. The rule needed no change.
- **Notices of `slice/ai-accounts`:** all closed but one. Those that came since ask nothing here: `nppb9xn15` (`CallContext.browserHints`, which nothing here makes or reads), and those of #249 on the keyholder and the programs (`n0zrqqe0a`, `n41s54yrr`, `n9je4kphg`, `njdbzct0g`, `ny5s30hjn`, `ndwpkzrp9`), whose words that branch already took here. `n6e3vspzf` stays open for `claude/s-leaks2`. Those of `fleet/keyholder` are the keyholder's own pull request's (#249).
- **Credit (item 368):** nothing here speaks of a member's credit in a published case. "Credit" in these packages is money left with a provider, or the gateway's own credits.
- **Question 1 is not Bob's.** Items 313 and 333 and `mcrxm7` settle it: every way of connecting is supported, so a key that only starts a provider's own agent is used inside that provider's program, which item 370 now allows. Our part is that such a key has no door. **To build:** a way to give a key to a program that `fleet/provider-programs` runs, for Amp, Cursor, Devin and Tabnine; and programs for Factory and Warp, which have no row there. Until then `PROVIDERS.md`'s "yes" by key for these six isn't met.
- **Still owed:** all under "Owed by others" and "Owed besides", but for the keyholder's part. `whilePresent` and `keyDoor` are data its keeper gives the list's service (`setFacts`), so no file here holds them. A plan listed without its words is not refused.

## Text for a harvest map §6 item

Recorded, condensed, as item 372 (11). Corrected on `claude/s-ai-accounts3` by the four points and the costs of `../workflows/rulings-read/ARCH7-ACCOUNTS.md`. Items 376 and 378 replace what it said of unattended work, so (a) to (d) are what still holds. The text for what replaced it is in `s-ai-accounts3-port.md`.

**What unattended work is, and where each provider takes a key** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/s-ai-accounts2-port.md`). It carries out item 313 for keys, and builds what item 376's refusal goes by. (a) *What a plan's terms say of unattended work is data in the list, for each way of connecting* (items 376 and 378). *Tradeoff:* the list is to be kept true, against a new release each time a provider changes its words. (b) *Unattended is a standing question, exploring, any call of the scheduler's, and any step whose caller says that its member isn't there; it is judged when an account is chosen and again at each call.* *Tradeoff:* the caller's word is all there is for the last. (c) *An account ruled out for such work is passed as one at its limit is: to the same payer's next account, and to another payer's only once the member agreed* (`avjdqm`). *Tradeoff:* the same payer's next account is charged without asking. (d) *The provider's words come with every refusal, whoever's account ended the search.* *Tradeoff:* none. (e) *Each address at which a provider takes a key is a row of data, 27 of them, and a plan names its own.* A door is an address and not leave: a way of connecting that a plan's own words plainly bar is left out for that plan, and the plan is offered by any other way they allow, so Z.ai's is offered as item 361 (b) has it. *Tradeoff:* a provider with a new address needs a release. (f) *An API key that has a door goes to Cloudflare's gateway, never to the keyholder's own rows* (`1yvbjm`). *Tradeoff:* the installation must tell the gateway of 16 providers it doesn't know. (g) *A plan with a door serves only an AI whose adapter writes a form that door takes.* *Tradeoff:* an AI listed with the wrong form isn't offered on that plan. (h) *Bedrock's key is AWS's fields, for one region a door, and Alibaba is asked at its older common address.* *Costs:* Bedrock's door is us-east-1 alone, so a team held to another region can't use it; Alibaba's is Singapore alone; Bedrock's key is harder to paste; and Alibaba recommends moving off that address. (i) *Six providers' keys (Amp, Cursor, Devin, Factory, Tabnine, Warp) have no door, since each only starts that provider's own agent.* They are given to that provider's program, which the keyholder runs (item 370). That was owed in the first build by item 313, and is no accepted tradeoff; it was built in pull request 279. Until then Amp, Cursor, Devin and Tabnine connected by sign-in alone, and Factory and Warp not at all. (j) *Azure has no door: it is a team's own AI, with an address.* *Cost:* an administrator must add it and test it before anyone can use it. *Not proved:* no provider or gateway was called; that a named key works for a provider told to the gateway, and the gateway's forwarding of Google's, Cohere's, DeepSeek's and Bedrock's forms, rest on their pages.
