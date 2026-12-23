# The assistant's search, judged answers, and two changes to the kernel: report

22 and 23 December 2026, branch `claude/s-assistant-search`. All four parts are done. The contracts of `slice/assistant`, `fleet/agent` and `slice/standing` still have no code.

**1. Contracts and notes,** by `ARCH7-ASSISTANT.md`.
- *Transcripts.* Of a judged answer, only the verdict and the kind of error are kept: no question, answer or words of the member's (`AnswerJudged`), which Bob has since ruled (item 380). The day at most is stated as Bob's own ruling, in his words. (v) is marked as a session's rule, (q) and (r) as readings with their cost, and clearing after 30 days as retention. The two §6 texts, ending `s-runs-standing-port.md` and `../contracts/contract-assistant-port.md`, are corrected in place for the coordinator to record.
- *Search.* An administrator sets the team's engine, a member their own, which goes first. The usual engine was named in one place, `WebEngines.usual`, given by the composition root; since item 382 it is Exa, and `slice/web-search` holds that (`s-search-port.md`). No engine is named in the assistant's code, and nothing fetches a search site's page. An AI with a search of its own uses that, and the member is told which engine it was (`WebSearched`). Results last while the run works; its log keeps the words, engine, time and outcome.
- *Addresses.* One qualifies by the results a search hands over, a page fetched in the run, or a held document that isn't confidential, checked while the run holds them. The refusal says why (`address_in_confidence`). The desk puts a sign-in's opening into `request_capture`.

**2. `kernel/ops`.** `RefusedWhy` gains `browser` and `askAgain`, both optional, carried by every answer that refuses: a call, the door, a dry run, `needs`, and one item of a set.

**3. `kernel/record`.** It registers `cites` itself and offers it as `CITES`. A package that registers a kind of that name is now refused `edge_kind_taken`.

**4. Folds:** `ck4n3caxv` (`7z23py`: a device that can't check for a hold deletes nothing) and `c0c6kpkd0` (`pcrrbz`'s reason), as `fold-372g.json` and `fold-372h.json`. Neither waits for Bob. The population maps agree.

## Tests
- **Run once each:** ops 76 pass, record 205 pass (one new), `substrate/judgments` 57 pass, as a sample of the eleven below. The whole tree type-checks, so no other package had to change for `kernel/ops`. Biome is clean on the five packages and the changed tests, and those five have no citation with an old title.
- **Added:** record, `cites` written in two scopes with no registration, and refused to anyone who registers it. Ops, three more refusals in the case that covers every answer, and the door's. Type tests: what is kept of a judged answer, that counts name nobody, and the search's fences.
- **Changed elsewhere, by need:** the test set-ups of eleven packages registered `cites` themselves; that line is gone from `slice/export`, `slice/network` and `substrate/analysis`, `judgments`, `law`, `norms`, `obligations`, `organisations`, `policies`, `standards`, `time`. Ten of the eleven were type-checked and not run: `ci` runs them.
- **Dropped or weakened:** none. The case that `cites` is taken from its first owner now uses another kind. No old test applied: the old code had neither thing.

## Contract changes

| Item | Change and reason | Users |
|---|---|---|
| ops `RefusedWhy` (in `OffendingItems`, `WouldRefuse`, `ItemOutcome`) | two optional fields | every package; none has to change |
| record `CITES`; `EdgeKind`, `EdgeKindTaken`, `createRecord` (words) | an owner for the kind | determinations, escalation, filings, plans: the root gives it as their `cites` |
| agent `OwnSearch`, `OwnSearchGiven`; `Adapter.search`, `Asking` and `Leave.mostSearches`, `Answered` and `CallTold.searched` | an AI's own search | assistant |
| assistant `WebSearch` gone; `EngineId`, `EngineReached`, `WebEngine`, `WebEngines`, `searchSettings`, `setTeamSearch`, `chooseSearch`, `SearchedBy`, `SearchCame`, `WebSearched`; `searchWeb`, `runProgress`; `AssistantStart.search` | item 373 | root |
| assistant `AddressInConfidence`; `readWebPage`, `runMandate`, `assistantDesk`; `AssistantStart.sources`, a new dependency on `intake/sources` (`restsOf`) | item 374: whether a source is withheld is that package's to say | root |
| assistant `AnswerGiven`, `AskedAlone` gone; `AnswerJudged`, `judgeAnswer`, `answersJudged`, `AnswerMark`, `expungeFromAssistant` | judged answers | none |
| standing `STANDING_KEPT_DAYS` | words | none |

