# How `kernel/authority` is split

> **Mended on reading all the drawings together, 24 December 2026.** Every op's name is held once in the program, so the op for a member's words is not called `expungeWords` (README, "Names").

> **Mended by the contracts, 24 December 2026** (that of `kernel/members`, now `packages/kernel/members/contract.ts`, and `contracts/kernel-authority.ts`, and what each builder needs in `../port/owed/w2-authority-contracts.md`). Measured there: `kernel/members` **80 KB, so two checkers**; `kernel/authority` **75 KB** (74,650 bytes), one. The 22 items that `p14-feed-needs` adds and the reads others asked for make up the difference. The byte counts in the tables below are the drawing's own estimates, from before. `WordsExpungedPosition` stays authority's, and members' feed has a position type of its own.

*Paper only, 24 December 2026, under ruling 528. Measured from `contract.ts` (117,969 bytes), item by item, by script. The whole contract was read, and the source for which act touches which table.*

**In short**
- Yes, cleanly: `kernel/members` **80 KB** (who the members are and what each may do) and `kernel/authority` **75 KB** (projects, who takes part, and what a caller sees). Two checkers for the first, one for the second.
- Authority uses members, never the other way. No slot is needed, and **no act writes in both**.
- It doesn't touch "one write path": authority writes no bundles, and each table keeps one writer.
- **Cost to its users:** 44 packages use it. If `kernel/authority` passes the members' items on, no source need change but that of `app/plane`, `edge/words`, `kernel/credentials` (whose declaration names the owner of the members' table) and `ui/feed` (two readers now take the hold of `kernel/members`), and the tests that start authority themselves.
- Worst cost: expunging words becomes two acts, one for a project's words and one for a member's. They are never done together today. The canon says "one package owns members, capabilities, the fence and projects" (`xr1qja`) and must be reworded.

## The pieces

| Piece | What it holds | Contract today, assigned | Head, binding, what is written again or passed on | New promises | **Estimated** | Source, est. | Needs of the others |
|---|---|---|---|---|---|---|---|
| `kernel/members` | Members, their capabilities, status and expertise; invitations, the claim, the website key and the join link; administrators and their votes; what pauses when one leaves; a member’s own settings; the items about access given. 11 tables | 54.0 | 8.6 | 2.0 | **65** | 100 KB | nothing |
| `kernel/authority` | Projects, their sight, marks and history; who takes part, owns or asks to join; the sight each call carries; the fence; what is kept from AI; the administrators’ roster. 6 tables | 58.0 | 6.5 | 0.4 | **65** | 115 KB | `kernel/members` |

KB are thousands of bytes. Assigned bytes are counted; heads are worked out from the names each piece uses; the binding and the new promises are estimates, good to about 3 KB a piece. Source is judged by file, roughly. The table of words expunged under a hold is kept by each for its own.

An earlier study called this split "clean on paper; nearly every package uses it, so don't". Passing the items on answers that.

## What crosses

| From, to | Names | What must be written |
|---|---|---|
| members, to authority | 15: `AlreadyEndorsed`, `AlreadyVoted`, `ArgumentsMalformed`, `CapabilityMissing`, `DemandKindUnlisted`, `MemberAbsent`, `MemberFacts`, `MemberInactive`, `NotASession`, `NotAnAdministrator`, `NothingToExpunge`, `Remark`, `TargetCannotVote`, `WordsExpunged`, `WordsExpungedPosition` | where a member stands now (active, administrator, founder, what they hold), read in the head within the same turn; the caller's own session, judged in one place; who invited a member, for the roster; whether a kind of demand is listed |
| authority, to members | none but the hold, `AuthorityRoot`, which each then has of its own | |

- **One place judges "this is a member's own session, active, holding this".** Members does, and authority asks it. It must not be written twice.
- **The roster goes up.** It is the one thing about members that reads who takes part in projects. The rest of it is asked of members.
- **What pauses for a project the caller doesn't see** is withheld by the call's sight, which the call carries. So `memberPauses` needs nothing of authority.

## Acts that touch two pieces

