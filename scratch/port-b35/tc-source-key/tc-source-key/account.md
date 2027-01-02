# claude/tc-source-key: built and pushed (3bfc3ba43), no pull request. It waits for claude/fe-parts.

**Done.** All ten points of tc-source-key.md, "Owes: the others", and tasks (a) to (g).
- `src/keys.ts` (new) is the one place that seals, opens, gives and takes an earlier key; the table is `earlier_key` (`leaves_locked`, exempt).
- `presentersOf` (senders.ts) digests a secret under every key held, for a knock and for `senderBySecret`. `joinAsOne` makes several senders one. `sayOfSender` (feed.ts) says every item of each of them in the same commit.
- `putSender` counts only another pseudonym as unread.
- Comments in source-parts, sources and app/plane; the four sentences of edge/words. The page is rewritten to "Met", what others are told, "Owed by others" and "Must act". The row of fe-parts.md is put right.

**Checks.** `pnpm check packages/intake/inbox packages/edge/words`: 158 tasks, 0 failed (37 ran, the rest had passed before). `tsc` of source-parts, sources and app/plane passes; Biome on the five folders is clean; key lists and citation titles are current. The page and the notice's id were committed after that run, no code. The case turned round in copies.cases.ts also shows: a second move, an altered key row, the installation's own key replaced, and a key that begins with a byte order mark.

**Contract changes: comments alone; no type or signature of mine changed.** `canon merged --dry-run`: no contract notice.
- intake/inbox (rule "a copy put back", `INBOX_PACKAGE`, `InboxStart`, `inboxLocked`, `Pseudonym`, `Sender`, `senderBySecret`, `takeAnswer`): the page's words, but that two are known as one "once the secret next comes with a knock, or with an answer that is taken for more than one".
- Two the page doesn't name: `itemsChanged` says the new cause. `knock` promised that no answer tells whether a pseudonym was known before; by point 8 a sender from before a move is told the one they had, so it now says that exception.
- source-parts (rule "a member's part", `sourcePartStanding`), sources (`NoSecret`), app/plane (`Installed`). Users: intake/sources, source-parts, app/plane, edge/words, ui/entry, ui/intake, ui/document, slice/restore, slice/docket, slice/review-copies, dist/bundler. None must act.
- edge/words, beyond the page: `screen.inbox.others-none` now says "Nothing else is known to have come with this secret phrase.", since two senders of one secret may not be known as one yet.

**Notices to close with the pull request's number:** nq3e5jb3r, ns1gae2cw (inbox), n01nen2cc, n6qpdspz3 (source-parts), n06ezktzn (sources), ndfbs7y6r (app/plane).

**Notice raised: `nb4dwtpyv`, a flaw on intake/sources `attributionsChanged`.** I left it, since this task lets me change no code there.
1. On main already: a document stated to be from one of two `same` senders isn't told of while the other's withdrawal waits.
2. New with this unit: doubts are judged only as a part opens or a withdrawal is recorded. Two senders joined by a knock in between leave the one's consent out of doubt against the other's earlier recorded withdrawal, so a name may be shown until the next of those.
Nothing is published over a withdrawal that waits. The notice says how to mend it. **It stands on a package this unit changes, so `canon notices --below` counts it against this landing: the coordinator decides whether sources is mended first or with it.** That command also lists some 80 older notices, on packages whose items edge/words and others here use.

**Technical decisions, each with its tradeoff**
- Joining moves every sender with the same digest and mark as one of those given, not only those given. Else one already the `same` would be left behind. Cost: one update for each.
- `Sender.answers` changing is not said in the feed: only `askConsent` reads it, at each use. `Sender.same` is said. Cost: one feed row for each item of the senders joined, once.
- `Sender.answers` opens only the row of its own mark. Cost: a few digests at each asking of a sender from before; nothing is remembered.
- `sealed` is a BLOB; the tests' `kept` now reads bytes as text too, so that a key left in the clear would be found.
- Where a sender was joined here before another part of the same copy is opened, one the old Civicsmith knew as the same is told so again only once the secret next comes. `senderBySecret` finds both all the while.

**Questions for Bob:** none.

**For whoever lands it**
- claude/fe-parts (edf46dd42) is merged in as it was committed, and origin/main at 1238d6790. Its worktree held more, uncommitted: `itemLetGo` in inbox contract.ts and known.ts, source-parts, sources, people and fe-parts.md. Merge fe-parts again once it is on main, read contract.ts of inbox, source-parts and sources where both changed, and run `pnpm check` on inbox and edge/words again. In fe-parts.md the row "a sender whose digest, key mark or pseudonym differ" is this unit's version.
- After the merge of main run `pnpm install` first, or `pnpm check` refuses.
- It lands before claude/tc-program, which wasn't on origin when this was pushed.

WAITS TO LAND: claude/fe-parts
