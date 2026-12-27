# below2-projects: verification

Read against the canon, the contract, `BELOW.md`, surveys A, C, D and G, and harvest map §6 item 310. The package's own tests were not run. Seven new probes were run in workerd; four show the behaviour in V1, V2, V3 and V5, and three found nothing wrong. The builder's report (`below2-projects-port.md`) was opened with the other files, so this check was not fully blind; every finding rests on the source named, not on that report.

Paths are under `packages/kernel/authority/`.

## Findings

### V1 (defect) A clone's marks tell its members it was forked from a counsel matter
- **Where:** `src/projects.ts:91`, `contract.ts:1204`; asserted as right in `test/workers/marks.cases.ts:119`.
- **What:** a carried mark is written with `reason: null`, which the contract says happens only "where a fork carried it". Anyone who joins the clone and calls `projectMarks` therefore learns that there is an original and that it is a counsel matter, though they cannot see it.
- **Evidence:** probe: `ann` forks a hidden counsel matter and `cal`, never in the original (`project_absent`), joins the clone. `cal` reads `[{"kind":"counsel_matter","counselMatter":true,"by":"ann",...,"reason":null}]`. No other read of the package discloses that a project is a fork (`forked_from` is written and never answered).
- **Breaks:** `8q1yq0` (a fork does not disclose the original); `forkProject`'s own promise, "discloses the original to nobody who could not see it".

### V2 (defect) What pauses in a hidden project still moves an outside administrator's answer
- **Where:** `src/pauses.ts:69`, `:76`; `src/members.ts:432`; `contract.ts:493`, `:500`.
- **What:** one sweep in a hidden project turns `withheld` from false to true, changes `seen`, and turns a deactivation that succeeded into `pauses_unseen`. The administrator so learns that the member takes part in some hidden project; where the copy has one hidden project, whose name they may see, they learn which.
- **Evidence:** probe: `fay`'s `memberPauses` of `bea`, before and after `bea` gains a sweep in a hidden project `fay` is not in: `withheld: false` then `true`, with different `seen`.
- **Breaks:** `m3nb22` ("creating or changing a hidden project leaves an outsider's answers unchanged"), `nvzqqy` (other participants only if its owners add them). It pulls against `zk9t2b` ("first shown which watches and sweeps will pause"), and no entry settles the two: put it to architecture before changing the code.

### V3 (gap) A joined member with no capability lifts the counsel mark
- **Where:** `src/marks.ts:95`, `:103`; `contract.ts:1162`.
- **What:** marking and lifting ask only that the caller has joined. A member who may not even contribute can lift a mark an owner set, which at once lets the project be made discoverable, published and used as evidence. `declareStake`, a lesser act, asks for contribute. The tests show the lift only by a member who holds contribute.
- **Evidence:** probe: `ann` (owner) marks; `dan` (no capability) lifts; accepted.
- **Breaks:** `a1sssq` ("the working rights their capabilities allow"). `k8qf1p` and survey G C3 ("set by a member with a reason") do not say who may lift. Failing closed would ask at least contribute, or an owner, to lift.

### V4 (defect) The contract still tells packages to read "joined" from sight
- **Where:** `contract.ts:322-323`, `ContributeReader`: "Whether the caller has joined a project is the call's sight, not this."
- **What:** this is the reading `BELOW.md` calls a defect and `positionReader` was added to end: an administrator's sight holds every discoverable project. The two contract items now contradict each other, and money, organisations and analysis are built from this one.
- **Evidence:** the sentence stands at HEAD beside `PositionReader`, "participation, never as sight".
- **Breaks:** `9vkpjy`, `tzr9r5`; `BELOW.md`, "Added by survey D", the defect row.

### V5 (gap) A pause that appears while the readers answer is neither shown nor answered
- **Where:** `src/pauses.ts:64-65`, `src/members.ts:430-434`.
- **What:** the two readers are awaited one after the other. After them the caller and the member are judged again, but not what pauses. A watch added while the sweeps are read is missed: the member is deactivated without it being shown, and `pauses` leaves it out.
- **Evidence:** probe: the sweep reader adds a watch as it answers; `deactivateMember` with no `seen` succeeds, where the contract gives `pauses_unseen`.
- **Breaks:** `contract.ts:715` ("what pauses has changed since") and `:720` ("answers what pauses with it"); `zk9t2b`. Reading again until two readings agree would narrow it; otherwise the contract should state the limit.

### V6 (gap) No test shows that an unreadable counsel mark reads as a counsel matter
- **Where:** `src/marks.ts:28`; `test/workers/marks.cases.ts`.
- **What:** any kept value but `no` reads as marked, the rule the readers fail closed on. The cases cover an unmarked project, a marked one and an unknown id only, so reversing the test to `=== "yes"` would pass them all.
- **Evidence:** probe: a mark kept with no value reads `true`, as it should; no case in the package does this.
- **Breaks:** `2nzkzj` (a promise of the contract is proved by a test); survey G, "unreadable reads as a counsel matter".

### V7 (gap) No test shows that the marks' acts are closed to the assistant, the operator and the scheduler
- **Where:** `test/workers/marks.cases.ts`, the case on refusals, which tries sessions and `bare:ann` only.
- **What:** the contract admits only a member's session to the three acts. The package tests `class_refused` for its other acts (`members.cases.ts:431`, `administrators.cases.ts:121`), not for these.
- **Evidence:** probe: every one of the three acts is refused to an assistant over the project, the operator, the scheduler and a stranger. The behaviour is right; only the test is missing.
- **Breaks:** `2nzkzj`; the contract's "Admitted to" promises.

### V8 (standard) Two of the three mark entries cite nothing
- **Where:** `contract.ts:1205` (`CounselMatterEntry`), `:1213` (`KindsOfWorkEntry`).
- **What:** `StakeEntry`, beside them, cites `xn8hzq`; these serve `k8qf1p` and `1fheh6` and carry no citation.
- **Breaks:** `xh1y8s`, `jjnbmj`.

## Checked and found right

- An administrator who never joined is `uninvited`; one invited to a hidden project is `invited`, fenced, and refused its marks with `not_joined`.
- The fence answers an unknown project and a hidden one alike, and closes to an assistant while what is kept from AI is unread.
- An unfilled pause slot refuses; a reader that throws or answers `null` is shown as unread.
- Nothing is kept between requests, every promise is awaited, and the clock and randomness are passed in. No old ids, `TODO`s or foreign SQL.

## Before the merge

`kernel/credentials`' test world registers no pause reader, so its cases that deactivate a member will be refused `pauses_unready`. That is another package's change (`gjgwft`); it has to land with or before this one. Read from the code, not run.
