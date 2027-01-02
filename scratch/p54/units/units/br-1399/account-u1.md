# 1399, step U, builder 1 (claude/br-1399-v, on d9b5e28801; origin/main not taken in)
## Built, one commit each
1. **6e1cfad4e7 ui/matter, its words.** `rules_published` asked with the determination's id, and with that of each one it took the place of (an edition names the one that stood when it was signed; both go by the same answers), as long as that is of the same event and office (`edition-seen.ts`). Drawn (`edition-says.ts`): beneath Civicsmith's statement of the rule, always; before the word on a paper is taken back; in the form that says it anew, where a word stood; in the form that leaves something out. One sentence for each edition (number, title, its words), the way to it in a tab of its own, and once what follows.
2. **ebcd303041 ui/published, A-18.** "Other editions:" on a line beneath the head, each with what became of it in brackets and without the mark.
3. **80a1d7a842 ui/subjects, can be cut off whole** (with its package.json, tsconfig, lockfile entry, one word, one line of ui-drawings.md). Event: in the form, and the button waits for it as for the duties. Rule: once at the head of its page. Office or body: above what it is recorded as outside of, and at each standing line `part_of`. Three editions are shown, the rest fold.

## Where I left the drawing
- **The sentence** doesn't say "If this counts no more": beneath a statement nothing is being taken back. It says "An edition stays as it was published. If something that it rests on counts no more, your team's record may no longer say the same. The owners of its case who may see that are then told." It holds for a rule stated as followed too, and for owners who read only that it couldn't be looked for.
- **Lines:** only `part_of`. By slice/norm-answers (`list.ts`, `recorded.ts`) no other line bears on an outcome, so at "answers for" (`person-offices.ts`) the sentence would be untrue.
- **A-18** reuses the codes' words ("Withdrawn", "A document was destroyed, and the rest stays"), so only one new word; in `outside/entry-screens.ts`, as edge/words' CLAUDE.md asks, not `outside/screens.ts`.
- `items.ts`, `codes/slice-case-checks.ts`, `say.test.ts`: nothing was missing; the screen's sentences are listed nowhere in `say.test.ts` (read).
- **What ui/published says of an outcome that the team stands by no longer: nothing new.** The public reader has the docket's entry, in the team's words, and the way to it from the case; no answer names the outcome an entry is about, and that something isn't disclosed yet mustn't be told. See question 2.
- **Small counts:** nothing falls into these three packages (account-c.md part 3).

## A fresh reader should look at
1. **A withheld rule (ui/matter).** Beneath it nothing is said, but before an act on it the edition's words stand, which give an outcome. They are public and the same whatever moved; the op says nothing of a determination that the reader doesn't see. New rule 33 of its CLAUDE.md, beside rule 4.
2. `statedOf`: the earlier determinations; where one can't be read, the page says that it couldn't be read.
3. `readFirst`/`isBeingRead`: taking a word back is one press, so it isn't drawn until the editions are read. The others have words to write; they show that it is loading. On the rule's page and at lines the acts ask for a reason and don't wait.
4. `statedBy` and `partIn`; an office whose own body is part of another is not told of at that upper line (limit).

## Limits
- Not told beforehand: putting right who took part, taking a link of events back, another day, an event that is a vote or an undoing and not the act itself (the op goes by the act's event); removing words for good; laying something that speaks against. The To-do afterwards covers each.
- Matter shows each edition again at every paper whose word may be taken back.

## Each act in the new cases, against its op
| Act | Read in src | Why it passes, or what the case holds |
|---|---|---|
| `rules_published` | success-records `declare.ts:83` (`things`, a list of text), `rules-published.ts` (50 at most) | one id a call in Matter, on an event's and a rule's page; on an office's page cut into fifties |
| `take_back_handed`, `say_handed`, `leave_out` | not changed by this | only drawn or not; what is sent stays as `handed.test.ts` has it |
| `withdraw_event`, `withdraw_line` | substrate/time: a member, known, not from a register, a reason | only drawn or not; no case sends one |
No case here runs an op: they draw from given answers.

## Older cases, searched by reading
- Turned: `ui/matter/test/handed.test.ts` (gives that no edition states it, since taking back waits), `ui/subjects/test/event-withdrawn.test.ts` (the same), `ui/subjects/test/subjects.test.ts` (the op's owner in `misnamed`).
- Looked at, not turned: `published.test.ts:496` (still finds "withdrawn" at the head), `not-known.test.ts` (no "loading" beneath a rule), `newer-editions.test.ts` (its mark stays), the other pages of ui/subjects (without the new reading nothing is drawn).

## Checks
Types clean with tests: ui/matter, ui/published, ui/subjects, ui/case, ui/interface, ui/action, app/plane, edge/words. biome clean. `pnpm install --frozen-lockfile` passes; the lockfile has three lines more (the entry of the one dependency).
Runs, each a new file, once by `pnpm -w once`, green the first time: ui/matter `edition-says` (4 cases), ui/published `other-editions` (2), ui/subjects `edition-says` (3). Avoidable: none. Kept: run-u1-*.txt. The older cases that I turned were not run.
**Suites due, once, by the lander:** ui/matter, ui/published, ui/subjects, edge/words, and those above whose inputs these are, as the build cache says.

## Questions for Arch, gone on by the recommendation
1. A rule withheld from the reader: may the edition's words stand before an act on it? **Recommended: yes**, as built: they are public, and whoever takes something back has to read them. Else the page would say only that an edition states it, which tells nearly as much.
2. Should a public case say at its head, or at the outcome, that a docket entry discloses something of it? **Recommended: a notice of its own, not 1399:** today the entries are counted further down the page, and an entry doesn't name which outcome it is about.
