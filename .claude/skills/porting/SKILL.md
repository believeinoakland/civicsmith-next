---
name: porting
description: Porting one module of the old Civicsmith (neobobkrause/civicsmith-copy, read-only) into its package in this repository. Temporary: removed when the port ends. Use whenever a session brings old code or tests across.
---
# Porting a module

Use with the `building` skill. This adds only what porting needs.

## Where it goes
The harvest map §4 row gives the module's target package, its mode and its wave. The port runs by dependency level, from the bottom: level 0 depends on nothing in its own tier, each next level only on those below it. All packages of one level may be ported at once. A module whose package's contract is not written waits for it.

A level starts only when no notice is open on a package below it and their tests pass. A module that needs a change in a lower level (a missing or flawed contract item) raises a notice on that package and waits for it; the rest of the level goes on.

## Reading the old code
- Read the old module and its tests. Porting is the one place where reading earlier code is the method.
- The old canon is obsolete. The requirements are the canon entries the package implements. Where the old code does something the canon says otherwise, the canon wins.
- The old code and its tests hold lessons in design and UX: edge cases, failures, how a screen behaves. When unsure how to proceed, in any mode, look at how they did it. The canon decides what. A product choice the old code makes and the canon does not is a question on the entry, recommending the old behaviour where it looks right. Check anything borrowed against the entries it touches: the old code also holds decisions that were later reversed.
- `canon from <old id>` finds the entries recorded as coming from an old requirement or ruling.

## By mode
- **LIFT:** move it nearly as is, behind the contract.
- **RESHAPE:** keep the behaviour and most of the code. Redraw the boundary: narrow contract, no foreign SQL, register instead of being enumerated.
- **REDESIGN:** write the contract fresh. Use the old code as reference.
- **REBUILD:** build fresh from the canon. Run the old tests as an oracle where they apply.

## The old tests
- Triage each one: keep it if it proves behaviour seen through the contract; drop it if it tests internals that do not port or old process.
- They passed on the old code when they merged there: run one on it only if the ported test fails here and the cause is unclear.
- Never weaken an assertion to make a port pass.

## Never brought
Old comments (recomment to the standard), old ids in code, process history, the word-list import, foreign SQL, `TODO`s.
