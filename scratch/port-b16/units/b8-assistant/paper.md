# slice/assistant on paper, before it is built further

27 December 2026. Read by git: `claude/six-assistant` at 0bf4cf1e7, `main` at 93246043d. Read, and measured where a figure is given; no test was run, no AI asked, no notice closed, nothing pushed. "F" is a fault, "D" a decision worded as a ruling, "J" a code job. The contract changes stand in `contract.diff` beside this (six contracts; it applies to the assistant's and run-kinds' of the branch and the other four of `main`; it parses, and was not type-checked).

## 1. In short

- **The package can stand on `main` before slice/plan-replies and before the rest of the rebuild** (§6). One runtime import stands in the way, `PLAN_WORK` in `src/handed.ts`; both plan packages are contracts without code on `main`.
- **Seven faults** in what only its writer had read (§2). The worst: a theory drawn from a hidden project can be held for the whole team (F1); a theory can't be asked of the assistant about a determination at all (F2); and the tools alone use up a run's tokens (F3).
- **The assistant already gives no outcome,** but nothing stops the sentence that a rule was *followed*, no answer can point to Civicsmith's own statement, and rule 14 of the 23 that every AI is told still says that a member decides who broke a rule. That last one is Bob's (§7).
- **Bytes:** 90,800 now; 94,134 with every change here. No split is needed. It is past the 90,000 at which a drawing is looked at again, so anything more goes to slice/run-kinds (18,600) or slice/answer-check (22,400), which have room.

## 2. Faults

Lines of `packages/app/plane/src/` are the branch's.

**F1. Sight. A run over a hidden project can hold a theory for everybody.** `proposeTheory` (`tools.ts:453`) takes `project` as the AI writes it. `proposeRun` of `slice/counsel-packets` (`src/theories.ts`, on `main`) checks only a project that is given; with `null` it holds the theory for whoever sees the matters, words drawn from the hidden project's own work among them (`5cnh6y`). It never looks at the run, as `slice/guides`, `slice/steps`, `slice/understanding`, `slice/docket-inbox` and `slice/citing` do. *Its like (rule 10):* `slice/following` holds by the project it is given in the same way, and `slice/register-imports`, `slice/action-dates`, `slice/filings`, `slice/determinations` and `slice/bias` never read `ctx.run` either; those whose proposal needs a project, an action or a text aren't open to it. **Mend, in one place for all:** D3. *Not looked into:* whether the free words of a reading (`proposeToMoney`, `proposeToTime` and the like) can tell of the hidden project they were read for; J3 looks.

**F2. `THEORIES_WORK` handed over can't do its work.** `askForTheories` passes as its subject the one question or determination, and `null` for several, never the project it is for (`theories.ts:167`). `overFor` (`slice/assistant/src/handed.ts:53`) then runs it over that question, or, since `requestConcerns` (`assisting.ts:194`) knows a plan, an action and a document but no determination, over the record alone. Neither run sees a project. So a theory about a determination is refused `determination_unknown`, and one for a project is refused by its gate; the member has paid for a run that can propose nothing. **Mend:** the subject is the project where one is named, as `askForComparison` has it; `requestConcerns` learns a determination's project (`determinationLine`).

**F3. Money. Every look sends 115 tools.** `OF_THE_RECORD` (`tools.ts:154`, `:482`) offers every reading op to every part. Measured: 135,398 bytes of names, purposes and forms, sent again with each call; at the desk's three bytes a token that is 45,100 tokens a call.

| Part | Usual tokens, calls | Calls that the tools alone allow |
|---|---|---|
| `explain_rule` | 150,000, 12 | 3 |
| `draft` | 250,000, 15 | 5 |
| `ask` | 400,000, 30 | 8 |
| `check` | 1,000,000, 60 | 22 |
| `investigate` | 2,500,000, 120 | 55 |

So a plain question ends for its bound of tokens after a few looks, and its payer pays mostly for forms. `trialEvaluation` alone is 11,745 bytes, for a recipe that the assistant can't propose. **Mend:** D4.

**F4. Sent twice after a stop: a comparison against a benchmark.** `listed(openComparisons)` (`tools.ts:434`) finds what was sent by equal fields (`isAlike`, `:335`), but a row sent `diverges` reads `below_benchmark` once held (`slice/determinations` `src/comparisons.ts:150`). It isn't found, and goes again (`p5p0rd`). With 3b-3 the same will happen to one whose passage can't be laid any more, since that is left out of `found`. **Mend:** this tool's own `same`: act, office, norms, and what each row requires and names; never `reading` nor `found`.

