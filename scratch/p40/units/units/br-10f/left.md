# br-10f: what is left (29 December 2026)
Pushed to claude/br-10f, no pull request; read by nobody but its writer. body.md is the description. ids.txt is empty: it closes no notice.
For the reader: look at what a member learns who isn't told how a rule reads (harm.ts `whatCameOfIt`, pursued.ts `whatTheTeamDoes`, again.ts `textsWritten`), and at account.md 3.
## The second half (docs/engineering/slices/port/owed/br-10f.md)
- With ui/action: attaching an action (attach_action, before_attaching), judging a reply (evaluate_response), "Start a letter", the legal tools the profile offers.
  Where links to an action go: `actionNamed` in pursued.ts names each by the kind `action`, so its name leads to the page by itself once a screen `opens: ["action"]`. "Start a letter" goes beside `openingShown` and in `attachedShown`; the form to attach into `Memory.open`.
- Until then an escalation can't go past "Notifying the office" from these pages, since nothing can be attached.
- By itself: successes, and carrying one, a harm put right or a cure into a case (slice/success-records); an amount newly taken from a fact about money (`calculationToChoose` in harm-making.ts).
## Open notices seen, not of this unit
n4e73evq6 and nndb69wva on ui/matter; nn2nkpx03 and nv9zjke4h on ui/home.
On the branch the first commit is named "wip" and lacks its trailers: it was saved to origin by a backup before it was reworded, and nothing is force-pushed. The next commit says so.

## After the reader (29 December 2026)
Pull request open, ready, no auto-merge. The commits eca6c9659 and 94b4da8a0 are the reader's own and read by nobody else: rule-seen.ts `partsNotFollowed`, matter-seen.ts `askLine`/`isNamedLater`, pursued-seen.ts `askLeftOut`, ending.ts, and ui/shell start.ts `#focus`. No test holds the last; it was tried in the browser alone.
