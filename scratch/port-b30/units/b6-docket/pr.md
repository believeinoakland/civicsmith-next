On a case's docket a member now sees everything that was sent there and waits, page by page, and can state a filing anew on its own page once its words were removed for good.

- **What was sent** (`n5d9tr7mw`): `sentToCase` of `slice/docket-inbox` takes a case and answers what waits, each with its edition, who its sender says they are, the name they gave, when it came, and whether its file is a document already. Docket no longer reads another package's JSON, nor says that something may be missing. It asks `itemsWaiting` of `intake/inbox`, which #1012 built for `slice/review-copies`, by the same index: there is one holder, and nothing in `intake/inbox` changes here.
- **A filing whose words are gone** (`n0tw934wq`): `FilingShown` always gives the case and the edition, and, once the words were expunged, what is `kept`. The page `/app/docket/<filing>` shows that, offers to state the filing anew or decline it, and leads to its docket.

Mended beside them: one sent whose file is a document already is no longer offered to be discarded, which was always refused. Where the redacted copy that a filing stood on was purged, the page says so and asks for another. A response stated anew on its own page can say which received one it stands in place of.

**Decided, each a ruling:**
1. A sender's claim is told as their own words: subject, holder or anybody else, with the name they typed, whomever it names. Every member may read it, since every member reads the same in the inbox. How to reach the sender is left to the item itself.
2. What waits is answered with the claims of standing first, of each what has waited longest first, which is the order of `itemsWaiting`. A page is short only where nothing follows, so an empty first page means that nothing waits that the reader may see. What rests on a document they may not see is absent and nothing says so, as in the inbox: a count is a disclosure (`m3nb22`). So the screen says to everybody alike that nothing waits "that you can see".
3. An item about an edition that a team's copy put back lacks is answered too, since it is found by its case.
4. Of an expunged filing is told whether it was from the subject, a holder or another, the day it came, where it was to go, and whether it contested the edition. These are what `expungeFromDocket` says it keeps. No name, no grant of standing, no reason and no note is told: a grant would name its holder. Where a case has one holder alone, "a holder" tells whom all the same, and the contract says so. The arrival is kept and not told.
5. The case and the edition are told even where a purge took the copy that a filing was said on, since they name something published and the filing couldn't be stated anew without them. What else was said on that copy stays told to nobody.
6. The form for stating an expunged filing anew begins with what is kept, as it does with what any filing states. All else is asked anew.

`pnpm check` passed for the four packages changed: `slice/docket`, `slice/docket-inbox`, `ui/case`, `edge/words`. Nobody else must act (`docs/engineering/slices/port/owed/b6-docket.md`).

Closes `n5d9tr7mw` and `n0tw934wq`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
