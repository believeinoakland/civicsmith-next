# nb4fhdsha read blind (1 January 2027, code at 3a5934e69). This governs over paper.md
**READY TO BUILD with the changes below.** The ground holds: the mark on each attestation that the member sees, one gate, the same id on return, one cause, what rests on it stays with no day. W1 to W9 weigh. Nothing was run but the byte count (read/bytes.py). Paths are under packages/, "time" is substrate/time. What isn't named here stands as the paper has it.

## 1. What weighs
**W1. The links: a flag would tell that there is a hidden paper.** The paper tells a link "withdrawn" *only where nobody sees the event any more* (§2). slice/determinations hears of a vote taken back by that feed alone (src/moves.ts:170, changed.ts:252). So Ann, who withdraws the reversing event, finds her determination of the other act flagged if no hidden paper holds it, and not flagged if one does.
*Text:* `tellRelation` is not called, by either act. For each standing link of the event, the cause `event_withdrawn` is set off over the ids of the event at its **other end** too, with `readers` as they exist (`Readers`, moves-seen.ts): `among` = the documents of each marked row; `by` = the link's documents joined with those of any one attestation of the other end. `isTold` where the caller sees the link and that end. It is the same whether or not something hidden stands. Smaller by some 10 lines.

**W2. The paper's check for a law's end misses laws that are displaced.** "An id in that answer is withdrawn" holds only where the answer names an event. It names none:
- where the law was overridden by a second law whose first day, or whose adoption, is the withdrawn event: the reason is `overriddenBy`, a norm and a portion (norms/src/inforce.ts:848; obligations/src/displaced.ts:74);
- where several versions leave it open: `noVersionDecides`, norms only (force.ts:117);
- where what stood in the law's place had itself ended by that event (ended.ts, `isOver` asks all of them).
Nothing was owed before, and "Overdue" stands after, since an undetermined law takes no duty away (occurrences.ts, `none` only on `holds === "no"`).
*Text:* where a duty would read overdue **and its source's answer isn't surely in force, on the days that set it off or on its due day**, `forceBehind(..., withEnd, ...)` is asked (force.ts:156). It gathers every event behind the answer and drops those it can't read (`dated`, near its end). It answers these dropped ids as well (`unread`); if `eventWithdrawn` knows one, the duty is undetermined, `event_withdrawn`. Some 10 lines in place of the paper's 5. This is the smaller way out than a walk for each overdue duty: where the law surely stands, nothing is walked.

**W3. A duty met by a calculation turns "Overdue".** The paper's table says "analysis: the same". It isn't: a calculation measured by a norm whose adoption is a withdrawn event, or made from values an event states, is then answered as absent (analysis/src/stated.ts:33, evidence.ts:88, inputs.ts:494 `measureSeen`; datasets/src/stated.ts:52). `occurrenceEvidence` skips it (calculations.ts:890), and the duty that it met is overdue.
*Text:* in these three places a withdrawn event counts as seen; `occurrenceEvidence` gives `meets: null` instead of `true` where one of its rests is withdrawn. The duty then reads undetermined, `measure_not_judged`, by words that exist. Some 14 lines. A table asked for anew leaves the act out, as the paper says (datasets/src/uses.ts:114).

**W4. New things could be rested on a withdrawn event.** The paper: "New ones are refused as now: facts.ts:191 and proposals.ts:338 ask `eventOf`". They ask `state.seesEvent`, the very line that it changes. And `placeInStage` asks `standsAs` (calendar/src/progressions.ts:786), which is to go on naming it.
*Text:* norm-binding facts.ts:191 and proposals.ts:338, and calendar progressions.ts:786, ask `eventOf` or `eventListed`; one case each. In norms the acts ask `eventSeen` of declare-norm.ts:66, which is `eventOf`: right as it stands.

**W5. Two statements in time that the paper doesn't name.**
- **resting.ts:55**, what goes from sight as a paper is limited, asks no gate (`documentsNamed`). An event that stands by paper D1 alone, beside a colleague's withdrawn word, would count as open to everybody, and what rests on it wouldn't be told of as D1 is limited. *Text:* `seen` goes by the unmarked rows; by all only where every row is marked, since it can come back.
- **events.ts:562**, what a status was put off from, stops at the first status that every member sees. A marked one must not stop it: pass marked rows over.