**F5. Sent twice: a theory with a line break or an accent.** `slice/counsel-packets` keeps `says`, `remedy` and `why` in one spelling (`spelled`: line ends, NFC, trimmed); `isAlike` only trims. **Mend:** `isAlike` compares both in that spelling. It helps every owner that spells so.

**F6. A draft of what the team has at stake.** `[declareStake, "says"]` (`assisting.ts:142`). Only the team knows its stake, so any draft adds a fact (`7rprh4`), and the act has an effect outside that can't be taken back, by its own contract. **Mend:** out of `DRAFTED`.

**F7. The words that a rule was followed pass.** `slice/answer-check` has its own list, which finds "violated", "unlawful", "ignored the rules", and not "complied with the Brown Act" (`c02xkd`, items 1018, 1039); `accusingWords` says that nobody keeps another list. So a draft, a proposal or an answer may say it. The package that receives a theory refuses it; an answer has no such second reader. **Mend:** D2.

*Sound, as read:* `questionOfStep` (`tools.ts:377`): the one question where there is one, else `null`, which lists all that the call sees. `openSuggestedVersions` by its question. `THEORIES_WORK` as `check`: its tools read, and none sends a letter. `askForTheories` among the offers: a member's act that can be undone. `src/tools.ts` of the package: a run has only its part's uses, a run that only reads has no proposing tool, and the receiving op is always there. What is read is judged for keep-away again after the op answered, before it goes to the provider. Counsel packets are given to no AI.

## 3. Decisions

