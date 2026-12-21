# Kernel contracts, group 4: `kernel/authority`, `kernel/credentials`, `kernel/instance`

Levels 3 (authority, instance) and 4 (credentials). Contracts: `packages/kernel/{authority,credentials,instance}/contract.ts`. No implementation.

## `kernel/authority` (xr1qja)

**What it offers.** Members, administrators, projects and the sight every call carries. Every act and read is an op handle in the contract, which other packages reach with `call` and the interface through the door. Members join by a one-time invitation (`enroll`), and the founder by the claim (`claim`). Both choose a handle and a password; the password goes through the member-secrets seam that `kernel/credentials` registers, so authority never holds a password. Administrators set capabilities, deactivate and reactivate members, and confirm expertise. They are added by every existing administrator's endorsement and removed by a majority vote. Acts that change who administers confirm the caller's password through the same seam. Projects are created and forked with a sight setting, hidden when none is given (fywx56), and opened, hidden, closed and reopened by their owners. Owners invite and remove participants and vote on ownership. Members ask to join, and an administrator can rescue a project whose owners are all inactive. `projectHistory` reads back the sight settings, removals, ownership changes and rescues these acts record, and `membersWithExpertise` gives a check asked by expertise its reach. `projectStanding` answers a caller's position in a project, or "absent" when the caller cannot see it. It is the check every package asks before acting on a project. At startup authority gives the composition root the sight producer that ops registers. It has one install act, `installClaim`, which keeps the digest of the one-time password. `MEMBERS_EXPOSURE` lets head-scope dependents read each member's handle and whether active.