## Notices
- **Taken, assistant:** `nanxzarkp`; `nyqrtgp05` (already met).
- **Taken, agent:** `npnsrdzd0`; `nxy4bkdwb`, `nqa5gdy8j`, `ns3c99pjq` (nothing to change).
- **Taken, standing:** `npk2547gb`, `nyg1mqd3b` (already met).
- **Taken, record:** `nbd797j8g`, `ntm6x2nf6`, `nf219f9cw` (nothing to change: the caller gives the age, and whoever retires a document removes its page links first).
- **Left to `claude/s-ai-accounts3`:** `n7zs5pg99` (assistant) and `n4y4t14gh` (agent), on what a member is told of a plan's terms. Closing the others is for the merge.

## Decisions, each with its tradeoff
- *The new fields have names of their own,* not fetch's `fault` and `until`, so that no refusal starts to tell what its op never meant to. *Against:* fetch must fill them.
- *`CITES` is a constant,* not something each owner is handed by the record. *Against:* one kind is registered otherwise than the rest.
- *A mark is made of the run and which answer it is, and of none of its words,* so a verdict can be given once the copy is gone. *Against:* it no longer shows that a device holds the right words.
- *The team is shown counts of verdicts, never whose or of which run.* *Against:* a wrong answer can't be followed up with its member.
- *A refused or failed engine is replaced only once the member chooses another,* an AI's own search included (V8). *Against:* the run searches no more until they do.
- *An AI's own search is judged only once it is made,* since its words aren't seen before: one aimed at a person nobody tied to the question is dropped and the step begun anew. *Against:* the search was made, and the step costs twice.
- *A source not yet stated counts as withheld* (as `restsOf` has it). *Against:* some harmless addresses wait for a member.

## What others owe (in `OWED.md`)
- `intake/fetch`: fill `browser` and `askAgain` at the browser's refusals. **Done at the landing**, below.
- `fleet/provider-programs`, `fleet/keyholder`: let a program search, and tell its words and results. `slice/ai-accounts`, `dist/ai-list`: say in the adapter's settings whether an AI has a search and hands its results over.
- The composition root: the engines, the usual one, and `CITES`. A package that connects outside services: the key of a search service.
- **Any branch under way whose tests register `cites`** must drop that line when it merges `main`.

## Questions
None new for Bob. Two of his were open in the viewer, and both are answered: the usual engine and Gemini keys (item 382), and judged answers (item 380). One is open since: whether a search's words stay in the log (`qy34gepym` on `arfq6z`). Technical, followed meanwhile: `h4q6j7` doesn't say what holds for a search an AI makes by itself; *recommend* the sixth decision above, with a word in the entry once it has been tried.

## Fixes

23 December 2026, against `s-assistant-search-verify.md`. All 12 findings checked against the canon and the contracts named: **12 fixed, none rejected**, two of them in part otherwise than proposed (V7, V8). "Test" means a type test that would have caught it; the rest are promises in words.

| Finding | | What was done |
|---|---|---|
| V1 | fixed | An AI's engine is a code from its adapter's list (`Adapter.engines`), `null` where unknown; a search with no words said has no look and stands with the run (`WebSearched.look`); 2,000 characters at most, an AI's longer ones cut and said to be. Test |
| V2 | fixed | `CallTold` holds no results; `CallToldNow`, for `told` alone, does. `toldLater` can't carry them, and a halted run's are dropped unread. Test |
| V3 | fixed | Results are deleted in the transaction that ends the run or the reading, hold or none; said in the header, the consumer, `WebSearched` and rule 11 |
| V4 | fixed | `AnswerJudged.answer` is the answer's mark, so each reading has its own verdict, given as soon as it is answered. Test |
| V5 | fixed | Verdicts are never exported, and `ASSISTANT_READINGS` says what is |
| V6 | fixed | `expungeFromAssistant` expunges the words of the run's searches in the log too, and names those that stay (`left`). For a document expunged, the run's member is told (`RunOwn.wordsLeft`). Rule 11 names the exception. Test |
| V7 | fixed | `WebSearched.askAgain`; both web ops promise to pass on what they were told. The browser's fault is passed on by `readWebPage` alone: no engine uses the browser (V10). Test |
| V8 | fixed | The system's engine takes the place of an AI's own search only after the member's `chooseSearch`. This turns round a decision of the report above |
| V9 | fixed | `Verdict`: right with no cause, or wrong with one, `other` among them; anything else is malformed. Test |
| V10 | fixed | `WebEngine.search` refuses with `askAgain` alone. Test |
| V11 | fixed | Both texts |
| V12 | fixed | Both comments wrapped again; no word changed |

**Contract changes.** No other package's contract uses any of these items.

