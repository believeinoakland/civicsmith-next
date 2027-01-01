# Update notices: design

20 December 2026. This builds what Bob has ruled:
- notices kept in the canon database and shown in the viewer (item 140);
- one builder per package, all of the package's open notices in one change, a lower tier's notices before those they cause above it, a flaw raised as a notice, a notice carrying its own diff (item 199);
- every tier stable before the next, so notices exist before the port (item 200); since 23 December a unit is held only by the notices on its own packages and on the items it uses of others (item 440);
- notices for entries a merge newly cites, with no halt of the merge (items 184, 191);
- a contract notice only to the packages that the change's author says must act (item 469, 24 December 2026);
- a requirement notice only to the packages that the change's author names (item 1408, 1 January 2027).

`INDEXING-RESEARCH.md` §5 gives the triggers.

The work comes in two parts:
- **Part 1 (built 20 December 2026):** notices in the canon Worker and the `canon` command.
- **Part 2 (built 21 December 2026):** the extraction that fills the citation and uses indexes from TypeScript packages (items 135, 138, 139, 190), with the merge-time check of item 184. It was built with the first tier's layout. See "Part 2: what was built" below.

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
| `detail` | for a flaw or a contract change: the evidence or the item's before and after, as given; for a requirement: what the change's author asks of the package |
| `state` | `open`, `taken`, `done`, with who took it, when, and the pull request that closed it |
| `sender` | who raised it: the package that reported the flaw or changed the contract, or the change that raised a requirement notice; NULL where not known |

**One open notice per package and subject.** A further change to the same subject while the notice is open is added to its `sources`, not raised again. The diff then spans everything since `since`, so it reflects the whole of the work (Bob, item 199).

## When a notice is raised

**By a fold**, as soon as the change is applied (an approved Foundation change included, and a back-out), to the packages that its author names (item 1408). Bob: "If whoever lands a change already knows which packages it covers, then why aren't they just producing notices for the packages it knows the change covers?" The fold's `owes` gives, for each entry, the packages that still have to act, each with a sentence, or an empty list; a fold that leaves one out is refused, with the places to look at (`tools/canon/README.md`, "Update notices"). Those it then doesn't name are kept with the change, in its `ops`. The packages concerned, which the refusal lists, are:
- those whose code or tests cite the entry (the citation table);
- those that `implement` the entry or any group above it.

**Only packages that exist.** A package is listed once it has code, that is once CI has published at least one citation in its code or tests, or one use of another package, for it. The key list in its `CLAUDE.md` does not count: it is there from the scaffold. Before that, its builder reads its entries whole when it builds it, and item 184's check at its first merge catches anything that changed while it was being written. Until item 1408 every package concerned got a notice, asked something or not.

What the author must speak of:
- an entry added under a group a package implements;
- a change to an entry's body, why, standing or kind;
- an entry retired;
- an `implements` link added or removed;
- an entry moved.

What not:
- a title-only edit, because a retitled citation is rewritten lazily, with the package's next change (items 181, 190);
- source rows;
- links other than `implements`, and a change of position alone.

**By a session**, with `canon notice <package> <subject> <file> --kind flaw|contract`. The file holds the evidence, or the contract item's before and after. A `contract` notice names the user packages; `canon uses <package>` lists them.

**By CI after a merge** (part 2, below). This covers entries the merge newly cites that changed after its branch left `main` (item 184), and contract items the merge changed (to the packages its author says must act).

## What a builder reads

`canon notices <package>` lists the open notices. For each `requirement` notice it shows:
- the entry as it was before `since`, and as it is now, field by field. A new entry is given whole;
- the change ids that touched it, with their reasons;
- the citing sites in this package: path and declaration.

`canon notices` with no package lists every package that has open notices, with counts, so a coordinator can take them lowest tier first. The tier is the package entry's `tier` property.

`canon notices <package> --take` marks them taken by the session. `canon notices-done <ids> --by <pr>` closes them.

## In the viewer

A Notices tab beside Questions shows every notice, grouped by state, kind, receiver, sender or day, each group collapsible and loaded only when opened, with a filter by package (Bob, 21 December 2026; `tools/canon/README.md`). Each notice says in plain words what happened and what is owed, with its diff. A notice's `sender` (migration `0003-notice-sender.sql`) is the package whose report or contract change raised it, or the change that raised a requirement notice. Bob reads them. He does not act on them.

