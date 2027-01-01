# Withdrawing an event, branch claude/sm-b25-withdraw: where it stands (head b99c3425bb, pushed)
Governing: paper-read.md, then paper.md; Arch's answers are in pr.md (4, 7). The table of who may learn of what: build.md. Port's word: for-builder-2.md.
**Done: commits 1 to 3**, with origin/claude/sm-b24-joint (8258339984), origin/main (64c7d6bd95) and origin/claude/br-case-words (96602a07fe) merged in, in that order, without a conflict.
- substrate/time whole: the two acts, `eventWithdrawn`, `eventPutRight.recorded/withdrawn`, `TeamTime.withdrawn`, W1, W5, W6, its CLAUDE.md. Read through by a second pair of eyes: no leak and no fault found in the code; the corner of a joining after a withdrawal is mended (`statedNoMore`), with a case.
- The cause's rows in `TOLD_BY_SOURCE` (slice/question-reading) and `TELLS` (slice/reevaluation), nothing else there.
- docs/engineering/slices/port/owed/b25-withdraw.md; `merged --dry-run` raises nothing. Bring its lines in step with what commits 4 to 6 change.
- Types of the whole repository pass (230 tasks). Both new files passed on their first run: withdrawn.test.ts (6 cases), withdrawn-around.test.ts (9). Nothing else ran.
- Contract of substrate/time: 99,695 bytes of 99,700, formatted. **Nothing more fits:** what is added needs something shortened.

## Commit 4: its code stands (b99c3425bb, pushed), only obligations has its cases
origin/claude/sm-b24-joint (b41b7e0acb) merged first, exit 0. No test has run. Types: obligations with all it builds on, and its test folders, pass at the head; analysis and edge/words passed before the last small edit of obligations src/force.ts. Of every other package that reads these contracts, and the test folders of the others changed, types are NOT asked yet. biome ci: 0 errors. `merged --dry-run` raises nothing; the owed page is in step.

| Package | What stands | Still missing |
|---|---|---|
| obligation-forms | reason `event_withdrawn`, told in the contract with Arch's one exception | - |
| obligations | match: occurrences.ts `matchSeen`, `matchDate`, came.ts (`withdrawn`), `datesBy`; the law (W2): `isSourceWithdrawn` in `deriveOccurrence`, `withdrawn` of `forceBehind`; W9: `limitsOnce`, in rests.ts, whom.ts, lines.ts, transitions.ts; what was told by it stays told: `datingSeen`; stands-on.ts | its cases are WRITTEN, each walked by hand, NOT RUN: test/event-withdrawn.test.ts (4) |
| money (in no list, needed by ruling 4) | `concernsWithdrawn`, in src/together.ts: a payment dated by a withdrawn event would else fall to its accounting period and read late. Four comments shortened: 99,947 bytes | covered by obligations' second case |
| norms | state.ts `seesEvent` counts one withdrawn; acts ask `eventSeen`, as before | a case: bound stays, undetermined; not stated to who never saw it; a new norm on it refused |
| norm-binding | the same; new `isEvent`, asked at facts.ts:191 and proposals.ts:338 (W4) | a case each: the fact stays; a new adoption and a new proposal are refused |
| organisations | validity.ts `resolveValidity`: the bound stays, `at: null` | a case: the line stays; none for who never saw the event |
| analysis | stated.ts `restSeen`; new src/withdrawn.ts `restsOnWithdrawn`, so `occurrenceEvidence` gives `meets: null`. evidence.ts:88 is left as it was on purpose: it names an occurrence that is no more, and no duty reads it | a case: a duty met by a calculation measured by a norm adopted at the event, or made from a table of acts |
| datasets | stated.ts `restSeen`: the frozen table stays | a case, or by analysis's |
| calendar | progressions.ts: `seenAs` (what may be placed, W4), `standsAs` (names a withdrawn one still, so it can be taken out), `item_withdrawn` in `readStages`, `isOpen`; observed.ts `observe`, `shownBy`; lateness.ts `casesOf` (W7). A withdrawn item doesn't fill a stage: another may be placed | cases: own item withdrawn; a later stage's; the first anchor withdrawn with another there, and one placed after it, which changes nothing; the scan raises nothing; taken out, then overdue; placing refused; the measure undetermined |
| edge/words | the reason of a duty, the reason of a stage | - |

