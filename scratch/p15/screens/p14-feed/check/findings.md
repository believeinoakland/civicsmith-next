# ui/feed, blind check after 8ee96445 and adc11c51

A1, V10 and V4 were read first: no fault found in the three mends.

## V1 defect: a member's decision that the issuer is undetermined leaves the task open, and reopens a resolved one
packages/ui/feed/src/tasks.ts:59 (`taskOf`: ended only where `authority?.status === "determined"`); also :311 (`deal`) and :268 (`resolvedLast`).
`determine_authority` takes two outcomes, one of them `undetermined` with the other origins. Provenance's `awaitingDetermination` counts neither as awaiting a member once a member recorded it. The feed looks at the status alone.
Probe (check/probe/p.cases.ts, "undetermined by a member"): before the act 1 receipt awaits; after ann decides `undetermined`, 0 await, yet read_task says open: true. Determined by ann, then marked undetermined by bo: 0 await, read_task open: true though the history's last line is `resolved`, the item is in the feed again, and it is gone from recently_resolved and from what ann answered.
Breaks: contract `TaskShown` ("open for as long as provenance says the authority awaits a member"); k1g0x1; pzk1wd; svqks2 (undetermined is a first-class answer); 6v6y1f.

## V2 defect: a task's history tells of a hidden project
packages/ui/feed/src/tasks.ts:131 (`historyOf`), answered by inbox.ts:79 (`readTaskRun`).
`project` is withheld where the caller may not see it (`projectSeen`), but the `routed` line keeps `how: "project_citing"` (or `project_filed`) and `to`.
Probe ("hidden project told"): cy, owner of DUES, which bo can't see, gets a task because DUES cites the document and forwards it to bo. bo's read_task: project null, history `routed, to cy, how project_citing`. The words say "As an owner of a project that cites it". So bo learns that a project hidden from them cites the document, and who owns it.
Breaks: s801ga ("nothing else"), yw3b6b, gh4jxr's spirit, and the package's CLAUDE.md rule 4 ("neither a name, a count nor a hint").

## V3 defect: record_check on a check nobody has says that it is another's, naming nobody
packages/ui/feed/src/inbox.ts:57-59 (`theirs`).
Probe ("untaken check recorded"): bo, asked for the check and not having taken it, gets `task_anothers` with no items; its words are "It is with the member named here." The same for a check put aside untaken, which is `task_resolved`: the holder is judged before `ended`.
Breaks: contract `TaskAnothers` ("The task is another's to handle ...; the detail names whose it is"), `TaskResolved`; 0rc6yv (honestly unassigned, never to a phantom).

## V4 gap: anybody who sees a document may decide the authority task that is another's
packages/ui/feed/src/items.ts:159 (the door `determineAuthority`), tasks.ts:59; asserted by test/workers/tasks.cases.ts ("whoever determines the authority resolves the task for all": bo, neither holder nor administrator, decides ann's).
forward_task and put_task_aside refuse such a member `task_anothers`; determine_authority, the act that resolves the task, asks nobody whose task it is.
Breaks: xpv23x ("decided or resolved by its assignee, by anyone when it is unassigned, or by an administrator"; "a forwarded task is decided by the member it was forwarded to, not by the one before"), which the contract cites. The mend is a judge that provenance's act would ask.

## From the account
Read after the above. No further fault: none of its tradeoffs or open points lets a promise fail that is not already named here.
