# nb4fhdsha: an event recorded by mistake is withdrawn, and can be brought back (1 January 2027)
Read at 3a5934e69; nothing was run but a byte count (bytes.py beside this). Paths are under packages/, "time" is substrate/time. Marked †: read at the call, and not what a screen then makes of it.

## 1. The act
**What.** `withdrawEvent { event, reason }` in time. It marks each attestation of the event **that the call sees**; the event's row, its id and everything stated by these stay.
- The mark is three columns on the attestation, `withdrawn_by`, `_at`, `_reason`, as a link between events has them (time/src/tables.ts:340).
- The one gate `attestationSeen` (time/src/events.ts:736) says no to a marked row. Day, status, place, who took part, what it concerns, the larger event, links, search and Explore ask it, so they fall by themselves.
- Every statement that reads a row for that gate brings `withdrawn_at` (about 30). The gate asks `row.withdrawn_at !== null`, so one that forgets the column hides, and opens nothing.
- What asks no gate passes marked rows over by name: `datedInOrder` (events.ts:393), `sameAttestation` (:327), `dateHeld`'s `attested` (moved.ts:61), `readersOfEvent` (took-part.ts:27). `eventAttestedOnce` and `documentsOnce` go on counting them: they tell who could see it once.

**Who.** Any member in their own session (`isMember`, events.ts:157), as for joining, parting and "they took no part". **Whose:** colleagues' attestations too. The form names who recorded each, so `eventPutRight` gains `recorded`.

**What it refuses.**
| Given | Answer | What it lets somebody learn |
|---|---|---|
| no such event, one they can't see, one withdrawn already | `event_unknown` | nothing: the three are one answer |
| a source's row attests it | `event_from_source` | nothing hidden: every member sees such a row (`isOpen`, events.ts:702) |
| no reason; not a member | `text_malformed`; `not_a_member` | nothing |
The row is refused because the source's next row would bring the event back (time/src/import.ts:368). Asked in this order: seen, source, reason.

**Who can't see part of it.** Say paper D1 is limited to one project and D2 to another, and both attest the event.
- Ann sees D1 alone, and withdraws. She reads `event_unknown` from then on, with the withdrawal on its page. **Nothing tells her that there is D2**, neither the answer nor the page.
- Cy sees both: the event stands by D2, and "What was put right" says that the rest was withdrawn, by whom and why.
- Eve sees D2 alone: nothing changed for her, and nothing is told her. Of an open paper or a member's word everybody is told.
- After a joining it goes over the one that stands; the form says to part them first where only one is wrong. Parted later, each marked attestation goes where it belongs, still marked (parting.ts:84).

**Undone.** `bringEventBack { event }`, by any member. It lifts the mark of every withdrawn attestation that the call would see. `event_unknown` where there is none.
- What stands again: all of it, **under the same id**, with the same participants and links. So what others made of it holds again by itself: matches, a determination of the act, an act's old id, a law's first day, an amount's event, a question's leg.
- A paper purged or expunged meanwhile doesn't come back: nobody would see it, so its mark stays.
- Both acts are kept in the event's history (`logChange`, event-acts.ts:134) and run `settleFirst`, `rebuildWhen`, then the cascade, as parting does (parting.ts:79-127).

**Read afterward.** `eventPutRight` answers a withdrawn event too, with `withdrawn: { by, at, reason, was }`. `was` is the whole `Event` as it was, read by the same code with a state that counts marked rows (`TimeState.before()`, about 10 lines). Members alone may ask it.

**Where the record asks.** The kind test that time registers (start.ts:80, :82) goes on saying yes to whoever would see a withdrawn event. Else `idSeen` of question-keeping (src/targets.ts:75-95) would call a question's leg on it `withheld`, or go by how it stood, and its flag would be told to nobody.
Every act that names an event asks time first, so nothing new can be rested on it.

