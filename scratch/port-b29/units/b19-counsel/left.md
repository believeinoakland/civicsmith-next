# Left by the builder of claude/sm-b19-counsel

**Base of the diff:** claude/sm-b19-versions (`4614c2c6dd`) was merged in after the writer's last commit (`3ba2412a7b`). The writer's own diff is `git diff 6f94e31780 4489b6d52b`; the first reader's mend is the commit after the merge. claude/sm-b19-versions has two newer commits (`fcfe1de416`, `d6afefb3fc`, `slice/case-checks` and a comment of `substrate/norm-binding`) that aren't in here.

## The case that failed passes now

`packages/slice/filings/test/told-otherwise.test.ts` was red in its first case, by the flaw `nb0k0387x`: a hidden repeal turned the project's own outcome to undetermined. claude/sm-b19-versions mended it, and the whole file passed at the first reader's one run. `notice-untold.md` need not be raised.

`nyr6py0q8`'s example holds as written now, of a packet about a determination too: before, the hidden repeal moved it for Bo as well.

## To run (whole suites, once, by the last reader)

- `packages/slice/norm-answers` (act.ts and counts.ts were touched; outcomes should read the same)
- `packages/slice/filings`
- `packages/slice/counsel-packets`
- `packages/ui/action`
- `packages/edge/words`
- what claude/sm-b19-versions lists in its own left.md, if it merges by this branch

Types passed: slice/norm-answers, slice/filings, slice/counsel-packets, ui/action, ui/projects, edge/words, app/plane.
Passed by `pnpm once`: counsel-packets `told-otherwise.test.ts`, ui/action `packet-otherwise.test.ts`. By the first reader, over the merged versions branch: filings `told-otherwise.test.ts`, all four cases; and the types of slice/counsel-packets and all beneath it.

## Not tested

- A member who sees the packet's project and hasn't joined it, as an administrator: the tests' world gives an administrator no sight of a project they aren't in. It stands by the code alone (`actsIn`).

## Left open

- `nts1wwfe5` (cases) stays open: `slice/case-checks` was not touched.
- For a letter and a packet too, nothing is said where a hidden paper gives another day on which the rule stood alike but the outcome might not (a vote that then came after the act, a limit of days), or shows that the act was called off. `nts1wwfe5` leaves that question open for cases, so it wants one answer for all three. No notice was raised.
- Which day an act was put off from goes only by papers open to every member (`putOffHeld`, `teamTime`), so it hides nothing by a paper kept from the caller. Such a day is left out, for the caller as for the project.
- `merged --dry-run` names other packages, `slice/filings` among them, as "who must act is not stated": those come of what `claude/sm-b18-joint` brings, not of this diff.
- `slice/filings` contract: 36 bytes from its limit. The next addition has to split it or shorten it.