**Items.**
- `ProjectPrefix`, `ProjectId`, `PROJECT_ID`: the project's opaque id kind, prefix `PROJ`.
- `InvitationId`, `InvitationSecret`, `IssuedKey`, `Cover`, `ProjectName`, `ExpertiseLabel`, `Remark`: branded values.
- `parseHandle` (`handle_malformed`, `handle_reserved`).
- `Capability` (`Contribute`, `Publish`, `CreateProjects`, `Administer`), `WorkingCapability`, `ProjectSight` (`Discoverable`, `Hidden`), `Position`.
- Shared codes: `ProjectAbsent`, `NotAParticipant`, `NotJoined`, `NotAnOwner`, `NotAnAdministrator`, `NotASession`, `CapabilityMissing`, `MemberAbsent`, `MemberInactive`, `HandleTaken`, `PasswordUnconfirmed`, `ArgumentsMalformed`; `PositionCode`, the sight-before-position union.
- `AUTHORITY_PACKAGE`: the head-scope package declaration. `MEMBERS_EXPOSURE`: members' handle and active flag, read-only, for head-scope dependents.
- `AuthorityRoot`, `AuthorityStarted`, `startAuthority`: its hold, and the sight producer (`SightCode`: `sight_member_absent`, `sight_member_inactive`).
- `PasswordWeak`, `MemberSecrets`, `registerMemberSecrets` (`secrets_registered`), `SecretsUnready`: the password seam.
- `installClaim` (`claim_spent`, `claim_secret_empty`): the install act.
- `Confirmation`, `Expertise`, `MemberFacts`: a member as a caller may see them.
- `inviteMember`, `withdrawInvitation`, `checkHandle` (`HandleCheck`, with suggestions), `enroll`, `claim`: joining.
- `setCapabilities`, `deactivateMember`, `reactivateMember`, `declareExpertise`, `confirmExpertise`, `withdrawConfirmation`, `membersWithExpertise`, `setPairingPublished`, `recordHostingHolder`.
- `endorseAdministrator` (`AdditionStanding`), `voteAdministratorRemoval` (`RemovalStanding`), `stepDown`.
- `createWebsiteKey` (with the invitation's term, `term_malformed`), `setJoinLink`: the administrator's side of both.
- `memberFacts`, `ownFacts`, `roster` (`RosterEntry`).
- `createProject`, `forkProject`, `setProjectSight`, `deactivateProject`, `reactivateProject`.
- `inviteToProject`, `joinProject`, `askToLeave`, `removeParticipant`.
- `agreeOwner`, `voteOwnerRemoval` (`OwnershipStanding`), `leaveAsOwner`, `rescueProject`.
- `requestToJoin`, `withdrawRequest`, `answerRequest`, `joinRequests` (`JoinRequest`).
- `projectStanding` (`ProjectStanding`), `participants` (`Participant`), `projectHistory` (`ProjectHistoryEntry`: `SightSetEntry`, `ParticipantRemovedEntry`, `OwnershipChangedEntry`, `RescuedEntry`), `directory` (`DirectoryEntry`, `DirectoryPage`).

## `kernel/credentials` (a2h1hd)

**What it offers.** Who a presented credential is, and the credentials themselves. At startup it gives the composition root three things. The first is the class resolver that ops registers: nothing presented resolves to the stranger, a session to its member in the interface class, an AI credential to itself in the assistant's class acting for its principal, and the scheduler's credential to the scheduler. The second is the member secrets that authority registers, so enrollment, the claim and password confirmation keep and check passwords here. The third is the scheduler's credential, which the composition root hands to the scheduler for `admitPackageCaller`. The ops cover signing in and out (one session, or all of them; each session has an id the record can name), changing a password, an administrator's one-time reset link (issued and withdrawn), and recovery codes. They also register, revoke and approve signing keys, with a roster that says whether each key's signature would be accepted now and why not. Members and administrators mint and revoke AI credentials for themselves or for the team, and an AI credential opens, reads and closes runs over a question or a project. The contract keeps every secret as a digest and answers it only once, when it is issued.

**Items.**
- `SessionSecret`, `SessionId`, `AiSecret`, `AiCredentialId`, `ResetSecret`, `RecoveryCode`, `SchedulerCredential`, `RunId`, `SigningKey`.
- `CREDENTIALS_PACKAGE`: the head-scope package declaration.
- `ResolveCode` (`credential_malformed`, `credential_unknown`, `credential_expired`, `credential_revoked`), `CredentialsStarted`, `startCredentials`.
- Shared codes: `ArgumentsMalformed`, `SignInRefused`, `PasswordWrong`, `ResetUsed`, `ResetExpired`, `ResetWithdrawn`, `ResetUnknown`, `RecoveryRefused`; `PasswordWeak` is authority's.
- `signIn` (`SessionIssued`), `signOut`, `signOutEverywhere`, `changePassword`, `issueResetLink` (`ResetIssued`), `withdrawResetLink` (`reset_absent`), `resetPassword`, `issueRecoveryCodes`, `recover`.
- `KeyStatus`, `KeyUnaccepted`, `KeyEntry`; `registerOwnKey`, `revokeOwnKey`, `setKeyStatus`, `keyRoster`, `keyStanding`.
- `ForSelf`, `ForTeam`, `AiCredential`; `mintAiCredential`, `revokeAiCredential`, `aiCredentials`.
- `QuestionContext`, `ProjectContext`, `RunContext`, `Run`; `openRun`, `runOf`, `closeRun`.

## `kernel/instance` (vkm3zt)

**What it offers.** Which team the instance is, which jurisdiction profiles it uses, and what it reports about itself. An administrator records the producing team's slug once (`recordTeam`), and an update never performs that act. Any caller may read it (`producingTeam`). The profiles are chosen at install (`installInstance`); the install act records the choice only when none is recorded, so an update keeps it. Administrators may change the choice later (`chooseProfiles`), and callers read it with `profiles`. `instanceReport` answers which build each part serves and whether its binding is healthy, using a probe the composition root gives at start. Nothing else is held here.

**Items.**
- `Part`, `PartReport`, `BindingHealthy`, `BindingUnhealthy`, `BindingUnknown`, `PartsProbe`.
- `INSTANCE_PACKAGE`, `InstanceRoot`, `startInstance`.
- `ProfileUnknown`, `ProfileRepeated`, `ArgumentsMalformed`, `NotAnAdministrator`.
- `ProfileChoice`, `installInstance`: the install act.
- `ProducingTeam`, `producingTeam`, `recordTeam` (`team_recorded`, grammar's `team_slug_malformed`).
- `profiles`, `chooseProfiles`, `instanceReport`.

## How they fit

**Below.** `kernel/grammar` gives `Branded`, `Outcome`, `Id`, `IdKind`, `Instant`, `TeamSlug` and its code. `kernel/store` gives `Actor` (a member is named by their handle), `Clock`, `Randomness`, `PackageStore`, `PackageDeclaration` and `HeadScope`: all three packages live in the head. `kernel/ops` gives `Op`, `PackageOps`, `ForeignCode`, `provideOp`'s codes, `ClassResolver` and `SightProducer`. Authority produces the `SightProducer` and credentials the `ClassResolver`, as item 203 rules. `kernel/instance` imports `ProfileId` from `found/jurisdictions`.

**Across.** Credentials depends on authority. It implements authority's `MemberSecrets`, reads authority's `MEMBERS_EXPOSURE` in the head, and uses authority's `ProjectId`, `PasswordWeak`, `MemberAbsent`, `NotAnAdministrator` and `NotASession`. Authority imports neither credentials nor instance. The composition root (`app/plane`) does the wiring in this order:
1. Bind each package to the store and to ops.
2. Start authority, then credentials, each with the clock and randomness.
3. Register the resolver and the producer with ops.
4. Register the member secrets with authority.
5. Give the scheduler its credential.
6. At install, call `installClaim` and `installInstance` (item 204).

**Above.** Every package that acts on a project calls `projectStanding` first, and capability and position checks are authority's own ops. Packages that need a member's standing call `memberFacts`. Publication asks `keyStanding` whether a signer's key would be accepted now. The scheduler reads `profiles`. Whatever writes a document's producing team reads `producingTeam`.

## Decisions the contracts take

- **All three live in the head.** 6f95mq puts members, participation, sight and settings there. This group's packages are what every call needs first.
- **Every act is an op, and so is every read from another scope.** 4j877t has every capability be an op, and authority's readers sit in every scope. A store exposure reaches only its own scope (egtn5n), so reads through ops are the one path every scope shares. The one exception is in the head: `MEMBERS_EXPOSURE` gives credentials, which depends on authority, each member's handle and whether active. Credentials needs that inside ops called by a stranger (`signIn`, `resetPassword`, `recover`) and inside `keyStanding`, where an op answering it would tell the caller who is a member.
- **A member's actor is their handle.** Store's `Actor` already names a member by handle, and b8ek7r fixes the handle at joining and never reuses it. No separate member id kind is added; the founder's reserved id `admin` is refused as a handle.
- **Sight's content.** For a session, the projects list holds the projects the member has joined or owns; a project the member is only invited to is not in sight. How an invited member's skeleton (a1sssq, 9k444v) reaches the scopes that hold it is asked in q2sgf47g5, since ops' `Sight` cannot say "skeleton only"; until answered, no skeleton is served through sight. An administrator's or the founder's list also holds every discoverable project (cpep47), because a scope can apply only what the value carries. Of a hidden project an administrator sees only existence, name and owners (nvzqqy), and that comes from authority's reads, not from sight. A caller with no credential sees no project.
- **Inactive members are refused at sight, not at the credential.** The sight producer refuses a member who is gone or deactivated. Deactivation then ends access on the next call (szpcqh, w62e6h) with no work in credentials, and credentials' resolver does not consult membership. Credentials' own ops that must know whether a member is active (sign-in, reset, recovery, key registration and standing) read `MEMBERS_EXPOSURE`.
- **Passwords cross by a seam that credentials registers with authority.** Enrollment and the claim are authority's acts (8kfvmy, mxzd2f), while passwords are credentials' (a2h1hd), and credentials sits above authority. `MemberSecrets.keep` refuses only `password_weak`, which authority declares, so every refusal of `enroll` and `claim` is listed in their types (xh1y8s, 19f91f). It runs before authority writes the member, replacing any password kept for a handle no member holds. This makes a failed enrollment harmless, and no transaction spans two packages (store's `transact` refuses a nested one). `confirm` serves the password asked again for administrator changes (0ww3af).
- **The one-time claim password is authority's install value.** It works as the founder's invitation, so authority keeps its digest. It is replaceable only while unspent, which covers the "lost one-time password" path (ghdev7).
- **Capabilities are checked on the session.** A caller that is not a member's own session is refused `not_a_session` by any capability or administrator check (16bxxq). Op class lists carry the rest.
- **Administrator addition may name a new invitee.** xr00fe says no invitation issues before every endorsement. The candidate is therefore a member or a cover, and the last endorsement issues the invitation.
- **Votes answer their standing.** Addition, removal and ownership answer who must still act and what is needed (y7tt9b), so the interface can show a ballot's denominator without a second read.
- **`check_handle` needs a live invitation.** n94zrj answers only while an invitation is live, so the op takes the invitation's secret. It answers free or taken, and suggestions when taken (n94zrj), never who holds a handle.
- **Issued secrets draw on given randomness.** Authority issues invitation secrets, the website key and the join link, so `startAuthority` takes `Randomness`, as credentials' start does (kr2j97).
- **A creation with no sight setting is hidden.** fywx56 settles the op: a creation or fork that carries no setting is hidden. 8j4w2w is the screens' rule: they send nothing until one is chosen. Both hold, so the op takes `ProjectSight | null` and refuses nothing for its absence.
- **Owner removal with two owners.** bwh1tx: the target does not vote, except with exactly two owners, where both must agree. `voteOwnerRemoval` admits the target's vote only then, and `target_cannot_vote` is answered otherwise. Administrator removal keeps x2qz0s: with two administrators removal is impossible.
- **The website invitation's term.** xegkes lets the administrator choose a term other than seven days, so `createWebsiteKey` takes `invitationDays` (`null` for seven). Its invitations are withdrawn as any other, by `withdrawInvitation`.
- **Histories are read back.** 16csfn, d75pvm, r8gy5z, nf5aww and wpe044 promise records that participants or administrators read, so `projectHistory` answers them: every entry to a participant, the sight setting's history only to an administrator or the founder who takes no part.
- **The check asked by expertise.** v1cqjq's request reaches every member who declared the expertise and can see what is to be checked. The request, its taking and its closing (9thqks) are the queue's. Authority's part is `membersWithExpertise`, which the queue narrows by sight.
- **The focus is not contracted.** gceadn (emc1p6, ejktdf, sj96jq) sits under 47j3vc, but a project's selection names material held in other scopes, and authority lives in the head. Where the focus lives, and who may change it, is asked in qfa5jmdvy.
- **The directory pages by project id.** q57y69 (provisional) asks for paging and for the limit applied. The cursor is the last project id, because an offset would disclose a count (m3nb22).
- **The rescue's "member's own hidden project" is a refusal code only.** wg6fqw names the case, and the contract refuses it (`rescue_barred`) without defining how such a project is marked.
- **Credentials resolves only the credentials it issues.** The operator's bearer token, a probe and a bearer token in a member's name do not resolve: they get `credential_unknown` while q4y8mshw0 and qxy6ngda5 stand. So the operator's custodial acts (hsk2aa, fncg3b) and ecaq42's refusals are not in this contract yet.
- **An AI credential's caller is the credential itself.** Ops names the assistant's own credential as the caller, b9vgvb has the record name the credential, and pnz6j9 records a machine's act as its class, never as a person. The principal's sight travels through `actsFor`.
- **Runs live in credentials.** 12hc13 is credentials' group. Opening and closing a run are proposals: they create no record state a member must accept, and the assistant reaches only look and propose. A run over a question takes the question's id as `Id<string>`, because no contract yet declares its kind.
- **The run's grade rule is not contracted.** qe1rv7 (a measurement never moves a grade) binds whoever records measurements. Credentials records none.
- **`keyStanding` answers for the key, not the signature.** Verifying a signature is `found/signatures`' job. Credentials answers only whether the key would be accepted as the member's now (a2zz5p), which publication combines with the verification.
- **Reset links say why they cannot be used.** 91cyry: a used, expired or withdrawn link says so. `resetPassword` answers `reset_used`, `reset_expired`, `reset_withdrawn` or `reset_unknown`, and `withdrawResetLink` withdraws one (4bdaaa, 91cyry). Recovery keeps one answer, `recovery_refused`, for a handle and code that do not match, since naming which would tell a stranger who holds a handle. Whether the reset link belongs on the closed list of an administrator's powers (2dn2ej, y830vm) is asked in qb2q58hkm. Until then the contract follows the settled screens.
- **Sessions have ids.** 2dg6xp has the record state the session that delivered an attested act, so `SessionIssued` carries a `SessionId`. Ops' `ResolvedCaller` and `CallContext` name only the caller, not the session that carries it, so no package can record the delivering session yet: that needs a change to `kernel/ops`' contract (see Dependency notes).
- **Secrets are answered once.** Session, AI credential, reset link, recovery codes, invitation, website key and join link each come back only in the op's answer at issue. Only digests are kept.
- **Authority's contract is long.** pg6v0z calls `contract.ts` one short file. Authority's is about a thousand lines because it holds three canon groups of about 150 entries, each act an op with its own codes. Splitting it would mean several packages, which the survey did not choose. This is a known departure.
- **Instance decides "administrator" from the call's sight.** Instance sits at level 3 beside authority and does not depend on it, so its administrator acts read `ctx.sight.administers`. `recordTeam` is an administrator's act. 462r48 tells the founder about it, and the founder is an administrator.
- **Profiles are imported, not restated.** `ProfileChoice` is `readonly ProfileId[]` from `found/jurisdictions`, so the scheduler and the norms read the same type the validator gives.
- **Instance's report comes from a probe given at start.** Only the composition root reaches the runtime's bindings. The report is taken when asked, never stored (367jtg: it tells the truth about itself).
- **Left out.** The security tally (01:398 "later"); sessions on shared devices and idle locks; the team's display name, domain and logo (nb52nx, the publication group's); the court notice, languages and the team's stake (setup's other settings, owned elsewhere); the invitation made while a request is open (ca9hzs, open: the grant-refusal codes are there, and nothing about the invitation is promised); the default focus (h0wn1x, open); hidden-run dates (kj10z9, open); the capability for provenance and calibration acts (8arjxb, open, the owning ops' concern).

## Questions raised

- qjk6bn2br, 220rgy: what sight the scheduler's class and an AI credential minted for the team carry. Recommended: the scheduler sees every project; a team credential sees only the unfenced record. Until answered, the producer's promise covers a member's session, a member's AI credential and a caller with no credential.
- qtcxk9ypc, vkm3zt: which package owns the team's time zone (setup's "Save the time zone"). Recommended: `kernel/instance`. Until answered, no time zone is offered; adding it later is additive.
- qm0jejae0, n6vr4y: which caller class the website key and the join link reach the ops as. Recommended: the stranger's class, with the key or link checked as an argument. Until answered, authority offers creating the key and switching the link, but not the op that uses them.

- q2sgf47g5, 220rgy: how the sight value lets a scope tell an invited member's skeleton from a joined member's view. Recommended: ops' `Sight` carries a second list, the projects seen only as a skeleton.
- qb2q58hkm, 2dn2ej: whether issuing and withdrawing a reset link is on the closed list of an administrator's powers. Recommended: add it.
- qfa5jmdvy, emc1p6: which package holds a project's focus, and who may change it. Recommended: the package holding a project's own thinking, in the project scope; any joined participant with contribute, as an attributed act.

## Dependency notes

- No change to any `package.json`.
- `kernel/ops` needs a change for 2dg6xp: `ResolvedCaller` (and the `CallContext` it makes) should carry the delivering credential's id, for a session its `SessionId`, so the record can state which session delivered an attested act. Ops' group decides its shape; credentials' resolver will fill it.
- `kernel/authority` declares `found/jurisdictions`, and its contract does not use it.
- `kernel/credentials` and `kernel/instance` declare `found/signatures`, and their contracts do not use it. Credentials' implementation will use it to parse keys.
- `kernel/instance` imports the foundation item `ProfileId` from `@civicsmith/found-jurisdictions`.
- Whatever stamps the producing team on documents (xvg0vd; likely `kernel/record`) must read `producingTeam` and so declare `kernel/instance`. That would move record to level 4, or the value must reach it another way. This is record's group's decision.

## Verification and fixes

A blind verifier read the three contracts against the canon and the standards. Fixed: `startAuthority` takes randomness (kr2j97); `voteOwnerRemoval` admits the target with exactly two owners (bwh1tx); creation and forks take no setting as hidden (fywx56); the skeleton through sight asked (q2sgf47g5) and the a1sssq citation dropped from the producer; credentials reads whether a member is active through `MEMBERS_EXPOSURE`; reset links say used, expired or withdrawn and can be withdrawn (91cyry, 4bdaaa), the closed list asked (qb2q58hkm); sessions carry an id (2dg6xp), the ops change reported; `projectHistory` and `membersWithExpertise` added, the focus asked (qfa5jmdvy); `password_weak` declared by authority and `ForeignCode` gone from `enroll` and `claim`; 220rgy no longer cited again under CLAUDE.md's key list (s6cae3); every op's doc names the classes it admits; `checkHandle` answers suggestions; `createWebsiteKey` takes the invitation's term (xegkes); `keyStanding` uses `KeyAbsent`. Authority's length is recorded above as a known departure. `biome ci` fails in this checkout before checking anything, because a stray worktree under `.claude/worktrees/` carries a nested `biome.json`; the same files with the repository's `biome.json` pass in a clean copy.
