# w5-users-docket: pull request 579 is open and ready; it waits to land

Branch claude/w5-users-docket at bb65ea242, pushed, origin/main merged at 2c02baf50 without a conflict. Its notices to the session are off.
Checked: `pnpm check packages/app/plane` after the merge, biome, package-keys, `canon merged --dry-run` (no notice). The rest: see 579's description. Don't run them again.

## Waits for
Opened 25 December 07:56 to 07:58, after the one look at the open pull requests (which found none) and before 579:
- 575 (claude/w4-people): app/plane compose.ts, own.ts; slice/restore package.json, test/workers/whole.ts
- 576 (claude/p16-copy-kinds): slice/restore, contract, src and tests
- 577 (claude/w4-capture-users-intake, which goes on from claude/w4-capture-users-slices): app/plane compose.ts; the three worlds
`git merge-tree` against each: only 577 conflicts, in test/workers/world.ts of slice/docket, case-drafts and contradiction.
The coordinator's "land now" named the capture and organisations branches as having no pull request; 577 now has one, and 575 and 576 weren't named.

## Next
- If the coordinator says to land first: nothing to do but merge 579 once ci passes; 577 then merges it in, by the unit's page ("Owes").
- Otherwise, once they have merged: merge origin/main. In the three worlds keep this branch's starters, and give `startSourcesFamily`'s `capture`
  what 577 gives the hand-made starts. Check the three packages, slice/restore and app/plane; package-keys; update the page's "Owes" and 579's
  description ("How it was checked", "Left open", decision (6)); run `canon notices --below` again and correct the list.
No question for Bob; no known fault made here.
