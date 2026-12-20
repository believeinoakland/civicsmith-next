---
name: porting
description: Porting one module of the old Civicsmith (neobobkrause/civicsmith-copy, read-only) into its package in this repository. Temporary: removed when the port ends. Use whenever a session brings old code or tests across.
---
# Porting a module

Use with the `building` skill. This adds only what porting needs.

## Where it goes
The harvest map §4 row gives the module's target package, its mode and its wave. The port runs bottom tier up. A module whose package's contract is not written waits for it.

## Reading the old code
- Read the old module and its tests. Porting is the one place where reading earlier code is the method.
- The old canon is obsolete. The requirements are the canon entries the package implements. Where the old code does something the canon says otherwise, the canon wins. Where it does something the canon does not say, raise a question.
- `canon from <old id>` finds the entries recorded as coming from an old requirement or ruling.

## By mode
- **LIFT:** move it nearly as is, behind the contract.
- **RESHAPE:** keep the behaviour and most of the code. Redraw the boundary: narrow contract, no foreign SQL, register instead of being enumerated.
- **REDESIGN:** write the contract fresh. Use the old code as reference only.
- **REBUILD:** build fresh from the canon. Run the old tests as an oracle where they apply.

## The old tests
- Triage each one: keep it if it proves behaviour seen through the contract; drop it if it tests internals that do not port or old process.
- Before relying on them, show that the kept tests pass on the old code.
- Never weaken an assertion to make a port pass.

## Never brought
Old comments (recomment to the standard), old ids in code, process history, the word-list import, foreign SQL, `TODO`s.
