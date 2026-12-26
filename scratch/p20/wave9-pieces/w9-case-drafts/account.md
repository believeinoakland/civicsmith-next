# w9-case-drafts, whole (parts 1 to 3): ready to land

Branch claude/w9-case-drafts, worktree /home/user/w9-case-drafts, at 71d973f41. Origin has it only up to ab16beefa: **the last commits aren't pushed**, since my task doesn't say to. origin/main up to 700 is merged in (one conflict, in the world of slice/case-drafts' tests); 701 and 702 came since and merge without a conflict. It waits for no branch and no fold: tcxw1w and 4pg0fn read as asked, and the five key lists are what the canon says.

**Done**
- slice/case-drafts and slice/review-copies, each by its paper: the slot CopyKeeper, what is covered from a reader outside, `offices`, `before`, `not_publishable`, `copy_put_back`, expungeFromDraft over both in one commit. Contracts 74,882 and 74,117 bytes.
- app/plane: startReviewCopies right after startCaseDrafts; package, readings, rebuild, RESTING, copiesResting.
- edge/words: a file of codes for each piece; the new codes, reasons and facts. ui/published: what is covered and why; no acknowledging of a statement covered whole anywhere (`by_order`, `not_shown`); one test widened for it.
- Both papers left splits/contracts/; the unit's page and the contracts' page say so.

**Checks, all passed:** pnpm check of the five packages; pnpm typecheck of the whole (before the last commit, which changes documents alone); biome. Nothing of these needs a rerun here; ci runs the rest.

**Contract changes and users:** neither contract differs from its paper. `canon merged --dry-run`: the merge raises no contract notice. "Must act" is none for both; slice/case-preparation, filings, action, case-signing and projects have nothing to do at this landing.

**Notices, for `canon notices-done <ids> --by <number>`**
- slice/case-drafts: ndgrh5hw6, np65r1p8t, ny036h6wr, nhaf189te, n85qy7cwj, nbrzxnr8x, nk27zmq85, n4wt9zenx (met), nbqknprqm (a glance).
- slice/review-copies: n5t3mz6jr (met), n9m031w7p, nmx058bbq, nwws2gr4v (a glance).

**Flaw mended on the way:** a decided proposal naming what the caller can't see could be expunged by them.

**Technical decisions, with their tradeoffs**
- Part 1: fields and reasons of a refusal are types in src/told.ts, not contract items (the compiler doesn't hold edge/words to them). A bound over hidden things is told without the size. An `offices` line isn't checked to be a number or an address (a useless line is kept). Evidence drawn over the last change leaves its `by` (who drew it isn't told apart).
- Part 2: a text covered for several reasons tells the first of by_order, not_shown, contact (a member who mends one may meet the next). An office's number shows only as it was written down (another spelling is covered until added). A sentence citing an exclusion that is gone is covered (an editor takes the cite out). Outside, a sentence covered as not_shown has its cites as null, and of words on disclosures only what the shown evidence states is listed (a reader sees no more than the code). A drawing that fails moves the copy's date too, as on main. not_publishable is told to owners alone, whatever the composer says. A throw of `sees` is false. The rebuild ends only links with no digest here (no tradeoff known).
- Part 3:
  - The text said of a disclosure is told as `explanation`, not `says`, in slice/case-drafts, since `says` is a part of a draft with other words. No contract item; no tradeoff known.
  - `refusal.fact.part` reads "Part" for every op, where it was "Part of the file". Tradeoff: a sheet's refusal is a little less exact.
  - Facts `place` and `cite` are told from 0 and said from 1, for every op. Tradeoff: a later op that tells either must count from 0; today only these two packages tell them.
  - What a last change was has a vocabulary of its own (case-drafts.last-change.what), since `acknowledgment` is also a part. Tradeoff: its words moved from the key `case-drafts.<code>`; no screen on main asked for them.
  - The reasons of not_publishable are `publication.edition-refusal`, a member's vocabulary, not sent to a stranger's page, since owners alone are told them.
  - ui/published names the parts and reasons that are covered, once each, and not which sentence, since the mark stands in the words themselves.

**Open for later, already on the contracts' page:** the comments of kernel/members (coverReader) and ui/shell (ReviewLink) still name slice/case-drafts for what is slice/review-copies'; each when next opened.

**Questions for Bob:** none new. qemvg2wn7 and q8x8b8y9a stand, built as their papers recommend.

**Left to do:** push, open the pull request, merge it once ci passes, then close the notices by its number.
