# Port report: `kernel/authority` (level 3)

Mode REDESIGN: one contract over the old `bio-plane/src/{membership,member-roster,project-roster}`. Branch `claude/kernel-authority`.

## What was ported

- `src/tables.ts`: fifteen head-scope tables, each made by its first migration; `AUTHORITY_PACKAGE`, `MEMBERS_EXPOSURE` (`member`, `active`), `PROJECT_ID` (`PROJ`, opaque). Members, their events, invitations, the claim, expertise, the doors and the governance tables are exempt from purge; a project's rows are cleared with it.
- `src/handles.ts`, `src/args.ts`: the 46 op handles, with their classes, natures, weights and parsers. Every handler runs its op's parser again, so a dependent's `call` meets the door's checks.
- `src/members.ts`, `src/administrators.ts`, `src/doors.ts`, `src/projects.ts`, `src/participation.ts`: the handlers. `src/seen.ts`: sight before position, shared by every project act and published as each act's standing check (target `project`). `src/sight.ts`: the producer. `src/start.ts`: `startAuthority`, `registerMemberSecrets`, `installClaim`.
- Lessons kept from the old code: handles 2 to 41 characters; free suggestions `<handle>-2`, `-3`; a used, withdrawn, lapsed or unknown invitation answers alike, and loses its digest once used or withdrawn; an invitation lapses after 7 days; the doors' daily cap counts the last 24 hours; one live website key and one join link, a new one replacing the old; owner votes' arithmetic at two; a closing statement carries `state = 'open'`. Not brought: words, refusal rows and remedies, the handle-check window (a look writes nothing), home looks, the founder's separate handle, scopes, approvals and stakes, the court notice and team description, listener slots, counts.

## Tests

Old tests shown passing on the old code: all 532 of `test/m/{membership,member-roster,project-roster}` (`node --import ./test/platform-sqlite.mjs --test`).

