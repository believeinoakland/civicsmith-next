# subjects-1: left

## To run (the reader, once, after the mends)
- `pnpm check packages/ui/subjects packages/edge/words`. My two new files passed once by `pnpm once` (person-told, dates-and-links: 13 cases); `subjects.test.ts` was changed and hasn't run. Since that pass only one sentence of edge/words and Markdown changed.
- Types of ui/subjects, edge/words, ui/wizards, app/plane are clean.

## To look at
- `linksOf` in proceeding.ts: a link whose far end is a decision of the same case stands beneath both, each with its withdrawal.
- `becameOf` takes the reader's own day, and an event's day as it is written, in its own zone: at the turn of a day they can differ by one.
- `sameOn`: a claim between two others stays `identityOf`'s; the two are read apart, so each says by itself that it couldn't be read.

## Departures from paper-read.md
- `candidate-nothing` ("nothing recorded that you can see") is new: a side labeled "On this record:" with nothing after it said nothing.
- `same-withdrawn` isn't made: `screen.person.withdrawn` ("Withdrawn: {count}") is there already.
- "registerProceeding" has no opener to name it: its form stands open on a case not registered yet, and "Correct" opens another act.
- Two words more: `links-more` and `this-decision`.
- `stated_cause`'s sentence ends "never on a member's own word" (avoid.py).

## For subjects-2
F, G, M (4: only the two labels are done), N, O 7, P. `askRelations` and `linkSaid` are in standard-parts.ts; `lookAtSector` in choosing.ts; new words go into `subject-screens.ts`. The notices of paper-read.md ("Notices, ready") aren't raised by me. ui/home's `ELSEWHERE.claim_identity` is Port B's still.

## Needless runs
None.
