# To run
pnpm check packages/substrate/time packages/substrate/obligations packages/substrate/obligation-forms packages/edge/words

Passed here by themselves: time/test/ids-added.test.ts, obligations/test/opened.test.ts; the types of all that stands on time (227 tasks).
Not run here: transitions.cases.ts and ids-seen.cases.ts (values changed by hand), joined.cases.ts (its town moved).
ui/subjects: only a sentence changed, and its tests ask for the key. datasets: its one file with matches uses events of one paper. The slices that match: every event's first source there is a testimony or an open paper (by search), so nothing moves.

# Open
- n2b587d4h: what it needs is in pr.md.
- A split of the first paper turns a matched duty overdue for everybody (paper-read.md, mend 4, accepts it). To avoid it, time must keep which papers a split took from an event, and until when they counted, in `eventIdsSeen`.