## 2. The cause
One cause, `event_withdrawn`, for the withdrawal and the return, since both are told to the same readers. `date_moved` and `participant_corrected` aren't set off beside it: "placed at another time" would be untrue.
- Set off over every id of the event and over each participant that a marked row states. Told to whoever saw one of the marked rows, and to nobody else: `readersAmong` (moves-seen.ts:39).
- Links: `tellRelation` "withdrawn", and "recorded" on return, for each link of the event, **only where nobody sees the event any more**. `eventRelationChangesSeen` goes by any attestation (relation-feed.ts:49), so else Eve would be told of a change that isn't hers.

| Place that words or sorts a cause | Change |
|---|---|
| kernel/record-declared contract.ts:844, :850 | the type, and one in the union |
| edge/words codes/kernel-record-declared.ts:16 | "An event it names was withdrawn, as recorded by mistake, or was brought back." |
| edge/words codes/slice-reevaluation.ts:21 | "An event it rests on was withdrawn, as recorded by mistake, or was brought back." |
| slice/reevaluation contract.ts:254, :325, :354; src/causes.ts:66, items.ts:39, events.ts:29 and :36, closed.ts:34 and :211 | the code beside `participant_corrected`; it may weaken |
| time cascade.ts:22, moves-seen.ts:28 | the cause in two types |
| slice/question-reading src/flag.ts:88 `isUntoldMove` | for this cause asks `eventMovesSeen`. Without it Eve's question would tell her |
| slice/determinations, slice/success-records | Port's, §4 |
*Beside it, not mended here:* `flagOf` (question-reading flag.ts:93) never asks `eventMovesSeen` of `date_moved` and `participant_corrected` either, so a question may tell of a move that only a hidden paper made. It wants a notice of its own.

## 3. Who reads an event by its id
**The rule that keeps the table short:** what rests on a withdrawn event stays, and reads that event's day as not known. It doesn't vanish, nor does it take the event for canceled. For it time gives one read between packages, `eventWithdrawn(time, ctx, id)`: the marked attestations by which the call **would** see an event that it sees no more; none of any other. "Today" is what a package says of an event that the call no longer sees. A caller who never saw it reads the same before and after, in every row, since `eventWithdrawn` answers them nothing. Cy, for whom D2 holds it, reads it by D2 in every row.

| Package, where | Says today | After, to who saw it |
|---|---|---|
| **obligations**, a match: occurrences.ts:566, came.ts:63 | the match isn't there, so the duty reads "Overdue" | see "Duties" |
| obligations, what sets one off: occurrences.ts:366 | no such occurrence | the same: nothing ever started it. Its key reads as unknown, and the event's page says why |
| **norms**, a law's first or last day, a repeal: state.ts:168, norms.ts:54, relations.ts:259, find.ts:107 | the bound reads "not stated", a repeal is gone, the law leaves the search | `seesEvent` counts it: the bound stays, with no day, and the law reads undetermined (inforce.ts:402) |
| **norm-binding**, adoption and reliance: state.ts:128 | the fact is gone | the same one line. New ones are refused as now: facts.ts:191 and proposals.ts:338 ask `eventOf` |
| **organisations**, a line's bound: validity.ts:120 | the whole line vanishes | as for a day being worked out again: the bound stays, `at: null`. One condition |
| **people**: sight.ts:23 | what is seen by the event vanishes | `eventSeen` counts it, one line |
| **money**: facts.ts:243, flows.ts:112, handle.ts:185 | the amount stands without the event | the same, and right: the amount has its own paper |
| money-sums: contract-money.ts:64, :209; checks.ts:398 | no award; "no dated event" | the same |
| **calendar**, a stage: progressions.ts:405, observed.ts:181 | the stage is empty, so "missing" or "Overdue" | undetermined, `item_withdrawn`; see "Duties" |
| calendar, expected meetings: recurrences.ts:195 | no meeting held that day | the same: none is recorded. No state of lateness there |
| judgments: standing.ts:32; office-acts: there.ts:35, :126 | no day, so undetermined; the act isn't read | the same |
| interest-checks: told.ts:94, :202; checks.ts:402 | the saying isn't told; an input unseen withholds the result | the same; its next run reads anew |
| analysis: stated.ts:33, evidence.ts:88; datasets: uses.ts:114, stated.ts:52 | the value isn't told; the act isn't in the table | the same. A frozen table keeps its rows (4x1he7) |
| like-cases: acts-behind.ts:67; patterns: state.ts:55 | `acts_moved`; no kind | the same, and true |
| question-reading: gone.ts:82; question-keeping targets.ts:75 | a leg on it is `withheld`, or goes by how it stood | the leg stays and its flag says `event_withdrawn` (§1, §2) |
| ui/subjects timeline, ui/find, ui/matter, ui/ai: `readEvent` | "not there, or not for you" | the event's page tells it as withdrawn; elsewhere as today |
| *Port:* determinations, norm-answers, filings, success-records, breach-effects, case-checks, case-evidence, action-dates | §4 | §4 |

