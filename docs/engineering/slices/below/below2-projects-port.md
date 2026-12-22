# below2-projects: `kernel/authority`

Every change asked for is made. `turbo run typecheck test` for the package passes (100 passes reported: 90 cases in workerd, 22 of them new, two plain tests, and the groups that hold them); biome is clean; `kernel/credentials` and `substrate/money`, its only users, type-check. **`kernel/credentials`' tests will fail until its world registers the two pause readers** (below).

## What was done

| Item | What it does |
|---|---|
| `projectFence(root)` | `(ctx, project) => "open" \| "fenced"`: open for a project in the call's sight, or discoverable; fenced for the rest, an unknown id included. Always fenced to a caller with no credential, and to an assistant for a project kept from AI |
| `projectReader(root)` | A project's owners, and those still active; `null` for no project. Its shape fits `kernel/record`'s `ProjectReader` |
| `positionReader(root)` | The caller's position as participation: an administrator who never joined is `uninvited` |
| `projectLister(root)` | A page of every project (id, active), at most 500; refuses every class but the scheduler's |
| `custodyReader(root)`, `founderReader(root)` | Who administers and who the founder is; whether the call is the founder's own session |
| `setCounselMatter`, `declareKindsOfWork`, `declareStake`, `projectMarks` | A project's marks with their history, in one append-only table `marks` (exported, cleared by a purge) |
| `counselMatterReader(root)` | `false` only for a held, unmarked project |
| `registerPauseReader`, `memberPauses`, `deactivateMember` | Two slots, `watch` and `sweep`. A deactivation is refused `pauses_unseen` until the caller gives back what they were shown, and answers what pauses |

An unfilled slot: with either pause reader missing, `memberPauses` and `deactivateMember` refuse `pauses_unready` (tested). The keep-away slot unread fences every project to an assistant (tested).

## Tests

Added 22 cases: readers 7, marks 8, pauses 7. Old tests, by reading: from `scope-approval` and `stake-gone` kept 7 of 14 (the counsel mark, what keeps it hidden, reading it, the stake set, refused and read, its history), and `action-plans/start`'s kinds of work; dropped 7 (the `own` scope and its rescue, already `wg6fqw`'s in this package; the second approval, withdrawn by `vfprv3`; the check rows; the pure helper; two on owners gone, which `projectReader`'s `active` answers). No existing assertion was changed.

## Contract changes to existing items, and their users

| Item | Change | Users |
|---|---|---|
| `deactivateMember` | Optional argument `seen`; answers `pauses` too; codes `pauses_unready`, `pauses_unseen` | tests of `kernel/credentials` (7 case files) |
| `setProjectSight` | Code `counsel_matter_hidden` | none |
| `forkProject` | Optional argument `counselMatter`; codes `counsel_matter_hidden`, `counsel_reason_missing`; the clone of a counsel matter is one | none |
| `createProject` | Optional argument `counselMatter`; code `counsel_matter_hidden` | none |

Everything else is added. Notices taken: nc78gwx87 (`wtjztg`), nqt6y0q30 (`72kdx3`), n52rm1mm2 (`ec0aqr`), n6tb7mb4y (`kj10z9`). None is cited here or changes this package's code. They are not closed: that names the pull request.

## What other packages must change

- **`kernel/credentials`, before this merges:** in `test/workers/support.ts`, after `registerKeepAway`, `for (const kind of ["watch", "sweep"] as const) value(registerPauseReader(authority.root, kind, async () => []));`. Its cases then need no change, since nothing pauses. Not run here: another worktree's package.
- `substrate/money`, `organisations`, `analysis`: take `PositionReader` beside `ContributeReader` at start, and gate "joined" on `joined` or `owner` instead of `ctx.sight.projects` (`money/src/sets.ts` `seesProject`, `organisations/src/acts.ts` `joined`, `analysis/src/state.ts` `seesProject`, where used to act, not to read). Analysis fences what was made in a project with `projectFence`.
- The composition root: `registerProjectReader(record, projectReader(root))`, and the readers above to their users.
- `slice/following` fills the `watch` reader and `slice/operations` the `sweep` reader. Each answers ids and projects alone; the screen reads names through the slice's own op, under the caller's sight.

## Decisions (technical, under Bob's delegation)

