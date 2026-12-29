# ui/matter: for writer 2 (part 1 of 4 done)
Worktree /home/user/ui-matter, branch claude/ui-matter = six-assistant + origin/main (995) + claude/six-filings (f3ea50946: without it slice/filings doesn't compile against main).
Built: contract.ts (`matter`), src/ as CLAUDE.md's table lists, words `screen.matter.*`, joined to ui/interface, id in app/plane/src/screens.ts. `plan` and `team-rules` need both too, when they come. ui/drawings and owed/ui-matter.md begun: add to them.

## For part 2 (files of its own, e.g. harm.ts, success.ts, pursued.ts, pursuing.ts)
- matter.ts `shown`: the drawing's order is heading, judged by, acts, then the ladder of stages, consequences, escalation acts. Put yours after `lookingAgain` and before the rules. Add reads/memory in matter-seen.ts (`asks`, `Memory`).
- `harmOn(view)` gives consequencesOf (already asked, by either address) with its things: `namedByHarm` is empty, fill it. Escalation: `view.readings.pursued.value.given.escalation` at an escalation's address alone; at a determination's ask `escalations({determination})`/`whetherEscalated`.
- `effectOf` in matter.ts says "Each part of what it did stands on this page" once parts exist: yours must stand there.
- Cures (`judged.curedBy`, `cures`; linkCure, endCure) are not drawn yet, and are yours; their `why` joins `textsWritten` in again.ts.
- Kit traps: a path step holds no `thing` (throws); `section` takes ONE body (wrap in layout("stack")); `facts` keys are Phrases; `then` gets `{ written }`; `changed` takes a Phrase.
- Ops here have target null: offer only with `isIn(own, project)`. Act names: supersede_determination, reevaluate_determination.
- Never cast an answer's type to guess its form: the compiler finds what you name wrong.

## Texts for the contract, when the screens come
- actionPlan `/app/action-plan/<plan>`, `/<project>`, `/<question>`; id `plan`, opens `plan`: a plan of a project: matters, options, scenarios, what was started; what is checked refuses nothing; what the assistant proposed stands apart. mfsxfm
- teamRules `/app/team-rules`, place settings: rules members drafted from a primary source, each governing from its draft, with what others confirmed, corrected or disputed beside it. nm9mhv

## Tools in this folder
canon.sh (canon CLI), it.sh <pkg> <items> (bare items), addw.py matter <file "key|text", ! at the end = protected>, draw.ts (ST=stands|kept|moved, ALL=1, CMP=1, Q=1; arg matter|new; shots/), program.ts, chromium.ts. Fixtures: packages/ui/matter/test/given.ts, drawn.ts (`whole`).

## Decided, with tradeoffs
- The act is chosen as office first, then one of its events: an event that names no office must be mended on the timeline first.
- A passage has to be marked on its document's page before it is chosen; marking has a rung, so it can't be a step of the act. One more visit.
- From a question the member chooses the project, told where it was asked: one more choice, and nothing assumed.
- Findings are listed from the first 20 cases of each kind; that more may exist is said.
- A cause is shown by passages alone here, though the op takes an answered question too.
- dates.ts, figures.ts, naming.ts, removing.ts are copies of ui/subjects' and ui/projects', since no package of screens imports another.

## Left
- Contract changes: none. Notices: the package has no canon key yet, so none. No question for Bob.
- Tests: package's own (10) and ui/interface's pass; edge/words' not run (last writer). `canon package-keys` waits for the fold (last writer).