| Act | How it stays one act |
|---|---|
| `expungeWords` | It takes a project's words, or a member's, never both. It becomes two ops: authority keeps `expungeWords` for projects; members has one for the reasons kept about a member. The package that keeps the holds reads two feeds of what went on under a hold instead of one |
| `deactivateMember` | Members alone. It writes nothing about projects today: owners, votes and sight ask at each use whether the member is active |
| `rescueProject`, `inviteToProject`, `agreeOwner`, `createProject` | Authority alone; each reads members in the same turn, in the same scope (the head), so nothing changes between the reading and the write |
| `endorseAdministrator`, `enroll`, `claim` | Members alone |

## Facts with one holder

| Fact | Holder |
|---|---|
| who is a member, active, an administrator, the founder; what they may do; their cover and expertise | members |
| who has a live invitation; whether the claim is spent | members |
| does this call's caller hold contribute | members (`contributeReader`) |
| what a project is, whether hidden, active, a counsel matter; its stake | authority |
| who joined, owns or was invited; the caller's position | authority |
| what this call sees; what is kept from AI | authority |

## Who uses it, and what the cut costs

- With the items passed on (2.7 KB of lines, counted above), the 42 packages that name authority in their contract or source keep their imports. 27 of them name `ContributeReader`, and 31 `NotASession`: without that, nearly all would move.
- `app/plane` starts and binds two packages, and takes 12 of the items it uses today from the one and 14 from the other. `edge/words` divides its codes.
- Those that need only members may later name it alone: `intake/fetch`, `intake/file-safety`, `slice/web-search`, `ui/shell`. `kernel/credentials` needs both, for `projectStanding`.
- Passing on another package's items is allowed by the canon's words, and `slice/registers` does it for four types today.

## Order, and what isn't known

1. `kernel/members`, its code moved as it stands. 2. `kernel/authority`, asking members instead of reading the table. 3. The composition root and the words.

- **Tables change owner.** 11 tables would be `kernel/members`'s, and the store names a table by its package. I found no promise in `kernel/store` for taking a table over from another package. Where a team's copy already holds data, one is needed; where none does, nothing is.
- An export names tables by package too: a copy exported before the split would need the same.
- *Canon to reword:* `xr1qja`, and the new package's own entry. A session may decide it.

*For Bob:* nothing: no act, refusal or word that members meet changes.

## The full assignment

Every one of the 269 exported items, by the section it stands in today, each in exactly one piece (checked by script: none missing, none doubled). Bytes.

| Section of today | Bytes | `kernel/members` | `kernel/authority` |
|---|---|---|---|
| ids and names | 3,179 | 2,194 | 985 |
| capabilities, positions and sight settings | 1,581 | 1,027 | 554 |
| refusal codes shared by the ops | 2,592 | 1,396 | 1,196 |
| binding and the seams | 11,290 | 3,061 | 8,229 |
| readers for other packages | 17,628 | 3,871 | 13,757 |
| what pauses when a member is deactivated | 9,654 | 9,654 |  |
| what a member is, as a caller is shown it | 1,396 | 1,396 |  |
| members: enrollment and the claim | 7,352 | 7,352 |  |
| members: capabilities, status and expertise | 8,451 | 8,451 |  |
| administrators | 6,162 | 6,162 |  |
| the website key and the join link | 5,490 | 5,490 |  |
| reading members | 705 | 705 |  |
| a member's own settings | 3,414 | 2,562 | 852 |
| projects: creation, sight and lifecycle | 5,788 |  | 5,788 |
| projects: the counsel mark, kinds of work and stake | 6,299 |  | 6,299 |
| projects: participation | 2,516 |  | 2,516 |
| projects: ownership | 4,185 |  | 4,185 |
| projects: requests to join | 3,237 |  | 3,237 |
| projects: reads | 6,533 |  | 6,533 |
| expunging | 4,458 | 631 | 3,827 |
| **all** | 111,910 | 53,952 | 57,958 |

### `kernel/members`

