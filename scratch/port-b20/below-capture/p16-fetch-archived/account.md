# p16-fetch-archived

Done and committed on claude/p16-fetch-archived, in the worktree /home/user/p16-fetch-archived. Not pushed, no pull request.

**What was wrong.** Both notices hold. `RenderLoad` gave no instant, so a user could only state the page's.

**Contract changes, all in intake/fetch**
- `RenderLoad.archivedAt: Instant | null` (nbcbp264x), as the notice recommends: when the archive took the copy it answered that load with. `null` where that isn't known, for a load nothing answered, and for a publisher's page. The comment says that the page's own instant never stands in.
- `Rendered.archivedAt: Instant | null`: the like, found in the same package. A page of an archive that moved itself to another was told as served from a copy of the first one's instant. `servedFrom` and `made.retrievedFrom` now give the address truly asked last, and `archivedAt` the archive's own word beside that copy (`memento-datetime`).
- `Mandate`: the comment, as n72edy8ab says. No change to type or code.

**The limit to know.** Most loads of an ordinary archived page will still say `null`. The browser gives no header of a load, and doesn't say which load a redirect is of; an archive also repeats old redirects from one address to another. So the instant is taken only from where the archive leads a load while no other part is in flight (`Overseer.handedOver`). Nothing false is said. The full mend is in fleet/browser: give a load's `memento-datetime`.

**Notices**
- To close with this pull request's number: `canon notices-done nbcbp264x,n72edy8ab --by <number>`.
- Raised: `nckq250j3` on fleet/browser `Load` (give that header); `n64q7711z` on kernel/provenance `ServedWithPage` (`archivedAt` has no value for "an archive served it, instant unknown"; its `null` means no archive did). Both were raised before the last change of form, and call `not_told` what `RenderLoad` now says by `null`; the unit's page says so.
- Left open: `nsw2rrypj` on intake/fetch (`archiveFolder` refuses the scheduler's call for an address a member named). The task names two flaws, and this is not one of them. The contract of intake/gathering on claude/w4-gathering now has a member's own request cover its address in the archives' index for intake/review once it ended `captured`, which may answer it. Not verified; whoever lands this should have its job settled.

- What the gate says: `canon notices --below intake/fetch` names, beside the two mended here, `nsw2rrypj`, `nckq250j3` (raised here, on an item this package uses) and `n1stn6078` on kernel/store (`closeRestoration`). None is touched by this change, and item 533 lets work land past such a one during the port; that is for whoever lands it to judge.

**Must act** (docs/engineering/slices/port/owed/p16-fetch-archived.md)
- intake/gathering, with claude/w4-capture-family: `take` keeps each load's `archivedAt`; `shownAs` gives it in place of the page's; the rendered page's receipt takes `Rendered.archivedAt` in place of `through.archivedAt`.
- Nobody else. On main, intake/capture alone has code that reads a `RenderLoad`, and edge/words names its outcome. That old code of intake/capture goes on stating the page's instant until it is replaced.
- What gathering states of a part whose instant is `null` waits on `n64q7711z`.

**Technical decisions**
- `null`, and no code `not_told`: a new code would need edge/words changed too, which the task doesn't name. Cost: `null` has three meanings, told apart by the page's route and the load's outcome.
- A load the archive answered without leading it anywhere says `null`, though by the archive's habit it is then of the very second asked for. Cost: a true instant untold now and then; else the page's instant would be stated on an assumption.
- Not done: asking the archive for each load again to learn its instant. Cost would be twice the requests, against its pace.

**Tests.** One new case in test/workers/render.cases.ts (a load led to its copy, one led nowhere, one lost, the page moving itself, and two loads side by side); the stand-in browser can now load parts side by side (`together`). The case of a publisher's page expects the new fields as `null`. `pnpm check packages/intake/fetch`: 24 tasks passed. edge/words test/bound.test.ts: 13 passed, run since a code in the first form failed it. Biome clean. The two users of the changed types, edge/words and intake/capture, type-check.

**Questions for Bob.** None.

**After the blind check (V1, fixed).** A load answered with any status but one of success has `archivedAt` `null`: the archive may follow its redirect with a refusal of its own. Pushed.
