# `slice/steps`: blind verification

23 December 2026, commit `ccbdf6a8` on `claude/s-steps`. Judged against the canon, the contract and the task. The package's tests were not run; each probe was new and ran in workerd over the real packages. Paths are from `packages/slice/steps`.

9 defects, 7 gaps, 1 on the standards. V1 to V5 matter most.

Found sound: no act by the machine reads as a member's; no outcome moves by itself; each act reads the step again in its own transaction, so two members at once lose nothing; a step taken in a hidden project, and a wait set in one, read as taken in none; refusals and pages are judged by what the caller sees; the clock and randomness are passed in and no state is kept between requests; citations are current; no old ids, open-work marks or foreign SQL.

## V1 (defect) `src/finds.ts:257`

A look the log has not taken yet is shown whole to everybody who sees the step, with the document it names, though they may not see that document. The log withholds the same look a moment later. `stepHistory` tells of it too (`src/reading.ts`, `saidShown`), and `expungeFromStep` accepts its id (`src/expunge.ts:103`). A look whose words were expunged before the log took it never goes to the log, so it names the document for good.

*Evidence.* Probe: Bo records a look for a reference in a document limited to a project. Cy, outside it, reads the document's id and the reference's words, and `look_recorded` in the history. Once the log has it, Cy reads neither. Second probe: the look expunged; two days on, Cy still reads the document's id.

*Breaks.* `m3nb22`; contract header ("A question, a find or a wait the call may not see is left out of a step it does see, unsaid"), `stepHistory`.

## V2 (defect) `src/expunge.ts:185`

Every expunging is kept as an act with no question, so everybody who sees the step reads who expunged and why, also where what went was never theirs to see: an owner's message, or a note on the outcome for a question limited to a project.

*Evidence.* Probe: Cy expunges Bo's message to the sharing owners; Dee, who owns nothing, reads `expunged`, by Cy, "The owners' talk named Dana." Probe: Ann expunges her note on a private question's outcome; Bo reads `expunged`, by Ann, "It told of my rent.", with no act beside it that lost words.

*Breaks.* `m3nb22`; contract `stepHistory` ("An act about a question ... that the call may not see ... is left out. ... an owner's message, [is] no act on the step"), `SharedCost`.

## V3 (defect) `src/costs.ts:182`

What was told of a shared cost comes back with its messages when a project stops sharing and shares again. Messages are judged only by who shares now. Drawn again before the daily run has ended the telling, the whole telling returns as well. Only the hidden case is handled (`lastHidden`) and tested. The comment at line 143 and the report's point 4 say that it never comes back.

*Evidence.* Probe: two owners told, one message; a project stops drawing on the question, two days pass, it draws again: the new telling carries the old message, and the queue tells of it. Stopped and drawn again within the day: `sharedCosts` answers none, then the old telling.

*Breaks.* `26b6nt`; contract `SharedCost` ("withdrawn whole, messages and all, from everybody alike").

## V4 (defect) `src/finds.ts:70`

A passage whose extent nests more than 32 deep is accepted here and refused by the log (`look_malformed`). The look then never reaches the log, `steps-looks` throws at every try, for good, and expunging the look throws in place of removing it.

*Evidence.* Probe: an extent 40 deep is `accepted`; five firings over five days each report `steps-looks` as thrown; `expungeFromStep` on the look throws `TypeError: ... the log did not take a look it was promised (look_malformed)`.

*Breaks.* Contract `recordStepLook` ("what the log would refuse is refused here"); `19f91f`; `etn4a5`.

## V5 (defect) `src/expunge.ts:218`

The reason a member gives for expunging a proposal is kept in the proposal's row (`gone_why`). No read shows it, and nothing can expunge it, since the proposal is then answered as not there. A reason that names the person stays for good.

*Evidence.* Probe: a proposal expunged with the reason "It names Whitlock."; the `proposal` table still holds the name; expunging again answers `nothing_there`.

*Breaks.* `2tmbhk`; the package's own rule in `CLAUDE.md` ("Every text a member wrote is in `WORDS` ... No other table and no log holds one").

## V6 (defect) `src/expunge.ts:172`

`wherever` removes the words of a waiting look that says the same as what was named, without first asking the log. Only looks named in the call are asked (line 149). Where a stop fell between the log's taking the look and this package's keeping the answer, the look is marked gone here while the log holds it with its words, and the step never names it.

*Evidence.* Probe: a step and a look with the same words; the look's row set back to how such a stop leaves it, with the log's row there; the step's words expunged. Two days on the step's look has `logged: null` and no words, and `readLook` answers the words.

*Breaks.* `p5p0rd`, `2frjyx`; the comment at line 149 ("never in both").

## V7 (defect) `src/write.ts:69`

After a project or a question is purged, the feed's rows still name it. Their `bundle` is only the project a step was placed in, so a step on questions keeps the purged project's id in `project`, and purged questions in `questions`. `stepsChangedAfter` hands them on, those of a hidden project included.