- *ids and names:* `InvitationId`, `InvitationSecret`, `IssuedKey`, `Cover`, `ExpertiseLabel`, `Remark`, `HandleMalformed`, `HandleReserved`, `parseHandle`, `WordsExpunged`
- *capabilities, positions and sight settings:* `Contribute`, `Publish`, `CreateProjects`, `Administer`, `Capability`, `WorkingCapability`
- *refusal codes shared by the ops:* `NotAnAdministrator`, `NotASession`, `CapabilityMissing`, `MemberAbsent`, `MemberInactive`, `HandleTaken`, `SignInPaused`, `ArgumentsMalformed`
- *binding and the seams:* `MEMBERS_EXPOSURE`, `ContributeReader`, `contributeReader`, `DemandKindReader`, `DemandKindsRegistered`, `registerDemandKinds`
- *readers for other packages:* `Custody`, `CustodyReader`, `custodyReader`, `FounderReader`, `founderReader`, `ActiveMemberReader`, `activeMemberReader`, `CoverReader`, `coverReader`, `MemberContributesReader`, `memberContributesReader`
- *what pauses when a member is deactivated (whole):* `WatchPause`, `SweepPause`, `PauseKind`, `StoodBehind`, `PauseReader`, `PauseReaderRegistered`, `registerPauseReader`, `ConfidentialReader`, `ConfidentialReaderRegistered`, `registerConfidentialReader`, `PausesUnready`, `PausesSeen`, `WillPause`, `MemberPauses`, `PasswordWeak`, `ClaimAttempt`, `MemberSecrets`, `SecretsRegistered`, `registerMemberSecrets`, `SecretsUnready`, `AccessItemCode`, `AccessItemKinds`, `ACCESS_ITEMS`, `registerAccessItems`, `ClaimSpent`, `ClaimSecretEmpty`, `installClaim`
- *what a member is, as a caller is shown it (whole):* `Confirmation`, `Expertise`, `MemberFacts`
- *members: enrollment and the claim (whole):* `InvitationMade`, `InvitationUnusable`, `inviteMember`, `InvitationAbsent`, `withdrawInvitation`, `InvitationEntry`, `invitations`, `InvitationOffer`, `readInvitation`, `HandleFree`, `HandleHeld`, `HandleCheck`, `checkHandle`, `enroll`, `ClaimUnusable`, `claim`
- *members: capabilities, status and expertise (whole):* `CapabilitiesFixed`, `setCapabilities`, `AdministratorNeedsVote`, `StatusUnchanged`, `memberPauses`, `PausesUnseen`, `deactivateMember`, `reactivateMember`, `ExpertiseDeclared`, `ExpertiseAbsent`, `ExpertiseConfirmed`, `declareExpertise`, `confirmExpertise`, `withdrawConfirmation`, `membersWithExpertise`, `NotYours`, `setPairingPublished`, `recordHostingHolder`
- *administrators (whole):* `AlreadyAdministrator`, `AlreadyEndorsed`, `MemberCandidate`, `InviteeCandidate`, `AdditionStanding`, `endorseAdministrator`, `proposeAdministrator`, `NotAdministrator`, `TargetCannotVote`, `AlreadyVoted`, `RemovalStanding`, `voteAdministratorRemoval`, `LastAdministrator`, `stepDown`
- *the website key and the join link (whole):* `CapMalformed`, `TermMalformed`, `createWebsiteKey`, `withdrawWebsiteKey`, `setJoinLink`, `IssuedKeyUnusable`, `DailyCapReached`, `inviteThroughWebsite`, `inviteThroughJoinLink`
- *reading members (whole):* `memberFacts`, `ownFacts`
- *a member's own settings:* `MemberSettings`, `ownSettings`, `LanguageMalformed`, `setOwnSettings`
- *expunging:* `NothingToExpunge`, `DemandKindUnlisted`
- *Written again here, for this piece's own part, bytes:* AUTHORITY_PACKAGE 405, AUTHORITY_READINGS 384, AuthorityRoot 185, AuthorityStarted, startAuthority 900, WordsItem, expungeWords 1,500, authorityWordsExpungedUnderHold 1,250
- *New promises, estimated bytes:* where a member stands (active, administrator, founder, what they hold), asked by every act and by sight 900; the caller's own session, judged once 500; a member's roster facts: who invited them, and how 400; whether a demand is of a listed kind 250
- *Sum:* assigned 53,952 + opening 1,250 + imports 2,731 + written again 4,624 + new 2,050 = **64,607**