**D1. The assistant says nothing of whether a rule was followed, and points to what Civicsmith states.** An answer names the determinations it read that bear on what was asked by their ids alone (`RunResult`'s `determinations`), and whoever shows the answer shows Civicsmith's own sentence there, as it reads then. *Why:* the statement is kept as codes and worded on the screen, so an AI could only paraphrase it, and it may have changed since. *Tradeoff:* asked "did they follow the rule?" where nothing is determined, the assistant quotes the rule and the documents and says that nothing is stated; it gives no yes or no.

**D2. An AI's own words are held to the list that a member's are,** wherever they stand: answer, draft, note, question back, understanding, proposal, find. One finder is given by the root (`accuses`), with the team's place. A language without a list is `language_unlisted`, as now. *Tradeoff:* a harmless sentence is stopped now and then, and mended once by the AI.

**D3. What a run proposes is of the run's own project,** put in by code (`ofProject`), as a request's id already is; the AI's own word on it is never taken. A run over none proposes for none. In `slice/counsel-packets` the same is asked again of the run, since its promise shouldn't rest on its caller.

**D4. A part is offered the reading tools it needs** (`ToolGiven.parts`), all told within three quarters of what its usual tokens leave each usual call. Measured first lists that fit: `ask` 23 tools in 28,100 bytes (of 30,000), `explain_rule` 16 in 18,900 (of 28,100), `draft` 20 in 20,000 (of 37,500). `check`, `explore`, `extract`, `case_account` and `investigate` each get a list of their own in J2, within 37,500 to 46,900 bytes. *Why not higher bounds:* the payer would pay more for the same answer. *Tradeoff:* a plain question can't reach a rarely needed tool; the member then asks for an investigation. The limit of 128 tools stops mattering. Nothing new checks the sizes: J2 measures them once.

**D5. `readBeforeLaying` is no tool, and nothing is offered that lays, leaves out, or speaks to a sum before a norm's question, or begins a determination.** An AI that could try passages would learn which one gives which outcome. `readNormAnswers` is a tool, once 3b-3 is on `main`. The assistant's part is `found` in a comparison: passages for the questions, which count once a member lays them. `askForMissing` may be offered.

**D6. What stopped a run is told to its member whole** (`StoppedBy` in `RunWait`'s `until` and `RunEnd`'s `refused`): code, account, owner, limit. Others are told neither, as now. The owner is judged by the member's sight at each reading.

**D7. A search that no engine could make carries the address for the member's own browser** (`WebSearched.ownBrowser`). *Why not an op:* the words would be sent back to be turned into an address, and a second act would stand between a member and a link.

**D8. The kind of work that a recorded reply starts is given by the root** (`replies`), so the package needs nothing of plan-replies but a type.

**D9. The expunging and standing questions, runs, waits, drafts' marks, verdicts on answers stay as they are.** A member's verdict is on the assistant's answer and says nothing of an office. `FindSignal` stays (`zq7qze`): it says how a find bears on a question, and now says that it speaks to no norm's question.

## 4. The contract against the canon and the rebuild

`4p2ssf` as it reads now: a member evaluates each discrepancy the assistant flags; the evidence decides whether a norm was followed. No op of the contract takes or gives an outcome. The rest, item by item; "stays" means read and in line. Exact texts are in `contract.diff`.

| Item, or thing it gives | Today | Change |
|---|---|---|
| The head | "never accepts, concludes or captures" | a paragraph on rules and determinations; two rules: the project of a proposal, words that accuse |
| `AssistantStart` | acts offered: not attested, not beyond undoing | `accuses`, `replies`; `offers` also excludes effects outside and everything before a norm's question |
| `ask`, `explain`, standing readings | verdicts withheld by answer-check's list | D1, D2; `AskedFor`'s `explain` says "never whether somebody followed it" |
| `check`, `pursue`, `objective`, `step`, `exploring` | propose only | D2, D3. In run-kinds `propose_comparison` names the passages for a list's questions |
| `draft`, `interview`, `note` | 23 fields | F6, D2. A letter's, a filing's, a case's and a packet's draft is held to `c02xkd` before the member sees it, and again by its owner |
| Comparison (3b-3) | rows with `aligns`, `diverges`, `open` | rows stay (`bjt473`); `found` comes with the owner's form, by itself; F4 |
| Determination read (3b-3), breach and cure (3b-4) | tools `determinations`, `readDetermination` | no text; the ids in the new shapes are walked as before. `readNormAnswers` joins |
| Actions (8a), escalation (8b) | `proposeForAction`: laws, tier, what is sought, clock, layout of a reply | nothing states an outcome; "how a reply bears on each claim" is a member's to accept (`37bgcp`). A clock's reason is held to D2. No escalation op is offered or a tool |
| Filings (9b) | `proposeForFilings` points out a sentence | stays: that a sentence asserts is pointed out, never asserted. `writeTemplate` now comes from `slice/filing-templates` |
| Judgments of a pair | labels, both sides quoted, one sentence | stays (`537qee`, `77gvnq`). The reason is held to D2 |
| Theories, options of a plan | "whether ..." | stays; F1, F2 |
| `RunWait`, `RunEnd` | | D6 |
| `replyRuns` | reads `PLAN_WORK` | D8 |
| `runMandate`, the tables of runs, bounds, words, expunging | | stay |

**In slice/answer-check:** `RunResult` `determinations`; `AccusingFinder`; `accuses` in `CheckedAgainst` and in what `checkJoiningWords` and `checkProposed` take; a rule in its head; a new dependency, `found/rule-questions` (type alone; no circle). **Who must act:** `slice/assistant`, `app/plane`, and `ui/ai`, which shows Civicsmith's sentence under the ids, the account in a wait or an end, and the browser's address.

*Its own words:* the contract's comments accuse nobody, and no item of the three kinds, no refusal and no word in edge/words carries an outcome.

**If more is ever added past 100,000 bytes,** the clean line is what it fills with nobody present: `translator`, `transcriber`, `testConnection` (one question of one AI, no run) into `slice/ai-once`, some 5,000 bytes. Not now.

## 5. Notices

**slice/assistant** (21):

| Notice | |
|---|---|
| `nkvnce66w` runMandate, `n6pdrxsvh` Mandate | met: a redirect is covered but from a confidential document alone; purpose, `whyNot` (`src/mandate.ts`) |
| `nc8yv90eh` readWebPage | met: only a document's own words count as shown, never the record's other answers |
| `ndqvncn7g` RunResult | met in `offers` and `suggests`; D5 keeps it so |
| `n62nveayj` Withheld | met: `act_claimed` |
| `n6ymnv4nf` expungeFromAssistant | met: such a run ends, as stopped |
| `nxv1js2ms` RunWait, `nfmjy3d3j` RunEnd | to be mended: D6, J1. `refusedBy` in `src/choosing.ts` has all of it, and `becomes` drops it |
| `nz953m7qb` 4p2ssf | closed by J1 (D1, D2) |
| `n5wy82mdp` 4fw5gj | **landed past.** It asks for `slice/norm-comparisons` (unit 11, not begun), and this package needs no change for it. The coordinator raises it anew on `slice/run-kinds`, for unit 12, and closes it here, so that nothing waits on this package |
| `nphkvc1fr` zwf0z5, `n1yk3gms9` d6nrjb | met: `investigate` has `propose_question`; the second changed a preamble |
| `nfq7g9jyj` 7z23py | met here: 30 days are the device's, in `ui/ai`. Citations unchanged |
| `ntjhppxat` seven days, `nxt23dkpr` language | met |
| `nzmj9vjs0`, `nrrhvfa0r`, `nny38n1pz`, `ntgwkbxrk`, `n2e3yhpgx`, `n1vd9gvfh` | met, as pr.md has it |

**slice/run-kinds:** `nwf3867d3` mended in `contract.diff` (both fields take an id, and of what). `n9dz4c2ay`, `nnrqd200w`: the titles cited at `PART_USES.check` are made new, no more. `ndn6ddw25`: met, nothing to do.

**slice/web-search:** `ne4qycd8t` by D7, J1. `n0420rpq6` (its key of removed marks): of another subject; its next opening.

**substrate/analysis:** `n58czv8kk` by the cut below, J5; the rest of its open notices are for the units of like cases and held-to. `claude/sm-b4-q2` holds nothing more for it: the whole branch is in `main`.

**Elsewhere:** `n66gbexqw` (`fleet/agent`) waits for Bob (§7). To be raised as flaws by the coordinator: on `slice/counsel-packets` `proposeTheory` (F1) and `askForTheories` (F2), since both are on `main`. *Then the same flaw is looked for on `slice/following` `proposeFollow`.*

### The cut of substrate/analysis

At 99,992 bytes it can't take the one sentence that `n58czv8kk` needs. **`substrate/analysis-proposals`, above it:** what is proposed in analysis, and how a member takes it up or sets it aside.

- *Goes:* the section "what the assistant proposes" whole, `ANALYSIS_WORK_KINDS`, `SuggestionsReader`, `registerSuggestionsReader`: 9,311 bytes, two tables of its own (`proposal` and its content) with their part of what a proposal rests on and of expunging. Code: `proposals.ts`, `uptake.ts`, some 30 KB, and parts of `expunged.ts`, `removed.ts`. *Then:* analysis some 92,700 with what it must promise; the new one some 17,000.
- *One holder each (rule 12):* whether a calculation could be made, `analysis`; a proposal's state and who may see it, the new one; a table's declaring, `substrate/datasets`; a finding of lint, `analysis`.
- *The states (13):* open, taken up, set aside; each leaves `open` once, and nothing leaves the other two.
- *The clean line (14):* nothing below reads a proposal, by the tables each file names. Taking up stays one commit: `analysis` promises to make a calculation or note a finding with the caller's mark in the same transaction, as `datasets` does for a table; and to judge a recipe without making it. *Turned down:* taking the workbooks out, which would free 15 KB, but eight files of the calculations read their tables.
- *The mend:* a call of the assistant's is answered what it sent itself; a member as now. Then `proposeToAnalysis` is a tool, with three kinds of work.
- *Users that change:* `app/plane`, `edge/words`, the list in `slice/restore`. No slice.

It doesn't hold up the assistant, which lands without that tool, as pr.md says.

## 6. How it lands

**Waits for nothing, once `main` is merged in:** the whole package, its worker's entrypoint, its tools but those of plans, `ui/ai` on it.

**Waits for slice/plans and slice/plan-replies** (in `app/plane` alone): the tools `plans`, `readActionPlan`, `planTimeline`, `optionProposals`, `proposeOption`; `askForOptions`, `PLAN_WORK`, `openPlan`, the fields of `writeOption` and `saveReport`, `registerReplyRuns`, a plan in `requestConcerns` and `knownIds`. **D10. The package lands first, and whoever lands plan-replies adds these.** *Why:* the panel and both branches of plans would else stand in one line. *Tradeoff:* until then a member can't have the assistant look for options.

**Waits for the rebuild:** `readNormAnswers`, `found`, `askForMissing` (3b-3); nothing for 3b-4, 8a, 8b, 9b but a type-check of `app/plane` by whoever lands them, since the tools take the owners' forms as they are. HANDOFF's "`applied` where it handles a yes" is void: neither this package nor its join names it, and the yes goes with unit 7.

**`thntxt`** (that the answer for a member who left isn't built) is folded with the pull request that starts the assistant in `app/plane`, not before: `ehs7m7` is then kept by `runProgress` and `resultWithout`.

**Folds to ask of Arch:** (1) `thntxt` retired, at that merge. (2) an entry for `substrate/analysis-proposals`, and `g5dgnf` without the proposals, before J5. (3) `fzfabr`: "It says of no rule whether it was followed, and names the determination where Civicsmith states it". (4) after Bob's answer, `mhtmea`'s rule 14 in item 461.

## 7. For Bob

One, for the coordinator to raise on `mhtmea` (no question stands there; it isn't in the viewer yet):

> **May the rule that every AI is told about broken rules be reworded to what you have ruled since?**
>
> You approved 23 rules in plain language that every AI is told. Rule 14 is: "Whether anyone broke a rule or did wrong is for a member to decide, never you." On 27 December you ruled that no member decides that: the evidence does, and only Civicsmith states it. So the AI is told something that is no longer so. A rule is changed only with your approval.
>
> 1. **"Never say that anyone broke or followed a rule, or did wrong. The evidence decides that, and never you or a member." (recommended)** *Cost:* the AIs are tested again with the new words, and none has been tested yet.
> 2. **Leave it.** *Cost:* an AI may tell a member that the decision is theirs. What it writes is still checked, so no accusation gets through.
>
> *Decided meanwhile:* nothing; the old words stay until you answer, and no real AI is called.
>
> Do you agree, Bob?

## 8. The code jobs, in order

Each is one worker, within 400,000 tokens. Sizes are estimates.

| | What | Packages | Waits for | Tokens |
|---|---|---|---|---|
| **J1. The contracts, and what they ask** | `contract.diff`; `accuses` wherever the check is asked; `determinations` in the form, the check and `resultWithout`; `StoppedBy` kept with the wait and the end, its owner judged at each reading; `ownBrowser`. The words for them. Closes `nxv1js2ms`, `nfmjy3d3j`, `nz953m7qb`, `nwf3867d3`, `ne4qycd8t` | `slice/answer-check`, `slice/run-kinds`, `slice/run-web`, `slice/web-search` (a comment), `slice/assistant`, `edge/words` | `main` merged in | 300,000 |
| **J2. The tools** | `parts` with a list for each; `ofProject` in `takesOf` and on each tool that takes a project; `same` for comparisons; `isAlike` in one spelling; `declareStake` out; a determination in `requestConcerns`; `writeTemplate` from its new package; `accuses` given. The plan parts taken out and kept on a branch for plan-replies' lander; `replies: null` | `app/plane`, `slice/assistant` (`composed.ts`, `handed.ts`) | J1 | 250,000 |
| **J3. A theory is its project's** | F1 and F2 in the owner; `slice/following` looked at for the same; whether a reading's free words tell of a hidden project | `slice/counsel-packets`, `slice/following` | nothing; beside J1 | 150,000 |
| **J4. Read by another, and landed** | J1 and J2 read by one who wrote neither, hardest at `parts`, `ofProject`, `StoppedBy`; pr.md made new; `thntxt` | none new | J1, J2, J3 | 200,000 |
| **J5. The cut of analysis** | §5: contract first, read blind, then the move, the mend, the tool and its three kinds of work | `substrate/analysis`, `substrate/analysis-proposals`, `app/plane`, `edge/words`, `slice/restore` | the fold; may go beside J1 to J3, and joins `app/plane` after J4 | 350,000; past 300,000 with the tool not begun it stops there |
| **J6. The rebuild's part** | `readNormAnswers`, `askForMissing`; what 3b-3 changed in a comparison | `app/plane` | J4, 3b-3 | 80,000 |

`slice/determinations`, `slice/norm-answers`, `slice/filings` and the others of the main chain are touched by none. One thing is wanted there: `readBeforeLaying` still answers `outcome`, and admits the assistant. `screens-answers.md` §11 takes it out; until then D5 keeps it from the assistant.
