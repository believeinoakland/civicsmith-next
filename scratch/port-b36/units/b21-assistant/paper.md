# Unit 9: `slice/assistant` drives the exchange. Paper for its writers
Read at sm-b21-rule a57d5053a0, sm-b21-editions 4a5c569663, and sm-b21-table with its uncommitted files (31 December 2026). Nothing was run. `b21-exchange/paper-read.md` §3 to §7 holds; where this page differs it says so. No question for Bob.
## 0. What is built now, and what isn't
**Now: the driver, and the two jobs that come as a run's answer** (item 1329.2): two editions, then another account. They go the whole way: asked, documents read, exchange, a stop, a release, a bound, result, deletion. Civicsmith's own tests reach them; a team is refused, `job_not_offered`, in the quote and in the start.
**Not now: the three that come as proposals.** The way a proposal goes out (`sent` words, `sends`, `proposal` rows) is today's, unchanged, and proves nothing new. The acts of today can't carry these results whole (read in their contracts):
| Job | Work and act of today | What it can't carry |
|---|---|---|
| rule beside record | `COMPARISON_WORK`, `proposeComparison` (`slice/determinations`): rows `{requires, did, note}` with `reading` aligns, diverges, open | One piece a side, where a member is to see **every** sentence (1334). No place for days counted, faults, what is left open, or unread documents. A piece needs the address of a held piece, not a place in a text |
| table | `RECIPE_WORK`, `proposeToAnalysis` (`substrate/analysis-proposals`): `RecipeFor` | Carried **only** where `apart` is empty and `came` isn't `null`: rows chosen by the one column whose cells are all filled and all different. There is no place to say that first or last, or an order by letters, was done apart. `kind` and `terms` have to be made too |
| evidence | None. `suggestVersion` takes a whole account with a name in the AI's words; `suggestHeldCapture` has no side; `finds` have a side, but only in exploring | One paper with its side and its sentences, beside a claim, taken or left by itself |

