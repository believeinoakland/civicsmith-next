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

## Fixes

From the blind verification (`below2-notice-verify.md`): ten findings, all real, all fixed. The package's tests ran once after the fixes: 41 pass, and type check and biome are clean. This section replaces decisions 3 and 10 above where they differ.

- **V1, fixed.** A project out of the caller's sight is now refused wherever an item names one: subject, instance, case, addressee, basis, or what an act is on. One exception is stated beside the skeleton's: an administrator may be told of a hidden project by an item about that project alone, since they see its existence, name and owners (`nvzqqy`).
- **V2, fixed.** A Status item with no door and no option is withheld. Any act counts, a look included, because which Status items earn a place is still open (`z67wfz`).
- **V3, fixed.** `judgeSetAside` counts members, not entries, so one member named twice is still told alone.
- **V4, fixed.** The caller passes how long it will wait, as a promise. A producer that has not answered by then is named `item_producer_unanswered`, and the others are answered. A producer that blocks the thread cannot be bounded this way.
- **V5, fixed.** A to-do's resolving act, on the kind or on the item, must admit a member's session and no other class.
- **V6, fixed.** Where an op declares its kind of object, the act must be on a thing of that kind, for a door, an option or the kind's own act. An op that declares none may still be given a thing, since most ops today declare none and take an id.
- **V7, fixed in words.** `null` means the thing has no title. An item whose title the caller may not see is left out. There is no third value, because it would tell the caller that something is hidden. Nothing at run time changed, so there is no new test.
- **V8, fixed.** `classesRead` says how far each class is read from all the readings made so far. The four values are defined so that exactly one holds: failed, then no producer, then more, then read. "No producer" can still stand beside more to read, which the producer's own row shows; tests cover both mixtures.
- **V9, fixed.** Holes in a list and values that are no plain object are refused. A key's length is counted in Unicode code points. The contract now states the rule on blank keys and on a producer's refusal code.
- **V10, fixed.** The test that proved its own stub is removed. The tests of V1 cover what the package itself does for `2bsz3c`; leaving out other unseen things is each producer's to test.

**Contract changes.** No package uses this contract yet, so nobody has to change.

- `readItems` and `readItemsAfter` take one more argument, last: `ItemsPatience` (V4).
- New: `ItemsPatience`, `ItemProducerUnanswered` (added to `ItemsFailure`) and `classesRead` (V4, V8).
- Promises reworded, types unchanged: `ResolvingActClosed`, `ItemRef`, `ItemSubject`, `ItemAct`, `Item`, `ReadItem`, `ItemsNonconforming`, the four values of `ClassReading`, `ItemsReading` (V1, V2, V5 to V9).

**For the slices.** An op that also admits the operator's class, such as authority's `inviteMember` or `deactivateMember`, cannot resolve a to-do; it can still be an option on one.
