# "gone": a day whose paper is gone is held against nobody (`nvjre4zx7`, on `slice/action-dates`)
Lines are of /home/user/sm-b24-gone (0f27c7466e), under `packages/`. Nothing was run; all from reading. Nothing is built.

## 1. What happens now
- `isUnfound` (`slice/action-dates/src/stands.ts:39`) asks the day reader anew at each read, as the whole record sees the passage. Only `false` counts. The reader (`app/plane/src/in-text.ts` `dayGiven`) gives `null` wherever `passageParts` refuses, so an expunged paper (`document_unknown`) turns `false` into `null`, and the date goes by its day again.
- The contract's `isDateUnfound` and the mark `isDueUnfound` (`shown.ts:75`) are that same answer. The date's row keeps basis, passage and day for good (`clock` is only added to), so the day stays.
- 1437's second reader let this stand because "a duty does the same" (`substrate/obligations/src/expunged.ts:283`). It doesn't: that line is of versions citing the paper, and nobody has seen such a duty since the paper went.

What then says so, all by `stands` or the mark, in `slice/action-dates/src` unless named:
| Place | Once the paper is gone |
|---|---|
| `items.ts:169`; `consumer.ts:57-78` | "no reply by", "not done" or "passed" to everybody on the action; the consumer wakes for it and writes `date_passed` |
| `stands.ts:93`, `:112-115` | `met_late`, `source_ended`, `overdue`, `possibly_overdue` again |
| `shown.ts:70` (`clocks`, `readAction`, `actions`, `clockOf`, `courseOf`) | `overdue` without the mark: the pages (`ui/action/src/shown.ts:187`, `ui/matter/src/clocks.ts`) and **the assistant**, which gets the same answers |
| `file.ts:113`; `readers.ts:57` `closes`; `readers.ts:97` `holdsDay` | "Due by law" again before the day; the signer of a case is told the day; the step is silent in the date's favor |
| `slice/escalation/src/edges.ts:87`, `attached.ts:115`, `courses.ts:55` | the office let a date pass: an edge is met, a letter counts as unanswered |
| `slice/plans/src/checks.ts:31`, `items.ts:178` (`isByUnfound`, `option-dates.ts:32`) | the check says the date passed; a reminder carries the day as its deadline |
| `slice/filings/src/blanks.ts:350`, `lines.ts:46`, `:53`; `ui/action/src/text-prepare.ts:148` | a letter to the office may name the day, and ask an answer by it |
## 2. Where else the question is asked: the flaw doesn't stand there
- **By an event** (`isDayUnfound`, `substrate/time/src/handle.ts:146`; `team-time.ts:57`): the answer is kept with the dated fact, and fact, answer and attestation go together (`expunged.ts:60-130`; hidden at once, `events.ts:693`). The event then has another paper's day with that one's own answer, or none. So these hold: `substrate/calendar/src/observed.ts:123`, `:429`, `progressions.ts:409`, `lateness.ts:110`; `slice/case-checks`, `case-evidence/src/duties.ts:53`, `determinations/src/acting.ts:109`, `counsel-packets/src/profile.ts:45`, `filings/src/act-day.ts:62`, `worked-out.ts:102`; and a date here that goes by an event.
- **A duty's own day** (`substrate/obligations/src/occurrences.ts:811`): kept as `due_in_text`. A duty citing the gone paper is seen by nobody; one adopted from that paper's text stays and keeps its answer (`expunged.ts:283`). `slice/plans/src/phases.ts:104` goes by it. Holds.
- **Only the passage that a date cites itself** is asked at each read: this package, and `slice/plans` through it. One judge, so one mend.
## 3. The causes, and what is true of each
| Cause | True to say | Rule |
|---|---|---|
| never found, paper gone | in doubt before; now nobody can look | undetermined, nobody told |
| found before, paper gone | it was there; nobody can show it now. "Overdue" may be true, "undetermined" is never untrue | the same |
| never checked, or can't be told (a scan), paper gone | only a member's word, which nobody can hold against the paper | the same |
| can't be told, paper held | a member's word that anybody may look up | as today |
| held, hidden from this caller | judged as the whole record sees it, so the hiding changes nothing | as today |
| gone, and the caller could not see it | nothing may tell them that it went, or what it said | `due` `null`, `undetermined`, `withheld`: what `dueSeen` (`stands.ts:55`) gives for a day not found, and for an event they may not see. One answer for three causes |
| gone, and the caller could see it (`thingsSeen`: `gone`) | they may know that it went | the day, the mark, `undetermined` once past |
| purged | nobody may be told (`untold`, so hidden from all) | as for who could not see it: the day goes from every page. Today it stays there |
| held out of use by a scan; read anew and worse | the paper is there; the program can't read it | as today; see 6 |