### `kernel/authority`

- *ids and names:* `ProjectPrefix`, `ProjectId`, `PROJECT_ID`, `ProjectName`, `WordsId`
- *capabilities, positions and sight settings:* `Discoverable`, `Hidden`, `ProjectSight`, `Position`
- *refusal codes shared by the ops:* `ProjectAbsent`, `NotAParticipant`, `NotJoined`, `NotAnOwner`, `PositionCode`
- *binding and the seams:* `AUTHORITY_PACKAGE`, `AUTHORITY_READINGS`, `AuthorityRoot`, `SightMemberAbsent`, `SightMemberInactive`, `KeepAwayUnready`, `KeepAwayUnreadable`, `TeamKeptAway`, `SightCode`, `AuthorityStarted`, `startAuthority`, `KeepAway`, `KeepAwayReader`, `KeepAwayRegistered`, `registerKeepAway`, `MaterialKeptAway`, `MaterialForAi`, `materialForAi`
- *readers for other packages:* `FenceOpen`, `FenceFenced`, `ProjectFence`, `projectFence`, `ProjectOwners`, `ProjectReader`, `projectReader`, `PositionReader`, `positionReader`, `NotTheScheduler`, `ProjectPage`, `ProjectLister`, `projectLister`, `EveryProjectReader`, `everyProjectReader`, `CounselMatterReader`, `counselMatterReader`, `JoinedReader`, `joinedReader`, `ProjectHiding`, `HiddenReader`, `hiddenReader`, `ActiveProjectReader`, `activeProjectReader`, `OwnMatterReader`, `ownMatterReader`, `StakeDeclared`, `StakeReader`, `stakeReader`, `StakeWatcher`, `StakeWatcherRegistered`, `registerStakeWatcher`
- *a member's own settings:* `RosterEntry`, `roster`
- *projects: creation, sight and lifecycle (whole):* `NameTaken`, `IdSupplied`, `CounselMatterHidden`, `createProject`, `CounselReasonMissing`, `forkProject`, `setProjectSight`, `LifecycleUnchanged`, `deactivateProject`, `reactivateProject`
- *projects: the counsel mark, kinds of work and stake (whole):* `MarkUnchanged`, `ProjectDiscoverable`, `setCounselMatter`, `KindOfWork`, `declareKindsOfWork`, `Stake`, `declareStake`, `CounselMatterEntry`, `KindsOfWorkEntry`, `StakeEntry`, `ProjectMarks`, `projectMarks`
- *projects: participation (whole):* `AlreadyParticipant`, `inviteToProject`, `NotInvited`, `joinProject`, `askToLeave`, `IsOwner`, `NotInProject`, `removeParticipant`
- *projects: ownership (whole):* `CandidateNotJoined`, `OwnershipStanding`, `agreeOwner`, `voteOwnerRemoval`, `LastOwner`, `leaveAsOwner`, `OwnersActive`, `RescueBarred`, `rescueProject`
- *projects: requests to join (whole):* `RequestOpen`, `RequestAbsent`, `requestToJoin`, `withdrawRequest`, `Grant`, `Decline`, `answerRequest`, `JoinRequest`, `joinRequests`
- *projects: reads (whole):* `ProjectStanding`, `projectStanding`, `LeaveAsked`, `Participant`, `participants`, `SightSetEntry`, `ParticipantRemovedEntry`, `OwnershipChangedEntry`, `RescuedEntry`, `LifecycleEntry`, `ProjectHistoryEntry`, `projectHistory`, `DirectoryEntry`, `DirectoryPage`, `directory`
- *expunging:* `WordsItem`, `WordsExpungedPosition`, `expungeWords`, `authorityWordsExpungedUnderHold`
- *New promises, estimated bytes:* what authority is given of the members' package at its start 400
- *Sum:* assigned 57,958 + opening 900 + imports 2,958 + written again 0 + new 400 + passed on 2,652 = **64,868**
