What waits for somebody in `kernel/authority` and `kernel/credentials` can now be read for the caller of a call, which the task feed (`ui/feed`) needs before its code is written (harvest map §6 items 200 to 202, 458 and 493).

- **`kernel/authority`:** six readers, each answering a member's own signed-in session alone, and any other caller an empty list (the contract's new rule, "what waits"): the ballots on administrators, to administrators; the expertise nobody confirmed, to administrators; the ballots on owners added and on owners removed, to that project's owners; the open requests to join, to the project's owners; the projects with no active owner, to who joined them and to administrators. One op, `administrator_ballots`, shows Members the same ballots on administrators (`3k91tn`).
- **`kernel/credentials`:** `pendingKeysReader`, the signing keys that wait for approval, to administrators.
- **`edge/words`:** words for the two kinds of ballot on administrators.

Five faults of `main` are mended on the way:

1. Expunging the reasons about a member also took which capabilities had been set for them. Notice `nfgy0khx9` (`expungeWords`), closed by this pull request.
2. A removal of an administrator or owner, or an owner's addition, that had all it needed only because somebody it waited for had left could never carry: everyone who had acted was refused. Acting again now carries it.
3. The vote a target cast as one of exactly two owners still counted once there were three.
4. A rescue left an open ballot standing on the participant it made an owner, who would then have been told as still proposed. The rescue now ends it.
5. The position of `slice/looks`' feed of words expunged under a hold had the brand of `kernel/authority`'s, so the one could be passed for the other. It is now `LookWordsExpungedPosition`. Notice `nawca5hs2`, closed by this pull request.

The key list in `kernel/authority`'s `CLAUDE.md` is made again from the canon, whose entries were divided for the split (change `cbdt4shqz`). That settles three requirement notices, closed by this pull request: `n4v44168w`, `na7e7pp1k`, `nd40ffz79`. Each says that the entry itself is unchanged, only which package implements it.

## How it was checked

A second reader read it blind against the canon and the contract; its findings are mended. `pnpm check` passed on `kernel/authority` and `slice/looks` after the last change to each, and on `kernel/credentials` and `edge/words` after theirs. The mends of faults 4 and 5 came after the blind reading. `main` was merged in without conflict, and changed none of these packages. The faults were found by reading, and none was reproduced on the old code; the first four have a test, and the compiler holds the fifth.

## Contract changes, and who must act

"Must act" is none, and `canon merged --dry-run` says the merge raises no contract notice.

- Comments alone, `kernel/authority`: `agreeOwner`, `voteOwnerRemoval`, `voteAdministratorRemoval` and `AlreadyVoted` say that a second act carries a change that has all it needs. What a user does with either answer stands: none.
- Comments alone, `kernel/credentials`: `registerOwnKey` and `registerMemberKey` name the reader the feed uses: none.
- `slice/looks` `WordsExpungedPosition` is now `LookWordsExpungedPosition`, in `wordsExpungedUnderHold` too: no package names it, so none. No stored value changes. Pull request 403 (wave 4) changes the same package and must keep the new name.
- New items, which nobody uses yet, by the piece of the split of `kernel/authority` (wave 2) each belongs to:
  - **`kernel/members`:** `BallotTally`, `AdministratorProposed`, `AdministratorRemoval`, `AdministratorBallot`, `administratorBallots`, `AdministratorBallotsReader`, `administratorBallotsReader`, `ExpertiseUnconfirmed`, `UnconfirmedExpertiseReader`, `unconfirmedExpertiseReader`; and `src/ballots.ts`, which both pieces use.
  - **`kernel/authority`:** `OwnerAdditionBallot`, `OwnerAdditionBallotsReader`, `ownerAdditionBallotsReader`, `OwnerRemovalBallot`, `OwnerRemovalBallotsReader`, `ownerRemovalBallotsReader`, `OwnerlessProject`, `OwnerlessProjectsReader`, `ownerlessProjectsReader`, `RequestWaiting`, `RequestsWaitingReader`, `requestsWaitingReader`.
  - **`kernel/credentials`**, which isn't split: `PendingKeysReader`, `pendingKeysReader`.

