# Pull request 1 of item 1229: where it stands (29 December 2026)

Branch claude/sm-b14-aside, pushed. Written and type-checked with tests: kernel/work, intake/review, substrate/{office-acts, analysis-proposals, norm-binding, money, obligations, organisations, time}. **No test has run yet**: none may until all code of the pull request stands and the newest origin/main is in.

## Left, in this order
1. `substrate/ties` (hunk in set-aside-beside.diff as mended; read-2.md point 1). In src/themes.ts:
   - `hunchOf` needs a second form that also finds a hunch with `ended = 'rejected'` (document seen, `isToldOf`, `standing()` holds), and answers null where anything stands at its target for the call: one set aside gives way to one that stands, which the member takes up in its stead. `acceptRun` uses it; `setAsideRun` and the open form stay.
   - Taking up: two in one table row. The ended_* columns hold the setting aside, so a column `aside` (JSON: by, at, reason) is written as it is taken up, and `ended*` cleared where the hunch becomes the membership at its own target (`placeIn` updates only a standing row: it has to be given this one), or overwritten by `taken_up` where the content is placed elsewhere. `takenOut` in `readThemeRun` must then still tell it, with both acts, uncounted (1236): TakenOut gets `taken?: { byHandle, at }`. Its proposal's id is told already, as `placement.proposal`.
   - `proposeRun`: read `textMark` BEFORE the transaction; bar the same place where the mark is the same, in this document or in another that the call SEES; null, or a row without a mark, bars in its own document alone. New columns `place_key` (the target without its document; `keyOf` includes it) and `text_mark`, written by `setAsideRun` and by `withdrawPlacementRun` where it rejects a hunch; both read the mark before their transaction. `isAside`'s rule on projects stays.
   - src/expunged.ts: `aside`'s reason, and `text_mark`, go with an expunging. `ended_reason`: look.
   - `TiesStart.textMark`: app/plane's composition root, tools/world-* and ties' own test world. Made from the digests `intake/text` keeps of its pages; add only own lines in app/plane.
2. `intake/interpretation`: contract at 99,631 bytes, shorten first; one column `aside`; src/proposals.ts, ops.ts, tables.ts, state.ts. Its rows share one pair of columns for either decision (the page's table, "shared").
3. `edge/words`: the new op `dismissed_suggestions`; sentences saying "for good" or "never taken up" of a proposal (src/words/screens.ts 8166 `screen...: "kept with the proposal, which is never taken up after that"`); remedies for `proposal_set_aside` of `accept_norms_proposal`, which that op no longer refuses with. `pnpm check packages/edge/words` names the rest.
4. CLAUDE.md of organisations, time, money, obligations, office-acts, review: `grep -n "aside" ` for a sentence that no longer holds. The three keys lists are generated: `canon package-keys`.
5. Type-check whoever uses `HeldProposal` or `acceptNormsProposal` of norm-binding (its new field `taken`, a code fewer): substrate/obligations passes; ui/subjects, slice/* not looked at. `pnpm typecheck --concurrency=2`.
6. Take the built parts out of docs/engineering/slices/contracts: set-aside-work.diff whole, and the hunks of intake/review and substrate/ties in set-aside-beside.diff; the page's links to them.
7. "Must act" on the page (`canon merged --dry-run`), then origin/main in (1221 and act-named touch time, obligations, datasets; money and time are within 40 bytes of 100,000), then `pnpm check` of the packages changed, a few at a time, once each. `canon package-keys --check --since origin/main`.
8. pr.md, ids.txt: the six flaws (nc3z7gtnm, nbby0r7wr, n1f4w6qp7, nn05smy29, n440f7q8s, n810dmn92: each has its clause in the code; a case shows it for n810dmn92 and n440f7q8s alone, and the other four have none), n2qxdsb3z in part (the slices and screens remain, so it stays open), nvxf2fsdx.

## Decided on the way (for pr.md)
- norm-binding keeps its own shape: `proposals` takes `about` in place of `project`; one adopted after it was set aside is listed under both `set_aside` and `adopted`. `taken` is told only where what it made is.
- A dated fact drawn for a proposal of a run over a project is told as such to that project alone (time, src/dated-facts.ts): it would else tell of the run, now that proposals keep their project.
- organisations: an uptake that made nothing goes back to where it stood, by its own columns.
- review: taking up a dismissed one takes up with it those dismissed for the pair that name nothing beyond it, moves ONE from the count of dismissed to that of taken, and is refused once the document is released.
- A taking up holds over a setting aside made at the same moment (analysis-proposals' case says so).

Tools: S/p19/b14-aside/tools/ed.py (replace, once, or stop) and commit.sh "<message>" <package> (biome, types, commit, push; "-" for no commit).
