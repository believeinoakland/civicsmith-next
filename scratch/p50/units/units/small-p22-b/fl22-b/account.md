# fl22-b: account (26 December 2026)

Done: branch claude/sm-22-b in /home/user/sm-22-b, committed, not pushed, no pull request. It starts from claude/dt-1 (e62b4b4f7), with origin/main merged once (at 866) and bc48dffa8 cherry-picked, since neither main nor origin/claude/six-determinations had it. What this unit changed: `git log --first-parent --no-merges e62b4b4f7..HEAD`.
Checks: `pnpm check` passed on slice/determinations, slice/import, slice/import-keeping, substrate/norm-binding and edge/words. In slice/import-arrivals the test files that hold the feed's answers passed (checking, docket, import-arrivals). app/plane, slice/success-records and slice/reevaluation were type-checked only: their tests were not run. Biome is clean on the changed folders. `canon merged --dry-run` raises no contract notice.
The merge conflicts (app/plane, edge/words, tools/world-stances) were settled as the local, unpushed claude/six-determinations settles them (2eca47d6a, read only), with success-records' entries added.

## What was done
- (a) `n0cd7hk4d`: slice/import-keeping tells `publisher_said` where the kept words on the publisher's identity or stake became others, with every edition held then. slice/import writes one feed entry for each (`findings: null`), nothing in the history. Expunged words (`keepUnsaid`) were told to nobody; they are told the same way.
- (b) `nehfdky7q`: `BindingChanged.body`, read from the fact's row, no table changed. New `bindingTurnsOn(bindings, ctx, norm, isBody)`: for the norm and each that incorporates it, however far, the laws that impose it on the body and the events of the body's adoptions. slice/determinations asks it in place of its own work, and leaves out what bound another office.
- The like of the flaw, mended: a breach by a norm that a law imposes read live again after the law went out of force and back; two adoptions by other offices left a breach undetermined.
- (c) `officeActsMark` is in `markOf`, and in the pin of a norm (`NormPin.office`).
- (d) dt-1.md's "Owed by others" is gone, with its tradeoff on another office and the sentences on "what is told beneath". New page: docs/engineering/slices/port/owed/fl22-b.md.

## STILL OPEN: a fault caused beneath, for whoever lands this
`n3bnaecag`, a flaw notice raised today on `officeActsMark` (substrate/organisations, a package this unit may not change). The mark also changes at the first confirmation of a seeded or named office, by which nothing reads otherwise, and nothing read at once tells that from corrected-and-confirmed-again. So once an administrator first confirms an office, each breach determined before then reads undetermined until a member looks again, and what rests on it waits. That goes against the head's rule ("changed more than once"). I took this side because the other would let a round trip pass unseen, which the task forbids. Read in the contract, shown by no test. By BUILDERS.md rule 6 it should be mended before this lands: a mark that changes only where the reading does, then used in `officeRead` (src/standing.ts) and `markOf`.

## Contract changes, with their users ("Must act": none for all)
- substrate/norm-binding: `BindingChanged` (+`body`), `bindingTurnsOn`, `BindingTurnsOn` (new). Used by slice/determinations; ui/subjects and edge/words name `BindingChanged`.
- slice/import-keeping: `ImportsHeldChange` (+`publisher_said`), comments of `keepSaid` and `forgetSaid`. Used by slice/import, slice/import-arrivals.
- slice/import: `ImportChange` (+`publisher_said`), comment of `startImport`. Read by slice/reevaluation, which looks again and finds no cause; and by slice/case-checks (on its branch), where a held case stating a finding of the edition becomes void (`acceptance_lapsed`), as 4v8k5m wants.
- slice/determinations: the head's rule on standing and the comment of `DeterminationMark`, in words alone.
- Bytes: determinations 89,985; import 63,139; import-keeping 83,259; norm-binding 38,515.

## Notices
Met, to close with the pull request's number: `n0cd7hk4d`, `nehfdky7q`. Raised: `n3bnaecag`.

## Technical decisions, with their tradeoffs
1. `bindingTurnsOn` takes the call's context and keeps the head's rule on sight, where the task said "applying no sight": a relation of substrate/norms is read by a context alone. slice/determinations gives the one that sees the whole record. Tradeoff: another user must know to do so; its comment says it.
2. It answers norm by norm, not in one list, so that a breach counts only the norms its answers name. Tradeoff: a law that also imposes a norm the office adopted anyway counts for that breach.
3. An edition of which `publisher_said` is told counts as moved since a member read it, as `EditionMoved` promises of what the pages brought. The task didn't ask for it. Tradeoff: an acceptance under way is asked for once more.
4. `since`, the day a stake was declared, is part of the words compared. Tradeoff: a page that restates only that day tells.
5. The consumer of slice/determinations doesn't wake a round for `publisher_said`, since no finding falls by it.
6. For the stake's test: tools/world-stances exports `keepingImportsOf`, and slice/determinations' tests take tools/world-imported and slice/case-judging as dev dependencies (package.json, lockfile, turbo.json) and a helper, test/workers/theirs.ts. Tradeoff: a change of tools/world-imported reruns these tests. slice/import's test world now gives a declared stake one fixed day.

## Also seen
Since bn-2, substrate/time tells of an event put off and set back by the feed of dates, so counting it by `offsOf` is a second way to the same thing. It counts nothing twice, and was left.

## Possible questions for Bob
None.
