# `w3-time-contracts`: the contracts of `substrate/time` and `substrate/calendar`, on paper

The papers are [`substrate-time.ts`](../../splits/contracts/substrate-time.ts) and [`substrate-calendar.ts`](../../splits/contracts/substrate-calendar.ts). In bytes, formatted, and bound to code: time 72,031 and 74,984; calendar 59,118 and 61,093. Time stands 16 bytes under the 75,000 that one checker reads, so anything added to it asks for a second. No package has changed. Each point under "Met" is promised on paper, and holds on `main` once the piece's code has landed.

## Met

On paper, for the units that move the code to make true:

- `vh3ss6`: "two items can stand in a stage that holds one, and no act takes one out": `takeOutOfStage` of `substrate/calendar`, with the head's rule "an item in a stage"; `placingsIn` keeps the placing and the taking out readable.
- `substrate/time`: "The stages a document is placed in, asked by the document": `placingsOf` of `substrate/calendar`.
- `substrate/time`: "One act that holds an event found in an agenda or minutes": `holdEventFound`; and a date for a member who only asks: `askForDate`.
- `substrate/time`: "Types for what their acts take as `unknown`", time's own part: `DateGiven`, `DateReadGiven`, `DatedFactGiven`, `AttestationGiven`, `SourceRowGiven`. Calendar's acts and the four other packages stay on the row.
- `slice/projects`, C6 of `projects-build.md`: `Instance.weakest`.

## Owed by others

With calendar's code, in its pull request:

- `substrate/obligations`: `ObligationsStart` gets `readonly calendar: Calendar`, and `dueDate` takes it. Its declaration names calendar in `dependsOn`.
- `slice/following`: `FollowingStart` gets `readonly calendar: Calendar`, and `dueDate` in `src/meetings.ts` takes it. Its declaration names calendar in `dependsOn`.
- `substrate/norms`: `startNorms` no longer registers in `registerInForceResolver`. Its comment, `inForceResolver`'s and the contract's head say that the composition root does. `NormsStart` doesn't change. The case in `start.cases.ts` that a second filler is refused goes. No world that starts norms alone changes.
- `substrate/money`: no handle and no change of its start. `flowChecks` calls the op `readInstance`, now calendar's, so its declaration names calendar in `dependsOn`.
- `app/plane`: `startCalendar` after `startTime` and before norms and obligations; `CALENDAR_PACKAGE`, `CALENDAR_READINGS` and `calendarRebuild` beside time's; `registerInForceResolver(calendar, inForceResolver(norms))`, a new line; `registerGoverningLines`, `registerLiveDeadlines` and `registerTimeItems` with calendar's handle, the last with a hold on items bound for `CALENDAR_PACKAGE`; `lateStage(calendar)` to `slice/bias`; `stagesResting(calendar)` to capture's `registerRestingReader`, with calendar in `CaptureStart.resting`; `calendar` to obligations and following; and `stageKinds(calendar).placed` wherever it takes `eventKinds(time).placed`.
- `TimeStart.traverse` goes, since only what is due walks: `app/plane`, `timeOf` of `tools/world` and the worlds of tests that call `startTime` themselves each drop one line. Those worlds are of `substrate/time`, `analysis`, `judgments`, `law`, `money`, `norms`, `obligations`, `organisations`, `policies` and `standards`; `slice/case-drafts`, `content`, `contradiction`, `docket`, `export`, `find`, `following`, `import`, `inquiry`, `operations`, `registers`, `restore`, `standing` and `steps`; and `intake/acquisition`. No test changes in what it asks.
- `tools/world`: a starter `calendarOf` beside `timeOf`.
- Tests' worlds that must then start `substrate/calendar`, since they start obligations or following, or place in a stage: `substrate/obligations`, `substrate/analysis` (it registers live deadlines too), `substrate/money` (its flow checks), `slice/following`, `slice/registers`, `slice/case-drafts`, `slice/contradiction`, `slice/docket`, `slice/import`, `slice/inquiry`, `slice/steps`. No other world starts it, and no world fills a second test of hypotheses.
- `edge/words`: its codes of time are divided between the two packages; new are the acts `ask_for_date`, `hold_event_found`, `take_out_of_stage`, `placings_in` and `placings_of`, and the refusal `not_placed`.
- `ui/find`: its `src/ops.ts` takes time's contract whole; an act of calendar it asks for there is taken from calendar.

In their own jobs:

- `intake/acquisition`, `ui/find`: users of `recordDatedFacts`, whose words change with time's code. Nothing to do: what it takes, answers and refuses keeps its shape.
- `slice/action`, `slice/filings`, `slice/plans`, `slice/projects`, `slice/understanding`: contracts alone; each that calls a function of calendar by a handle takes `calendar: Calendar` in its start.
- `slice/projects`: `InstanceRead.weakest` is `Instance.weakest`, `null` where the caller sees nothing placed.
- `ui/document`: "Steps it is threaded to" is `placingsOf`, and one is taken out by `takeOutOfStage`.
- `ui/find`: a match in Find in this is held by `holdEventFound`, and a date asked for by `askForDate`.

## Owes

For the builder of `substrate/time`:

