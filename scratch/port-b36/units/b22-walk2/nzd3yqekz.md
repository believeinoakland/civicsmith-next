# nzd3yqekz, the added part (E20 and part of E23): READY for "money"'s builder B

Beside part 8 of money's paper (two bounds, "Choose a day first."), which stands as it is. ui/subjects and its words alone: no contract, no migration, no stored row, nothing that must land first. Read against main at c0f0e4c286; go by names where a line has moved. **Marks:** part 1 plain in the code, its words read blind; part 2 shows more (who may see it is settled beneath). About 90 lines, code and tests.

## 1. "A rule binds the body that made it", of a court's order (weight 1)

**Cause.** `src/standard.ts:814-823`, `byItself`: the row "issued" says `screen.standard.issued-binds` of every norm whose issuer is an entity. `isDecided` (804) stands above and is asked for the parts alone. Then :858 adds `whom-none-else` ("Nobody else is recorded ..."), which makes the court the one it binds. Two more, not in the notice:
- where the court is held by its name alone (`issuer.name`), there is no row, and the page says "Nobody is recorded here as having adopted it, and no law as imposing it or taking it in" of an order that binds the defendant;
- of a standard that a body issued, "Nobody **else** is recorded as having adopted it" says that the issuer adopted it.

**Mend**, in `whomItBinds`:
- `made` is one of three: `isDecided`; a `standard`; any other (a law, a policy, a commitment), which stays as it is, word for word.
- The row "Made by {body}" stays for all three, where the issuer is an entity. Its line beneath: any other `issued-binds`; a standard `screen.standard.issued-standard`; a decision none.
- A decision, whoever made it and however that is held: a note `screen.standard.decided-binds`, then, where `detailOf(norm.detail).madeIn.proceeding` is there, a note `screen.standard.decided-case` with `link(proceedingAt(...), said("screen.standard.the-case"))`; else nothing more.
- The last note: a decision never says `whom-none` nor `whom-none-else`; a standard says `whom-none` (never "else"); the others as today. "Loading" and `taken-in-unread` stay for all.
- The forms stay as they are. A body may adopt what an agency decided, and a law may make a decision binding on others: the ops take both, and neither form says that somebody is bound.

| Key | Text |
|---|---|
| `screen.standard.decided-binds` (new) | Making a decision binds nobody by itself: a decision binds those it names. Read in its text who that is. |
| `screen.standard.decided-case` (new) | The parties, and what your team has entered of what it requires, stand on the page of its case. |
| `screen.standard.issued-standard` (new) | Issuing a standard binds nobody by itself. It binds whoever adopted it, and whoever a law makes follow it. |

**The walk's order, before:** "An office has to follow a rule only while it is in force and binds that office. Record here what the documents show. / Made by Marlow County Court / A rule binds the body that made it, while it is in force. / Nobody else is recorded here as having adopted it, and no law as imposing it or taking it in."
**After:** the first two sentences as they are, "Made by Marlow County Court / Making a decision binds nobody by itself: a decision binds those it names. Read in its text who that is. / The parties, and what your team has entered of what it requires, stand on the page of its case. Open the case".
**No case named:** without the last note. **A standard issued by a body:** "Made by City of Port Ellery / Issuing a standard binds nobody by itself. It binds whoever adopted it, and whoever a law makes follow it. / Nobody is recorded here as having adopted it, and no law as imposing it or taking it in." **One adoption or several:** their rows follow, and the last note goes, as today.

**Decided (as a ruling).** The page doesn't list the case's parties under "Whom it binds", nor the duties, though the notice asks for both. An order may name one party of three, and a list there would say that all are bound: firmer than the paper. The duties entered from it stand on the case's page already ("What its orders require", `ordersOn`), with who owes them and by when. Cost: one press more. Gained: nothing is said of who is bound that nobody has read in the text.

## 2. A decision's link to a provision is shown nowhere (weight 2)

**Cause.** `src/standard.ts:204, 1415-1416`: `temporal` and `referential` are asked, `court_link` (registered by substrate/judgments, `LINK_SET`) never; :1009-1012 then says "No link to another rule is recorded."
**Mend.**
- `askRelations`' `set` takes `"court_link"` too; the reads gain `court?` (typed as `referential` is in `standard-page.ts`), the memory `turnedCourt: Turned`, begun empty; `court: askRelations(subject, "court_link", memory.turnedCourt)`.
- `linesOf("screen.standard.relations-court", court, "turnedCourt")` after the other two, its type of `pages` widened. A set apart, as y2yw7h has it. Withdrawal, passage, grade, who and why come with `linesOf` as they are (`withdrawNormFact` takes any relation's id: `withdrawFact` of substrate/norms).
- "No link ..." only where all three are read and empty and no page of the three was turned.
- `linkSaid`: the court's words are the menu's ("Applies it"), which don't fit between two names. For the family `court`, four words of its own.

| Key (new) | Text |
|---|---|
| `screen.standard.relations-court` | What was decided of what |
| `screen.standard.link-interprets` | says what this means |
| `screen.standard.link-applies` | applies |
| `screen.standard.link-holds_invalid` | finds invalid |
| `screen.standard.link-requires` | requires this to be followed |

**Before**, on both pages: "No link to another rule is recorded." **After**, on the order's: "What was decided of what / This rule applies: Bylaw No. 1241 provision 5(a) / order-MC-26-0142.pdf, page 1 · C · Recorded by ann, ... / why / Withdraw"; on the bylaw's: "Order of 16 November 2026, MC-26-0142 applies: This rule provision 5(a)", the rest the same. The same entered twice: two rows, each to be withdrawn. None: as today. Unread: the subsection's own "could not be read", and "No link ..." isn't said.
**Who sees it.** `relationsOf` answers a relation only to whoever may see both ends (x1q2wf), and counts nothing else; so nothing new is told to anybody of what they may not see. No total is drawn.

## Cases

New, in a small file of its own, `test/decided.test.ts`, with `referential` and `court` given as read: (1) `court` and `agency`, the issuer an entity and a name alone: `decided-binds` stands, and none of `issued-binds`, `whom-none`, `whom-none-else`; the case's note only with `madeIn.proceeding`; (2) a standard issued by an entity: `issued-standard` and `whom-none`, not "else"; (3) an `ordinance` issued by an entity: `issued-binds` and `whom-none-else`, as before; (4) one `court_applies`: drawn from either end with its withdrawal, and `relations-none` gone; the third set unread: neither.
**Old cases made untrue: none found.** `subjects.test.ts:2508-2536` asks `whom-none` of a policy and `binds-parts` of four kinds: both hold. No test names `issued-binds`, `whom-none-else` or `relations-none`. `Memory` gains a field: the tests spread `BEGUN`.

## Goes elsewhere (Port's or Arch's, not for this builder)

`substrate/norm-binding`, `src/binding.ts:91`, `groundsOf`: `{ issued: true }` is a ground for the body that issued any norm, a court's order and a standard only issued too, so `bindsAt` answers that the order binds the court. No screen asks it; the assistant's tools do (`app/plane`), and `substrate/obligations` or `slice/norm-answers` may by the handle. m2h4y2's first line ("the body issued it") has no exception either. Notice text in paper.md.