Each is wired just before its own offer, after its owner's change (§9), through `WorkTaken` of `slice/run-kinds`: the composition root says by which job a request's work is asked, what of the request the job is handed, and what is sent to the receiving op. A table's recipe that can't be carried is never proposed; the run's own answer tells it (`came` below takes a third and fourth form then).
## 1. What this unit needs of unit F (`fleet/agent`), which lands first
1. `StepName` and so `RunStepName` have `exchange`; `edge/words` has its word ("Asking, and checking what came back").
2. `nextStep(part, at, came, job?: JobName)`: without `job` as today, to the letter. `two_editions`: `exchange, send`. `another_account`: `plan, look, exchange, send`, one pass. After `exchange`: `sent_back` leads to `exchange` in the same pass; anything else to `send`. It counts no tries: `found/ai-exchange` ends it, or a bound.
3. `exchangeTold(part, job): RulesTold`.
4. For a step `exchange` the worker sends `StepOrder.asked` (a text) as the first turn **bare**, without "What is asked:", so that a member's run and the gate send the same message (`tfved1`). `answer: null` already means plain words: the text comes back unread and isn't asked for again. Nothing else in the worker changes.
## 2. Contracts, item by item
**`slice/run-kinds`**
```ts
/** A job whose result is a run's answer. Documents are named by id. `AskedFor` gets `{ readonly is: "job"; readonly of: JobAsked }`. */
export type JobAsked =
  | { readonly job: "two_editions"; readonly first: string; readonly second: string }
  | { readonly job: "another_account"; readonly claim: string; readonly rests: readonly string[] };
/** The part each job is, by which its AI must have passed. That it passed the job's own test too is JOBS_OFFERED's. */
export const JOB_PARTS: { readonly two_editions: "ask"; readonly another_account: "investigate" };
```
`KINDS.job = { reads: true, over: ANYTHING, shared: false }`: it only reads the record, over anything, for its own member.
**`slice/answer-check`**: `RunResult` gets one member. `answerForm` and `checkAnswer` take `Exclude<RunResult["is"], "job">`.
```ts
// one more: { readonly is: "job"; readonly came: JobCame | null }
export type JobCame = (({ readonly job: "two_editions" } & TwoEditions)
  | ({ readonly job: "another_account" } & AnotherAccount & { readonly notHandedIn: readonly Id<string>[] })) & {
  /** Where each part of a document's text begins and its address: a quote stands in the last that begins at or before it. */
  readonly places: readonly { readonly document: Id<string>; readonly parts: readonly { readonly from: number; readonly address: string }[] }[];
};
```
`resultWithout` gives a `job` back with `came: null` and the why in `withheld`, always: such a result speaks of all it was handed, and is told whole or not at all.
**`slice/assistant`**
- `StartCode` gets `JobNotOffered` (`"job_not_offered"`): "This isn't offered yet." It names no reason and no job.
- `AssistantStart.jobs?: readonly JobName[]`: "For Civicsmith's own tests alone: the jobs that may start. Without it `JOBS_OFFERED` of `found/ai-jobs`, and the program that a team runs gives none." `app/plane` isn't changed. `RunEnd` keeps its form. `refused` may bring `job_too_large`, or the reading op's own code where a document can't be read whole. As today only the run's own member is told the code (`standing`).
- The head's table gets the row of `openedBy: "job"`; the head gets one rule: **a run asked through the exchange**, with §3 in four sentences.
## 3. The driver
1. **One seam, as today.** Each message is one step: `next` gives it out, `leave` allows and counts the call, `told` meters it, `next` takes the reply. So account, room, wait, sign-in, minutes, calls, tokens, sent and "nobody is there" work without a line changed. Between two messages the account may change.
2. **Its state is a new kind of words, `exchange`** (id `""`): `{ state: State, message: string }`, by the answer it leads to. So a purge, a hold, `letGo` after a day or as a device takes it, and an export (`never`) treat it as they treat all words of a run. It has to be added by name in three places, which remove kinds one by one: `EITHER_WAY` (`forgetting.ts`), `lostSome` (`entering.ts`), `removesTurns` (`expunging.ts`). It is never logged.
3. **An order** (`orders`, before an account is chosen): documents (§4); the job made from them; `takenUp(job, state) ?? begin(job)`; the message's id written beside the state; `next(job, state)` as `told` and `asked`, with `soFar: []`, no tools, `answer: null`. Asked for again, it is the same to the letter. Where nothing is to be asked (`next` is `null` at once), the step is done without an AI, as `send` is, and no account is chosen for it.
4. **A reply** (`comesOf`, branch `exchange`): the job is made anew from the words held, `takenUp`, `take(job, state, message, reply)`. `reply` is the text, also of an answer cut off (its reading copes), and `""` where none came. In **one transaction**, that of `goesOn`: the new state, the result so far (§5), the counts (§6), and the move to the next step. `came` is `sent_back` while `state.ended` is `null`, else `done`.
5. **Nothing is paid for twice.** The worker keeps a reply until the desk took it, and gives it in again after a failure; the step it is of is then done, and it changes nothing. A step begun again has another step id and the same message. What stays as today: an answer that came after its stretch was over is dropped, and that one message is asked again.
6. **A release in between:** the same versions go on. Another version of the exchange or of that job, or other rules told: `takenUp` is `null`, the exchange begins anew, and what the run read stays. If it falls between an order and its reply, the reply is dropped (`sent_back`, no state). It can't go round without end, since every call counts against the run's bounds.
7. `first` (`moves.ts`), `goesOn` (`desk.ts`) and `stepsOf` (`asking.ts`) hand `nextStep` the job, which `jobOf(state, run)` reads from what was asked. `stepsOf` reckons six exchanges, so that the estimate and each step's share of the room are of the most there can be. No column is added to `run`: it travels in exports, which stay as they are.
## 4. The documents
1. **The program reads them itself, by `read_text` through the run's own use of a tool** (`usesOnce` in `using.ts`, with ids `<step>/<document>/<page>`), page after page to the end. It enters there past `looksWith`, which gives tools to the AI's `look` alone, and `short` then says `exchange`, not `look`. So the door's sight, "may an AI have it", a letter's file that gave way, looks, pages, `rests` and the words kept are today's code, and hold for a job by themselves. A bound met there ends the run by that bound, at `exchange`.
2. **Asked again at each step:** `enters` already judges at each order and each reply whether the AI may still have every document of the words held. Where not, its words, the exchange and the result go, and the step begins anew: the document is asked for again, refused, and the run ends by that code. A job never goes on with one document fewer unsaid.
3. **Whole or not at all.** A text that is still being read, or has units for members only, isn't handed in. The parts are joined by line breaks, and `places` keeps where each begins.
4. **Two editions:** two documents, named by the member, not the same one; `aboutWrong` asks of each what `read` asks of one. **Another account:** `rests` (1 and more) likewise; then plan and look as in any run; then handed in is `rests` and every document of which the AI read words, each now read whole, **in the order of their ids**, and not in that in which the AI came to them.
5. **More than the job takes** in another account: those that `rests` doesn't name are left out from the end until it fits, and told in `notHandedIn`. If `rests` alone is too much, or in two editions: `job_too_large`.
6. What the AI is told to look for before another account must be the gate's words for it, and isn't found in the asked JSON: `found/ai-jobs` gets `lookingFor(claim, titles): string`, the first sentences of `accountedFor` in the gate's forms, and both use it (with unit F; else unit 9b does it).
## 5. The result, and the AI's own words
1. `resultOf(outcomeOf(job, state))` is worked out after each reply and written as the answer's `result`. So a run that ends short hands over what stands with today's `ends`, and the run's end says by which bound. `runProgress` shows it only once the answer is over, as today.
2. **No word of an AI's is in it before the check:** `account` goes through `checkAnswer("answer", ...)` as one sentence that says `figure` and rests on its quotes with their addresses; each `open` through `checkJoiningWords`. What doesn't pass becomes `null`, with its why in `withheld`. Nothing goes back to the AI for that (`24z7dk`): the quotes, the documents and the codes stand without it. *Tradeoff:* another account may come without its sentence.
3. **"Nothing found"** stands only where the job says so, `notHandedIn` is empty, and the run searched at least once with no search that failed or can't be told; else `outcome` is `null`. The rest is the documents' own words, cut out by the program, or codes: not judged.
## 6. What of a run is kept
`answer` gets one nullable column, `exchanged`, by a migration: `Counts` as JSON, rewritten with each reply. No word, no id. Calls, tokens, money and times are in `called`, `spent` and `slice/ai-accounts` already. `answer` never travels. After the words go, it stays with the row. **No op answers it yet:** who may see it (whoever sees all that the run read) is settled in `paper-read.md` §5.2, and is built with its screen.
## 7. What a member sees, and what waits
While it runs: the step's word, minutes and bounds, as for any run. At the end, `RunResult` `job`, by `runProgress`; the panel shows its "nothing to show" line for it (one `case` in `ui/ai`, no new words). **Needed now, since a type asks for it:** words for `run-kinds.asked-for.is` `job` ("What changed between two texts, or what else could account for a claim"), for `job_not_offered`, and that one `case`. `JobAsked["job"]` is between packages.
**Waits until a job is offered:** the way to ask it, the page of each result with faults and quotes opened at their place, what was put right, "handed in" and "not handed in", the ways in and the proposals of §0.
## 8. Modules (formatted lines) and tests
| File | New | Changed |
|---|---|---|
| `slice/assistant/src/jobs.ts`: which job, whether it may start (**the one place that asks `JOBS_OFFERED`**), its input checked | 70 | |
| `src/handed-in.ts`: read whole, joined, places, what fits | 120 | |
| `src/exchange.ts`: order, reply, state, counts | 130 | |
| `src/job-result.ts`: the AI's words judged, `JobCame` | 80 | |
| `desk`, `composed`, `moves`, `asking`, `entering`, `forgetting`, `expunging`, `words`, `tables`, `choosing`, `parsing`, contract, `CLAUDE.md` | | 110 |
| `slice/run-kinds` 35; `slice/answer-check` 45; `edge/words` 8; `ui/ai` 3; `found/ai-jobs` 12 | | 103 |
- `slice/assistant/test/exchange.test.ts` and `workers/exchange.cases.ts` (new, with `driver` and its `others`; replies written by hand; 330 lines):
1. Without `jobs`, every job is refused `job_not_offered`, by the quote and by the start, and no run is opened.
2. Two editions, whole: read by the program, first message, a reply with one fault, sent back, ended; the result with places; one `called` row a message.
3. The same order asked for twice, and the same reply given in twice, change nothing; a stretch that ended in between gives the same message under another step. A stored state of another version begins anew without reading again; a reply given in then changes nothing.
4. A document limited while the exchange waits: no word of it or of the AI's is left, and the run ends by the code.
5. The bound on calls met after two replies: ended by the bound, with what stands as its result. Two editions alike: nobody is asked, no account is chosen.
6. After the words go: `exchanged` stands and holds none of the words and ids planted; an expunged document takes the state and the result, also under a hold as today.
7. (9b) Another account: plan, look, exchange; handed in in the order of ids; too much leaves some out, named, and then no "nothing found"; a search that failed takes it away too; an account with a figure of no source is withheld and its quotes stay; a member who may not see one document sees nothing of the result. In `run-kinds` and `answer-check` one case each, in small new files (the kind's row; `resultWithout` of a job).
**That today's runs are the same:** no old case of `slice/assistant` is changed (only `world.ts` may gain what `others` needs), `nextStep` without a job has F's own old table test, and no stored form of a run of today gains anything but the empty column. **Suites, once, by the last reader:** `slice/run-kinds`, `slice/answer-check`, `slice/assistant`, `ui/ai`, `edge/words`; `found/ai-jobs` if §4.6 is done here; `app/plane` its types, and `test/assistant.test.ts`.
## 9. Notices (`canon notices slice/assistant`: 16 open)
- **Met whole here,** by 9a: `n8hwntx7z` (3axwg0), `nczggf51m` (nxra50; its third stage is "not built yet" by the entry itself), `ng5jvdxw7` (hrs4jx).
- **In part:** `ngr1h6fd5` (fzfabr): drives, keeps the state; "turns the result into a proposal" stays for the three. State who must act on the owed page. **Not touched:** `nqj5n8bs6` (34rhd4) and `n4768pa2p` (7zhxq4) are the gate's and the process's; `n3e4gjrxp` stays with the final rules; `nnmkmg5db` (4p2ssf) comes with the rule job; `nbbywq8as` (an id taken for a telephone number) can't happen in a job, whose AI is told no id, but stays for today's proposals.
- **`n7dwgtf13` and `nbtmhyvq1`: no longer held, but not with this.** They waited for the design only by item 1313; nothing of the exchange is in them. They change what today's runs show (`seeing`, `isWorkOpen` in `read.ts`; `src/named.ts` of `app/plane`), so they would blur "the old way is the same". A unit of their own (9c), any time. What the design was to say: an AI may **not** name a gone paper as what it found, since nobody can open it; and a gone paper is never handed into a job.
- **To raise, by 9a:** a requirement on `slice/determinations` (several pieces a side, days counted, codes at fault, what is left open, unread documents); on `substrate/analysis-proposals` (what a recipe does apart); on `slice/citing` (one paper proposed for or against a claim with its sentences, which `citeLeg` takes up). The first is Port #40's package: a notice only.
## 10. Rulings, each with its tradeoff
1. **Three jobs wait for their owners' acts.** *Tradeoff:* the way isn't proved for a proposal; what is unproved is one mapping each, and today's sending has its tests. The other way, proposing a cut-down comparison now, would hide sentences that a member must see.
2. **One `AskedFor` with a job in it, not five.** *Tradeoff:* one word in the member's list for both, until they are offered.
3. **A result in the job's own form, not pressed into sentences.** *Tradeoff:* a new member of `RunResult`, and a page to be made.
4. **All or nothing for a reader who lost sight of one document.** *Tradeoff:* they lose also what rested on others.
5. **The program reads whole documents at the run's cost in looks and pages.** *Tradeoff:* another account may reach a bound sooner; what it takes is told beforehand by the bounds.
6. **An exchange begins anew after a change of version, rules or documents.** *Tradeoff:* up to five paid calls are lost.
7. **A test hands in the jobs at the composition root.** *Tradeoff:* a field that a team's program must never fill; case 1 and the contract's sentence hold it, and no setting reaches it.
8. **What is too much is left out and named** (§4.5), not refused after the looking was paid for. *Tradeoff:* what lies late by its id is left out by no judgment of its worth.
## 11. Doubts for the blind reader
1. **How often `checkAnswer` lets the account's sentence through.** "Could also account for" reads as a cause to some lists (`cause_not_sourced`). Read `judge.ts` 180 to 215 with the stored replies in `b21-exchange/j/`, by hand; if most fail, judge it as `checkProposed` does, which lets a supposed cause stand.
2. `orderOf` is also used for a step already given out (`work.asks !== null`): it must make the same message from the words held, without reading.
3. After a document was lost, `ends` before the next reply would hand over a result with `came: null` and its why. Right, or should `result` go altogether?
4. `JOB_PARTS.two_editions: "ask"`: its usual bounds fit (30 calls, 40 pages); is the part right for an AI's own choice of account?
## 12. Units, one writer each, in order. 9a and 9b land together: one reader, and one run of the suites
| | What | Lines with tests | After |
|---|---|---|---|
| **9a** | `run-kinds`, `answer-check`, words, the driver, two editions, cases 1 to 6, the three notices, the owed page | 800 | F, and rule, editions and table joined |
| **9b** | Another account: looking first, what is handed in, `lookingFor`, the AI's sentence judged, case 7 | 250 | 9a |
| 9c | `n7dwgtf13`, `nbtmhyvq1`, by their own text; suites `slice/assistant`, `app/plane`'s changed files, `slice/case-checks` | 150 | any time, not beside 9a |
| later | Each of the three proposals, once its owner's notice is met and before its offer | 150 to 250 each | |