| Item | Reason |
|---|---|
| agent `OwnSearchMade`, `CallToldNow` (new); `OwnSearch`, `CallTold.searched`, `Desk.told` | V2 |
| agent `Adapter.engines` | V1 |
| assistant `SearchedBy.engine`, `ASSISTANT_LIMITS.search`, `WebSearched.look`, `.cut`, `.askAgain` | V1, V7 |
| assistant `Verdict` (new), `AnswerJudged`, `judgeAnswer`'s arguments | V4, V9 |
| assistant `expungeFromAssistant`'s answer, `RunOwn.wordsLeft` | V6 |
| assistant `WebEngine.search` | V10 |
| assistant, words: `ASSISTANT_READINGS`, `startAssistant`, `chooseSearch`, `searchWeb`, `readWebPage`, `assistantDesk`, `assistant-forgetting`; record `createRecord` | V3, V5 to V8, V12 |

**Tradeoffs.**
- *Results go at the run's end even under a litigation hold.* It follows Bob's "doesn't need to store search results". *Against:* a hold keeps the answer and not what a search showed.
- *Verdicts stay out of exports.* *Against:* what was measured is lost to a team that leaves with its export.
- *After a document is expunged, words of searches stay until the run's member removes them,* since no code can tell whether any came from it. *Against:* it takes a second act, and whoever expunged the document isn't told.

**Owed, new:** `slice/looks`, a described subject whose words nobody says (`OWED.md`). It blocks nothing.

## Landing

23 December 2026. `origin/main` was already in the branch.

**Done here for another package.** `intake/fetch`: its four ops that refuse for the browser (`beginSourceSignIn`, `sourceLogins`, `forgetSavedPassword`, `mendSourceSignIns`) now tell the member who called what is wrong with it (`browser`) or when to ask again (`askAgain`). Its handle functions, such as `openSourceSignIn`, answer `fault` and `until` as before, so the assistant is the one to pass those on. Seven assertions in its sign-in cases now check the detail, and none was weakened. The other changes listed above belong to contracts that aren't settled here (a program's own search, the adapter's settings) or to the composition root, and stay in `OWED.md`.

**Credit** (items 368 and 371): "credit" here is only money at a provider; nothing in this unit speaks of a member's credit in a case.

**For Bob:** nothing new, so there is no `FOR-BOB` file.

## Text for harvest map §6

Beside the paragraphs of items 372 to 374, a new item:

> **The assistant's search, judged answers, and what a refusal tells** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `docs/engineering/slices/port/s-assistant-search-port.md`). (a) *A refusal may say what is wrong with the team's browser, and when to ask again* (`RefusedWhy.browser`, `.askAgain`), under names of their own, so that no refusal starts to tell what its op never meant to. *Tradeoff:* each op must fill them; `intake/fetch` does. (b) *`kernel/record` registers the edge kind `cites` itself* and offers it as `CITES`. *Tradeoff:* one kind is registered otherwise than the rest. (c) *The usual search engine is named in one place;* no engine is named in the assistant's code, and no search site's page is fetched. This held back Bob's "Google is the default" (item 373) while `qhk6kjbpg` was open; he answered it on 23 December (item 382), and the engine is Exa. (d) *An engine that refused or failed is replaced only once the member chooses another,* an AI's own search included. *Tradeoff:* the run searches no more until they do. (e) *An AI's own search is judged only once it is made,* since its words aren't seen before: one aimed at a person nobody tied to the question is dropped, and the step begun anew. *Tradeoff:* the search was made, and the step costs twice. (f) *A search's results go when the run ends, even under a litigation hold.* That results aren't kept is Bob's ("Civicsmith doesn't need to store search results"); that a hold doesn't keep them is a session's reading, since he spoke of search engines and not of holds. That a search was made, its engine, time and outcome stay in the log. **Whether its words stay is open:** they come from the member's private question, the log keeps them for good and exports them, and DEC-61 and `x2ecqv` speak against that (`qy34gepym` on `arfq6z`). *Tradeoff:* a hold keeps the answer and not what a search showed. (g) *A source not yet stated counts as withheld* when an address from a held document is judged: a session's reading, which narrows item 374. *Tradeoff:* some harmless addresses wait for a member. (h) *Of a judged answer only the verdict and the kind of error are kept,* against a mark made of the run and which answer it is, with none of its words; the team sees counts, never whose. Bob ruled so since (item 380). *Tradeoff:* a wrong answer can't be followed up with its member. (i) *Verdicts aren't exported.* *Tradeoff:* what was measured is lost to a team that leaves with its export. (j) *When a document is expunged, the words of searches made after reading it stay until the run's member, who is told, removes them,* since no code can tell whether any came from it. *Tradeoff:* it takes a second act. Folded besides: `ck4n3caxv` and `c0c6kpkd0`.