**W6. After a split, withdrawing the one takes from the other.** `splitEvent` copies status, place, concerns and larger event to the new event **under the same attestation**, which stays with the old one (event-acts.ts:853-862). Marked there, all four fall from the new event, whose readers are told nothing.
*Text:* in the statements that read STATED, CONCERN and WITHIN, the mark counts only for its own event: `CASE WHEN a.event = x.event THEN a.withdrawn_at END AS withdrawn_at` (events.ts:562, :787, :801, :850, :906, :931; neighbours.ts:131; resting.ts:70). No extra statement: each is being written for the column anyway.

**W7. Calendar: two more ways to be called late.**
- A stage is counted from the first dated item of the stage before (progressions.ts, `anchors.find`). If that one is withdrawn and an earlier one is there, the stage turns overdue. *Text:* undetermined as well where a stage that it **follows** holds a withdrawn item and it would read overdue.
- **lateness.ts:201, :126, which the paper doesn't name:** the measure of how often a stage was late. Where the minutes that came in time are withdrawn and later ones stand, the meeting counts as late. *Text:* `TeamTime` gets `withdrawn(id)`: was open to the team and isn't now by a withdrawal. Such a case is `undetermined`. It goes by what is open to the team alone, so that the count is one for everybody: not by `eventWithdrawn`, which answers by the caller's sight.

**W8. The member can't see how to get out.** ui/subjects/src/due-met.ts:111 lists by name the reasons for which measured evidence is shown beside a match. `event_withdrawn` belongs in that list.

**W9. Whom a change is told to.** Agreed, and it is the place to watch (rests.ts:697, whom.ts:221, lines.ts:173, transitions.ts:150). Word it so: the limits are those of **every** attestation of the event, marked or not, whether or not it still stands. If only a wholly withdrawn event counted them, one that stands by D2 would have the change told by D2's limits alone: to Eve.

## 2. Is each other claim true
True as cited: the gate and its callers; `event_from_source` and import.ts:368; `isMember`; parting keeps marks; `documentsOnce` counts on; the step; the flag of question-reading; the four lines of Port. `eventMovesSeen` is asked by nobody else.
Untrue, or not needed:
- "people: `eventSeen` counts it, one line": **goes out.** That function judges only what was removed since (people/src/sight.ts:51, :72), and `eventSaw` passes by `eventAttestedOnce` already.
- "Told to whoever saw a marked row": take these documents **before** marking, or by `documentsOnce`: after it `documentsHeld` goes through the gate and answers nobody.
- The participants go into one `Moved` with the event's ids. By the variant that exists (cascade.ts, `sources`) each of them sets the cascade off over the whole event again.
- `eventMovesSeen` groups by "has a cause or none" (moves-seen.ts, `byCause`): three causes need a group each.
- Withdrawn twice, by Ann and then by Cy: `withdrawn` is the last of what the call would see, as the contract's text has it.
**Packages missing from the table:** norm-answers and breach-effects stand under Port; **slice/counsel-packets** (stood.ts:198, eyes.ts:232, profile.ts:44) reads "gone" for one withdrawn, and goes into Port's notice beside filings; **slice/plans** (option-dates.ts:71) through the calendar's due date, undetermined; **slice/export** by `eventsListed`, left out; calendar lateness.ts (W7). intake, docket-signing, journal, watches, steps, register-list: nothing to do.

## 3. Hidden papers
- The three refusals, the page, bringing back: nothing tells. The flag of W1 and the limits of W9 would have. `recorded` counts only rows that the call sees.
- If D2 is opened to Ann later, the event is there again with no act. That is right: another paper holds it.
- **The reason is the one way left.** Cy, who sees both papers, may write of the hidden one, and Ann reads the reason. No check: the form says who reads it (§6).

## 4. Duties: the answer to the paper's question
- **(a) isn't so.** A vote that took back a law never makes it "not in force", only undetermined (norms/src/taken-back.ts, `ofEvents`: "none ends anything for certain"; inforce.ts:433). The duty read "Overdue" before, with the doubt beside it (ui/subjects due-working.ts:393), and reads so after. What changes is that the law reads in force once the reversal is withdrawn. Question 2.
- **(c) is empty** for triggers: the one source registered is `requests_sent` (app/plane compose.ts:3043), which asks for no event. For evidence it is W3.
- **(b) is so, and is all that is left.** A member comes to it thus: a colleague's word says that a meeting was canceled, or held on 1 March; a paper limited to one project says that it stands, or another day. Ann sees only the word, and withdraws it. Cy, who sees the paper too, reads the duty as overdue, or met late. Whoever sees only the paper read it so all along. Question 1.
- With W2, W3 and W7 no other way was found: trigger gone, nothing runs; met by a match, undetermined; law's bound, undetermined; a line's bound, `at: null`, so counted without an end (calendar ways-counted.ts, `endless`).

