# `slice/basis` and `slice/case-document`: the notes' recommendations and `711200`

22 December 2026. Contracts only: no implementation and no new test. `origin/main` was merged in without a conflict. The six recommendations are those of `basis-case-document.md`, "Questions", accepted by the coordinator; `711200` is Bob's ruling (harvest map §6 item 310).

## The six recommendations

| # | Recommendation | Contract |
|---|---|---|
| 1 | The assistant's suggested version may carry roles, authored only when a member takes it up; never a ground | `BasisVersion` did not say so; now it does. The ground was already refused (`ground_by_machine`) |
| 2 | A passage of a photo or a cleaned document is said to be uncheckable from the file, never "missing" or "differs" | There was no way to answer it. `checkPassage` now takes `null` for a text the case does not carry, and refuses with `passage_text_not_carried`; the address is still judged |
| 3 | A cleaned copy's own text does not travel yet | Already held (`Travels`) |
| 4 | The case's title, team and named people count as evidence of every cite | Not held. `Evidence.names` added |
| 5 | No count of the reviewers' comments left out | Already held: there is no such field |
| 6 | The bounds are set at the build | Already held: `CASE_LIMITS` declares them without values |

## `711200`

The contract held the line's facts for the account and the statements alone. The canon says "text in a published case", and the assistant may also suggest a basis version, with its claim (`vdg7nx`), and draft into any field that is not a member's reason (`dfk3b4`). A case whose finding began as a machine draft could not have said so. `MachineDraft.part` is now a `DraftablePart`: the title, the addressee, a statement, the exclusions, a section, or one finding by its key. The signed page and the complete edition each carry the line, and a case with no such part carries none.

## Contract changes and their users

No code uses either package yet, so no notice is needed. These are the packages planned to use each item.

| Item | Change | Planned users |
|---|---|---|
| `BasisVersion` | doc comment, two citations | `slice/inquiry` |
| `Evidence` | `names` added | `slice/case-preparation`, `slice/case-drafts`, filings |
| `checkCaseDocument` | doc comment: how it judges sentences | `slice/case-preparation`, `tool/case-checker` |
| `checkPassage`, `PassageTextNotCarried` | `null` accepted; one refusal added | `tool/case-checker`, `slice/import` |
| `DraftablePart`, `MachineDraft` | new type; `part` widened | `slice/case-preparation`, `tool/case-checker` |
| `FixedWordKey` | `part.title`, `part.addressed`, `part.exclusions`, which had no words to name them by | whoever shows a published case |

## Decisions, with tradeoffs

1. **`names` is apart from `texts`** and answers for a name alone. Put among the texts, a figure in the title would support that figure in every sentence. *Cost:* one more field for a caller to fill. This is narrower than the recommendation's words, "as evidence of every cite".
2. **A finding is one part**, whichever of its texts was drafted. *Cost:* the line cannot say it was the claim and not the question.
3. **A part with both revised and adopted text reads `revised`.** *Cost:* a little detail.
4. **`left_out` and `acknowledgment` stay possible parts**, though neither may be prefilled (`t8gkv3`, `1m777p`): the line reports what the record holds and does not judge it.

## What others must do

- **The record must keep the mark.** `711200` needs "began as a machine draft, and whether edited" for a draft placed in any field; survey F (B8) found that `kernel/work` keeps it for held proposals only. `slice/case-preparation` computes `machineDrafts` from it.
- **The packages' `CLAUDE.md` files** still say there is no canon entry. `slice/case-document` now has one (`f2amss`), so `canon package-keys` can fill its keys. Left alone, as outside this task.

## Tests, notices, questions

- Tests: none kept, dropped or added; none run, as no code changed. Both packages were type-checked and Biome was run on their folders.
- Notices: none open on either package. Every citation title in both contracts matches the canon.
- Questions: none.
