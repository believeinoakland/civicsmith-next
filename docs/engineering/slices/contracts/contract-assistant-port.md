# The contracts of `slice/assistant` and `fleet/agent`: report

22 December 2026, branch `claude/contract-assistant`. Contracts only: every item is declared and none is bound.

**Done.** `packages/slice/assistant` and `packages/fleet/agent`, scaffolded as the merged contracts are, with `CLAUDE.md` (keys generated), `contract.ts` and type tests, and named in the root `tsconfig.json`. Notes: `assistant.md`, `agent.md`. Two questions for Bob, in the viewer's layout: `FOR-BOB-assistant.md`, not raised.

**Checked** (as first written; for the present, see Fixes). Both packages type-check, their type tests with them: each slot this package fills is held to the shape its owner declares, and what the worker tells to what `slice/ai-accounts` counts. Biome is clean. Every citation has its entry's present title. No test was run, no old test was ported (there is no code), and no provider was called. Provider facts are in `agent.md`, each with where it was read, or that it is unchecked.

**Item 353 (b).** A member's unattended work on their own subscription opens its sign-in under the run's own credential, which the member minted, and never as a member away. The contract says so at its head and at `StandingReading`. `assistant.md` has the table of contexts and the test the code must carry, by name. Nothing below has to change for it.

**Item 361.** The worker is given references alone. What a call presents goes to it for that one call.

**Contract changes elsewhere:** none made. Those needed are in the two notes, item by item, with what each blocks. The ones to give someone first:
1. `slice/ai-accounts`, `dist/ai-list`: the adapter by plan, before any plan works through a program or the keyholder.
2. `kernel/ops`, `kernel/credentials`: a run over the team's record alone (T1); a run opened with no session, for exploring.
3. A home for standing questions. Three packages wait for one, and no survey, level or canon entry has it.
4. `slice/ai-accounts`: a read of a run's AI's measured false alarms. `found/ai-gate`: items for judging pairs and for hypotheses, and `drawSet` given the words an AI is told.
5. `intake/fetch`: a mandate that knows a page to be read from one to be captured.

**Notices taken:** none. `canon notices` has none open for either package.

**What blocks the code.** Nothing of the main part, by an API key, a federated account or the built-in AI. OpenAI by key is the first route to build and try.

**Decisions to record in §6** (each with its tradeoff in the notes): `assistant.md` 13 to 27 and structure 1 to 8; `agent.md` 1 to 17. The widest:
- the worker works through a door of the main program's own, with the bearer of the run;
- the account changes only between steps;
- an AI is told what stands in `fleet/agent`, so that tests use the same words;
- a conversation is a run, seen by its member alone and emptied after a day;
- work handed over by a package waits for the member to accept what it would take;
- a member may judge an answer, and what they judge is kept for the team (`vm8xj2`).

**Questions.** Technical, with the recommendation followed meanwhile: T1 to T5 in `assistant.md`. For Bob: which web search a team has and who pays (`sepgak`); whether an address found in a document already held may be captured at the assistant's request (`rf0e22`). To tell him as done (K1881): ten open runs a member.

**Not read whole:** the old source of `ai-runs`, `answers`, `run-rules` and the worker, beyond their requirements in part and what survey F says of them. Their tests are for the code's unit to triage.

## Fixes

22 December 2026, against `contract-assistant-verify.md`; `origin/main` merged first. All 33 findings checked against the canon and the contracts named: **33 fixed, none rejected.** "Test" means a type test in the package's `test/contract-types.ts`. A promise that only words can hold has no test until there is code; each is a promise the code's own tests must show.