## 5. Port's lines
The four are right and needed (determinations flags.ts:27, moves.ts:166, changed.ts:248; success-records successes.ts:168), but they aren't all:
- changed.ts:248 can't ask by the entry's cause as it stands: what moves.ts hands on has only `things` (moves.ts:73), so the cause has to go along.
- **A fifth, for W1:** a day moved counts for the act's own events (changed.ts:131, `events.has`), a vote taken back for the votes behind the law too (`voted()`). For `event_withdrawn` both are asked.
**Some 10 lines in all, not 4.** The rest is one notice, with counsel-packets added.

## 6. What the member is told
No text says that anybody broke a rule. Three are untrue in some case, and change:
| Where | Text that holds |
|---|---|
| the cause (both lists) | "Something recorded of an event that it rests on, or of one linked to that, was withdrawn as a mistake, or was brought back." Kernel's list: "that it names". For Cy the event stands, so "was withdrawn" alone is untrue |
| the page afterward | "What you could see of this event was withdrawn, as recorded by mistake." Always the same words, so they hint at nothing. "This event was withdrawn and counts for nothing" is untrue while a hidden paper holds it |
| the form, last sentence | "Everybody who could see any of it reads your name and your reason, and any of them can bring it back." |
| a duty | "because what was recorded of an event that it goes by was withdrawn, as a mistake" |
| a stage | "because what was placed here, or in a stage beside it, was withdrawn, as recorded by mistake" |
The button, "Recorded by", the refusal for a register's row, "Bring it back": as the paper has them. `date_moved`'s own gap in `flagOf` (flag.ts:93) is real: raise its notice.

## 7. What is smaller
- **Commits: six, not eight.** 2 and 3 are one; 5 and 6 land together and are one.
- **Bytes: time comes to 99,825** with the texts of read/bytes.py (the shorter `withdrawEvent` and `eventWithdrawn`), before `TeamTime.withdrawn`, some 100 more: **about 99,930.** The next addition splits it, as said. Both duties told of before stay word for word. obligations' contract doesn't change.
- Not to be spared: `recorded` (an event from a paper doesn't say who recorded it), `was`, the return, the stage's reason, refusing a register's row.

| | Commit | Lines, tests | Lands |
|---|---|---|---|
| 1 | time: the contract shortened, nothing else | 90, 0 | alone |
| 2 | the cause, its words, reevaluation, question-reading asking time of it | 28, 50 | alone; nobody sets it off |
| 3 | time: the two acts, `eventWithdrawn`, `eventPutRight`, `TeamTime.withdrawn`, the step, W1, W5, W6 | 230, 270 | with 4, 5 |
| 4 | what rests on it: obligations and obligation-forms (W2, W9), norms, norm-binding (W4), organisations, analysis, datasets (W3), calendar (W7) | 110, 230 | with 3 |
| 5 | Port's lines | 10, by Port | with 3 |
| 6 | ui/subjects and its words, W8 | 78, 90 | after 3 |
Some 545 lines, 640 of tests. Commit 3 is written first, then 4: analysis and datasets are two packages more than the paper has.
**Cases beside the paper's 14:** W1: Ann's flag on the other act is the same with and without D2, and Eve isn't told. W2: a law displaced by one adopted at the withdrawn event. W3: a duty met by a calculation. W4: three refusals. W5: a limit on D1 beside a withdrawn word; a status after a withdrawn open one. W6: split, then the one withdrawn, and the other reads as before. W7: the earlier anchor; the measure. Out: the paper's case for people.

## 8. For Arch
Agreed as they are worded, with the reason the paper gives: rulings 1, 2, 3, 5, 6. Ruling 4 is wider: "**No duty and no stage is called late because something behind it was withdrawn: it is undetermined, until a member puts right what it goes by.** It holds for what met it, for its law, for what displaced its law, and for what measured it."
1. **May a duty turn overdue where a paper that the withdrawing member couldn't see says so?** Accept, or keep it undetermined for whoever sees both. Against the second: the paper is true as far as anybody knows; whoever sees only it reads "Overdue" already; and for what starts a duty there is no act that would ever end the doubt. **Recommended: accept.** It is the one exception to "no duty may", and the contract says it.
2. **May a law read in force again once the vote that took it back is withdrawn?** Accept, or keep it undetermined until the link is withdrawn too, which needs one more read in time's contract, where there is no room. Nothing that stands says any longer that it was taken back, and no duty changes by it. **Recommended: accept.**
3. **May commits 1 and 2 land before Port has answered?** They change no answer. **Recommended: yes**; 3, 4 and 5 as one.
