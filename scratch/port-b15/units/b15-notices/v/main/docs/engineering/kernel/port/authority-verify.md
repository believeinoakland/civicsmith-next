# kernel/authority: blind verification

The code checked: `packages/kernel/authority` on `claude/kernel-authority` (commits e341a24 and 3c39f2f). It was checked against its contract; the canon entries its `CLAUDE.md` names (xr1qja, and every leaf under gncaj8, 47j3vc and 4v51mg, 161 entries) and those cited in `contract.ts` and `src/`; the contracts of `kernel/grammar`, `kernel/store` and `kernel/ops`; the two open contract notices on the package (store `nvmadm30h`, ops `n7cy3ac4b`); harvest map §6 items 203, 219-221, 229, 249, 251, 255 and 262; and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn. The old modules (`bio-plane/src/{membership,member-roster,project-roster}`) were consulted only where a canon term was undefined.

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-authority` passes: 57 tests (54 cases in workerd, 3 in Node). `npx biome check packages/kernel/authority` is clean. Every refusal code the contract declares appears in at least one case. No old ids, TODOs, process comments or foreign SQL were found. Every table is reached through the store's handle, every value is bound, and append-only tables are written only through `append`, as the store's notice asks. Every op is provided in `startAuthority` and every authored op declares a weight, as the ops notice asks. The sight producer keeps the promise that `skeleton` shares no project with `projects`.

Probes: one cases file, run in workerd through `tools/workers-test` from the scratchpad (`/tmp/claude-0/s/828311530157/scratchpad/probe/probe.cases.ts`). It is not in the package. Each finding below names the probe that shows it. The harness needed no extension.

Severities: **defect** means the behaviour breaks a canon entry or a contract promise. **gap** means something is missing or tested weakly, or the contract is silent or inconsistent where the canon speaks. **standard** means a departure from the coding, commenting, test or words-as-codes standards.

## Findings

### V1: defect. A concurrent enrollment can set another member's password
`src/members.ts:302-307` (`enroll`); the same pattern is at `src/members.ts:340-343` (`claim`).

What is wrong: whether the handle is free is checked before `await auth.secrets.keep(...)`, and checked again only after the password is kept. Two enrollments that choose the same handle can both pass the first check. Both then keep a password for that handle, and the seam's contract says `keep` replaces "any kept for a handle no member holds". One enrollment writes the member. The other is refused `handle_taken`, but the password it kept is already the member's.

Evidence (probe "enroll race"): the stand-in `keep` yields for 5 ms. Two enrollments run concurrently with different invitations, both choosing `bob`. The first is accepted, and `bob`'s cover is `c1`, the first invitation's. The second is refused `handle_taken`. Yet the password kept for `bob` is the second caller's (`attacker-password`). A real seam that hashes with `crypto.subtle` yields the same way, so another request can interleave inside the Durable Object.

Source broken: 6ztvcj (the member chooses their password), a6c3f3, and the contract's `enroll` and `claim` ("has the password kept … nothing is written" on refusal). The fix is to hold the handle before `keep` is called, or to have the seam refuse a handle that is pending.

### V2: defect. A removal vote cast by a former administrator still counts
`src/administrators.ts:118-119` (`openVotes`), `:171-174`, `:183-195` (`stepDown`).

What is wrong: the votes counted are every open vote against the target, whoever cast them. A voter who has stepped down or been removed still counts. `stepDown` and a carried removal close only the votes against the member, not the votes the member cast.

Evidence (probe "stale admin removal vote counts"): five administrators: fay, a1, a2, a3 and a4. a1 and a2 vote to remove a4 (2 of the 3 needed). a1 steps down, leaving four administrators, with 3 needed. a3 votes, and a4 is removed (`votes 3, needed 3, removed true`). Only two current administrators, a2 and a3, voted.

Source broken: 6gpj97 ("a majority of all administrators"), bge0y3 (built against capture), xnd1m9 (the recorded deciders include a non-administrator).

### V3: defect. A vote to remove an owner, cast by a former owner, still counts
`src/participation.ts:244-253` (`voteOwnerRemoval`); `clearVotes` at `:23-24` runs only on removal from the project and on leaving.

What is wrong: when an owner loses ownership by vote, the votes they cast against other owners stay and are counted.

Evidence (probe "stale owner removal vote counts"): four owners, o1 to o4. o1 votes to remove o4. o2, o3 and o4 then remove o1's ownership. Three owners remain, with 2 needed. o2 votes against o4, and o4 is removed. Only one current owner voted.

Source broken: bwh1tx ("a majority of all owners"), nf5aww (the recorded deciders include a non-owner).

### V4: defect. An addition fully endorsed by the current administrators never carries
`src/administrators.ts:76-79` (`carry` runs only inside an endorsement or a proposal), `:133-134`, `:183-195`.

What is wrong: the carry is attempted only when someone endorses. Suppose every administrator who must still endorse leaves the set: they step down, or are removed. The remaining administrators have all endorsed. Each new endorsement is refused `already_endorsed`, so nothing carries the addition.

Evidence (probe "stuck addition 2"): fay and a1 are administrators. fay endorses xx, so a1 is outstanding. a1 steps down. fay endorses again and is refused `already_endorsed`, and xx is not an administrator. The addition stays open with no administrator outstanding, and only the operator's `proposeAdministrator` could still carry it.

Source broken: xr00fe (once every existing administrator has endorsed, the addition is made), y7tt9b (the standing would say nobody must still act, and nothing happens at the boundary), and the contract's `endorseAdministrator` and `AdditionStanding`.

### V5: defect. An invited member reads the project's history, which names its participants
`src/projects.ts:280` (`projectHistory`: any position other than `uninvited` gets every entry).

What is wrong: a member who is invited and has not joined receives every history entry. That includes participant removals and ownership changes, each naming a participant.

Evidence (probe "invited member reads history naming participants"): bea is invited only, and reads `[{"kind":"participant_removed","member":"cy",…,"comment":"bye"}]`. The package's own case `participation.cases.ts:110` has cy, who is only invited, read the removal of bea.

Source broken: 7cvd5p (the skeleton excludes the project's participant list), a1sssq (an invited member has view rights over the skeleton only), and the contract's `participants`, which refuses an invited member `not_joined`. r8gy5z ("every participant of the project can read them") has to be read as meaning joined participants, or the two entries conflict. If the conflict is real, raise it as a question.

### V6: defect. An assistant reports "joined" where its member is not joined
`src/projects.ts:93-107` (`standingFromSight`, `:100-101`).

What is wrong: for a caller that is not a session, the position is read from the sight. Every project in `projects` is reported as `joined`. An administrator's or the founder's sight holds every discoverable project, so an assistant acting for one reports `joined` in projects the member takes no part in. It also reports `joined`, not `owner`, for projects the member owns.

Evidence (probe "assistant of admin standing"): `ai:fay` gets `position: "joined"` on a discoverable project fay is not in, while `session:fay` gets `uninvited`. `ai:ann` gets `joined` on a project ann owns. The case at `projects.cases.ts:286` asserts the second.

Source broken: the contract's `projectStanding` ("answers the caller's standing in it"), xchknf, 9vkpjy (every package acts on this position), 86wenk (an AI credential sees no more than the one it acts for: here it is told more).

### V7: defect. An administrator invited to a discoverable project cannot read its participants
`src/projects.ts:264` (`participants` refuses `invited` before asking `inFull`).

Evidence (probe "admin invited to discoverable project"): before fay is invited, `participants` answers the list. After ann invites fay, the same read is refused `not_joined`. An administrator who is invited to a hidden project is likewise refused its owners.

Source broken: cpep47 (administrators and the founder see every discoverable project in full, with its participant lists), nvzqqy, and the contract's `participants` ("or to an administrator who sees it in full").

### V8: defect. An administrator sees a hidden project's lifecycle state
`src/projects.ts:245-252` (`shown` is true for an administrator or the founder in any project).

Evidence (probe "assistant of admin standing"): `session:fay` on a hidden project she was not added to gets `sight: "hidden", active: true`.

Source broken: nvzqqy (of a hidden project, an administrator sees only its existence, its name and its owners). d75pvm allows the sight setting but not the lifecycle state.

### V9: defect. A participant of a hidden project asking to join it is told it does not exist
`src/participation.ts:73` (`asking`: a hidden project is `project_absent` before the position is asked).

Evidence (probe "participant of hidden asks to join"): bea, joined to a hidden project, calls `requestToJoin` and is refused `project_absent`.

Source broken: the contract's `ProjectAbsent` ("names nothing, or names a project the caller cannot see"), 4f53bk (a refusal about position goes to whoever can see the project; here it should be `already_participant`).

### V10: gap. What makes "a member's own hidden project" is guessed from its shape
`src/participation.ts:46-50` (`ownHidden`: hidden, one owner, no other participant).

What is wrong: neither the contract nor the code records a project as a member's own. The shape test both over-protects and under-protects. A shared hidden project whose other participants have left can never be rescued. A member's own project with one invitee can be rescued. The old project roster kept an explicit "own" scope.

Evidence (probe "hidden projectStanding … rescue"): ann's hidden project with bea invited and not joined is rescued after ann is deactivated.

Source: wg6fqw, wpe044. The contract should say what makes a project a member's own; raise this as a flaw on the contract.

### V11: gap. No administrator can list invitations, so a website invitation cannot be withdrawn
`contract.ts:89` (`InvitationId`: "as administrators list and withdraw invitations") and `src/members.ts:270-282`.

What is wrong: no op lists invitations. A website or join-link invitation's id is answered only to the stranger who asked for it, so no administrator ever learns it, and `withdrawInvitation` cannot reach it. Unused invitations made by the key or the link are listed nowhere. The roster shows only those that were used.

Source: xegkes ("an unused one can be withdrawn"), dbway1 ("every invitation or join made by the website key or the join link is listed for the administrators"). This is a contract flaw.

### V12: gap. Creating a website key silently revokes the previous one, and none can be withdrawn
`src/doors.ts:31` and `:87-93` (`replaceDoor` switches off every live website key).

Evidence (probe "second website key"): after a second key is created, the first is refused `issued_key_unusable`. The case at `administrators.cases.ts:289` asserts this, but `createWebsiteKey`'s doc comment does not promise it. No op withdraws a website key, although `IssuedKeyUnusable` names "withdrawn".

Source: waw3dw, and the contract's `createWebsiteKey` and `IssuedKeyUnusable`. Settle it in the contract: one key or several, and how a key is withdrawn.

### V13: gap. A key or link outlives the administrator who issued it, and its invitations are attributed to them
`src/doors.ts:56-67`.

Evidence (probe "door of removed admin still invites"): a1 creates a website key and steps down. The key still invites, and each invitation is recorded as made by a1.

Source: rykj8f, dbway1, z6c0h1. The canon and the contract are silent on whether a removal, a step-down or a deactivation ends the doors the person issued. Raise it as a question.

### V14: gap. A request to leave is recorded and never readable
`src/participation.ts:143-160` (`askToLeave` writes `leave_comment` and `leave_at`); no op reads them.

Source: kt2a2j (a joined member asks to leave with a short comment). Owners have no way to see the request or the comment. Of what the contract offers, only `participants` or `projectHistory` could carry it, and neither does.

### V15: gap. An owner's addition records no reason
`src/participation.ts:212` (`reason: null`), and the contract's `agreeOwner`, which takes no reason.

Source: nf5aww ("ownership changes are recorded with the deciding owners and a reason"). This is a contract flaw.

### V16: gap. Closing and reopening a project is not recorded as an act
`src/projects.ts:197-231`.

What is wrong: `deactivateProject` flips `active` and stores the caller's reason. It records no "abandoned" reason and adds no history entry. `reactivateProject` leaves `closed_by`, `closed_at` and `closed_reason` stale and records nothing. The contract's `ProjectHistoryEntry` has no lifecycle kind.

Source: c8ww8a ("the project's own closed state with the reason 'abandoned', not a second switch"), tg3dnr (closing is the owner's recorded act, preserved and reversible).

### V17: gap. `enroll`, `claim` and the two door ops write record state from the stranger's class
`src/handles.ts:36-50` and `:181-196`; `kernel/ops` `declareOp`: "An op whose class list names the stranger's … class takes no value from that caller that becomes record state".

What is wrong: item 229 settles this for the website key and the join link. Nothing settles it for `enroll` and `claim`, which write a member, a handle and a cover from a caller with no credential. The two contracts disagree, and ops' own fence cannot see it. Raise this as a flaw notice on ops' or authority's contract.

### V18: gap. The founder cannot hold the handle reserved for the founder
`src/values.ts:27-30` (`parseHandle` refuses `admin` to everyone), and the contract's `claim`, which lists `HandleReserved`.

Source: 7xvwe8 ("the id `admin` is reserved for the founder and is refused to any member"). The contract and the code read "reserved for" as "refused to all". Settle it with a question.

### V19: gap. Tests are weak where the defects above live
- `projects.cases.ts:231-238` proves that an invited member reads history only on a project with no history (`[]`). It cannot catch V5. `participation.cases.ts:110` asserts the leaking behaviour.
- `projects.cases.ts:286` asserts `ai:ann` → `joined` for an owner, and no case covers an assistant acting for an administrator (V6).
- No case votes after the set of administrators or owners changes (V2, V3, V4).
- No case runs two acts concurrently across the seam's `await` (V1).
- No case covers an administrator who is invited but not joined (V7), or a participant asking to join a hidden project (V9).

Source: 2nzkzj, gjgwft.

### V20: standard. Comments restate the canon
`src/administrators.ts:172`, `src/participation.ts:232`, `src/sight.ts:13-14`, and the doc comment of `capabilitiesOf` at `src/authority.ts:70`. Each restates the entry it cites (6gpj97, bwh1tx, ckmj2n and cpep47, ghzhnq).

Source: 7e3qd3, 253mer.

### V21: standard. Double casts through `unknown`
`src/start.ts:43` (`auth as unknown as AuthorityRoot`) and `src/declare.ts:39` (`… as unknown as OpSpec<A, C, N, "one">`). The first could be avoided by a brand factory in `authority.ts`. The second erases the check that an authored op carries its weight, which ops now throws on (notice `n7cy3ac4b`).

Source: z4kz1j, and rzqj80 in spirit (no cast around a handle).

### V22: standard. A test proves a private helper
`test/values.test.ts:20-25` tests `nameKey` from `src/values.ts`. The comparison is already proved through the contract by `projects.cases.ts:69` (a name a member could not tell apart is taken).

Source: 2nzkzj.
