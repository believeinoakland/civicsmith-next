The mend of a flaw found on `main` (harvest map §6 items 525, 531 and 533): `n2xa5vkyr`, on `askForWork` of `kernel/work`.

**The flaw.** A package learnt a request's id only after the member's route had been handed the request. A stop between the two left a request, and later its proposal, that the asking package had no row for. Read in the code, not run.

**What it does**
- `newRequestId(hold)`, new: draws a request's id from the kernel's randomness. The package keeps its row by the id in a transaction of its own, and then asks with the id, so no request stands without its row. As with `newProposalId`, the first id drawn closes binding and registering.
- `askForWork(…, request?)`: with an id, the route is given the request under it, and it is the id answered; without one, work draws it as before. An id not in work's form is a defect: it throws and reaches no route.
- No table, no state and no code in an answer was added.

**How it was checked**
- `pnpm check packages/kernel/work` after the last change: none failed. `pnpm typecheck` of all 175 tasks passed before that change, which altered one comment alone.
- Two new cases (the drawn id is the one the route is given and the one answered; an id of another form throws and reaches no route). The case that drawing an id closes the kernel now runs for both ids.
- `main` was merged in without a conflict; it brought documents alone, so no package was run again. The key lists are current.
- No test simulates a stop: the order that prevents the flaw is kept by the packages that ask.

**Contract changes, and who must act** (the dry run raises these three notices and no other; `docs/engineering/slices/port/owed/fe-work.md` states each)
- `newRequestId` (new) and `askForWork` (one more argument, last and optional; every call on `main` compiles unchanged):
  - `intake/interpretation`: in `askForReading`, draw the id, keep the row, then ask with it, and take the row back where asking is refused; its comments get back the promise they narrowed.
  - `slice/registers`: the same in `askForRegisters`, when wave 9 writes it.
  - `slice/plans`: the row of a run at a reply is kept by an id drawn first; whoever builds `cutShort` sees whether its request may still be `null`.
- `WorkRequestId`, `WorkHold`: comment alone. Must act: none.

**Technical decisions**, as the text of a harvest map §6 item (its number is the discussion session's to give):

> **A package draws a request's id before it asks for the work** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). For the notice `n2xa5vkyr`. (1) `kernel/work` gives a request's id by `newRequestId`, and `askForWork` takes it. The package keeps its row by the id first, asks second, and takes the row back where asking is refused, for then no route has the request. The notice recommended giving the id in the transaction that keeps the row; the id is drawn before it, which has the same effect and gives work no part in another package's transaction. *Tradeoff:* a row may stand whose request nobody has, after a throw or a stop before the row is taken back, and no proposal ever answers it; the contract says so. That was preferred to a request nobody can place. (2) An id is asked with once. Work keeps no request, so it can't tell a second use, and the contract says that too. *Tradeoff:* the asking package answers for it. (3) The argument is optional, since a package that keeps nothing by a request needs no id first. *Tradeoff:* one that keeps a row and leaves the id out has the old gap again. (4) An id of the wrong form throws before the kind is judged, so beside an unbound kind it is a defect and not `kind_not_asked`.

**Left open:** the three packages above act in jobs of their own; until each does, its own gap stays. Nothing else.

**Known faults:** none in `kernel/work`.

**For Bob:** no question.

**Notices**
- Met: `n2xa5vkyr`. It is the only one that `canon notices --below kernel/work` names.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