**The rule: a passage's day counts as not found where the text was found not to give it, or where that can't be told and the record holds the paper no more.**
`isUnfound`: `given === false || (given === null && !bundleHeld(record, document))`. `bundleHeld` (`kernel/record/contract.ts:670`) is one read, only after a `null`, and answers alike for expunged, deleted and purged. Everything in the table of 1 then follows with no change of its own.
**Nothing is kept, and old records need nothing:** a paper that went before this lands is judged right at the next read, and an item told wrongly goes; its history line stays.
**Why not keep the answer as it was at citing** (the other way, by which a day found before stays "overdue"): "the paper doesn't give 24 December" was itself read out of the paper, and goes with it in `substrate/time` (`xr88q9`). It needs a column, a migration and a write in every way a date comes to be and at each new reading; and a paper that is gone already has no answer, so there the flaw would stay.
**The price, for the reader to weigh:** a lateness that the paper did show is told no more once the team removes it. The date stays on its action with its day, "Undetermined"; a reminder still comes; a member can state the day anew from another paper.
## 4. Contract text (`slice/action-dates/contract.ts`)
- Head, `:39`. Before: "Where it is found that none does, the day stays, as a member entered it, and is marked; and nobody is told that it passed. Where that can't be told, nothing changes." After: "Where it is found that none does, **or the record holds the paper that the date cites no more, so that nobody can look**, the day stays, as a member entered it, and is marked; and nobody is told that it passed. Where that can't be told **of a paper still held**, nothing changes."
- Table, `:30`. "or its day wasn't found in the words cited for it (`isDueUnfound`)" gains "**, or these are gone**".
- `isDateUnfound`, `:453`. "whether its day was found missing from the words cited for it" gains "**, or the paper that it cites is gone**"; "`false` too where that can't be told" gains "**of a paper still held**".
- `ClockShown`, `:534`. "or that passage was found not to give the day" gains "**or is gone**". `:537`: "wasn't found in the words cited for it" gains "**, or these are gone**". `deadlinesFile`, `:670`: the same.
- `slice/plans/contract.ts:736`: "or a passage withheld that was found not to give the day" gains "**, or is gone**" (12 bytes; 99,532 now, the limit 100,000).
- **On the page** (`edge/words/src/words/action-screens.ts:89`) and in the calendar file (`file.ts:62`). Before: "A day that it goes by wasn't found in the words cited for it, as they were read." After: "**A day that it goes by can't be found in the words cited for it, or those were removed.**" The old one is untrue of a day found before; the new one is true of every cause, and the removal isn't silent (`tnxf4b`). The word key stays. Words of `substrate/obligations` and "screen.subject.day-not-found" stay.
## 5. Cases (new: `day-gone.cases.ts` in `slice/action-dates`, one in `slice/plans`; with the real `expungeDocument`)
1. Three dates, answers `false`, `true`, `null`; each paper expunged before the day. Once past: all `undetermined` with the mark and the day; no item, no `date_passed`; the file counts them in `undated`.
2. One already told as passed, then its paper expunged: the item goes, the history line stays. Met after its day: `met`, never `met_late`.
3. `null`, paper held: `overdue` and told, as today.
4. A limited paper, expunged: who could not see it reads in every field what they read of a date by a hidden event, before and after the day; who could reads the day and the mark.
5. A plan's option: the check `date_passed` reads `undetermined`, and the reminder comes with no deadline.
6. **Old cases:** in `slice/action-dates/test/workers/day-unfound.cases.ts` the pattern at `:101` follows the new sentence. No other becomes untrue: the cases of `slice/filings` that expunge a document (`expunging`, `stating`, `sentences`, `left-words`) state no date by its passage, none of `slice/plans` or `slice/escalation` expunges one, and "read anew, the text may give it" has its paper held.
## 6. Left out
- **A paper held out of use by a scan, or read anew and worse**, after its day was found missing: `null` again, so "overdue" can come back for that time. To take every paper out of use as gone would silence all dates of a team without a scanner, whose papers members can still open in safe view. To mend it the answer has to be kept (3). **The rule isn't "never untrue" here:** the reader decides whether that is a notice of its own.
- A sent letter of the team's own whose file gave way to a copy (`removePassage`): it is still held, and no office's paper.
- What the assistant is told the mark means: waits by 1437's ruling 11. The mark on a plan's `OptionDate`: 1437's notice.
- **Unit 7** (/home/user/sm-b24-places, uncommitted): `citesOutside` is asked only as a basis comes in (`judgeClockBasis`, `stateIn`, `proposeRun`), never of a kept one; this asks only of kept ones. No function is changed by both. Both touch `contract.ts` (`:410` there) and `CLAUDE.md` in other places. A date may still be stated from a paper already gone (`judgeBasis` takes "gone" as seen); it then reads as above from the start.
**Size:** about 5 lines of code in `stands.ts`, two sentences, contract texts, a paragraph of `CLAUDE.md`, 5 cases.
