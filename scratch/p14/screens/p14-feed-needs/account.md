# Account of `p14-feed-needs`

Branch `claude/p14-feed-needs`, pushed (last commit 4c94b489), no pull request opened. `main` moved after my last merge of it (substrate/obligations): merge it once more before landing.

**Checks.** `pnpm check` on kernel/authority, kernel/credentials and edge/words together, after the last change to code: 133 tasks passed, 0 failed. Biome clean on the three folders. `canon merged --dry-run`: no contract notice raised.

**Canon.** Every entry the two contracts cite was read, 138 of them only after the code was written (the first `canon show` failed, the canon's database being overloaded). None contradicts what was added.

## Contract changes: additions only, so no users yet
- `kernel/authority`: a head rule "what waits" (a member's own session is answered; any other caller gets an empty list).
  - Members' part: `ExpertiseUnconfirmed`, `UnconfirmedExpertiseReader`, `unconfirmedExpertiseReader`; `BallotTally`, `AdministratorProposed`, `AdministratorRemoval`, `AdministratorBallot`, `AdministratorBallotsReader`, `administratorBallotsReader`, and the op `administratorBallots` (`administrator_ballots`, a look, for administrators).
  - Projects' part: `OwnerRemovalBallot`, `OwnerRemovalBallotsReader`, `ownerRemovalBallotsReader`; `OwnerlessProject`, `OwnerlessProjectsReader`, `ownerlessProjectsReader`; `RequestWaiting`, `RequestsWaitingReader`, `requestsWaitingReader`.
- `kernel/credentials`: `PendingKeysReader`, `pendingKeysReader`.
- `edge/words`: words for `administrator_proposed` and `administrator_removal`.
- kernel/authority's contract is now 127 KB. The split drawing does not list the new items: `BallotTally` is used by both pieces, and `src/ballots.ts` (`tallyOf`) with it.

## Faults mended, with no contract text changed
1. **Notice nfgy0khx9** (`expungeWords`): expunging the reasons about a member no longer takes which capabilities were set. Close it with this pull request.
2. A removal of an administrator or an owner, or an owner's addition, that had all it needed only because someone still awaited left could never carry: everyone who had acted was refused `already_voted` or `already_endorsed`. Acting again now carries it, as `endorseAdministrator` already promised.
3. The vote a target cast as one of exactly two owners still counted once there were three. It no longer does.
All were found by reading and none was reproduced on the old code; each has a test now.

## Notices this lands past (item 533)
`canon notices --below` listed 43, one of them nfgy0khx9. The other 42 stand on packages this unit doesn't change, so the pull request must name them: fleet/agent njc92xw4h; fleet/ai-tester nrqxn8dxj; intake/acquisition ntmvtb6bt; intake/capture nee07ts06, n9n5sk9q0, njh20b4hs; kernel/provenance nt24c0r7d; slice/ai-accounts ne2r2j8zp; slice/contradiction n0febwv3y; slice/docket nc2c5ew9c, nw64wzkr0, ng4vytzhb; slice/following n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p; slice/inquiry nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm; slice/looks njkw330j4; slice/publication nsge677kq, n66wnxbqy, n8a83rg7f; slice/registers n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y; substrate/analysis ndr821k2t, n6a7ev269; substrate/norms nq7rqpe67. Run the command again before landing.

## Decisions, each with its tradeoff
- Two readers for ballots, administrators' and owners', so the split finds each in its place. Against: the feed asks twice. The op gives administrators' ballots alone, as the row asks.
- Every administrator, and every owner of the project, reads its ballots, the one facing removal too. Against: they learn of it before it carries; administrators' exports already show it. Reasons are never given.
- `awaited` names everyone who may act where a ballot has all it needs and waits only for an act. Against: it then also names some who acted.
- A deactivated owner counts and is awaited, as `voteOwnerRemoval` counts them. Against: the feed awaits someone who can't act yet.
- A proposal, or a pending key, of a deactivated member is left out until they return, since nobody can endorse or approve it. Against: it is unseen meanwhile, though the key stays on `keyRoster`.
- Expertise whose only confirmation was withdrawn is not "nobody confirmed". Against: administrators aren't told of it again; `memberFacts` has its history.
- Requests go to the project's owners alone, since administrators answer none. Against: where every owner is inactive nobody is told of the request itself, only of the ownerless project.
- Projects with no active owner needed a reader: `everyProjectReader` forbids showing its ids, and an administrator's sight leaves out hidden projects. A closed project is included and not said to be closed, since an administrator may not know that of a hidden one. A member's own hidden project is left out.

## Open
- Technical, on `y7tt9b` and `pe4434`: an owner proposed waits for every owner's agreement, and neither `ui/feed`'s `ballotOpen` nor my reader tells the others. The task named three ballots, so I built three. Recommend a fourth code in `ui/feed` and a reader beside `ownerRemovalBallotsReader`.
- `ui/feed`'s `FeedStart` has no place for `PendingKeysReader`; `ui/settings` can now show the ballots. Both are in `docs/engineering/slices/port/owed/p14-feed-needs.md`.
- For Bob: nothing.
