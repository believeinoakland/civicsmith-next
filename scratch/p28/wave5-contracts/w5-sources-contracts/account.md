# Account: w5-sources-contracts

Branch `claude/w5-sources-contracts`, committed, not pushed. Documents alone:
- /home/user/w5-sources-contracts/docs/engineering/slices/splits/contracts/intake-inbox.ts: 64,400 bytes, about 66,800 bound. One checker.
- /home/user/w5-sources-contracts/docs/engineering/slices/splits/contracts/intake-sources.ts: 85,791, about 88,300 bound. Two checkers.
- /home/user/w5-sources-contracts/docs/engineering/slices/splits/contracts/intake-source-parts.ts: 19,945, about 21,200 bound. One checker. New, not in the drawing.
- /home/user/w5-sources-contracts/docs/engineering/slices/port/owed/w5-sources-contracts.md

The "bound" sizes are counted from the item names, not measured on bound code. By script all 146 items stand once: 111 word for word, 31 with a listed change, 4 divided. The scripts (`make.mjs`, `changes.mjs` with each reason) are in the scratch folder. The three papers type-check together over the papers of waves 3 and 4 and a scratch `kernel/store` with the new classes; the errors left there are the scratch set-up's (no DOM types), none in a paper. No package test was run and none changed. No second reader has read the papers.

**The third piece.** Item 556 in `sources` would have brought it to about 108,000. `intake/source-parts` holds who chose a passphrase, the parts made and which are closed; what a member may see, and what an opened part does to a consent, stay with the packages that hold them. Tradeoff: one slot in `sources` (`registerPartsClosed`), one package more.

**New or changed items, users and reason**
- `intake/inbox`, for `sources` alone: `Sender`, `senderOf`, `makeSender`, `senderBySecret`, `releaseSender`, `ItemKnown`, `itemsKnown`, `itemSeen`, `itemsChanged`, `cutInReasons`; the kind `answer`: `bindAnswers`, `takeAnswer`, `answersHeld`, `recordAnswerItem`, with its states in one table. Own start: `INBOX_PACKAGE`, `INBOX_READINGS`, `InboxStart`, `startInbox`, `inboxLocked`. `InboxItem.fileStayed` (user `ui/intake`). `expungedUnderHold` tells of items only (nobody has code that uses it).
- `intake/sources`: `withdrawnOf` answers `WithdrawnTold`, with the day (546; user `slice/docket`, wave 10; not on `main`). `ConsentEntry.doubts`, `settleConsent`, `WITHDRAWAL_ITEMS` (`j3d8gp`). `GenuineKept` in `GenuineStated` and `Attribution` (`ui/intake`, `slice/case-preparation`). `sourcesLocked`, `registerPartsClosed`, `SOURCES_READINGS`, `detailsExpungedUnderHold`. `SourcesStart` takes `inbox`, `withholding`, `localDay`, and no `provenance`, which the code never used.
- `kernel/store`, word for word on the page: `CompleteCopyOnly`, `LeavesLocked`, `TeamCopyKind`, `ofCompleteCopy`, `LockedRow`, `OwnerLocked`, and the comments that change.

**Notices.** None taken or closed: `n4hm1vaqs`, `nrpr2h3xh`, `nttfhpd3y`, `n9ks6g4d0`, `nqbtwf5qa`, `nvfwbefak` are met in the words and close with the code. None raised.

**Technical decisions**
1. The browser makes a public lock of the passphrase, so the program never has the passphrase. Tradeoff: a new foundation, `found/part-locks`; `PartLocks` is a port until it lands.
2. One part for each active member, all of one length, filled with chance for who chose none, unlabelled. So the copy doesn't tell who chose or how much each knows. Tradeoff: a copy grows with the number of members.
3. Whoever opens a part could find, by taking the file apart, how many parts were locked, never whose. Without it nobody could say when all are open.
4. What an opened part says for showing a source counts only once no part is closed, or once recorded anew here; what it says against counts at once. Tradeoff: with a lost passphrase, old consents must be recorded again.
5. A doubt also reaches the consent of another source stated here meanwhile as the giver of the same arrival, since members will often have stated "someone new".
6. While no package has bound the kind `answer`, `inbox` and `inboxItem` throw, whether or not one waits. Tradeoff: a test's world of the inbox must bind it.
7. What an item changes reaches `attributionsChanged` at the next run of `sources-tell`; `withdrawalsWaiting` reads the inbox itself, so publication is held at once.
8. `SOURCES_ITEMS` keeps its name and is owned by `inbox`; the consumers are `inbox-clear`, `inbox-gatekeeper`, `sources-tell`, `source-parts-make`.
9. `heldDocument` is an op, so neither piece takes a handle of `intake/review`, against `w4-capture-contracts.md`.

**What the units that move the code must know** (more on the page, "Owed by others" and "Owes")
- New handle `inbox`: `slice/docket` and `slice/case-drafts`, beside `sources`; nobody in its place. No import still names the old package for an item that moves.
- Worlds that must start `inbox` too: `slice/case-drafts`, `contradiction`, `docket`, `import`, `inquiry`, `steps`, and `tools/world`.
- Order, `main` whole at each: (1) `kernel/store` with `slice/export` and `edge/words`; (2) a start for `inbox` while it still passes items on, and the starter `tools/world-sources`; (3) `docket`, `case-drafts`, `contradiction`; (4) `import`, `inquiry`, `steps`; (5) `inbox` and `sources` in one pull request, with `app/plane`, `edge/words`, `tools/world-sources`; (6) `found/part-locks`, then `source-parts`. So three jobs, 2 to 4, bring the users into step.
- Main's `intake/sources` contract was the same at my last look as at the start; `claude/w4-capture-starts` had not merged.

**Possible questions for Bob** (none raised; the papers follow the recommendation)
1. On `5871np`: does a source go on being known by their secret in a copy put back? Only if the new Civicsmith is given the old key, which no copy carries. Recommended: the restore names that key among what is to be entered again; without it, a member records what the source says. Cost: a source from before may be told their answer isn't recognized.
2. On `5871np`: a file still waiting in the inbox stays behind in a complete copy, while its item comes. Recommended so: it is no part of the record until a member pulls it, and members can pull first. Cost: one that nobody pulled is lost.