**Duties.** What a duty reads, with a match to an event that was withdrawn:
| | Before its day | After its day |
|---|---|---|
| Today | "Not due yet", the match gone without a word | **"Overdue"** |
| After | "Not due yet", "Matched to" with a link to the event's page | **"Undetermined"**, "because an event that it goes by was withdrawn, as recorded by mistake" |
| Measured evidence meets it as well | as the evidence has it | "Met", by that |
| Matched to something else since | by that one | by that one |
| The match taken back | "Not due yet" | "Overdue", now by a member's own act |
- How: `matchSeen` counts a withdrawn event as seen; `matchCame` answers `withdrawn` before it asks for a day; `datesBy` (occurrences.ts:866) treats it as `unsure`, with the reason `event_withdrawn`. Some 12 lines.
- A match that this one had corrected doesn't come back, as the contract has it (obligation-forms contract.ts:426).
- Who is told of the change of state goes by limits read from the event (transitions.ts:150, whom.ts:221, lines.ts:173, rests.ts:697). A withdrawn event gives none there, which would mean "everybody". They take the limits of the documents that `eventAttestedOnce` gives as well. **This is the one place where a leak would come in; it has a case of its own.**
- **A law's end.** A duty that nothing was owed of since its law was repealed would turn "Overdue" once the repeal's event is withdrawn. With norms as above the law's answer names that event (`eventUndated`). Where a duty would be overdue and an id in that answer (`idsIn`, rests.ts:190) is withdrawn for the call, it reads undetermined with the same reason. 5 lines.
- **A stage.** In `readStages` a stage whose own item was withdrawn reads undetermined; so does an earlier one that would read overdue while the item withdrawn stood in a later stage. Words: "because what was placed here was withdrawn, as recorded by mistake". `standsAs` (progressions.ts:422) goes on naming it, so the daily scan holds the stage as filled (observed.ts:181) and `takeOutOfStage` still works; `shownBy` (:149) takes the marked attestations. Some 20 lines.
- What is left: the question at the end.

## 4. Port's packages: asked for, and no more
| Where | Line | Why |
|---|---|---|
| slice/determinations src/flags.ts:27 `OF_TIME` | `event_withdrawn` too | else whoever sees the event is told, Eve too |
| slice/success-records src/successes.ts:168 `isOfTime` | the same | the same |
| slice/determinations src/moves.ts:166 | the cause beside `date_moved` | else a determination of a withdrawn act hears nothing |
| slice/determinations src/changed.ts:248 | asks by the entry's own cause | it asks `date_moved` by name, and would be told "withheld" |
**These four must land with the act**: without the first two a cause is told to the wrong people.
Not needed for it to be true, and left to Port as one notice:
- determinations † (standing.ts:47): the act has no day and nobody who took part, so its marks say that something moved. That it was withdrawn could be said by `eventWithdrawn`.
- case-checks † (cited.ts:446, :508) and case-evidence † (duties.ts:60): an event not read gives no sentence. A new edition would want to say which finding lost it. A published case is frozen.
- filings † (blanks.ts:117) says "withheld" of an event not read: to who saw it that is a wrong reason, and the letter's blank stays open.
- norm-answers † (then.ts:54) no day; breach-effects † (cures.ts:46) no order, so a cure isn't counted; escalation † (timeline.ts:20) shows the act without its event.
- action-dates (stands.ts:64, :80): a date counted from it has no day, so undetermined. One that was met stays met. **None turns overdue.**

