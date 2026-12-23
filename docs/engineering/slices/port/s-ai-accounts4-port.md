# AI accounts: an adapter for each way of a plan, an AI's own search, runs a reply starts, false alarms, and the plans' data

23 December 2026, branch `claude/s-ai-accounts4`. No provider was called and no account was used.

## Done
1. **The adapter goes by the plan and the way it is connected.** `ListedAi.plans[].asked` says once for each way of the plan which adapter asks the AI, with its settings. What tests found stands by adapter (`ListedAi.forms`), so an AI tested by key isn't offered through a program it wasn't tested in. `dist/ai-list` keeps, joins, compares and judges results by adapter; `dist/ai-scorer` says which was used.
2. **An AI's own search** is `search` in the adapter's settings, with the provider's page and day: `none`, `results_given` or `results_not_given`. `Adapter.search` of `fleet/agent` was already worded to read it there. A list that leaves it out is malformed; not known counts as none.
3. **Runs a reply starts** are a use, `reply`: off in a new account, switched by `setAccountUses`, limited and counted apart. `ReplyRuns.on` is answered by `estimate`: `use_switched_off`.
4. **False alarms:** `Chosen.falseAlarms`, by the part and the form, on invented and on real matters apart; `null` where nothing raised was counted.
5. **The plans' data:** `packages/dist/ai-list/facts/plans.json`, 86 kinds of account with their ways, `keyDoor` and unattended work in the provider's words, taken by script from `UNATTENDED-RESULT.md`. A test reads every row by the list's reader. It is data for the list's keeper; no code reads it, and a row is no leave to offer a plan.
6. **A deactivated member's sign-in in a provider's program is ended** (`OWED.md`, older points): `ProviderPrograms.forget`, by its name and the member's, which open nothing.

**`nfq5styyf` stays open.** `dist/ai-list` still writes Bob an e-mail of each mark: the means inside Civicsmith is undesigned.

## Tests
| Package | Before | Now |
|---|---|---|
| `slice/ai-accounts` | 251 | 260: five in `forms.cases.ts`, three in `list.test.ts`; the ninth is the new file's own line |
| `dist/ai-list` | 56 | 59: one for two forms, two for the plans' data; one passed over, since this machine has no `ssh-keygen` |
| `dist/ai-scorer` | 34 | 34, one refusal more |
| `fleet/provider-programs` | 120 | 121 |

None dropped. Changed because what they hold changed: "their sign-in staying in its program" now ends it; the scorer's refusal of settings that are no object is gone, since the list's reader refuses them. The old code has none of this.

## Contract changes
| Item | Users |
|---|---|
| ai-accounts `ListedAi`: `plans[].asked` and `forms` in place of `adapter`, `parts`, `typical`; new `AskedBy`, `AdapterSettings`, `ListedForm`, `OwnSearchGiven`; `SharedResult.adapter`; words of `ListMalformed`, `readAiList` | `dist/ai-list`, `dist/ai-scorer` |
| `AiUse`, `AccountUses`, `UseAsked.use` + `reply` | `slice/assistant` |
| `Chosen.adapter.settings` typed; `Chosen.falseAlarms`, `FalseAlarms`; `credential` answers `no_ai_offered` also where the account asks otherwise than its hold was given; `NotOffered` + `way_ended` | `slice/assistant` |
| `startAiAccounts`, words | root |
| ai-list `AiFacts`; `ResultGiven.adapter`; words of `ListActs` | `dist/ai-scorer` |
| ai-scorer `RunAsked.adapter`, `AdapterNotAsked` | none |
| provider-programs `ProviderPrograms.forget` | `slice/ai-accounts`; `fleet/keyholder` bundles it, unchanged |

`slice/assistant`, `slice/plans`, `slice/restore` and `fleet/keyholder` type-check.

