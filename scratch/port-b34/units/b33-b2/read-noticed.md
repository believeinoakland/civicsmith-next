# claude/sm-b34-noticed, first reading (2 January 2027). SOUND with my commit 4e4be0fa97

## Found and mended
1. **The record of a pursuit told it (weighs).** `decisionsBy` gave everybody who may read a project's thinking each decision with the finding's key, `sha256(["overdue_obligation", duty, null, null])`: worked out from any duty they see. Even without that, `noticedDecisions` answering less than the pursuit told of something kept back. It now asks `tells`, and is a promise; `slice/aspirations` awaits it (its two read-on loops became one).
2. **A hypothesis' `fromFinding` told it (weighs less: whoever sees duty, event and hypothesis).** Of something overdue, only the holder is given it. A reading by what was told would need `shown` to wait, in transactions too: not small. No page shows the link.
3. **A refusal told it (small: only while another source is silent).** `noticedNow` answered a held key `noticed_unknown` and a key not held `noticed_unread`. Both now go through the same reading.
4. **Who was told of one occurrence heard of decisions on another (small to middling).** Bo told of January's, never of March's, read that March's was decided on, with `said: null`. `tells` now asks for an occurrence that the decision was made on. By reading: the positive half is in the third case, the refusing half in none.

## Looked at and sound
- Length, `next`: `tells` is asked before the cut; a position is sealed. `last`, `more` (told only with `said`), `unread`, order: nothing kept back enters. `adoptedInto` the same.
- **"Undecided", and decided twice:** doesn't happen. Nobody decides, asks or is put an item unless the finding is noticed for them now, and then `tells` is true for all of that side's decisions and `sideOf` gives the real last one. `noticed_undecided` and `for_another_project` come only after that.
- Whoever decided keeps their own, with `said`. An owner has no more sight than another member here, as elsewhere. Lost: a duty met before the next hourly pass is later read by its decider alone.
- The change feed has the project and the act, no finding; the questions' names are drawn at random.

## Cost (by reading)
For each duty decided on by another, once per call: one SQL read of its changes, each judged by sight. Only where nothing in it was told is `overdueNow` asked, which walks the duty's triggers back; a duty that isn't seen is refused at once in both. `noticedDecisions` reads on till the page is full, so 50 told duties cost 50 change reads beside the 50 `overdueNow` it made before. `noticedFindings` of a project goes through every duty it ever decided on: hundreds of change reads beside hundreds of `overdueNow` that it made before. The worst is hundreds of duties that the call sees and was never told of: both reads for each, for an empty page. Rare, and bounded by the team's decisions; no mend.

## Runs
One: `pnpm once` of test/noticed-told.test.ts, five cases, green at first. Needless: none. Types: understanding, aspirations, projects. To run at the joint: the suites of slice/understanding and slice/aspirations (`brought-back.cases.ts` has one `await` more).