**What may land without Port:** commits 1, 2 and 3 of §6 (the room, the cause and its words, which nobody sets off yet). The act may not.

## 5. Sizes, words, tables, copies
| Contract | Now | After |
|---|---|---|
| substrate/time | 99,787 | **99,866**, counted with the whole new text (+2,116) |
| substrate/obligations | 99,323 | 99,323: the reason stands in substrate/obligation-forms, 58,005, +130 |
| substrate/norms | 99,991 | the same: no text changes |
| substrate/calendar; slice/reevaluation; kernel/record-declared | 89,058; 46,019; 65,241 | +150; +170; +230 |
What is shortened in time, each measured:
- "Takes the handle, the call's context and ..." says what the signature says, 25 times: -605.
- What `attest`, `setWhere`, `setStatus` and `chooseGoverning` each tell of the cascade, told at `CascadeReach`: -497.
- The five fields of `holdEvent` and `holdEventFound` named once, `HeldAs`: -87. The refusals of four acts, `Amending`: -136.
- `importSourceRows`, `correctParticipant`, `acceptTimeProposal`, of the cascade again: -251. Reasons told twice at `eventDateHeld`, `registerFollowReader`, `eventOffs`, `ChangesSeen`: about -350. "It carries no rung, on the ground of": -112.
- **Kept word for word:** "once over the event and once over each absorbed into it", and "each attests the kind that whoever added it read".
- Only 134 bytes are left. The next addition to time's contract has to split it.

**Words** (edge/words): the cause twice, the reason, the stage's reason, one refusal ("This event comes from a public register that your team follows, so it can't be withdrawn here. If something became of it, say so."), two acts in acts.ts beside `part_events`, seven for the page.
**The page** (ui/subjects timeline.ts:196, timeline-own.ts), after "Say what became of it":
- Button "It was recorded by mistake". It opens: "Use this where it never happened or was entered wrongly. If it was called off or moved, say what became of it instead. What you can see of it counts for nothing from then on, and what rests on it is marked to be looked at. Your name and reason stay, and any member who could see it can bring it back." Then "Recorded by", each member with how many, from `recorded`. Act: "Withdraw this event".
- Afterward, in place of "not there, or not for you": "This event was withdrawn and counts for nothing.", what it was, by whom, when and why; act "Bring it back". Where some of it still stands, the same under "What was put right".

**Migration:** one step on `attestation` (step 6, tables.ts:161): three columns, `NULL`. No row is rewritten.
**Export and restore:** the table is exported whole, so the marks travel. An older copy gets empty columns. `timeRebuild` derives each day by `datedInOrder`, which passes marked rows over (put-back.ts:43). A copy taken before a withdrawal has the event standing, as it did then.
**Expunging:** as today: the attestation's row stays without its paper, and the reason stays with it, as the reason of a correction does (`takeWords` of expunged.ts clears neither). `eventPutRight` shows it to nobody then, since nobody sees the paper.
**AI:** no tool, list or sentence for it changes. Two reasons from closed lists may newly stand in answers that it reads already.