- **Kept and ported (32):** member-roster administrators R3, R4, R6, R7, R21; expertise R17, R18, R19; t40-handles R50 (free, taken, never who), R13; t34-joining R33 (7 days, lapsed answers as spent), R34, R35, R37, R38, R40, R41; project-roster ownership R3, R4, R5, R6, and "an administrator's sight is never a position"; requests R10, R12, R13, R14, R16; visibility-directory R9; membership sight R61; participation R34, R35, R36.
- **Dropped (500):** words, refusal rows and remedies byte for byte (t35, t41, t46, t50 words, no-such-project, t14); boot, migration and seam plumbing (t19, t38, module-order, split, fixtures); declared-op tables; counts and figures; scope, approval, stake, home looks, founder-handle table, court notice, handle window and history; listeners and notices; old caller shapes (viewer predicates, `member:admin`).
- **Added:** 3 tests in Node (`test/values.test.ts`) and 50 cases in workerd (`test/workers/*.cases.ts`): every op, every refusal code of the contract, the sight producer for each class, `MEMBERS_EXPOSURE` read by a head-scope dependent, `needs` for a project, starting twice. 57 pass with the suite wrapper. Mutation checks (the invited position, the removal majority, the founder's custody, the two-owner rule, invitation lapse) each fail a test.
- The seam of member secrets is tested with a stand-in (`standInSecrets`). `tools/workers-test` was not extended: one object per case suffices.

## Contract changes (for the coordinator's notice; no signature changed)

1. `HandleMalformed`'s doc: also two to forty-one characters, beginning with a letter or digit (the old pattern; the canon gives only the characters). Users: `kernel/credentials`, the interface.
2. `NotInProject`'s doc: also answered by `voteOwnerRemoval` when the member named is a participant but not an owner; the contract had no code for it. Users: the interface.
3. Every `declare` bound to `src/` (no promise changed).

## Notices taken

`nvmadm30h` (store): one statement per `sql`, tables only interpolated, append-only rows only by `append`, schema only in migrations, indexes named after their table. `n7cy3ac4b` (ops): every op provided in `startAuthority`, every authored op weighed, the producer's skeleton never overlaps `projects` and is empty with `all`.

## Decisions (technical, under item 208)

- **Weights.** Roster, participation, ownership, invitation and door acts: ground `who_may_act`. Pairing, asking to leave, requests: `own_settings`. Hosting holder: `observation`. Expertise, projects' creation, forks, sight and lifecycle: `reasoned` (bw2r6f). Cost: rungs to be revisited when 9g9sc0 assigns them.
- **No dry runs; project acts publish a standing check** (target `project`); the handler runs it first, so its refusals come before argument checks (the rescue's `owners_active` before `member_absent`). Cost: refusals that turn on arguments are seen only on acting.
- **Who is a session:** class `interface` with a session id and an active member; anything else is `not_a_session`.
- **`projectStanding` for other classes** reads the call's sight: in `projects` joined, in the skeleton invited, `all` uninvited. An assistant sees no discoverable project its member is not in. Cost: narrower than its member.
- **Custody:** the founder sees every discoverable project in full, the setting and its history, also after stepping down; only an administrator sees a hidden project's existence and owners.
- **A member's own hidden project** (wg6fqw): hidden, with one owner and no other participant.
- **Invitations:** 7 days for every invitation without a term of its own; a new website key replaces the live one; the join link's invitations lapse in 7.
- **Votes:** with every administrator endorsing, an addition carries only once one has (an operator's proposal before any administrator adds nobody); a removal's recorded reason is the first vote's; owners' removal reason likewise. An agreement on someone already an owner answers done and writes nothing.
- **Names and labels** compare case-folded, NFC, spaces collapsed; expertise labels too. Text limits: cover and label 120, name 200, remark 2,000.
- **The founder's cover** is their handle. **Pairing** answers the effective setting after the caller's choice.
- **`joinRequests`** answers a member who ever asked their own requests even once the project is hidden (tzf9fq); an owner or administrator all.
- **The component version** written is `0.1.0`.

## Questions (following the recommendation meanwhile)

1. `pe4434` (technical): "every existing owner" includes inactive owners, so a project with one inactive co-owner can add no owner until a rescue. Recommend leaving it literal.
2. `xegkes` / `rykj8f` (for Bob): an administrator's own invitation lapses after seven days, as the old code did and as the join link's contract assumes; no entry says so. Recommend seven days.
3. `7xvwe8` (technical): the founder now chooses a handle like any member, so `admin` is reserved for no one. Recommend keeping it refused, as the contract says.

## Fixes (from the blind verification, `authority-verify.md`)

- **V1 fixed.** Enrollment and the claim hold the chosen handle while the seam keeps its password, so a concurrent enrollment or claim choosing it is refused `handle_taken` before keeping anything (a6c3f3, 6ztvcj); case with a seam that yields.
- **V2 fixed.** Removal votes count only administrators as they stand, and stepping down or a carried removal closes the votes the member cast (6gpj97, xnd1m9); cases for both.
- **V3 fixed.** Ownership votes count only owners as they stand, and losing ownership clears the votes the member cast (bwh1tx, nf5aww); case.
- **V4 fixed.** Endorsements count only administrators as they stand, and an endorser endorsing again carries an addition nobody must still endorse, so an invitee's secret still reaches an administrator (xr00fe, y7tt9b); case.
- **V5 fixed.** An invited member reads only the sight setting's history, as an administrator outside does (7cvd5p over the participant-naming entries); the case that asserted the leak now asserts the opposite.
- **V6 fixed.** An assistant's sight carries no custody (86wenk: no more than its member), so a project in it is one its member works in; `projectStanding` for a non-session caller is documented as placed by its sight and never told owner, since it holds no owner's act; cases.
- **V7 fixed.** `participants` judges custody before the invited refusal: an invited administrator reads a discoverable project in full and a hidden one's owners (cpep47, nvzqqy); case.
- **V8 fixed.** An administrator outside a hidden project is shown its setting (d75pvm) and not its lifecycle (nvzqqy); case.
- **V9 fixed.** `requestToJoin` asks position before the setting, so a participant of a hidden project is told `already_participant` (4f53bk); case.
- **V10 rejected for now.** What makes a project "a member's own" is Bob's term, undefined in the canon; asked on wg6fqw (`qjs594c7z`, recommending "no one but its creator ever joined"), the shape kept meanwhile.
- **V11 fixed.** New look `invitations`: every invitation with its id, cover, how it came, maker, state and user, never its secret, to administrators (dbway1, xegkes); case.
- **V12 fixed.** New op `withdrawWebsiteKey`; `createWebsiteKey`'s doc now says it replaces the live key (waw3dw, IssuedKeyUnusable's "withdrawn"); case.
- **V13 rejected.** The canon keeps the means in the administrators' hands, which the remaining administrators have (replace or withdraw the key, switch the link off); the issuer stays recorded because they did issue it (dbway1). Stopping a door on its issuer's departure would change what teams can do, which no entry asks.
- **V14 fixed.** `Participant` carries `leaving` (comment and time), shown to the owners and to the participant (kt2a2j: the owners act on it); case.
- **V15 fixed.** `agreeOwner` takes a reason; the first agreement's reason is recorded with the deciders (nf5aww); case.
- **V16 fixed.** Closing records an `abandoned` history entry with the reason, reopening a `reopened` one and clears the closed fields (c8ww8a, tg3dnr); case.
- **V17 rejected.** `enroll` and `claim` in the stranger's class are the approved contracts' shape (harvest map §6 item 261), authorized by an administrator's one-time invitation or the installer's one-time password checked as an argument, the pattern item 229 settles for the doors; ops' `declareOp` prose should name that exception (for the coordinator).
- **V18 fixed.** The founder may claim `admin`, reserved for them (7xvwe8); members still are refused it; case.
- **V19 fixed.** The weak and wrong cases are rewritten and the missing ones added with the fixes above (concurrency across the seam, votes after the set changes, an invited administrator, a participant asking to join a hidden project).
- **V20 fixed.** The comments that restated 6gpj97, bwh1tx, ghzhnq and the producer's entries are cut to what the code does.
- **V21 fixed.** `declare.ts` declares through `authoredOp` (weight required by type) and `lookOp`, with no cast; the root is branded from `object` with one cast.
- **V22 fixed.** The Node test of `nameKey` is gone; projects.cases proves name comparison through the contract.

### Contract changes (users: none outside authority; `kernel/credentials` imports only types these leave alone)

1. `claim`: `HandleReserved` removed from its codes; the founder may choose `admin` (7xvwe8).
2. `enroll`: doc says the handle is held while the password is kept.
3. New `InvitationEntry` and look `invitations` (dbway1, xegkes).
4. New op `withdrawWebsiteKey`; `createWebsiteKey`'s doc says it replaces the live key (waw3dw).
5. `AlreadyEndorsed` and `endorseAdministrator`: only current administrators' endorsements count, and endorsing again carries a ready addition (xr00fe).
6. `voteAdministratorRemoval`, `voteOwnerRemoval`: only current administrators' or owners' votes count (6gpj97, bwh1tx).
7. `AuthorityStarted`: an assistant's sight carries no custody (86wenk). `projectStanding` and `ProjectStanding`: a non-session caller placed by its sight; an administrator outside a hidden project not shown its lifecycle.
8. `agreeOwner` takes `reason: Remark` (nf5aww).
9. New `LeaveAsked`; `Participant` gains `leaving` (kt2a2j); `participants` doc: "has not joined".
10. New `LifecycleEntry` in `ProjectHistoryEntry`; `projectHistory` doc: an invited member reads the sight's history only (c8ww8a, 7cvd5p).

Tests after the fixes: 65 (63 cases in workerd, 2 in Node).

## Completion

Level 4's completion (harvest map §6 items 200-202, 207, 261, 268).

- **A member's own hidden project (D4; wg6fqw, Bob's ruling of 21 December 2026, item 268).** There is no separate kind of project, and every hidden project admits invitations. A hidden project is its member's own while nobody but its creator has ever joined it: an invitation never accepted does not count, and one who joined and has since left does. Such a project is never rescued (`rescue_barred`). Once anyone else has joined it is shared work, rescued like any project whose owners are all inactive. A new `shared_at` column on `projects` (migration step 2) records the first time a member other than the creator joins, by `joinProject` or a rescue. Before, a project counted as its member's own while it had one owner and no other participant, so an unaccepted invitation made it rescuable and a departed participant made it unrescuable again. The interrupted run's "own" project kind (made at creation, refusing invitations and discoverability, with an `own_project` code) was built under a superseded reading and was removed before anything merged. The canon entry wg6fqw now states the ruling (change cn2rt4c6c), and the code cites it by its current title.
- **Deactivation (D6; flaw ny6pdnqfq).** `members` gains `deactivated_at` (migration step 2, which reads `member_events`, now migrated first; a kept member takes their latest `deactivated` event's instant): the instant of the member's latest deactivation, `null` for one never deactivated, kept through a reactivation. `MEMBERS_EXPOSURE` exposes it, so credentials refuses what it issued at or before it.
- **Password stand-in (D2).** The test seam now refuses under 12 characters, as credentials does.

Contract changes: `MEMBERS_EXPOSURE` gains `deactivated_at` (additive; used by credentials alone). `RescueBarred`'s wording states what a member's own hidden project is (authority alone).

Tests added (68, was 65; each fails without its change): the exposure gives `active_at` and follows deactivation and reactivation; an unaccepted invitation leaves a hidden project its member's own and unrescued; a hidden project anyone else has joined is rescued though they have left.
