# Unit 7, part C: what stands and what is next (stopped at the coordinator's word, 1 January 2027)
Branch claude/sm-b29-rest, all pushed. Port's br-joint-1396-c (dc811caca0) is joined in 2fc458f86b.

## How each conflict of the merge was settled
- edge/words CLAUDE.md, the one long paragraph that names the word files: each side's additions, in the order of the sentence (cure-screens from Port, looking/again/settings from ours, goes-out from Port). Nothing of either left out.
- edge/words src/words/screens.ts: every line of both sides, in the imports and in the three lists (LOOKING, SETTINGS of ours; GOES_OUT, SAID_SO of Port's; each name stands four times).
- edge/words test/unmet-types.ts, slice/case-checks: `starting` from ours (with DraftCheckRegistered), `between_packages` from Port's (without DeterminationsForCases, which b72426c429 took out on purpose).
- pnpm-lock.yaml merged by itself; `pnpm install` changed nothing. Against Port's head it differs in links alone, also after ui/home's new ui/apart.

## Built
1. ui/action, ui/matter src/naming.ts: the same file as ui/projects'. hold-seen.ts, action-seen.ts, laying-seen.ts take the clock.
2. ui/action: `asNow` (parts.ts) at start-judged.ts and text-approve.ts; `datesBefore` says "Once you have said who it goes to ...".
3. ui/case: `asNow` at case-needs.ts, ceremony.ts, ceremony-against.ts, ceremony-agree.ts (the reader's own row alone); `once` and the sentence beside the key in ceremony-key.ts; `once` in review-sharing.ts.
4. ui/published: parts.ts two `moment`, docket.ts receipt `once`.
5. ui/home: tick, NAMED_BY with the address (as a link to the document), the names in "Compare the two" (one read `held_document` more for the cited document and for each copy), the first step by the roster.
6. ui/document keeping.ts: `reason: "own"`.

## What ran
- Types: ui/action, case, matter, published, home, document with all beneath them: 213 tasks, no error; ui/case and ui/home again with their new cases. The wide run of step 1 (`--filter=...[origin/claude/br-joint-1396-c]`) was STOPPED before its end for lack of time, so what rests on the merge above those six (ui/interface, app/plane, dist, other ui) is not type-checked.
- pnpm once, each passed at its first run: ui/case test/asked-again.test.ts (3), ui/home test/first-steps.test.ts (1).

## Next, in this order
1. `pnpm turbo run typecheck --concurrency=2 --continue '--filter=...[origin/claude/br-joint-1396-c]'`.
2. New cases not written: ui/action (the tick tells two apart; no dates yet is said; "Nothing stands in its way" not said while asked again; the same of approving a letter), ui/matter (the tick), ui/home (the tick; an item without a title called by its address; the names in "Compare the two"), ui/case (the key's sentence, own and shared computer, and none once it is kept). Models: ui/document test/wrong-match-apart.test.ts, ui/find test/tick-apart.test.ts, ui/settings test/key-not-kept.test.ts.
3. Old cases: searched for persons, step-invite, the verdicts, receipt and key words; none found that becomes untrue. Not searched yet: `dates` of ui/action start and request tests where `judged` isn't given (it now says one sentence more), and days of a stake or website in ui/published (the cases found give none).
4. `canon package-keys --check --since origin/main`, then `canon merged --dry-run`. Neither was run here. (biome ci --changed passed at 3a918419e7, 1116 files.)
5. Then the reader, and the suites.

## To run
ui/action, ui/matter, ui/case, ui/published, ui/home, ui/document, edge/words; ui/interface by what it rests on.

## For the coordinator
- The build cache says at each run: slice/case-checks' turbo.json, task "test", leaves out test/workers/moved.cases.ts on which it rests, so that package is never kept. Its turbo.json excludes every `moved.cases.ts`; the cause of the rest was not looked up. It isn't this part's.
- Seen and not mended, being outside what Port agreed: ui/matter src/looking.ts `itsFile` takes "today" in UTC (paper.md 2f names it; the zone isn't read there now); ui/published src/cites.ts `materialTitle` cuts a day from an instant, inside a title. No notice was raised on either, nor B's on `askChosen`.