## 6. Cases and commits
**Old cases made untrue:** none of behavior was found. To bring up to date: the made-up `EventPutRight` of ui/subjects (test/event-twice.test.ts:44), which wants `recorded` and `withdrawn`; and the lists of edge/words that count codes.
**New cases**, a small file for each package:
1. time: withdrawn, it reads as unknown; it is off the timeline, a person's statements, a search, Explore and the links; its page says who, when, why and what it was.
2. Brought back: the same id, day, status, people, links and old act's id, and `readEvent` answers exactly as before.
3. Ann, Cy and Eve of §1: what each reads, and who is told by `eventMovesSeen`.
4. A source's row: refused. A hidden event and one withdrawn already: the same answer as none.
5. Two joined, withdrawn, brought back, then parted; and withdrawn for some, then joined by another.
6. The same attestation given again while withdrawn is a new one that counts.
7. A paper expunged while withdrawn: bringing back gives nothing of it.
8. Limiting a paper of a withdrawn event; a copy put back with marks.
9. A row read without `withdrawn_at` is seen by nobody.
10. obligations: the five rows of "Duties"; a repeal withdrawn; a match by a limited paper, where who didn't see it hears of no change.
11. norms, organisations, people: the law, the line and the claim stay, with no day; a new fact on it is refused.
12. calendar: own stage, later stage, the scan raises nothing, taken out then overdue.
13. reevaluation: the cause is told, weakens, and closes. question-reading: Eve isn't told.
14. ui: the form names whose; the page afterward; bringing back; refused for a register's row.

| | Commit | Lines, tests | Lands |
|---|---|---|---|
| 1 | time: the contract shortened, nothing else | 90, 0 | **alone, useful alone: it makes room** |
| 2 | the cause: record-declared, reevaluation, words | 25, 30 | alone; nobody sets it off yet |
| 3 | question-reading asks time of that cause | 3, 20 | with 2 |
| 4 | time: the two acts, `eventWithdrawn`, `eventPutRight`, the step (a new src/withdrawn.ts) | 220, 240 | with 5, 6, 7 |
| 5 | obligations, obligation-forms, norms, norm-binding, organisations, people | 50, 130 | with 4 |
| 6 | calendar | 25, 60 | with 4 |
| 7 | Port's four lines | 4, by Port | with 4 |
| 8 | ui/subjects and its words | 75, 90 | after 4 |
In all some 490 lines and 570 of tests. An owed page goes with 4, for the notice of §4.

## 7. Rulings, for Arch to agree to
1. **An event is withdrawn by what the member sees of it, and not as a whole.** Else a member could take from others what a hidden paper tells them, or learn that there is one. Price: a wrong event may live on for those who see such a paper, until one of them withdraws it.
2. **Any member may withdraw it, colleagues' sources too, and any member may bring it back.** As joining is. Price: two who disagree can undo each other. The withdrawal shows a name and a reason; who brought it back stands only in the history, which no page shows.
3. **What rests on a withdrawn event stays and reads its day as not known.** Price: a law or a line with no day until somebody puts it right, where after a purge it reads "not stated". It says so, and comes back with the event.
4. **A duty that a withdrawn event met is undetermined once it is due, never overdue, until a member matches it to something else or takes the match back.** Price: an office that is truly late isn't called so until somebody looks.
5. **One cause for withdrawn and brought back.** Price: the reader opens the event to see which.
6. **An event that a source's row attests isn't withdrawn here.** Price: where a register is wrong, it can only be said what became of it.

**Cut as not needed:** a list of withdrawn events on a timeline (397 bytes and a read; what somebody rested on leads to the page, and what nobody used can be recorded again); a reason for bringing back; withdrawing one attestation of several; a history of each withdrawal; telling an AI.
**Smaller, and not as true:** a status "recorded by mistake": no new mark, but the event stays in every list, and each of some 25 packages would have to leave it out. No way back: 40 lines fewer, and one slip ends others' work. `date_moved` as the cause: no line of Port's, and an untrue sentence.

**Question for Arch.** "No duty may turn Overdue by it" holds above for what met the duty and for the events that bound its law. Three ways are left:
 (a) a vote that took back a law is itself withdrawn: the law is in force again by another event, and its duties are due;
 (b) a hidden paper still holds the event on another day, and whoever sees it goes by that day;
 (c) a duty counted from a stage or a source other than an event, that answers otherwise afterward.
Options: accept these; or have every duty ask, before it says "Overdue", whether anything behind it was withdrawn. That is one more walk of all it stands on (stands-on.ts:52) for each overdue duty, on every read.
**Recommended: accept.** In (a) and (b) something that stands says that the duty is due, so "Overdue" is what the record holds and not the trace of a slip; (c) tells of that source's own answer. And "overdue" only asks.
