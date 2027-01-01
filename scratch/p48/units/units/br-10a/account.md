# Account of 10a
All commits on claude/br-10a are read by nobody but their writer. Asked for above all: `isWithheld`, `readsOf` (rule-seen.ts) and `questionShown` (what is told of a withheld rule), `outcomeOf` (standing.ts), `keepingOpened` (matter-seen.ts).

## Taken from claude/ui-matter
Its folder alone; `judged.ts` became standing, rule, question, published-form and cause; `naming.ts` left out (nothing here uses it); the words by hand, since its patch no longer applied; its row in ui/interface; its id in app/plane.

## Decided here
- "Undetermined" is the kit's mark with a reason, the other four bold words. §1, 8 asks for one look; `j3jp1x` and `k5yf9r` ask for the mark and its reason everywhere. The canon was followed. *Tradeoff:* one outcome of five looks different.
- Of a withheld rule every question folds and none says how it reads, though the call has the reading of the others. *Tradeoff:* the reader loses what they were allowed; else the one without a reading tells which is concerned (§2.2, 7).
- "No document has been brought to this question yet" isn't said where anything of the rule is withheld: it would be untrue of a question whose document is hidden, and leaving it out there alone would tell which.
- "No document gives the day of this act" is said only where every attestation the reader sees rests on no document, and nothing of any rule is withheld.
- "Look at it again" folds. Its place is before the rules (§2.1, 3), and the statement comes first for a member (§1, 2).
- A rule that the record shows wasn't in force that day is said to be so in the form and stops it with its reason, as §2.7 has it; the program refuses it too.
- What the page read as it opened is asked once more by `begins`, one request, so that a change can be told. *Tradeoff:* that request; no other way, since a drawing may not remember.
- Rows of an earlier determination stay in the form for a rule with a list, so that a member's work isn't dropped unseen; none can be added there.
- The cause stays with the earlier determination when it is set out anew; the form says so.
- A cause once said is offered for removal by its number, the oldest first, since the program gives its act alone.

## Tests
The six of §8 for 10a, and those of the old branch that still have an object (ops' names, a replaced one, no part in the project, no finding, the court, in another's place). `causesSaid` and "why it happened" stand in one of them. Not tested: `keepingOpened` (needs a browser), the 20 of a list.
Passed: `pnpm check packages/ui/matter packages/edge/words packages/ui/interface`; types of app/plane with its tests.

## Drawn
Desktop light (all folds shut, then open), phone dark (a finding fell, a rule withheld), the empty form; beside the drawing. Mended by it: parts of a line that stood each on a line of its own, "No" said twice, the form for looking again above the statement. Only bundled fixtures, no real record.
