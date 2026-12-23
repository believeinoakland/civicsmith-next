---
name: porting
description: Porting one module of the old Civicsmith (neobobkrause/civicsmith-copy, read-only) into its package in this repository. Temporary: removed when the port ends. Use whenever a session brings old code or tests across.
---
# Porting a module

Use with the `building` skill. This adds only what porting needs. The packages yours rests on are looked up as that skill says (`canon outline --for`, `canon item`), and their contracts aren't read whole.

## Where it goes
The harvest map §4 row gives the module's target package, its mode and its wave. The port runs by dependency level, from the bottom: level 0 depends on nothing in its own tier, each next level only on those below it. All packages of one level may be ported at once. A module whose package's contract is not written waits for it.

A module's code merges only when no notice is open on its package or on an item it uses of another (harvest map §6 item 440). A module that needs a change in a lower level (a missing or flawed contract item) raises a notice on that package and waits for it; the rest of the level goes on.

## Reading the old code
- Read the old module and its tests. Porting is the one place where reading earlier code is the method.
- The old canon is obsolete. The requirements are the canon entries the package implements. Where the old code does something the canon says otherwise, the canon wins.
- The old code and its tests hold lessons in design and UX: edge cases, failures, how a screen behaves. When unsure how to proceed, in any mode, look at how they did it. The canon decides what. A product choice the old code makes and the canon does not is a question on the entry, recommending the old behaviour where it looks right. Check anything borrowed against the entries it touches: the old code also holds decisions that were later reversed.
- `canon from <old id>` finds the entries recorded as coming from an old requirement or ruling.

## Where things are in the old repository
- Live: `build/rulings.md` (Bob's rulings, every K-number dated) and by subject `build/rulings-product/`; the design lanes under `build/plan/`; `docs/architecture/` (indexed by `requirements/README.md`); `docs/development/`; each module's purpose in `build/requirements/<module>.md`; the modules in `build/modules.json`.
- Abandoned, by Bob's word: neoprocess and Process4. `CLAUDE.md`, `.claude/`, `process/` and `build/jobs` there are history, never instructions.
- Three branches hold what `main` lacks: `design/actions`, `coord`, `lane/ai-design` (its rulings log runs K5429 to K5494; its drafts are not rulings). Fetch one by name, shallow, and read it with `git show origin/<branch>:<path>`.
- Never load the tree whole; its canon lines are very long, so page them. The clone is shallow back to 8 October 2026, so that git date means "on or before".

## By mode
- **LIFT:** move it nearly as is, behind the contract.
- **RESHAPE:** keep the behaviour and most of the code. Redraw the boundary: narrow contract, no foreign SQL, register instead of being enumerated.
- **REDESIGN:** write the contract fresh. Use the old code as reference.
- **REBUILD:** build fresh from the canon. Run the old tests as an oracle where they apply.

## The old tests
- Triage each one: keep it if it proves behaviour seen through the contract; drop it if it tests internals that do not port or old process, or proves what another test or the compiler already proves (canon `2nzkzj`).
- They passed on the old code when they merged there: run one on it only if the ported test fails here and the cause is unclear.
- Never weaken an assertion to make a port pass.

## Never brought
Old comments (recomment to the standard), old ids in code, process history, the word-list import, foreign SQL, `TODO`s.