| Finding | | What was done |
|---|---|---|
| V1 | fixed | `RunShown.state` is `RunStanding`, with no wait and no code; waits, codes, allowed bounds, calls, tokens and bytes are in `own`. Test |
| V2 | fixed | `RunShown.did` counts only what the call may see. Which bound stopped the run is still named, as `weerrh` has the log do |
| V3 | fixed | `answersJudged`'s figures are of the answers the call may see |
| V4 | fixed | `AnswerJudged.asked` is `AskedAlone`, with no `before`. Test |
| V5 | fixed | `Desk.told` counts before it judges; `Desk.toldLater` takes a call after its stretch or with later word; a call never told of is counted as made |
| V6 | fixed | `OneAsk.call`, drawn and kept by the asker; the same id is answered as before for ten minutes. Test |
| V7 | fixed | What the run sent, or any run wrote, does not count as shown |
| V8 | fixed | `SaidBefore.run`; each turn is judged by the run it was said in; `RunQuoted.leavesOut` |
| V9 | fixed | Documents are judged again before each step and call; expunging a document reaches runs and judged answers; the false sentence is gone, and a member may expunge a run of their own |
| V10 | fixed | Each reading's words go a day after it |
| V11 | fixed | Any hold in the team stops the deletion |
| V12 | fixed | `pnt2q9` stated and cited; `AssistantStart.serves` |
| V13 | fixed | Translator and transcriber both judge by `documentFacts` |
| V14 | fixed | `PersonNotTied` is declared and covers a search's words. A name the registry does not hold can't be told by code for a person's; the contract says so and what holds there |
| V15 | fixed | One leave for one call and the statement before it; each try asks anew; `askOnce` tries nothing again |
| V16 | fixed | `understood` is in `runProgress` after the first step, before anything is proposed; it and `asksBack` pass the check |
| V17 | fixed | `RecordUnready`; `assistantRoute` says what its run is over; row 1 of `assistant.md` says what waits. `4d7cme` itself is T1, still to be folded |
| V18 | fixed | `AssistantStart.suggestions` |
| V19 | fixed | `ASKED_PARTS` in place of `partOf`; `DraftField.part` |
| V20 | fixed | Each use has its meaning; `propose_redaction` added; `propose_script`, which no op fits, became `propose_calculation` |
| V21 | fixed | `ReadingWaits` are waited out and are no `NotRead`. Test |
| V22 | fixed | Each reading has its own bounds; `RunState` has `between_readings` |
| V23 | fixed | One `shown` starts one run |
| V24 | fixed | The main program sends the words told; `StepOrder.told` is never `null`; `AgentVersion.instructions` is gone; a run keeps each version it was told by |
| V25 | fixed | `CallTold.trouble` takes `Unread`; a run ends `too_long` or `form_refused`. Test |
| V26 | fixed | A store is a binding by its name, listed in `AgentVersion.bound.references`; with none, the call fails as `credential_refused` |
| V27 | fixed | `runMandate` covers only what may be captured; an address of the record's or the member's is `address_undirected` until `intake/fetch` changes |
| V28 | fixed | Nothing begins or reads over a project not open (`standingReader`); `project_not_open` |
| V29 | fixed | `AnswerAbsent` |
| V30 | fixed | The three tests now look at `stopRun`, at all a teammate is shown, and at every key of `Presents` |
| V31 | fixed | No provider is named in `fleet/agent`'s contract or `CLAUDE.md` but in cited titles; the process words are gone |
| V32 | fixed | `moves.why` is `Chosen`'s own list; `OpeningFor` is declared in `fleet/agent`, which can't import a slice. Test: the two are the same |
| V33 | fixed | Lines wrapped; `agent.md` brought to `main`, `modelTaken` with it |

**Contract changes, and who uses them.** Only these two packages' items changed, for the reasons above. No other package's contract imports either (grep of `packages/*/*/contract.ts`); `slice/assistant` alone uses `fleet/agent`. So no dependent was type-checked.

**Checked.** Both packages type-check with their type tests, and Biome is clean on both. There is no code, so no test beyond those.

**To decide by the coordinator.** T1 (`4d7cme`) now holds up the interview and handed-over work besides asking, and should be folded first. Row 7 (`intake/fetch`: is a fetch to read or to capture) is what `address_undirected` waits for.