## Notices taken
- `slice/ai-accounts`: `nzwe440gz` (built: the keyholder's row for web searches is no provider of AIs, so no plan is signed in to by it); `n6fyjpa5z`, `nbr5bez39` (a word in the header); `nq1basx84`, `ntyjpt0kw` (nothing to change).
- `dist/ai-scorer`: `nacrdweq6`, `nazbdbzec`, `n12y0cch1`, `nfe8vtb9h`, `nwf4ppexm`; `fleet/provider-programs`: `n4n092s6g` (nothing to change).

## Decisions, each with its tradeoff
- *By plan and way, not by plan alone,* since one plan takes a key at a door and a sign-in in a program. *Against:* a longer list, about 10 kB for each form of an AI.
- *A mark is on the AI whole, though one form failed.* `lapsed` only where no form passes any part. *Against:* "watch" doesn't say which form.
- *A step stops at its next call once its account asks in another form or at another door.* *Against:* that step is chosen anew.
- *`search` stands in the settings, not beside them,* where `fleet/agent` reads it. *Against:* the scorer must leave it out of a test's request.
- *False alarms are told with the choice and kept by the asker.* *Against:* a run shows what was known when it worked, not a later test's figure.
- *`forget` needs no holder.* *Against:* whoever holds the keyholder's binding could end a sign-in whose name and member it knows; it can read none.
- *Results held in the older form are cleared to be scored again; facts are converted* (V3, below). *Against:* a service that ran would lose its own results. None was ever deployed, and no list was signed.

## The plans' data: what is not in it, or not sure
- **Left out, with no page read that settles it:** Kimi Business, Perplexity Enterprise Pro, Fireworks Nexus Pro, Team and Enterprise, and the Grok API through Cursor. Of none do we know the address its key goes to, or its agreement wasn't read. Azure has no door: it fits a team's own AI.
- **Left out, since the terms or item 361 bar the way:** Alibaba's and Xiaomi's plan keys, Cohere's trial key, Fire Pass, Amp's free key, Meta's Muse key, StepFun's and Z.ai's plan keys, Kiro, Augment, ByteDance; and every sign-in to another application but Hugging Face's and OpenRouter's, the two the keyholder has.
- **Left out, though judged "allowed":** the Perplexity account by its Computer MCP Server. It is a sign-in to another application, and the keyholder has no row for it.
- **Rests on an agreement nobody read** (`unread` in the data, from "Limits" of `UNATTENDED-RESULT.md`): Kimi Code (the user and paid-service agreements); OpenCode's Go, Go Teams and Console (the Customer Agreement); Tabnine's three accounts (the license agreement); Xiaomi's three (the account agreement); MiniMax's two (the terms of its own program). Of these only Xiaomi's API account by key is answered "not read"; the others are answered from the words that were read. Any of these agreements could rule unattended work out.
- **"Silent" rows:** DeepSeek and StepFun by key now cite the terms that `deepseek.md` and `stepfun.md` (section L) say were read in full and don't speak of it. The other three silent rows have no way here.
- **`untried`:** StepFun's, Xiaomi's and Warp's programs, and a key for Cursor: each is run first (`OWED.md`).
- **Conditions reworded:** Anthropic's individual plan, Meta's Muse Code and Xiaomi's Token Plan, whose cells held notes of the judging. Xiaomi's leaves out that one reader said "for coding work".
- For API accounts judged "all" as one, only the ways by key and federated are listed, not a program's sign-in.

## What others owe
- **The coordinator:** in `OWED.md`, point 2 of "What blocks the most" but `nfq5styyf`, the rows of `dist/ai-list`'s data and "the four points of 2", and the older point on a sign-in without its holder can go.
- **`slice/assistant`, in its code:** hand `Chosen.adapter` on whole; ask the AI's own search only by `Adapter.search` of those settings; ask `reply` at each step of such a run; keep `falseAlarms` with the run. It has no figure for proposing hypotheses until `found/ai-gate` has items for it.
- **`fleet/ai-tester`:** it speaks three forms by key. An AI asked in a provider's program can't be tested yet, so no part is offered there until `fleet/agent`'s adapters are used by the tester, which `OWED.md` lists.
- **The screens:** words for `way_ended`, and the switch for `reply` beside that for standing questions.

## Questions
None for Bob. Technical: `251ejq` says "one adapter per provider". The contracts have one for each form in which a provider is asked, named for each way of a plan. *Recommend* that the entry say so; followed meanwhile.

## Fixes
From the blind verification (`s-ai-accounts4-verify.md`): nine fixed, none rejected. Tests now: `slice/ai-accounts` 263, `dist/ai-list` 61 (one passed over), `dist/ai-scorer` 35.

| Id | | Why, and what was done |
|---|---|---|
| V1 | fixed | An estimate, and the room in money taken from it, goes by this copy's own steps asked through the same adapter. A step held before its form was kept counts for none. |
| V2 | fixed | An answer under another name marks an AI only where the test went through an adapter one of its plans uses. |
| V3 | fixed | `FACT` has a migration: the one adapter becomes that of every way of each plan, its own search not known. `RUN` has one: a test under way has an empty adapter's name and is recorded by the one its results name; with none named, the service refuses it and it stays `unrecorded`. Both are tested against the earlier shape. |
| V4 | fixed | A list that asks an AI through one adapter with two least versions or two settings is refused. `search` may differ, since no test uses it. |
| V5 | fixed | `credential` answers `no_ai_offered` once the adapter must be later than this release's. |
| V6 | fixed | `unread` in the data names the agreements nobody read; the report lists them, and the Perplexity account left out. |
| V7 | fixed | A way that a plan read whole has not is a fault of the list. It is passed over only where its plan is left out. |
| V8 | fixed | `NoAiOffered` says what it means to `credential`. `slice/assistant`'s comment is listed above as owed. |
| V9 | fixed | The package's `CLAUDE.md` names the sign-ins' and members' names among what never leaves. |

**Contract changes,** all in words, no type changed: ai-accounts `AskedBy`, `ListMalformed` (used by `dist/ai-list`, `dist/ai-scorer`), `NoAiOffered`, `AccountsForWork.credential` (used by `slice/assistant`); ai-scorer `OwnTest` (used by none).

**Tradeoff of V4:** an AI that one adapter must ask with different settings on two plans needs an adapter of another name, or an entry of its own. The other way, results kept by settings too, would test each apart and change the list's shape.

**Questions for Bob:** none.

## Landing

23 December 2026. Merged with `main` at item 407, which had changed documents alone since the branch was cut: no conflict, and the whole tree type-checks. No test was run again, since no package was changed on both sides; `ci` runs them.

**Done here for another package.** `slice/assistant`: the comment of `assistantDesk` gives every cause for which `credential` answers `no_ai_offered`. Words alone. Its notes (`contracts/assistant.md`, rows 4, 5 and 14) say what is now done.

**Weighed as Bob's, and none raised.** Whether a plan is offered whose agreement nobody read is settled: terms that could not be read are "not clear", which is said and refuses nothing (`k9bwdy`). Reading them is in `OWED.md`, since one could turn out to rule the work out. The word of `251ejq` is technical, and is listed there under "The canon, still to fold".

## What still stands between the contract of `slice/assistant` and its code

Nothing of `slice/ai-accounts` or `dist/ai-list`, and nothing that stops its main part. It is built together with `fleet/agent`, which has a contract alone. What it would do without at first:

| Missing | What waits for it |
|---|---|
| Code of `slice/steps`, `slice/projects`, `slice/understanding`, `slice/plans` and `slice/contradiction` | a run that does a step, and who is told of a find; a run over a project, for its objective, and the interview; the figure for false alarms on a signal; runs that a reply starts; pairs judged. A run has the ops that exist |
| `found/ai-gate`: items for judging pairs and for hypotheses | what the assistant may propose there: both figures are `null` until then |
| `intake/fetch`: a mandate told whether a page is to be read or captured | reading an address that only the member wrote |
| `fleet/keyholder`, `fleet/provider-programs`: a program's own search | an AI's own search on a plan asked in a program |
| `fleet/ai-tester` with `fleet/agent`'s adapters | offering any AI in a provider's program |
| Its own contract, first: the words on confidential searches (item 394), and `contactFinder` over what it writes of a person (item 400) | nothing; both are small, and `OWED.md` lists them |

## Text for harvest map §6

Recorded as item 409.

> **An adapter for each way of a plan, and what else the assistant needs of AI accounts, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-ai-accounts4-port.md`, which holds every other point with its tradeoff). (a) *Which adapter asks an AI goes by the plan and the way it is connected,* and what tests found stands by adapter, so an AI tested by key isn't offered in a program it wasn't tested in. `251ejq`, provisional, still says one adapter per provider. *Tradeoff:* a longer list, about 10 kB for each form of an AI. (b) *A mark (`8m2wfk`) is on the AI whole, though one form failed;* it lapses only where no form passes any part. *Tradeoff:* "watch" doesn't say which form. (c) *Read by the session:* an AI whose own search isn't known counts as having none, which `e0k0v5` doesn't say. (d) *Runs that a reply starts (item 372 (12) (g)) are a use of their own,* off until the account's owner switches it on (`gnxwr1`), limited and counted apart. (e) *False alarms are told with the choice, for the run to keep.* *Tradeoff:* a later test's figure isn't shown there. (f) *A step whose account now asks in another form is chosen anew.* (g) *A deactivated member's sign-in in a provider's program is ended by its name, without its holder.* *Tradeoff:* whoever holds the keyholder's binding could end one, and read none. (h) *A plan's row in the data is no leave to offer it.* Agreements nobody has read are named there; not clear refuses nothing (`k9bwdy`). *Tradeoff:* one of them could yet rule unattended work out.
