# `w2-authority-contracts`: the contracts of `kernel/members` and `kernel/authority`, on paper

`docs/engineering/slices/splits/contracts/kernel-members.ts` (79.6 KB with its binding, so two checkers) and `kernel-authority.ts` (74.7 KB, one: 350 bytes under what one checker reads, so anything added asks for a second). Made from the contract of `p14-feed-needs` as its commit 7d18c04f has it. No package changed. Each point under "Met" and "Owed by others" is promised on paper, and holds on `main` once the piece's code has landed.

## Met

On paper, for the units that move the code to make true:

- `kernel/authority`: "A slot by which `intake/fetch`'s `forgetMemberSignIns` is called": `registerDepartureWatcher` and `lastDepartureReader`, but **not in the same transaction** (below, `intake/fetch`).
- `kernel/authority`: "Say where a cloned project came from": `projectOrigin`.
- `kernel/authority`: "A read of whether the join link and the website key are on": `waysToJoin`.
- `kernel/authority`: "A reader of who holds the hosting account": `hostingHolder`.
- `kernel/authority`: "A list of the caller's own projects, with their names": `ownProjects`.
- `kernel/authority`: "A list of the members, by handle, for one who doesn't administer": `membersByHandle`.
- `kernel/authority`: "Tell a member whether their cover and handle are published together, and what their cover is; and since when somebody is a member": `membership`, but for the cover, which `0mywrp` keeps from them until the two are published together. Bob has said yes to showing a member their own (item 543): `memberFacts` and `ownFacts` give it to that member's own session, and nothing else changes. The paper's comments on `MemberFacts`, `memberFacts` and `ownFacts` don't say so yet.
- `slice/projects`, C3 of `projects-build.md`: `lifecycleReader`.

## Owed by others

- `intake/fetch`: `forgetMemberSignIns` joins its caller's transaction, and no transaction of `kernel/members` can be joined: that package lives in the head and fetch in the corpus, and `fxd85v` and `joinTransaction` allow one scope alone. So the watcher is told after the deactivation is committed. Fetch must offer a form that opens a transaction of its own and arms the alarm (`armAttestations`), and its consumer must destroy a browser older than the member's latest deactivation (`LastDepartureReader`), so that one who comes back before its wake doesn't keep it.
- `app/plane`, with the two pieces: `startMembers` before `startAuthority`, which takes its `asked`; `MEMBERS_PACKAGE` and `MEMBERS_READINGS` in its lists; `registerAccessItems` with a hold on items bound for `MEMBERS_PACKAGE`; the root of `kernel/members`, not authority's, for every item now declared there; `registerDepartureWatcher` filled with fetch's; `lastDepartureReader` to fetch and `lifecycleReader` to `slice/projects`; both feeds of words expunged under a hold.
- `slice/action`: whoever keeps the holds reads two feeds, `authorityWordsExpungedUnderHold` of `kernel/authority`, which always names a project, and `memberWordsExpungedUnderHold` of `kernel/members`, which names none. Each has a type of position of its own.
- `kernel/credentials`: its declaration names `AUTHORITY_PACKAGE` in `dependsOn` to read `MEMBERS_EXPOSURE`, whose owner becomes `kernel/members`: it must name `MEMBERS_PACKAGE`.
- The tests of `kernel/credentials`, `substrate/money`, `slice/ai-accounts`, `slice/restore`, `intake/file-safety`, `intake/fetch`, `intake/sources` and `intake/capture` start authority themselves: they must start `kernel/members` too, and most give authority's root to items that now take the other. Those of `slice/docket`, `slice/contradiction` and `tools/world` provide `ownFacts` with the hold of `AUTHORITY_PACKAGE`, which no longer owns it. The drawing says that these need no change; for their tests that isn't so.
- `ui/feed`: its `FeedStart` holds authority's root alone; `administratorBallotsReader` and `unconfirmedExpertiseReader` take the root of `kernel/members`.
- `ui/settings`: Members shows `waysToJoin`, and `membership` of one member; Your team shows `hostingHolder` on the card "Who controls this copy" (`2hqff5`); Your account shows `membership`; each looks a member up by `membersByHandle`. Words about a member are expunged by `expungeMemberWords`, and `expungeWords` takes no `member` any more.
- `ui/entry`: setup says, before it makes another website key or join link, whether one is on (`waysToJoin`), and keeps who holds the hosting account past the visit (`hostingHolder`).
- `ui/intake`, `ui/find`, `ui/document`, `ui/settings`: choose a project from `ownProjects`; `ui/intake` a source's readers from `membersByHandle`.
- The project screens: where a clone came from (`projectOrigin`), said only where the answer names it, and never that something is left out.
- `edge/words`: the acts `ways_to_join`, `hosting_holder`, `membership`, `members_by_handle`, `expunge_member_words`, `own_projects`, `project_origin`, and `departure_watcher_registered`, with the pieces; its codes are divided between the two packages.

## Owes

For the builder of `kernel/members`:

- `tallyOf` is that of `src/ballots.ts` (`p14-feed-needs`): authority gives it `able` from `standing(member)?.active`. It stands in this package alone.
- It and authority's passing on land in one merge, or an op would be held twice. `kernel/authority` passes on every item it has today that moved, and no new one: `expungeMemberWords`, the start and the new reads are taken from `kernel/members`.
- `MembersAsked` is today's `member`, `session`, `holds` and `administrator` of `src/authority.ts`, the roster's facts without projects, and `groundRefused` of `src/expunge.ts`.
- `expungeMemberWords` is the `member` branch of `find`, with `askHold` over the whole store. It judges in today's order: contribute, then administering. The capabilities that were set stand in the `reason` column and must stay (`p14-feed-needs` mends today's code; notice on `expungeWords`).
- Its own table of what went on under a hold has no project. Purge clears it, as today's.
- `membership`: `pairing_member`, else `pairing_administrator`, says who decided; `since` is `joined_at`. `lastDepartureReader` is `deactivated_at`. `hostingHolder` is the latest row, `waysToJoin` the live row of each kind.
- The watcher of departures is awaited after the write of `deactivateMember`, and what it throws is dropped, as `tellStake` does.

For the builder of `kernel/authority`:

- No statement of authority's reads the members' table: everything asks `MembersAsked`. `ownerlessProjectsReader`, which joins that table today, asks `standing` of each owner. Where none is active, `since` is the latest of their `deactivatedAt` and of the project's own entries `owner_left` and `owner_removed`.
- `lifecycleReader`: of a closed project, `closed_by` and `closed_at`; of an active one, its latest entry `reopened`, by `coalesce(place, write_order)`.
- `projectOrigin` judges the project as `projectMarks` does, and the original by the call's sight (`projects` or `skeleton`), never by the directory: `fsnmfh` lets a discoverable project's existence out there alone.
- `ownProjects` answers what `projectStanding` would of each, ordered by `name_key`.
- Written in both, being plumbing: `outcome.ts`, `declare.ts`, the running of statements, `nameKey` and `reasonHeld`. A ballot's tally is not: authority asks `tallyOf` of `kernel/members`.

## For the canon

- `xr1qja` reworded and `kernel/members` added: `docs/engineering/slices/splits/wave2-canon.md` of `claude/p14-wave2-canon` has the words. The papers go by them.