Calendar, analysis, datasets, norms, norm-binding and organisations have had no second reading by their writer.

### What the two readers look at
1. obligations `limitsOnce`: it leaves out an attestation whose document the record no longer holds, so that one purged doesn't change whom a change is told to. Is that right for one whose file gave way?
2. rests.ts `limitsBy`: of a withdrawn trigger it says nobody, as before; of a match it gives the limits of every attestation.
3. `isSourceWithdrawn` covers `met_late` too, and a calculation that is late beside a withdrawn match (`isWithdrawnLate`): wider than the papers, by ruling 4.
4. Known corner, harmless as far as read: where a withdrawn event still stands by a paper that Ann can't see, a calculation resting on it reads undetermined to her now, while the last change recorded for her says "met". Neither is late, and nothing tells of the paper.
5. After a return the change recorded says "matched" (`causeOf`), as it did already for any match that was unsure: nobody matched anything.
6. calendar `observe`: a partly withdrawn first anchor isn't held against "overdue" in the daily scan where another paper still shows it to the scheduler. To whoever lost it, can the scan then raise the stage by a later anchor, while the stage itself reads undetermined? To be judged, and mended if so.
7. transitions.ts `isDayUnfound` now takes `event_withdrawn` too, so that the cause says that the day passed.

## To build
1. **The cases of commit 4** in the table, in small files of their own, after a second reading of those packages.
2. **Commit 5, nothing begun.** First merge origin/claude/br-case-words once (7fcb6a313a when told; its last reader may move it), watching the exit code.
   - Port's ten lines (paper-read §5: determinations flags.ts:27, moves.ts:166 and :73, changed.ts:248 and :131; success-records successes.ts:168), with cases; then tell Port the head. That branch also changed success-records src/own-acts.ts (`isToSome`) and slice/question-reading: look where the new cause meets them.
   - **slice/case-checks src/moved.ts, near 386, is ours now** (Port agreed, through the coordinator; this governs over the prompt that said not to touch it): it names time's two older causes. Port's measure: `untold` is the safe side (judged again, nobody told); told by name only where the project's own sight sees the event. One case, in a small new file there. Nothing else of Port's.
   - slice/reevaluation's own code for the cause: src/events.ts `ITSELF`: `event_withdrawn: "event_withdrawn"`, and the comment at the top; src/causes.ts: `event_withdrawn: row("events", ["questions"], true)`; src/items.ts list; src/closed.ts: `OF_AN_EVENT`, `CAUSED`, the `case` in `toldNow`; contract.ts: the comment at 254, the code beside `participant_corrected` (325), "may weaken" (354). Words in edge/words codes/slice-reevaluation.ts: "Something recorded of an event that it rests on, or of one linked to that, was withdrawn as a mistake, or was brought back." One case each: told, weakens, closes; and Eve's question isn't told.
3. **Commit 6** (ui/subjects and its words, W8) is another worker's, on claude/sm-b25-withdraw-ui. It needs `event_withdrawn` of obligation-forms, which stands here (W8, due-met.ts).

## `eventMovesOn`: its row for `event_withdrawn`
What is kept with such a cascade is `Readers` with `basis: null`, so it turns on documents alone:
- over the event, or over a participant: `by` only. Each entry is the documents of one marked attestation (for a participant, of the one that names them). Told to whoever sees all of any one entry; `[[]]` is everybody.
- over a linked event: `by` (each entry the link's documents joined with those of one attestation of that event) AND `among` (the documents of each marked attestation of the event withdrawn). Both must hold.
- over an event joined with one from which something that it stated was withdrawn: `by` (the documents of each such attestation) AND `among` (those of each attestation it was read by then).
So the documents it turns on are all those in `by` and in `among`. There is never a `gone`. Withdrawn and brought back keep the same.

## To run (whole suites, once, by the last reader)
packages/substrate/time; packages/kernel/record; packages/edge/words; packages/ui/subjects; packages/slice/question-reading; packages/slice/reevaluation; packages/substrate/obligations; obligation-forms; money; norms; norm-binding; organisations; analysis; datasets; calendar (commit 4); then what commits 5 and 6 change. A new small file runs first, alone, by `pnpm once`.
