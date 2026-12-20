# Update notices: design

20 December 2026. This builds what Bob has ruled:
- notices kept in the canon database and shown in the viewer (item 140);
- one builder per package, all of the package's open notices in one change, a lower tier's notices before those they cause above it, a flaw raised as a notice, a notice carrying its own diff (item 199);
- every tier stable before the next, so notices exist before the port (item 200);
- notices for entries a merge newly cites, with no halt of the merge (items 184, 191).

`INDEXING-RESEARCH.md` §5 gives the triggers.

The work comes in two parts:
- **Part 1 (now):** notices in the canon Worker and the `canon` command.
- **Part 2:** the extraction that fills the citation and uses indexes from TypeScript packages (items 135, 138, 139, 190), with the merge-time check of item 184. It needs the first packages' layout, so it is built with the first tier.

## What a notice is

One row per package and subject, stored beside the questions.

| Field | Meaning |
|---|---|
| `id` | `n` and eight characters |
| `package` | the canon key of the package entry |
| `kind` | `requirement` (an entry it implements or cites was added, changed or retired), `contract` (a provider's contract item it uses changed), `flaw` (a contract item of its own was found flawed) |
| `subject` | the entry key, or the contract item's name |
| `since` | the change id that raised it; the diff starts from the entry as it was just before that change |
| `sources` | every change, merge or report that touched the subject while the notice was open, in order |
| `detail` | for a flaw or a contract change: the evidence or the item's before and after, as given |
| `state` | `open`, `taken`, `done`, with who took it, when, and the pull request that closed it |

**One open notice per package and subject.** A further change to the same subject while the notice is open is added to its `sources`, not raised again. The diff then spans everything since `since`, so it reflects the whole of the work (Bob, item 199).

## When a notice is raised

**By a fold**, as soon as the change is applied (an approved Foundation change included, and a back-out). For each entry the change touches, the packages concerned are:
- those whose code or tests cite the entry (the citation table);
- those that `implement` the entry or any group above it.

**Only packages that exist.** A package gets notices once it has code, that is once CI has published at least one citation for it. Before that, its builder reads its entries whole when it builds it, and item 184's check at its first merge catches anything that changed while it was being written. Otherwise every fold would raise notices for some 70 packages not yet written.

What raises a notice:
- an entry added under a group a package implements;
- a change to an entry's body, why, standing or kind;
- an entry retired;
- an `implements` link added or removed;
- an entry moved into or out of a group a package implements.

What does not:
- a title-only edit, because a retitled citation is rewritten lazily, with the package's next change (items 181, 190);
- source rows;
- links other than `implements`, and a change of position alone.

**By a session**, with `canon notice <package> <subject> <file> --kind flaw|contract`. The file holds the evidence, or the contract item's before and after. A `contract` notice names the user packages. Until the uses index exists (part 2), the session names them.

**By CI after a merge** (part 2). This covers entries the merge newly cites that changed after its branch left `main` (item 184), and contract items the merge changed (to their users, from the uses index).

## What a builder reads

`canon notices <package>` lists the open notices. For each `requirement` notice it shows:
- the entry as it was before `since`, and as it is now, field by field. A new entry is given whole;
- the change ids that touched it, with their reasons;
- the citing sites in this package: path and declaration once part 2 exists, path and line until then.

`canon notices` with no package lists every package that has open notices, with counts, so a coordinator can take them lowest tier first. The tier is the package entry's `tier` property.

`canon notices <package> --take` marks them taken by the session. `canon notices-done <ids> --by <pr>` closes them.

## In the viewer

A Notices tab beside Questions lists the open notices by package, with each notice's diff. Bob reads them. He does not act on them.

## Not in this part

- The extraction and the uses index (part 2).
- Raising notices for the old code, which is read-only and never updated.
