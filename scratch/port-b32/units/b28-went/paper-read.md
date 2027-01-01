# Blind reading of b28-went (nt4h5t8z2, nh7r4h4vq, nhxk6k9vk)
Against /home/user/sm-b28-joint (c51a3fa82), by reading; nothing was run or changed. arch-answers.md (points 1 to 4) governs over this, this over paper.md. Paths are under packages/. **READY TO BUILD with findings 1 to 6 worked in.**

## A. What must change (these weigh)

**1. A duty's `withdrawn` list must not be read from the recorded changes (paper §2, "The code").** The rows of TRANSITION are written with the whole record in sight, for several readings at once (obligations/src/transitions.ts, `readingsBy`, `Rests.told`), and the paper takes their refs without asking who is told them. So a reader to whom the act lay *outside* the duty's limits, or whose source wasn't in force, would learn that somebody else's paper made it a date of the duty. The opposite too: one date told and another like it not tells which the record holds as an occurrence. The usual sight doesn't help: `transitionsFor` answers nothing once the event is withdrawn, since `triggerSeen` (rests.ts:193) asks `eventOf`.
*Instead,* go by the reader's own sight alone, never by TRANSITION:
- time answers, in place of `eventBefore`, a list: `eventsBefore(time, ctx, entity: Id<string>): readonly EventBefore[]`, each event with something withdrawn that the call could see, and which a participant or a concern links to the entity. Query PARTICIPANT (`replaced_by IS NULL`) and CONCERN by the entity, only for events that have an attestation with `withdrawn_at` set, so that the everyday read pays next to nothing. Each comes from the helper of finding 3.
- obligations, for an event trigger and `isOwed` only, asks for each of `entityIds(state, ctx, t.entity)` and keeps those where: `was.kind` is the trigger's kind and `namesEntity(was, ids)`; the event as it reads now isn't a trigger (finding 2); and `was` lies in the asked window, or has no day.
- these `was` go as triggers (`eventTrigger(was)`, `eventRests(state, ctx, was)`) through `deriveAll`; only what comes out in its `occurrences` is told. What comes out `outside` or `notOwed` was no date of the duty for this reader, and the page would be untrue in saying that a date was counted from it.
- an entry for `was.id`, and one for each `EVT-` id in `was.aliases` (`asTold` has left there only what the call knew), so that an old link by either key is answered. The list on the page shows each event once.
So the paper's condition 3 and the tradeoff of its ruling 3 (nothing told before the hourly pass) both fall away. "Told whatever window is asked for" falls too: it goes by the window, as the occurrences do; else a meeting of 2010 would stand in the list of a duty adopted in 2026.

**2. `eventOf` refuses for two causes, and only one is "gone".** It answers `when_stale` too (time/src/handle.ts:113). By the paper's condition 2, an event that stands but whose day is being rebuilt, with one paper withdrawn, would be told as withdrawn from the duty. So: gone means `event_unknown`. With `when_stale` nothing is told. Where it is answered, it is gone from the duty only if it isn't of the kind, or doesn't name the office.

**3. One helper in time for both answers, over every id that the event goes by.** An event found by its links is the one that stands now. Where somebody with another paper has since joined the withdrawn one into another, `thenOf(state, standing, standing, marked)` owns no row and gives nothing: the line would vanish, and its going tells of the joining. So `goneOf(state, ctx, standing)`: for each id of `idsRead(state, standing)`, `thenOf(...)` with the marked rows; those with rows, each `then.id` once; `was` built as put-right.ts:153-157 does now. `undone`, `eventsBefore` and `eventPutRight`'s own `withdrawn` all use it. An event that the call still sees in part has one entry, as today (`then === null`).

**4. `undone`: the law's side of the link must have stood then too.** `thenOf(...).counts` holds the withdrawn event's side only: `ownerOf("relation", ..)` reads the PIECE rows with `other = 'from'` (put-right.ts:67), and a joining moves `to_event` as well (event-acts.ts:772). Case: Ann sees vote T and vote W. W is linked as reversing T2, which only Bo sees. W is withdrawn for Ann. Then Bo joins T2 into T. By the paper the link now has `to_event` T, and T's page tells Ann that W had reversed it: she learns of T2, or of the joining. Before, she was never told that link, since both its ends have to be seen (time/src/neighbours.ts:160). So:
- give `ownerOf` the end (`'from'` or `'to'`), and read which id had the link's `to` end at the last withdrawal (`at`);
- tell the link only where `idsSeenBy(state, ctx, T)` has that id with `since === null`, or `since` no later than `at`.
This also leaves out a vote T that the reader first came to see after the withdrawal, which is right: no link was told to them then. Ruling 2 then says "to whoever could see both votes and the link as it was withdrawn".

