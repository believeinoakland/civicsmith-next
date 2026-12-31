# From builder B to the next builder (claude/sm-b22-money, head 005b4fe724)

Everything compiles, is pushed, and `biome ci` is clean. `left-A.md` beside this is what builder A left; its section "What B must know" still holds for what is to build. paper-read.md governs. Python helpers for edits and words: `ed.py` here (`sub`, `words(new, change)`, which puts a key in its order).

## Built by B
- nzd3yqekz whole (both parts): standard.ts, standard-outside.ts, `fromUntil` in parts.ts.
- n6djvgkq5 whole: `heldTo` / `heldToSaid` / `isUntold` in calculation-figures.ts, `wholeDaysOf` in parts.ts, `within` in the menu, the column of the rows' days (`rolesGiven` in calculation-forms.ts), a share's percent in the method.
- W8 whole: texts, and person-graph.ts names the stage of each step of money. Also the labels "Who paid" and "Who was paid" of a figure, which stood on commitments too, are "From whom ..." and "To whom ..." now.
- The table "Words" of paper-read.md, all of screens.ts; `relatedOn` says `related.why` and offers both acts.

## Still to build, file by file (in this order)
1. **src/money-figures.ts, `compared`:** the rows of differences still read "Committed – ". Say "a; against b" (new word `screen.money.against`); a stage of "" is `screen.money.no-money-moved`; dimension `period` through `dateShown` where `daysOf(value)` isn't null. Then nyx6y9cwn is met.
2. **src/money-checks.ts, `checkOn`:** still draws `derivation` raw, twice. Draw `one.compared`: both sums named (`figureText`), then one sentence by check and relation. Checks are measured first against second: paid/committed, signed/award, changes/stated share of the award; the two `flow_*` as their like. "More was paid than was committed at its award and by changes to it", each begun "By what your team has recorded," (W9). Drop `hint` from the imports if unused.
3. **src/money-checks.ts and money-page.ts, `untied`:** `askChecks`' `all` must hold `untied` too, so that they have labels. List them under the check, each by itself, never added up: amount (link), `money.encumbered`, its period; no kind (W10). Texts for one and for several, with the lead, are in W10.
4. **src/money-forms.ts, `eventsOf` and `itsEvent`; money.ts asks; money-page.ts `Reads.events`:** the events of what the figure is about (`concern`), from whom and to whom, each once, in one menu: one ask each (`events-<id>`). One that failed is said while the others are offered; "none" only where all were read. Move the field `concern` above the event. Then change `screen.money.its-event-whom` and `.moved-whom` to name what it is about as well. With 2 and 3, n66rw123c is met.
5. **src/money-forms.ts `bringIn`, money-page.ts, money.ts:** "Or the document it was read from": `chooseSource` with a memory of its own (begun and `cleared` too); ask `factsFromPassage` with `{ document, extent: { kind: "document", ref: "-" } }`, limit `LABELS_MOST`, then `factLabelsOf` for a page of `FIGURES`; rows by `figureParts`, with "include" and "leave out"; row keys other than those of the list by party (the shell throws at two acts alike). None: "No figure that you can see was read in this document." More than 500 is said; so is that rows of a table aren't among them. Beside it `periodOf(fact, names)` in the rows of `bringIn`.
6. **src/money-figures.ts, column "Source":** `because` on the grade of a figure typed from a passage: one reading, "When another vouches for it, it is B."; vouched for, what stands.
7. **src/money-graph.ts:** one line for each pair and direction; several figures: "6 figures to X", each with amount, stage and period on the card, the weakest grade (none where one has none), never a sum; which side is from and which is to on every card. `screen.money.graph-means` then says "one figure, or several". With 5 and 6, nsexq9g6s is met, beside notice-ui-subjects.md.
8. **src/people-rows.ts:** `untoldIn` gives `begun` of an office with `end_unstated` (so that the names are asked); `whoSaid` names each with since when, then "Undetermined, because no end is stated, so it isn't known whether they still hold it"; the other reasons after "Who holds it:" (part 2 of na6e261gz). person.ts and person-offices.ts draw through it. Then nbarsswsf is met.
9. **New cases** for 1 to 8 in small files of their own. **Old case:** subjects.test.ts about 1922 needs `compared` once 2 is built (its made-up answer has none).
10. **Last, the marks "not found in the text"** by mark.md: not begun. Only once claude/br-walk-words is on origin/main; take main in first.

## To run (once, by the last reader)
packages/substrate/money, packages/substrate/money-sums, packages/substrate/organisations, packages/ui/subjects, packages/edge/words. **Not needed: ui/find, ui/home** (only texts of theirs changed, and no case names them).
Run already and green, the new files alone: A's years, flow-days, told, open-end; B's ui/subjects test/decided, test/calculation-held, test/money-steps. Old cases changed and not run: subjects.test.ts 2351 (`covered`), 3012 (natural is chosen now), 2075 (`why`).

## Not done
`canon merged --dry-run`; `canon package-keys --check --since origin/main`. New notice to raise: notice-ui-matter.md, beside A's notice-*.md.