- Its source is today's but for `due.ts`, `items.ts`, `lateness.ts`, `local-facts.ts`, `progressions.ts`, `recurrences.ts` and `scan.ts`. `searched.ts`, `resting.ts`, `neighbours.ts`, `readings.ts`, `put-back.ts`, `tables.ts`, `declare.ts`, `model-uses.ts`, `start.ts` and `handle.ts` are divided. Time keeps 14 tables, the consumer `when-rebuild` and the id kinds of events, participants, attestations and relations.
- `teamTime` is `OpenToTeam` with `eventView`, `linkedEvents`, and `attestedBy`, `publishedOn` and the relations of `laterOf` (`lateness.ts`). Three things are new, since the promise is "as though time held nothing else": the when comes from `deriveWhen` among the open attestations, as `heldOn` does, and is no longer `null` where a limited one governs; `putOff` asks what gave the old day only where that attestation is open, and else derives it from the open ones held before the one that states the status (`dayGivenBy` with `among`); and an event in `concerns` or `answers` is left out where the team doesn't see it, and told by `namesUnseen` alone.
- `eventListed` is `standing` and `eventView` with `lenient`; `attestationSeen` is `attestationIdSeen`; `eventGrade` is `hopGrade` of the attestation that governs, else `{ scale: "connection", letter: null }`; `noHypothesisCited` is `hypothesisFence`.
- `holdEventFound` writes in one transaction, so `holdFacts` and `holdEventNow` each need a form that joins one. The event's id is allocated first, since the fact is drawn for it (`asked_by`). The passage and the date must be of one document: anything else is `arguments_malformed`. Where the passage is the date's own, the attestation keeps `null`. Both passages go through `mayCite` before anything is read.
- `holdFacts` serves four acts, and two things in it are for `recordDatedFacts` alone: it takes away the mark of a stale fact, and it gives a held fact of undetermined grade the letter and the method then given, with the copy of the grade in each attestation resting on it. Today it does the first for a proposal taken up too, and the second for nobody (the notices below).
- `askForDate`: `drawn_for` needs a third kind beside a request and a proposal, by a migration; it is told where `author` is the caller, and nobody else learns that somebody asked, the search's `by` included.
- `TimeStart.traverse` goes with `due.ts`, in calendar's pull request, and until then stays in the contract. `substrate/traverse`, `found/jurisdictions` and `kernel/notice` then leave its dependencies.
- Four flaws of today's code have a notice, on `Event` (`n7tfaedzg`), `EventRelation` (`namzcrbh7`), `recordDatedFacts` (`n6kdt9e6v`) and `acceptTimeProposal` (`n800w5111`): mend them with the move.

For the builder of `substrate/calendar`:

- It keeps nine tables, the id kinds `RCR` and `OVD`, the consumer `overdue-scan`, and the names `time_overdue` and `time-1` of its items. Its start registers a dimension of its own. The two rules "while it is a name" leave its `CLAUDE.md`, and it takes the dependencies its code uses.
- No statement of it reads a table of time. What a placed event reads as is `eventListed`; its when `dateGiven`; its grade `eventGrade`; for a due date `eventOf`, whose `arguments_malformed` is `event_unknown` there. The governing attestation of a day raised is the one that `governs` in `eventListed`; `raisedSeen` asks `attestationSeen`. Meetings are `eventIdsConcerning` with `eventOf` under the caller's sight, and `teamTime(...).events` under the team's.
- `lateStage` and `settledStages` make one `teamTime` for a reading. Whether a document is open to the team is `teamTime(...).document`. What is placed in the late stage "names no event at all" only where neither `concerns` nor `answers` holds an event and `namesUnseen` is false; `concerns` holds entities too.
- `stagesResting` asks time's `eventsOutside` of each event placed whether it `goes`; `eventsResting` no longer tells of placings.
- `isMember`, `entityHeld`, `mayCite`, `notInUse`, `transact` and the shapes are plumbing, and are written in both.
- A placing taken out: recommended, its row moves whole into a table `taken_out` in the same transaction, with who, when and why. Every statement over `placement` then counts only what stands, and none needs a condition that could be forgotten. The act also deletes the instance's rows of `settled_stage` and arms the scheduler. An event is matched by the id it stands under, and every placing of it in that stage goes.
- `placed`, `over`, fullness and `placed_in_stage` count an event once by the id it stands under; today two events since merged count as two.
- A position of `placingsIn` is made of what the last placing answered shows (when, stage, item), never of its number.
- The feed of what came overdue leaves out what was counted from an item that no longer stands in the stage presupposed. `takeOutOfStage` marks such rows of `overdue_raised` as ended, in its transaction; the scan's question whether a stage is raised already passes over them, so it raises the stage anew once the item is placed again, and a position made of an ended row still reads on.
- The same loss for an event canceled or put off and then on again with the same day is a flaw of today's code, with a notice on `overdueRaised` (`nyxxf5yaz`): mend it with the move.
- Its tests are the cases of time that prove its items (`progressions`, `due`, `recurrences`, `items`, `lateness`, `scan`, and their part of `resting`, `search`, `sight`, `citing`, `rebuilt` and `start`), over a world that starts time too.
- Types for what calendar's acts take as `unknown` (`stages`, `basis`, `document`, `from`, `ask`) are not written: with its next change.

## For the canon

- `vh3ss6`, which the coordinator has, by the words the paper goes by: "A member may take an item out of a stage again, with a reason. The placing and the taking out both stay readable, with who and when; the item then no longer counts. No answer tells of an item the caller may not see."
- `y74wrq`, once calendar's code lands: "Time and events: happenings held apart from the dates documents state, timelines and three-valued sequence, and what the assistant proposes of them. What is due, expected or late is `substrate/calendar`'s. Its engine is `found/civil-time`."
- `q31m4r`, then: its last sentence goes, and "It walks organizations' lines through `substrate/traverse`, and the composition root registers with it the norms core's read of what was in force." is added.
- The keys, then: `k02hen`, `e9wxw7` and `qq843j` are calendar's alone; `p3t6zb` and `7ywted` both packages'.

## Must act

- `substrate/time` * -> none: no contract on `main` changes; the papers are documents.