**5. The words of the contract must say no more than the code does.** Time is split (arch-answers 4), so **the new sentences are written in full, the old ones stay, and time-contract.py isn't used.** The eleven passages were therefore not held further against the old text. To write:
- `withdrawn` of `eventPutRight`: "The last withdrawal of what the call could see of it, and the event as the call would read it without any withdrawal, leaving out what was attested after that last one." Not "as it would have read then", since a participant corrected since in a paper that stands reads as corrected (`replaced_by IS NULL`).
- `undone`: "The same of each event of which the call sees only what was withdrawn, and which reversed or amended this one by a link that the call could see as that was withdrawn, whatever became of the link since." "By a link it sees" is untrue of one withdrawn since.
- `MeasuredEvidence.withdrawn`: "the events of which what the call saw was withdrawn, and by which it says no more that the rule was met." Not "for which *alone*": another doubt may stand beside it (`staleBy` can have `limit` and `withdrawn` together).
- obligation-forms 385-407, the words over `UndeterminedReason`: to `event_withdrawn` add "or that a calculation made for it goes by". Without it that line is untrue, and the paper names only line 345 of obligations' contract. The same in the doc of `deriveOccurrence` (occurrences.ts:799-801) and `countedOf` (:701-703), and say there that `withdrawn` is answered in `Occurrence.evidence` (only `stalings` is taken out, occurrences.ts, `evidence.map(({ stalings: _, ...one }) => one)`), while the words over the type say of `stalings` that they are shown to nobody.

**6. Ruling 5 is too wide.** A figure not found in its words makes `meets` null before the withdrawn event is asked (calculations.ts:899, 909), so the reason stays `measure_not_judged`. That is right: even with the event brought back, nobody would be told that the duty was met. Word it: "Where a calculation would say that the rule was met but for a withdrawn event, that is the reason given, also where its limit is doubted too."

## B. Smaller, for the builder
7. **`attestationIdSeen` needs no `a.id`.** No read through a state with a set of left-out ids comes there: `dayPutOffFrom` (events.ts:616), `daysBefore` (:1169) and `offsSeen` make their own `asBefore()` without one. What `eventView` and `withinSeen` pass to `attestationSeen` carries `attestation` or `id` already (events.ts:118, 820, 882, 976). Leave :804 alone. Rename `stillWithdrawn` (state.ts:66), since it now holds live ones too: `leftOut`.
8. **"Added later" is `made_at` > the last `withdrawn_at`, strictly.** Of the same millisecond it counts as before; several old cases don't advance the clock, and stay true so.
9. **The limits of `was`, to be told in pr.md:** (a) the paper's own, two papers withdrawn at different times are shown together, and the day told is that of the last; (b) a paper made before the withdrawal but joined in from another event after it counts as of the event. Neither tells of anything hidden once finding 1 holds: every part of it is a paper that the reader sees or saw.
10. **Readers that the paper's §4 lacks:** of `occurrencesFor`: slice/plans phases.ts:153 and removed.ts:49, substrate/office-acts there.ts:149, substrate/datasets occurrence-acts.ts:148. Each takes named fields, so none changes, and no frozen table gets the new list. app/plane assisting.ts:185 hands `occurrences_of` on, as tools.ts does. Of `takenBack`: analysis stated.ts:128 and norm-binding binding.ts:496; unchanged.
11. **`eventPutRight` answers a new list on every event's page;** only the law's page shows it: agreed.
12. `eventsBehind` with `basis.enactment.event`: right and needed. `basisSeen` keeps the basis where the event was withdrawn (norms/src/state.ts:170), so the page does have the id. Show each `was.id` once, since two events of the law may have been reversed by one vote.

## C. ui/matter (arch-answers, point 2): what I found
**The page does ask substrate/time, but only of the act.** ui/matter/src/ops.ts:146 takes `eventsFor` and `readEvent`; a determination's page asks `read_event` for `act.event` and what that is within (things.ts:117-123, 155; matter-seen.ts:153). For each law it asks norms alone (`read_norm`, `names_of_norms`), and for none of the events that a law goes by. It has no `event_put_right`.
So Arch's condition holds by its letter: **the builder changes nothing in ui/matter, and the coordinator takes it to Port first.** What it would need: `eventPutRight` in its ops; for each law not withheld, `read_norm` and then that question for its enactment, start, end and the office's adoption; and a line beside `forceOf` (rule.ts:77). About 40 lines and 2 cases.
*One thing to settle there:* a determination goes by the day of the act. A vote that took the law back after that day had no bearing on it, nor has its withdrawal. The line would have to be shown only where `was.when` isn't surely after the act's day; else it suggests a doubt that there never was. **I recommend** leaving it out of this landing and naming it in pr.md, as an item of its own with Port.