`kernel/authority`'s contract is now about 130 KB, over the 100 KB at which a package is split before it is built (item 528). It was over before (118 KB when the split was drawn), and that split is wave 2's; its papers, merged with pull request 472, already take these items in, as `docs/engineering/slices/port/owed/w2-authority-contracts.md` says. No branch or pull request that moves the code is open.

## Technical decisions (text for a harvest map §6 item)

**What waits for a member, read from `kernel/authority` and `kernel/credentials`.** 24 December 2026, decided by the session under Bob's delegation (items 208 and 243); none of it Bob's words.
(1) Ballots have three readers (administrators, owners added, owners removed), so that the split finds each in its place. *Tradeoff:* the feed asks three times.
(2) Every administrator, and every owner of the project, reads its ballots, the one who faces removal too; a participant proposed as an owner is told by no reader (a reading of `y7tt9b`). Reasons are never given. *Tradeoff:* somebody learns of a vote against them before it carries.
(3) Where a ballot has all it needs, `awaited` names everyone who can act, since it carries only at an act. *Tradeoff:* it then names some who acted.
(4) An owner who is deactivated counts in `needed` (`bwh1tx`), is never awaited, and what they did before still counts.
(5) A proposal or a pending key of a deactivated member is left out until they return, since nobody can act on it. *Tradeoff:* it is unseen meanwhile, though the key stays on `keyRoster`.
(6) Expertise whose only confirmation was withdrawn isn't "nobody confirmed": an administrator has judged it.
(7) Requests go to the project's owners alone, since administrators answer none (`ekw4sp`). Where every owner is inactive, administrators are told of the ownerless project instead.
(8) An ownerless project that is closed is told, and not said to be closed, since of a hidden one an administrator may not know it (`nvzqqy`). A member's own hidden project is left out.

## Left open

In `docs/engineering/slices/port/owed/p14-feed-needs.md`: `ui/feed`, which has no code yet, needs a fourth code in `ballotOpen` for an owner proposed and a place in `FeedStart` for `PendingKeysReader`; `ui/settings` can now show the open ballots.

## Known faults

None. No question was raised for Bob.

## Open notices this lands past (item 533)

`canon notices --below` for the four packages names 51 others, because `edge/words` uses nearly every package. Each was read, and none is on an item or a line this changes, but as said here.

- **`kernel/authority`:** `nff7mmk7k`, not a flaw: the package's entry `xr1qja` now describes it as it will be after the split, with the members in `kernel/members`. Its new title is taken here; the moving of the code is wave 2's, so the notice stays open until then.
- **`slice/looks`:** `njkw330j4`: a mentioned name stays in the log after its document is expunged. This changes one type's name in that package, not what the log keeps. Pull request 403 has the mend and lands in wave 4 (item 532).
- **Not flaws, but requirements of item 534**, which says they are built in wave 3: `njc92xw4h` (`fleet/agent`), `nrqxn8dxj` (`fleet/ai-tester`), `ne2r2j8zp` (`slice/ai-accounts`): telling the gateway of an unlisted AI's address. Nothing here touches a team's own AI.
- **`intake/capture`:** `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`: how a capture says what stopped it, and a copy's digest and route. Written anew in wave 4.
- **`kernel/provenance`:** `nt24c0r7d`: two arrivals recorded at one instant. Mended in wave 3.
- **`slice/action`:** `nrc1mh7ag`: whose hold a removal went on under. A contract without code, changed first in wave 14.
- **`slice/contradiction`:** `n0febwv3y`: a warning no screen shows yet. Wave 9, with `ui/document`.
- **`slice/docket`:** `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`: what may be placed on a docket, and files left behind. Written anew in wave 10.
- **`slice/filings`:** `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`: texts to be filed. A contract without code, changed first after wave 14.
- **`slice/following`:** `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`: follows and their notes. Written anew in wave 8.
- **`slice/inquiry`:** `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`: questions and their accounts. Written anew in wave 8.
- **`slice/publication`:** `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`: what a court order reaches in editions and entries. Wave 5, from pull request 401.
- **`slice/registers`:** `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`: imports of public registers. Written anew in wave 9.
- **`substrate/analysis`:** `ndr821k2t`, `n6a7ev269`: calculations and workbooks. Wave 5, from pull request 396.
- **`substrate/norms`:** `nq7rqpe67`: the basis on which a rule binds. Wave 4, from pull request 396.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeaP173JYcjbhbhiCz