*Evidence.* Probe: a step on a question taken in a project, the project purged: `stepsChangedAfter` still answers its id. The same with a hidden project, and with a purged question in `questions`.

*Breaks.* `a19qth`; contract `STEPS_PACKAGE` ("then names no project"; "A purge of a question clears what names it on each step").

## V8 (defect) `src/planning.ts:35`

`referStep` refuses `question_divided` for a question that refers to the step already and was divided since.

*Evidence.* Probe: a step on a question, the question divided, `referStep` with the same two: `question_divided`.

*Breaks.* Contract `referStep` ("A question that refers to it already is answered as it stands").

## V9 (defect) `src/reading.ts:69`

`steps` asked for a question by the id of anything else the caller sees, such as a document, answers an empty list in place of `question_unknown`: the check asks whether the record holds the thing, not whether it is a question.

*Evidence.* Probe: a document's id as `question`: `{ items: [], next: null }`; an id that names nothing: `question_unknown`.

*Breaks.* Contract `steps` (`QuestionUnknown`).

## V10 (gap) `src/items.ts:327`

A position the package gave is refused once the thing it names is gone. In the queue this follows from ordinary use: a member acts on the last reminder of a page and asks for the next, and the whole producer reads as failed. The same holds for `steps` after a step was deleted or passed out of sight (`src/reading.ts:71`), `followChoices` after a choice was taken back (`src/following.ts:68`) and `stepsBehind` after an untie (`src/finds.ts:501`). The report names this as a tradeoff for deleted things, not for the queue.

*Evidence.* Probes: three reminders read one by one, the first resolved: `{ answered: false, failure: "position_malformed" }`. `steps` and `followChoices` answer `position_malformed` likewise.

*Breaks.* Contract `PositionMalformed` ("The position is not one the read gave").

## V11 (gap) `src/proposals.ts:73`

Words of proposals outlive what they stood on, and nobody can then expunge them. A proposal on two or more questions has no `bundle`, so a purge of one leaves its words. One made in a run over a hidden project stays after that project is purged, seen by nobody.

*Evidence.* Probes: a proposal on two questions, one purged; a proposal of a run over a hidden project, the project purged. Both times the words are in `proposal_words`, and `expungeStepProposal` answers `nothing_there` to every member tried.

*Breaks.* `a19qth`, `etn4a5`.

## V12 (gap) `src/expunge.ts:100`

An owner's message can be expunged only while its telling stands. Once a project stops sharing or is hidden, the words stay in `message_words` for good and even their writer is answered `nothing_there`.

*Evidence.* Probe: Bo's message, a project stops sharing, two days pass; Bo expunging it: `nothing_there`; the words are still held.

*Breaks.* `etn4a5`, `2tmbhk`. The contract limits the act to a message "the caller may read", so either the words go when the telling ends, or the contract changes.

## V13 (gap) `src/finds.ts` (`bringFind`)

A later find that a member may see is never told to them where an earlier find they may not see answered the look first. Only one find is kept for a look.

*Evidence.* Probe: a look in vain at an address; found first by a look naming a document limited to a project, then by an open capture of the same address. Cy, who follows the question, reads `later: null`, `foundLater: null`, and has nothing in the queue.

*Breaks.* `txwjk4`; contract `StepLook` (`later` is `null` "while there is none that the call may see"). The log's feed answers each look once (`slice/looks` `answeredAfter`), so this is owed there too.

## V14 (gap) `src/finds.ts:301`

`recordRunLook` writes for a call made for a member who is away. `recordProduct` throws for one, which its contract does not say.

*Evidence.* Probe: `recordRunLook` with an `away` context: `{ ok: true }`.

*Breaks.* Contract of `kernel/ops` `CallContext` ("Any other package that keeps ... something for a call must itself refuse one that is `away`"); `xrdpye`.

## V15 (gap) `src/waits.ts` (`endRun`)

Saying twice that a document came writes `wait_ended` twice in the history and in the feed.

*Evidence.* Probe: `endStepWait` with `came: true` twice on one wait: the history reads `wait_set`, `wait_ended`, `wait_ended`.

*Breaks.* Contract `endStepWait` ("ends the wait"): the second ends nothing.

## V16 (gap) tests

Promises no test proves:

- a project kept from the assistant is not named to it (`StepsStart.fence`; a probe shows that it holds);
- a consumer puts first what waited longer than a cadence (`n8zqgv`), and an `aspiration` after a gap; only the gap is tested;
- an expunging while the hold could not be asked is kept as `unknown` (`stepsExpungedUnderHold`);
- `restingReader` for a piece of a document;
- a look the log really took before a stop: `test/workers/expunging.cases.ts:140` sets `handing` alone, with no row in the log, so that the same look is answered again and not doubled is not shown;
- a consumer that leaves the rest after its 200 pieces.

*Breaks.* `2nzkzj`.

## V17 (standard) `test/workers/leaving.cases.ts:149`

The case on the order of looks reads the tables of `slice/looks` by name in SQL. It should read the order by the log's contract.

*Breaks.* `z0v3vz`, `mxqax7`.
