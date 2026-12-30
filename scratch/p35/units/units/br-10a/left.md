# br-10a: what is left (27 December 2026)
Branch claude/br-10a on claude/br-3b3 (88b9f7742). No pull request: 3b-3 lands first.

## For the lander
1. Arch's entry (for-arch.md), then `canon package-keys packages/ui/matter`; until then `package-keys --check` refuses.
2. Merge origin/main in once 3b-3 is there; `pnpm check packages/ui/matter packages/edge/words packages/ui/interface`; app/plane changed by one line of src/screens.ts (its types were checked).
3. body.md is the description.
4. Merging today's origin/main (tried 27 December, undone) meets one conflict, not 10a's: `not_an_office` in `packages/edge/words/test/read.ts`, between 3b-3 (`slice/citing`) and 7a-2 (`slice/determinations`). Whoever lands 3b-3 settles it.
5. Read blind since, faults in findings.md. The reader's own commit, on top of 0077930ad, has been read by nobody else: look at `effectOf` (matter.ts), `alsoKnown` and `hasMoved` (matter-seen.ts), `knownAlready` and `notThen` (making.ts), `waysShown` (question.ts).

## For 10b
- Where the acts go: in `question.ts`, after `unreadShown` (Lay it, Leave it out), in `sumsShown` (Say what these are), in each `laidShown` row (`end`), and in `rule.ts` `missingShown` (each row: lay, look through, ask). `mayAct` is made in matter.ts `shown`; hand it down through `ruleShown` as `beside` is.
- An act on a withheld rule stays, alike at every question: `withheldAt` in the test compares two pages letter for letter, so an act that turns on `question.withheld` or `reads` fails it.
- After `lay`, `leaveOut`, `sayOfSums` and `askForMissing` do `remember({ opened: alsoKnown(view, { norms: [norm] }) })`, else the page says "This changed while you were reading." of the member's own act.
- `LaidShown.asLaid` is what a form that mends begins from: `passageLaid`, `lookLaid` of rule-seen.ts. `comparison.found` of the determination isn't drawn yet: it is what the comparison found and nobody laid; the form shows it before (RuleMade.found).
- Choosing a passage: `choosingPiece(view, state, change, …)` takes any state with `looking`; add yours to `askSeeking(memory.causing ?? memory.making)` in matter-seen.ts. One such form open at a time.
- `naming.ts` (whom words name) is not here: `git checkout origin/claude/ui-matter -- packages/ui/matter/src/naming.ts`, for `ask_for_missing`; with it `personsNamed` in ops.ts and slice/inquiry in package.json.
- Ops to add: read_before_laying, lay, leave_out, say_of_sums, ask_for_missing. `read_before_laying` answers no outcome.
- Words of what is laid say "brought to a question", as `edge/words` for slice/norm-answers does; §8's own keys for 10b say "lay". Take one.
- Lists show 20 and "Show the rest" (`firstOf`, `theRest`); what is asked for goes by the same function.
- Kit: a line inside `layout("stack")` needs `paragraph(...)`, else each part stands on its own line.
- draw/ in this folder draws the screen in Chromium: `node --no-warnings draw.ts matter|fell|new desktop|phone light|dark <out.png> ["js to run first"]`.

## For 10f
- What the act did: `harmOn(view)`; `namedByHarm` is empty, fill it. `effectOf` in matter.ts says only whether it was put right, and, where anything is withheld, nothing that turns on harm under a rule not in the form. Until 3b-4 `consequences_of` hands over harm of a withheld rule too: draw none of it, nor count it.
- An escalation's address opens the determination it pursues; of the escalation nothing is drawn.
- The words of a cure's `why` join `textsWritten` in again.ts.

## Not built, and why
- No report of a fault in a list (qea7gb1zf); no way to Start an action (no such page on main).
- The office's name before a correction, "on the office's own page" (§2.1, 5): that is another package's page.
- The statement isn't marked as English: the kit has no mark.
- draw2.ts in draw/ has two ways of showing an answer and a declared benchmark; r-again.png is the page as it is now.
