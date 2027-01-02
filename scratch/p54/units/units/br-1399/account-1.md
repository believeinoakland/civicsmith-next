# 1399, builder 1, step S: part 1 (A-14 with the outcome that reads otherwise). Branch claude/br-1399-a
Built both ways, by Arch's answer 15:05: an edition that says "followed", "not followed" or "asked nothing".

## Names (the drawing's → built)
| Drawing | Built | Where |
|---|---|---|
| `breachFell(answers, of, part, within)` | `outcomeFell(answers, of, { outcome, part }, within)` | slice/norm-answers `src/for-above.ts` |
| `breachesOver` | `rulesOver` (its head has the table) | slice/success-records `src/rules-over.ts`, asked by `over.ts` between the acts and what came of them |
| `breachesPublished`, op `breaches_published` | `rulesPublished`, op `rules_published`, answers `{ stated: RulePublished[] }`, each with `reads` too | `src/rules-published.ts` |
| over-is `breach` | `breach`, `followed`, `asked_nothing` | slice/case-checks `OutcomeOver` |
| over-why `undetermined` | `undetermined`, `breach_shown`, `reads_otherwise` (followed ↔ asked nothing), and the older `no_breach` | the same |
| `LateDisclosure.stated`, `outcome_over`, `outcome_undetermined` | as drawn | slice/docket-signing |

## Who is told what, as built
| What the edition states of a rule, and now | An owner who sees the determination and all of the norm | An owner from whom something of it is withheld | Anybody else |
|---|---|---|---|
| the act's event withdrawn | that alone (`act`), as before | as before | nothing |
| a finding of the newest determination fell (void, ended, withdrawn edition, source moved) | undetermined | couldn't be looked for | nothing |
| that finding can only not be read | nothing | the same where a cause isn't told to them | nothing |
| the evidence shows otherwise on the part stated | which way | couldn't be looked for | nothing |
| undetermined by an act, a fact beneath, or a corrected list | undetermined | couldn't be looked for | nothing |
| undetermined only by a paper unread, limited or gone | nothing | couldn't be looked for, as before the change | nothing |
"Couldn't be looked for" stands in `docketOwes` (`untold`) alone: no To-do. Beforehand, `rulesPublished` answers whoever sees the determination, and of any other says nothing.

## Where I left the drawing, and why
1. **What counts as "by a paper"** goes by how the questions that changed stand NOW (held by a removal, or unread), not by whether any document of the old outcome doesn't count. By the drawing a fact corrected first, and any paper limited afterwards, would have silenced a To-do already told. Where the norm has no list now nothing is held, and there the documents are asked as drawn.
2. **`carried` also names the outcome and the edition.** An entry answers a key of a case for good: without the edition, edition 2 stating the same anew would count as disclosed by an entry on edition 1; without the outcome, "followed" and "not followed" would share one.
3. **A corrected list is told** (Arch). `source_moved` too.
4. **Standing goes by the newest determination of the line first.** A cause of its fall that the call isn't told of makes it "can't be told", whichever it is.
5. The sentence for reading beforehand (`outcome-screens.ts`) isn't written: it is a screen's, and comes with step U. Its words in the drawing fit both directions. `rules_published` is told to no model.
6. In the To-do `late_unsure` stays the summary and the outcome's code the detail; where nothing is `stated` the detail is as it was.
7. The cases the drawing calls turned: only `case-checks` `outcome-over` is. By reading, unchanged: `outcomes-over` (its editions state no rule), `event-withdrawn`, `withdrawn-since` (ask no `over`), `edition-says` (the breach is stated, and reads so in each place asked), docket-signing `owed`, `late-in-part`, `family` (give no `stated`).

## Limits, said plainly
- A paper falls first and a member takes something back afterwards: told once the paper counts again; never, where the paper is gone for good.
- A change beneath (not an act on the act's page) is told from the next firing of `norm-answers` on; what no feed tells, within a day, as its contract has it.
- One disclosed on the docket isn't owed again when it later reads the other way: one key for one edition.
- Not run by any case: a corrected list; `asked_nothing`; `reads_otherwise`.

Contract bytes: norm-answers 96,066; success-records 53,760; docket-signing 97,184; case-checks 82,660.
Lines: 675 added, 66 removed, of which about 280 are the new cases.
