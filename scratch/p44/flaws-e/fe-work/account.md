# Account: fe-work (kernel/work, flaw notice n2xa5vkyr)

State: committed on claude/fe-work as 977f22dee, from origin/main 42501561c, in /home/user/fe-work. Not pushed, no pull request. Merges no other branch and waits for none.

## The flaw, seen
`Kernel.ask` drew the id and handed the request to the member's route in one call, and `askForWork` answered the id only once the route had answered. `askRun` of intake/interpretation (origin/claude/w6-interpretation) and `askForRegisters` of slice/registers write their row after that answer, so a stop in between leaves a request without its row. Read in the code, not run. Its like in the package: none; a proposal's id and a draft's are already given before anything is kept by them.

## Done
- `newRequestId(hold)`: draws a request's id from the kernel's randomness; the first use closes binding and registering, as `newProposalId` does.
- `askForWork(…, request?)`: with an id, the request goes to the route under it and it is the id answered; without one, work draws as before. An id not in work's form throws, straight after the check of an away call, and reaches no route.
- No code added to an answer, no table, no state, no check that an id was used before.
- The package's CLAUDE.md (paragraph on asking) says to draw the id first. Its key list is current.
- Page: /home/user/fe-work/docs/engineering/slices/port/owed/fe-work.md.

## Contract changes and their users
- `newRequestId`: new; it states the whole promise: row kept first, id asked with once, row taken back where asking is refused, row stays where it throws or the program stops, and so a row may stand whose request nobody has.
- `askForWork`: one more argument, last and optional. Every call on main compiles unchanged.
- `WorkRequestId` ("Made only by") and `WorkHold` (what it draws): comment alone.
- Every promise of the task's (c) can be kept: `Route.take` keeps a request or refuses it, so a refusal means that no route has it.
- Must act, as `canon merged --dry-run` reads it: notices to intake/interpretation, slice/registers and slice/plans, and to nobody else.

## Tests
Two added in test/kernel.test.ts (the drawn id is the one given to the route and answered; an id of another form throws and reaches no route). The test that drawing a proposal's id closes the kernel now runs for both ids, so its name says "an id" in place of "a proposal's id"; its assertions are the same.
`pnpm check packages/kernel/work`: passed. `pnpm typecheck` (all 175 tasks): passed. `biome check packages/kernel/work`: clean. edge/words not run: no code was added.

## Notices
n2xa5vkyr is met by this and still open: it is the only one in the way (`canon notices --below kernel/work`). Close it once the pull request has a number: `canon notices-done n2xa5vkyr --by <number>`.

## Technical decisions
- An id of the wrong form throws before the kind is judged, so a wrong id beside an unbound kind is a defect and not `kind_not_asked`. Tradeoff: none for a sound caller.
- An id given as `undefined` counts as left out, as the language has it for an optional argument. Tradeoff: a package that passes `undefined` by mistake gets an id drawn by work; the type of `newRequestId` never gives one.
- That an id drawn closes binding isn't said in the contract's comment, as it isn't for `newProposalId`; the test holds it.

## Questions for Bob
None.
