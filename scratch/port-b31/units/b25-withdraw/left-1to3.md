# Withdrawing an event, branch claude/sm-b25-withdraw: where it stands (head f06eda0247, pushed)
Governing: paper-read.md, then paper.md; Arch's answers are in pr.md (4, 7). The table of who may learn of what: build.md. Port's word: for-builder-2.md.
**Done: commits 1 to 3**, with origin/claude/sm-b24-joint (8258339984), origin/main (64c7d6bd95) and origin/claude/br-case-words (96602a07fe) merged in, in that order, without a conflict.
- substrate/time whole: the two acts, `eventWithdrawn`, `eventPutRight.recorded/withdrawn`, `TeamTime.withdrawn`, W1, W5, W6, its CLAUDE.md. Read through by a second pair of eyes: no leak and no fault found in the code; the corner of a joining after a withdrawal is mended (`statedNoMore`), with a case.
- The cause's rows in `TOLD_BY_SOURCE` (slice/question-reading) and `TELLS` (slice/reevaluation), nothing else there.
- docs/engineering/slices/port/owed/b25-withdraw.md; `merged --dry-run` raises nothing. Bring its lines in step with what commits 4 to 6 change.
- Types of the whole repository pass (230 tasks). Both new files passed on their first run: withdrawn.test.ts (6 cases), withdrawn-around.test.ts (9). Nothing else ran.
- Contract of substrate/time: 99,695 bytes of 99,700, formatted. **Nothing more fits:** what is added needs something shortened.

## To build
1. **Commit 4:** obligations, obligation-forms (W2, W9), norms, norm-binding (W4), organisations, analysis, datasets (W3), calendar (W7). Of W9 only the ground stands: `eventAttestedOnce` answers every attestation, marked or not; the limits themselves (rests.ts, whom.ts, lines.ts, transitions.ts of obligations) are yours.
   Note: the record (`heldAndVisible`, `seesEvent` by it) goes on finding a withdrawn event held, for whoever could see it, on purpose. So no act may take that as leave to rest something new on it: it asks `eventOf` or `eventListed`.
2. **Commit 5:** Port's ten lines (paper-read §5: determinations flags.ts:27, moves.ts:166 and :73, changed.ts:248 and :131; success-records successes.ts:168), with cases; then tell Port the head. slice/case-checks src/moved.ts:386 names time's two older causes too, and in none of these notes: without the new one an event under it reads "untold" where a day moved reads "nothing". Settle it with Port.
3. **Commit 6:** ui/subjects and its words, W8.
4. **slice/reevaluation says the cause only as `record_flagged`** ("something under it moved") until it has its own. It was left, as only the two rows were to be touched while Port's branch is being read. Once that is read:
   - src/events.ts `ITSELF`: `event_withdrawn: "event_withdrawn"`, and the comment at the top; src/causes.ts: `event_withdrawn: row("events", ["questions"], true)`; src/items.ts list; src/closed.ts: `OF_AN_EVENT`, `CAUSED`, the `case` in `toldNow`; contract.ts: the comment at 254, the code beside `participant_corrected` (325), "may weaken" (354).
   - edge/words codes/slice-reevaluation.ts: "Something recorded of an event that it rests on, or of one linked to that, was withdrawn as a mistake, or was brought back."
   - one case each: told, weakens, closes; and Eve's question isn't told.
5. Words in edge/words: two acts and the refusal stand (acts.ts, refusals.ts); those of the page are commit 6's.

## `eventMovesOn`: its row for `event_withdrawn`
What is kept with such a cascade is `Readers` with `basis: null`, so it turns on documents alone:
- over the event, or over a participant: `by` only. Each entry is the documents of one marked attestation (for a participant, of the one that names them). Told to whoever sees all of any one entry; `[[]]` is everybody.
- over a linked event: `by` (each entry the link's documents joined with those of one attestation of that event) AND `among` (the documents of each marked attestation of the event withdrawn). Both must hold.
- over an event joined with one from which something that it stated was withdrawn: `by` (the documents of each such attestation) AND `among` (those of each attestation it was read by then).
So the documents it turns on are all those in `by` and in `among`. There is never a `gone`. Withdrawn and brought back keep the same.

## To run (whole suites, once, by the last reader)
packages/substrate/time; packages/kernel/record; packages/edge/words; packages/ui/subjects; packages/slice/question-reading; packages/slice/reevaluation; then what commits 4 to 6 change.
