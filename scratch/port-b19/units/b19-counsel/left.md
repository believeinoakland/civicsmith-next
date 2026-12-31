# Left by the builder of claude/sm-b19-counsel

**Base of the diff:** the merge you made is `67cae0db3b`; origin/main (`96473beaf5`) is merged over it, so read `git diff 6f94e31780 HEAD`.

## An old case fails, and not by this change

`packages/slice/filings/test/workers/told-otherwise.cases.ts`, the first case (Port's, of `756ef28869`: "that a rule in a letter had ended ... is told before each approval"). After the hidden repeal `beforeApproving` answers `statement_not_current` where the case expects no refusal. The cause is in `slice/norm-answers`, `src/list.ts` `aloneOn`, and `substrate/norms` `versionInForce`, neither changed here: `notice-untold.md`. So the notice's words, that the statement is worked out by the project's own papers alone, don't hold for a hidden repeal: the project's outcome turns undetermined for everybody. By reading, the same on Port's own branch. It has to be settled with Port: either norm-answers is mended (a real leak), or the case is written otherwise. Until then that file, and so the suite of `slice/filings`, is red. The warning itself works, and its cases pass.

`nyr6py0q8`'s example (Bo's page has `moved: false`) is likewise true only of a packet about something else than a determination by that rule; the file's flaw was the same all the same, and is mended.

## To run (whole suites, once, by the last reader)

- `packages/slice/norm-answers` (act.ts and counts.ts were touched; outcomes should read the same)
- `packages/slice/filings` (after the matter above is settled)
- `packages/slice/counsel-packets`
- `packages/ui/action`
- `packages/edge/words`

Types passed: slice/norm-answers, slice/filings, slice/counsel-packets, ui/action, ui/projects, edge/words, app/plane.
Passed by `pnpm once`: counsel-packets `told-otherwise.test.ts`, ui/action `packet-otherwise.test.ts`. In filings `told-otherwise.test.ts` my two cases and Port's second passed; the file is red for the first.

## Not tested

- A member who sees the packet's project and hasn't joined it, as an administrator: the tests' world gives an administrator no sight of a project they aren't in. It stands by the code alone (`actsIn`).

## Left open

- `nts1wwfe5` (cases) stays open: `slice/case-checks` was not touched.
- For a letter and a packet too, nothing is said where a hidden paper gives another day on which the rule stood alike but the outcome might not (a vote that then came after the act, a limit of days), or shows that the act was called off. `nts1wwfe5` leaves that question open for cases, so it wants one answer for all three. No notice was raised.
- A day that was put off, by a paper that the caller can't see, is left out of what they are told of (`actHeld`, `past`): they are then told nothing of that day. That is as the project's own days are read.
- `merged --dry-run` names other packages, `slice/filings` among them, as "who must act is not stated": those come of what `claude/sm-b18-joint` brings, not of this diff.
- `slice/filings` contract: 64 bytes from its limit. The next addition has to split it or shorten it.