## D. The chief question, path by path
| path | found |
|---|---|
| `undone`: a vote, or a link, never seen | closed: the attestation of the link, and `withdrawnSeen` |
| `undone`: a link made or withdrawn later, the vote joined since | closed by `counts`, with finding 3 |
| `undone`: the law's vote joined since | **open**, finding 4 |
| `undone`: still seen by another paper | empty, as where there never was one |
| `undone`: who, when and why | the same as on the vote's own page; `eventPutRight` is for members |
| `was`: a paper added later | closed by the paper's change, kept (8) |
| `Occurrences.withdrawn`: that an occurrence was recorded | **open**, finding 1 |
| the same: an id joined in | closed: `was.id` and the told aliases only |
| the same: one that stands, called gone | **untrue**, finding 2 |
| its day | that of a withdrawal the reader could see; no hidden one moves it |
| reason `event_withdrawn`, events in `evidence` | closed: `eventWithdrawn` and `concernsWithdrawn` under the call's own sight, with the id it had then. The recorded pass keeps no reason |
| frozen table: a calculation no longer named | closed by the paper's change to stands-on.ts, needed |
| frozen or published: the new list | in none |
| frozen table: what a withdrawn event's name lets in | **a flaw beside the unit, there already**, E |

**What is said of a law or a duty.** The law's sentence is borne out: it says what was *recorded*, and "what you could see of that". It must not say that the law is in force, and doesn't. The duty's: "the event that it was counted from" is true only with finding 1's `deriveAll`. No duty is newly called late or met: the state stays undetermined, and only its reason changes.

## E. A flaw beside the unit (not raised; for the coordinator)
`standsOn` names a withdrawn event by its id alone (obligations/src/force.ts:441-453, `withdrawn`; stands-on.ts, `take([match.event])`), and `restSeen` (datasets/src/stated.ts:53) lets in whoever reads that event *now* by any paper. So somebody who sees the event only by another paper opens a frozen table in which the duty "can't be told", while to them it can: they learn that a paper they can't see was withdrawn. *To mend:* name beside the event the documents of the withdrawn attestations that the call saw. The events that this unit adds for a calculation follow the same form and are mended with it. Weight 1 or 2. It needs an answer of time that gives those documents, which the split now leaves room for.

## F. Old tests
- Read whole: time/test/workers/withdrawn-around.cases.ts and joined-split.cases.ts. **No case becomes untrue.** Three add a paper after a withdrawal (withdrawn-around "the same word given again", "a status stated after", "an event that stands by a paper alone"); none reads `was`, only `withdrawn?.reason`. joined-split:92 reads `was.aliases`, `[]` still.
- withdrawn.cases.ts:118-260 and withdrawn-joined.cases.ts:20-125: none untrue. `told()` before and after a joining is compared whole there, which finding 3 keeps.
- ui/subjects/test/event-withdrawn.test.ts:42 needs `undone: []`: right.

**New cases, in place of the paper's 5 and 6, and beside 1 to 4:**
- time: the link's law side was another event, hidden, as the vote was withdrawn, and was joined in since: `undone` stays empty (4).
- time: the withdrawn vote joined into another by who still sees it: `undone` is the same before and after (3).
- obligations: an event withdrawn, of the kind and naming the office: key, event and day, without the hourly pass having run; gone once it is brought back.
- obligations: nothing where the reader saw it lie outside the limits though the record holds an occurrence; nothing where what they saw didn't name the office; nothing of one that stands with a stale day (2).

## G. The decisions of the paper's §8
1. By time and not by norms: agreed (Arch has answered).
2. Agreed, with "could see both votes and the link as it was withdrawn" (4).
3. **Overruled as to how:** by the reader's own sight, never by what was recorded; its tradeoff goes (1). New tradeoff: what is told follows the duty as it reads today, so a duty revised since may leave out a date that it once had.
4. Agreed, with the words of finding 5 and the limits of 9.
5. Narrowed (6).

The split asks nothing more of this unit: §5's table and "No split is needed" are out of date. The canon texts are agreed; in the first put "to whoever could see that the event was of that kind and named its office, and for whom it set the duty running". Not asking the assistant to hand on the reason is right, and the day and the event's id may go to it.
**Size:** time about 65 lines (the paper's 45, with `goneOf`, the link's other end and `eventsBefore`), obligations about 45, the rest as the paper has it; cases about 260.
**Is a smaller way as true?** No. Without `undone` the law's page would have to ask what hides the link; a single sentence without the event would tell nobody which. What can go is in 1 and 7.
**Shared with b28-joined:** `thenOf`, `ownerOf`, `countedOf`/`datesBy` and `occurrenceEvidence`: one builder for these, as the paper says.
