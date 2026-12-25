# Account: w2-authority-contracts

Committed on claude/w2-authority-contracts, not pushed. Documents alone:
- /home/user/w2-authority/docs/engineering/slices/splits/contracts/kernel-members.ts
- /home/user/w2-authority/docs/engineering/slices/splits/contracts/kernel-authority.ts
- /home/user/w2-authority/docs/engineering/slices/port/owed/w2-authority-contracts.md (what others owe; what each builder must know)

**Source.** The contract as origin/claude/p14-feed-needs has it (4c94b489; its text is main's plus 19 items). It wasn't on main yet. If a later commit there changes that contract, run it again: `SOURCE=<that contract> node build.mjs`, then `bash typecheck.sh`, both in /tmp/claude-0/s/818204523521/scratchpad/wave2/w2-authority-contracts.

**Shown by script.** 288 items of today, each in exactly one paper; 264 with the same text (spaces, line breaks and the binding apart), 24 changed as listed below; 147 passed on by authority. The two type-check together with copies of the packages beneath them ("typed", no error). No test was run: nothing under packages/ changed.

**Sizes** (as biome formats them, plus the binding at about 67 bytes a constant, as today's): `kernel/members` 74,401 + 3,866 = **78,267, so two checkers**; `kernel/authority` 69,302 + 3,225 = **72,527**, one. The drawing said 65 each: the rest is the 19 items of p14-feed-needs and the reads asked for in (c).

**Additions to the drawing** (p14-feed-needs)
- members: `ExpertiseUnconfirmed`, `UnconfirmedExpertiseReader`, `unconfirmedExpertiseReader`, `BallotTally`, `AdministratorProposed`, `AdministratorRemoval`, `AdministratorBallot`, `administratorBallots`, `AdministratorBallotsReader`, `administratorBallotsReader`.
- authority: `OwnerRemovalBallot(sReader)`, `ownerRemovalBallotsReader`, `OwnerlessProject(sReader)`, `ownerlessProjectsReader`, `RequestWaiting`, `RequestsWaitingReader`, `requestsWaitingReader`.

**Items changed, with why** (users are of the item today; nobody acts until the code lands)
- 14 of members' take `MembersRoot` in place of `AuthorityRoot`: `contributeReader`, `registerDemandKinds`, `custodyReader`, `founderReader`, `activeMemberReader`, `coverReader`, `memberContributesReader`, `registerPauseReader`, `registerConfidentialReader`, `registerMemberSecrets`, `registerAccessItems`, `installClaim`, `unconfirmedExpertiseReader`, `administratorBallotsReader`. Users: `app/plane`, tests of eight packages, `ui/feed` for the last two.
- Comments alone, where they called authority their own package: `MEMBERS_EXPOSURE`, `ContributeReader`, `PauseReader`, `MemberSecrets`, `AccessItemKinds`, `ACCESS_ITEMS` (`registerDemandKinds` and `installClaim` too).
- `startAuthority` takes `members: MembersAsked`. Users: `app/plane`, eight packages' tests.
- `WordsItem`, `expungeWords`, `authorityWordsExpungedUnderHold` lose the words about a member. Users: `slice/action`; `ui/settings` to come.

**New in members:** `MEMBERS_PACKAGE`, `MEMBERS_READINGS`, `MembersRoot`, `MembersStarted`, `startMembers` (root, `slice/restore`); `MemberStanding`, `MemberRostered`, `MembersAsked` (authority alone); `expungeMemberWords`, `memberWordsExpungedUnderHold` (`ui/settings`; `slice/action`); `DepartureWatcher`, `registerDepartureWatcher`, `LastDepartureReader`, `lastDepartureReader` (root for `intake/fetch`); `hostingHolder`, `waysToJoin` (administrators: `ui/settings`, `ui/entry`); `membership` (the member and administrators: `ui/settings`); `membersByHandle` (every member: `ui/intake`, `ui/settings`); their types.
**New in authority:** `lifecycleReader` (`slice/projects`, C3), `ownProjects` (`ui/intake`, `ui/document`, `ui/settings`, `ui/find`), `projectOrigin` (project screens); their types.

**Left out, since the canon contradicts it.** The slot of a deactivation is not "in the same transaction": members lives in the head and `intake/fetch` in the corpus, a transaction is joined within one scope alone (`fxd85v`), and the store throws at any other. The watcher is told once the deactivation is committed, the act waits for it, and `lastDepartureReader` lets fetch's consumer catch what a failed word leaves, also for a member who came back. `forgetMemberSignIns` must get a form that opens its own transaction and arms the alarm (owed by `intake/fetch`).

**The drawing says that no user but `app/plane` and `edge/words` changes; that isn't so.** `kernel/credentials` must name `MEMBERS_PACKAGE` in `dependsOn`, and the tests of ten packages and `tools/world` must change with the pieces (the page lists them). That bears on the five-packages rule for the landing.

**Decided, with the tradeoff**
1. Authority asks through one narrow value, `MembersAsked`, not through the root: it can't install a claim or fill a seam. Against: one more thing for the root to hand over.
2. The whole judgment of an expunging's ground is asked (`grounded`), not only whether a demand's kind is listed: one judge. Against: a little wider than drawn.
3. Authority passes on what it has today and no new item. Against: users of new reads name both packages.
4. `projectOrigin` answers `null` alike for no clone and for an original outside the caller's sight, a discoverable one included (`8q1yq0`, `fsnmfh`). Against: a member may read `null` of a clone whose original they could find in the directory.
5. `membersByHandle` gives every member the handles of the active ones (`t9bwdt`, "Members and the public see handles"; `memberFacts` answers of any handle already). Against: whoever is let in can read who the others are.
6. `membership` is one op for the member and for administrators. `RosterEntry` keeps its text, so "since" isn't on the roster: a page of one member asks.
7. `tallyOf` and other plumbing stand in both packages' code; the promise stands once, on `BallotTally`.

**Notices.** None were open. Raised: `nfgy0khx9`, flaw, `kernel/authority` `expungeWords`: expunging the words about a member also takes which capabilities were set. p14-feed-needs mends it (4c94b489); whoever lands that must close the notice, or it stands in the way.

**Questions**
- For Bob, on `0mywrp` (with `5eypw9`, `e02e5x`): is a member shown their own cover? The rule says that only administrators see cover and handle together, unless the member chooses attribution by cover; yet the member is asked to choose whether the two are published, and can't tell what the cover is. *Recommended, and written so:* yes, on Your account, to that member alone. The other way: `cover` is `null` there until it is published. Cost of yes: whoever holds a member's open session reads the pair.
- For the canon (technical): `xr1qja` and the new entry, by wave2-canon.md of claude/p14-wave2-canon, before the first piece lands.
