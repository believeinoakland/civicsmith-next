# `kernel/notice`: what an item put before a member is

Wave 2 of `docs/engineering/slices/BELOW.md`; survey C §3.3, survey G §2.6 and C5; canon entry `srk9m5`.

## Done

- **New package `packages/kernel/notice`**, with no table. It depends on `found/civil-time` (a deadline's day), `kernel/grammar` and `kernel/ops`. Added to the root `tsconfig.json` and the lockfile.
- **A kind** (`declareItemKind`): name, stable catalog id, class (`noticed`, `to_do`, `status`), whether a project may set its items aside, the acts that resolve a to-do, whether it speaks of a public body, whether it is machine work, and the codes its items say.
- **An item**: stable key, subject, further instances, case (project, question, the installation, or none), summary and detail as codes with values, basis, door and options, when raised or why undetermined, deadline, and whom it is addressed to.
- **A producer** (`registerItemProducer`): pages of items under the caller's own sight. The reader (`readItems`, `readItemsAfter`) judges each answer and names a producer that refuses, throws or breaks the contract. The other producers are unaffected.
- **An unfilled slot never reads as "none".** Each class says `read`, `more`, `failed` or `no_producer`, and a kind bound with no producer is listed. A test shows it.
- `judgeSetAside` says whether an item may be set aside, or why not (`dn2z24`).
- **The name.** Its `CLAUDE.md` and contract say it is not a canon notice, a "working on" notice or the change feed. Its types say `Item`, never "notice".

## Tests

35 tests, all new, in plain Node: the package touches no storage and no Workers API. All pass; type check and biome are clean. While working, the items file was started once and stopped on a syntax error in the test itself; the finished package was then run once.

No old test was ported. I listed the names of the old tests in `queue`, `queue-producers` and `notice-producers` and did not read their bodies. By name, those I looked at are about one kind each, or about mutes, snoozes and the feed, which belong to the slices and `ui/feed`. The behaviour that belongs here was read from the old source and is tested anew: a kind of the wrong class, an unknown kind, a door declared or fallen back to, a producer that throws. When `ui/feed` is built, its session should triage those three folders in full.

## Contract changes and notices

The package is new, so no contract changed and nobody uses it yet. No notice was open on it. No merged package has to change now.

**What others do with it later:**
- Each slice declares its kinds and registers its producers; the composition root binds them and gives `ui/feed` the reader.
- Four substrate and kernel reads are bare feeds today: `time.overdueRaised`, `obligations.overdueNoticed`, `organisations.tieMatches`, `provenance.undeterminedRaised`. The slice that shows each wraps it in a producer; they need not change.

## Decisions (technical)

1. **A producer answers a promise**, where survey C wrote a plain answer. A project's own scope can only be asked asynchronously once scopes are separate objects (survey G §2). Tradeoff: a reading of all producers is not one instant's snapshot.
2. **An answer that breaks the contract is withheld whole**, not trimmed, as `kernel/dimension` does. Tradeoff: one bad row costs a member that producer's page; trimming would hide the defect and make the list falsely complete.
3. **The reader checks the one part of sight it can:** a project named as an item's case or addressee must be in the caller's sight, or, if they are only invited, be the item's own subject. Everything else named is the producer's to keep and test. Tradeoff: a producer that wrongly names a hidden project shows as failed, which hints that something is there; the alternative hides the defect.
4. **Catalog ids are stated by the owner** in the form `action-3`, and a clash is refused at startup. Tradeoff: two sessions can pick the same number, found only when bound together; a derived id would change when a kind or package is renamed, and members' mutes would be lost.
5. **One producer for each kind**, so a failure says exactly which kinds are missing.
6. **Addressed to one or more**, because a debt goes to a member and the owners (`e25vqf`). A to-do may be "nobody yet"; a Noticed or Status item may be "all who may see it", which the task's list did not have but a held file needs (`ms6qtr`).
7. **Added beyond the task's list:** `instances` (`yhdy2t`), the installation as a case (`zxe8k8`), and the machine-work mark (`0xnnfv`). Each would otherwise be a contract change for every slice later.
8. **Whose list an item is in** is left to `ui/feed`, since it needs a project's owners from `kernel/authority`.
9. **What a producer threw is dropped** and only a code answered, since an error can hold the record's words. Tradeoff: finding the cause takes the producer's own tests.
10. **No time limit on a producer.** One that never answers holds up the reading; the feed can ask producers one at a time with `readItemsAfter`.

## Questions

- **`s9eqwz` against `8dfj47`** (technical). `s9eqwz` says one item with a bad class or kind refuses the whole feed. `8dfj47`, reworded on 22 December, says a failure stays with the part that failed. I followed the later one. Recommendation: reword `s9eqwz` to say the producer's items are withheld and the producer named.
- **`h2ks1f`, "the scheduler and the catalog share one vocabulary"** (technical). `kernel/scheduler` names consumers and has no kinds of item. I read the rule as: scheduled work that raises an item names it by the same kind handle, so the scheduler needs no change. Recommendation: say so in the entry.