1. **What is shown first is enforced, not only offered.** *Tradeoff:* one more value to pass, against a rule the interface alone would keep.
2. **An unreadable list does not block a deactivation once the caller is told it is unread; an unfilled slot does.** *Tradeoff:* something may pause unseen, against a departed or compromised member kept in because a slice is down.
3. **What pauses in a project the caller cannot see in full is withheld under one flag**, with no id, project or count (`nvzqqy`, `m3nb22`). The value given back covers only what was shown.
4. **A counsel matter must be hidden** (as the old code had it): custody sees every discoverable project in full (`cpep47`), and `k8qf1p` says only members see it. *Tradeoff:* an owner hides the project first.
5. **Any joined member sets the counsel mark, whatever their capabilities; lifting it needs contribute**, each with a reason (survey G C3; the lift changed under Fixes, V3). The stake needs contribute (`a1sssq`). Kinds of work are an owner's (`6cqbcc`).
6. **An administrator who has not joined does not set the stake**, though the old code let one with full sight: `9vkpjy` asks the actor's own position.
7. **The clone of a counsel matter carries the mark**, so forking is no way round it. *Tradeoff:* someone starting afresh lifts it, with a reason. The forker gives the clone's reason (Fixes, V1).
8. **An assistant finds a project kept from AI fenced even if discoverable.** *Tradeoff:* a team record made in that project is withheld from it too, the cautious reading of `c93069` with `hjk254`.
9. `projectReader`, `custodyReader` and `counselMatterReader` judge no sight, for use in the scheduler's class; their holders show the answer to nobody.

## Questions

- `zk9t2b` (technical): "Whoever removes the member is first shown which watches and sweeps will pause", yet of a hidden project an administrator sees only its existence, name and owners (`nvzqqy`). *Recommended and followed:* decision 3; the project's owners are shown each as a To-do. The entry should say so.
- `hcfewr` (technical): a publisher may open a hidden project's thinking to the team. The fence must then read that recorded choice; owed with `slice/case-signing`, as survey D says. Until then it stays fenced.
- `m9mq7p` (technical): a question asked in a member's own private matter stays there. Authority keeps whether anyone but the creator ever joined, and offers no reader of it; nobody asked for one here. *Recommend* adding one with `slice/inquiry`'s contract.
- Noted: `projectStanding` places a caller that is no member's session by its sight, as its contract says. No resolver makes an interface caller without a session, so nothing reaches the case where that would read custody as joined.

## Fixes

After the blind check (`below2-projects-verify.md`): seven fixed, one left as it is for architecture. The package's tests pass (102 reported), biome is clean, and `kernel/credentials` and `substrate/money` type-check.

| Id | Result | Why |
|---|---|---|
| V1 | Fixed | The forker gives the reason the clone is a counsel matter (`counsel_reason_missing` without one), so no mark lacks a reason. `createProject` takes the same optional reason; without that, a mark made at the instant of creation would still show a fork. The test has an outsider read a clone and a project created as a counsel matter, and finds them alike |
| V2 | Not changed | The tension is real, but `zk9t2b` is Bob's later ruling (22 December, item 310) and the code gives it the least it needs: one flag, no id, project or count. See the question below |
| V3 | Fixed | Lifting the mark needs contribute (`a1sssq`, `n87k5b`); marking, which only closes, stays open to any joined member |
| V4 | Fixed | `ContributeReader`'s comment names `PositionReader` as what answers whether the caller has joined |
| V5 | Fixed | What pauses is read twice, and a difference refuses `pauses_unseen`. A change during the second reading can still be missed, since the readers answer from outside the write; the contract says so |
| V6 | Fixed | A case with a kept mark that has no readable value |
| V7 | Fixed | The three acts are refused to the assistant (`assistant_fenced`) and to the operator, the scheduler and a stranger (`class_refused`) |
| V8 | Fixed | Both entries cite the canon |

Contract changes made here, none to an item another package's contract uses:

| Item | Change | Reason |
|---|---|---|
| `forkProject` | Optional argument `counselMatter`; code `counsel_reason_missing` | V1 |
| `createProject` | Optional argument `counselMatter`; code `counsel_matter_hidden` | V1 |
| `CounselMatterEntry.reason` | Never `null` | V1 |
| `setCounselMatter` | Code `capability_missing`, on lifting only | V3 |
| `ContributeReader`, `deactivateMember` | Comments only | V4, V5 |

**Question for architecture (V2).** When a member stands behind a sweep in a hidden project, may an administrator outside it be told that something withheld will pause?

- *Yes, as now:* they learn the member takes part in some hidden project; in a copy with a single hidden project, that names it.
- *No:* nothing leaks and the deactivation goes through, but the administrator is not told that something will pause. Only the project's owners learn of it, from the To-do.

*Recommend yes*, by recency, and that `zk9t2b` state it as an exception to `m3nb22` and `nvzqqy`.
