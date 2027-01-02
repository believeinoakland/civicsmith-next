# S, part 1: what tells joined from only read (for the pull request's description)

Packages: kernel/ops, kernel/authority, kernel/provenance. Branch claude/sm-b34-limits, on 1418 (20fa37ccef).

**What it does**
- A sight says which of its projects are only read (`Sight.readsOnly`, absent where none is). `joinedOf` gives the projects by which a limit in confidence opens; `sightWithin` makes a narrower sight without losing `readsOnly` or `keptAway`. Admission copies and freezes the list, and throws where it names a project not seen, or stands beside "all".
- Administrators and the founder are given `readsOnly` for each open project that they haven't joined. It goes as they join, and is back with the first call after they are out.
- Provenance's rows about a document limited to projects, and word of a confidential removal, open to who has joined one of those projects, and no longer by custody alone.
- `recordReceipt` says that a record a member made or got in person waits for its authority too, with no task made.
- `CallerRun.of` (member, project or team): whose AI a run's is. Nobody fills it.

**Rulings**
1. `readsOnly` is optional, and absent means none. *Tradeoff:* a sight copied by hand that drops it reads as joined, as today; `sightWithin` is there for that, and the contract says so. Required would change 155 test files and still let cast copies pass.
2. A sight that breaks the promise throws, and isn't mended in silence. *Tradeoff:* a defect of the producer stops every call of that member.
3. By its sight alone (a caller with no session of its own) a project that is only read is "uninvited". *Tradeoff:* an administrator who is invited as well is told "uninvited" too there, since the sight leaves an invitation out where the project is seen; in their own session they are told "invited", as before.
4. An assistant's position stays as it is, by its sight (`readers.ts`, `marks.ts`): its sight never has `readsOnly` today. Left to T, which has to ask the run's own project.
5. `sightWithin` of a sight of every project holds the projects named, as joined. *Tradeoff:* whoever narrows the scheduler's sight reads as those projects' members do, which is what its callers ask.
6. `CallerRun.of` stands there unfilled until T. *Tradeoff:* one unused field, for the suites above ops run once less.

**Who learns or loses something**
- Nobody learns anything new.
- Administrators and the founder lose, in an open project that they haven't joined, what provenance keeps of a paper limited to it that the record holds no more, and word that its bytes were removed in confidence. With part 2 they lose the paper itself.
- Where nothing is only read, every answer is as before: `joinedOf` gives the very list of the sight.

**Folds (item 1408)**
- `cpep47`: with part 2, "in full, but for what is limited in confidence to a project that they haven't joined". Owes: none once all of S is in. Not before part 2.
- `72kdx3`: who sees a limited paper: members of the projects named, administrators not besides. Done by parts 1 and 2 together. Owes: none.
- `xchknf`: the administrator's row, "but for its limited papers": with part 2; the rest waits for T.
- `86wenk` (fold 3): nothing of it is done; only the field stands.
- Notices, read against the code: `nbazc03t2` and `nms45spe3` close. Provenance goes on writing the row of every undetermined authority, and the inbox makes no task of one whose receipt came `in_person` (`isOwnRecord`, ui/feed tasks.ts); the comment of `recordReceipt` now says so, and what was handed on, sent or downloaded is still asked about. `nbdjf6v51`: see part 2.
- Who must act is stated in docs/engineering/slices/port/owed/b34-sight-limits.md.
