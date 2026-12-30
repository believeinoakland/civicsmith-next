# Left of 13 (claude/br-13, worktree /home/user/br-13, from claude/br-12b at d48f5056d)
Part A is written and pushed, package by package; claude/br-joint-36 at b8e355df3 and origin/main are in it. NO test was run, `once` neither. Whole typecheck, biome and package-keys pass.

## Read by nobody but its writer
Everything on claude/br-13 above d48f5056d (the merge of the joint apart), and d48f5056d itself, which is on claude/br-12b too (slice/case-checks: a copy for review goes by every paper that gives an event's day, kind or how it stands).

## What a reader should look at first
- slice/case-judging src/marking.ts: the lists of words. Too much shown, and owners tick without reading; too little, and claims pass. Best read against a real account.
- slice/case-checks src/marking.ts, and src/compose.ts where it is called: asked only once the text is whole, and of nobody for a case already prepared.
- The test helpers `marked` (slice/case-preparation) and `prepare` (slice/case-signing) confirm where it is wanted, with no `settle` between, since one case prepares inside a hook of a signing.

## Decided while building, beyond design.md
- A mark covers each text with its place, so an order changed asks again; what a sentence cites isn't in it, since it is no word and is checked by itself.
- slice/case-checks has no case of its own for d48f5056d.

## The ONE list of runs, at landing, lowest first, after the last reading and after 12b's own
1. `pnpm -w once`: slice/case-document test/two-kinds, then those whose words changed: edition, document, evidence; slice/case-judging test/marking, test/rules, test/checks; slice/case-drafts test/case-drafts (it runs proposals), shapes; slice/case-checks test/marking, then judging, settled, after, timeline-out; slice/success-records test/whole; ui/case test/marking.
2. `pnpm check`, once each, with those of 12b: slice/case-words, case-document, case-judging, case-drafts, case-check-forms, case-checks, case-preparation, case-signing, success-records, review-copies, tool/case-checker, edge/words, ui/case; ui/published and whoever else the record finds changed, by `ci`.

## Next
- Part B (design.md §2), by a fresh worker on this branch: ui/case, ui/published, edge/words. A gives it `textsMarked`, `seemsMismarked`, the want `marking_confirmed` and the vocabulary "case-judging.seems".
- Part C after it, or by itself.
- ids.txt has the 13 ids that A closes; design.md §1.9 which go with B.
- `canon merged --dry-run` says that who must act on tool/case-checker's contract isn't stated: its comment on `calculation_not_borne_out` came with the joint, not with 12b or 13.