## Part 2: what was built

**The extraction** (`tools/canon/cli/extract.mjs`, item 138). It reads each TypeScript file under `packages/` with the TypeScript compiler's parser. It does not type-check. It finds two things.

Citations, in the one form `// canon:key — Title` (canon `n51h7f`). A citation is a line comment alone on its line. For each it records:
- the key and the title as written;
- the package, the path and the line;
- the declaration it attaches to (item 135).

The declaration is the nearest enclosing one that a reader would name: a top-level function, type, class or constant, a member of a class or interface, or a property of a top-level object, such as an op. Locals inside a body are not declarations here, so a citation above a statement in a function belongs to the function. A citation in a test belongs to the test, named within its `describe` (`publishing › signs the edition`). A citation in a package's `CLAUDE.md`, between its key markers, belongs to `package`.

Uses (canon `rzqj80`). For each named import from another `@civicsmith/*` package, it records the contract item and each declaration that uses it. A namespace import counts the items read through it. An item imported and never used is recorded as `(import)`.

The extraction pins TypeScript 5.9 for the `canon` tool alone. TypeScript 7's package, which the packages use, has no in-process parser (`tools/canon/README.md`).

**The indexes in the canon.** The migration `tools/canon/migrations/0002-citations-uses.sql` adds the title and the declaration to each citation, and a `uses` table: user package, provider package, item, path, declaration.

`canon sync-cites --since <sha>` sends only the packages changed since that commit, and the Worker replaces only those (item 139). A package removed is emptied. Without `--since`, the whole index is replaced. CI does that when the tool itself changed.

**Stale titles** (item 190). `canon stale <package>` lists, in one query, the package's citations whose title as written is not the entry's current title, or whose entry is retired or missing. With `--local`, it compares this checkout's citations instead, for a branch not yet merged.

**Uses.** `canon uses <package>` lists each of the package's contract items that another package uses, with the user and its declaration.

**After a merge** (items 184, 191). On every push to `main`, CI publishes the merged packages' citations and uses, then runs `canon merged --base <before> --head <after>`. The merge is never halted. For each package the merge touched, it compares the two commits.

- *Entries newly cited.* The entries the package cites after the merge and did not cite before. A package that had no code before cites everything anew, its `CLAUDE.md`'s keys included: its builder read those entries when the branch began. For each such entry that changed in substance after the branch left `main`, the package gets a `requirement` notice, but for a change whose author looked at that package and asked nothing of it. Its sources are those changes, and its diff runs from the entry as the branch saw it. The branch left `main` where the merge commit's parents meet.
- *Contract items changed.* The items `contract.ts` exports, each with its doc comment and declaration. A line comment, a citation among them, is not part of an item, so a retitled citation is no contract change. For the items changed or removed, the packages that the author names get a `contract` notice ("Who must act", below). Its subject is the items' names with their package (`found/signatures.sign`), and its detail holds the author's words, and each item before and after. An item added has no users yet.

The rules of part 1 hold here too: only packages with code get notices, and there is one open notice per package and subject. A change or merge that a notice on the same package and subject already lists is not raised again, so a rerun of CI raises nothing new.

CI needs two repository secrets: `CANON_URL`, the canon's address, and `CANON_TOKEN`, its session key. Without them, the step says so and does nothing.

**Who must act** (item 469, built 24 December 2026). Until then every user of a changed item got a notice. One merge changed 47 items that others use and so raised 296, none of which asked for a change of code. Now the author says who must act, once, in the unit's page of what is owed, and the merge reads it from its own commits (`tools/canon/README.md`, "Who must act on a contract change").

- *Nothing stated.* The contract's own package gets one notice, whatever the number of items and users. It isn't lost, since it holds that package's next unit, and it isn't sent to everybody. No pull request is refused for it.
- *Stated wrongly.* The author may miss a package. The type checks in `ci` find most changes of shape before the merge. A promise changed only in a comment is found by whoever reads or meets it, who raises the notice then with `canon notice ... --kind contract --packages`.
- *Why the page,* and not a commit's message or the pull request's description: it can be mended by a later commit, it is read with the change, and the merge needs nothing but the repository to read it.

The command works all this out and raises the notices as a session does, so the Worker has no part in it.

## Not built

- Raising notices for the old code, which is read-only and never updated.
