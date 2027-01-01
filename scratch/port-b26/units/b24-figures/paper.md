# "Figures": a figure or a year that its passage lacks (A), and four small mends of the money trail and a date (B)
Read from the code of /home/user/sm-b24-twice (70466eebf0, with sm-b24-late in it); nothing was run or changed. Paths are under `packages/`. M = `substrate/money`, MS = `substrate/money-sums`, SU = `ui/subjects`, W = `edge/words/src/words`. A and B land apart; B2 and B4 need M's contract shortened first (A2).
# A. `nygr4g9e9`
## A1. What is so now
- **The like.** A day: `dayReader` (`app/plane/src/in-text.ts`, last lines) is asked once as an event or a duty is written, kept in `day_in_text` and `due_in_text`. A person's fact: `statedReader` -> `hasStated`, asked in `people/src/people.ts:180` before the transaction, kept in `in_text`, told by `person-facts.ts:50`. Three answers: `true`; `false`, only of a text read whole, by no machine, nothing hidden (`isWhole`, `textAt`); `null`. Nothing is refused.
- **Money asks nobody.** `M/src/record.ts:53` -> `holdFact` (`judge.ts:526`) writes the typed text as `asRead`, "as the source printed it", at C on the capture scale (`facts.ts` `readingGrade`). `proposals.ts:362-367` does the same as a member takes up what the assistant read. The page says "Each column says what the figure's own source says" (`W/money-screens.ts:367`).
## A2. What is asked, kept and answered
`M/contract.ts`, beside `KeptReader`, filled in `compose.ts:1578` from a new file `app/plane/src/in-figures.ts` (it takes `textAt`, `givesDay`, `hasWords`, `isForeign` from `in-text.ts`, exported there):
```ts
/** Whether a passage has a figure's amount, and its year or days, as its text was read when the figure was recorded: `true`; `false`, it was
 *  read whole, by no machine, and lacks the amount in every way a source may print it, or names another year or day; `null`, that can't be told. */
export type FigureInText = { readonly figure: boolean | null; readonly period: boolean | null };
export type FigureReader = (ctx: CallContext, passage: HeldPassage, stated: { readonly figure: AsJson<Figure>; readonly period: AccountingPeriod }) => Promise<FigureInText>;
export const registerFigureReader: (money: Money, reader: FigureReader) => Outcome<true, SlotClosed> = ...;
```
- `MoneyFact`, `FactLabel` and `FigureState` gain `inText?: FigureInText`: there only where the fact's own source is a passage. "One recorded before this was asked reads `null` twice."
- **Kept:** `FACT` step 6, two columns `figure_in_text`, `period_in_text` (1, 0, `NULL`). **Asked once**, in `recordFactRun` and in the taking up of a proposal, after the judging, before the transaction, and before `isOfNow()` (if that fails, all begins again).
- **Afterwards, each hole of "gone" and "anew" looked at:** a scan hold, a worse reading, a picture read: the kept answer stands, so `false` never turns to `null`. A paper expunged or a file that gives way: `takeWords` (`expunged.ts`) sets both columns `NULL` with the figure, which nobody sees any more. A limited paper: the fact isn't seen. A copy put back: the columns travel. Recorded while the text wasn't read whole, and read whole later: stays `null`, as a person's fact does, and "can't be told" is said. A later, better reading doesn't lift `false`: the member reads the figure in again, or another vouches.
- **The grade carries it on.** `readingGrade`: a typed figure, or one taken up, with either answer `false` is `{ scale: "testimony", letter: "D", author }`, the form in which `sideGrade` already has a member's own word, and `analysis/src/workbooks.ts:419` an input with no source. An attestation gives back today's B where the amount alone is missing (the other member says that it is printed there), not where the year is, of which that act says nothing. `null` changes nothing. So calculations (`analysis/src/inputs.ts:424`), determinations (`slice/determinations/src/figures.ts:229`, drawn with the author by `ui/matter/src/figure-from.ts:60`), a duty's grade (`question-reading/src/earns.ts:238`) and the case's grade lines tell it with no change of their full contracts. A money flow's own grade is then undetermined (`flows.ts:53`). A fact that rests on such a fact takes its grade already.
- **The contract's size** (100,910 bytes). The imports `x as xImpl` of `declare`, `handle`, `together`, `resting` and `expunged` become `import * as declared from ...`, and `= recordFactImpl` becomes `= declared.recordFact`, as `intake/text` and `fleet/file-scanner` have it: 1,773 bytes less by count, no word of a duty touched. New text of A and B some 1,900. The rest (1,100): `recordFact`'s text tells again what `AccountingPeriod`, `HeldPassage` and `MoneyGrade` say (sentences 2, 3 and 8: "as `AccountingPeriod` states", "(`HeldPassage`)"): 500; `AccountingPeriod`'s own two sentences on an undetermined period become one: 300; `BoundRow` (`:1005`) tells of a `standing` cell what `FactStanding` tells (`row_says_other`, `not_stated`): 300. Each sentence cut is listed in pr.md beside the one that keeps its duty.
## A3. The rule for an amount
The text is cut into numbers by a reader of its own; cells and lines part them. Superscripts go, full-width digits are made plain; what stands in a date or a pair of years (`2026-27`), before `%`, or joined to other digits by `-`, `/` or `.` as an identifier is no amount. A number is read in each way its marks allow. Then `matchers.amounts` adds amounts in words with a currency, and ranges. **Qualifiers ("about") and quantities are not asked.**

| The text prints, of `£9,000` | Answer | Why |
|---|---|---|
| `9000`, `9,000`, `9,000.00`, `9,000.-`, `9 000` with a fixed space, `9'000`; `9.000,00`; with `£`, `GBP`, "pounds", or no currency | **found** | one value; a currency often stands in a heading |
| `9 thousand`, `£9k`, `0.009m`; "nine thousand pounds" | **found** | the value, by the words beside it |
| negative: `(9,000)`, `-9,000`, `9,000-`, `9,000 CR`, of `-9,000` | **found** | |
| `9.000` alone | can't be told; **found** where another number there shows that its points part thousands | 9 or 9,000 |
| `9`, with "in thousands" there, elsewhere or nowhere | can't be told | tried times a thousand, lakh, million, crore, billion, and no other |
| `9 000` with a plain space, or cut by a line or a cell, where the parts make a whole number in groups; `9 0 0 0`; `9,0001`, as a note's number glued on | can't be told | |
| `-9,000` or, in a cell, `(9,000)`, of `+9,000`; or the bare `9,000` of `-9,000` | can't be told | a sign may be a column's. In a sentence brackets are no minus: found |
| `€9,000` and no other | can't be told | |
| `8,997.41`, which rounds to the figure at the unit it was typed in | can't be told | a sheet may show fewer digits than it holds |
| a word for a hundred or more outside an amount that was read; or eight words or more in a language whose words aren't held | can't be told | the amount may be in words |
| a machine read any of it, hidden words, a picture beside it, read in part | **found** if there, else can't be told | as a day (`isWhole`) |
| no number at all (a row's label) | the whole paper is asked: has it -> can't be told; lacks it -> **not found** | the amount stands in the next cell |
| some lines of a page, which lack it | the page is asked, as `dayGiven` does | a number cut by the frame |
| numbers, none of them so | **not found** | `9000` of `£90,000`, though `90,000` stands in another row: the words cited lack it |

- A range: both ends, each so; one not found makes it not found. **Tradeoffs:** A key too many or too few by exactly three zeros (`£9,000,000` for `9000`) reads "can't be told", with that doubt said. A sum that a member added up is "not found": right, it isn't printed (`zmnmcn`).
## A4. The rule for the year or the days
| The passage | Answer |
|---|---|
| has the label letter for letter; a pair of years that are those of its period; the period's one day, or both ends of its days (`givesDay`) | **found** |
| names fiscal years in a sure form, and none can be the figure's: a pair that follows on (`2026-27`, `2026/2027`), or a form of the place's `fiscal_year_forms` | **not found** (`2026-27` of "2031-32"; of "2027-28") |
| gives days surely, none of them the one day of its period (`givesDay` is `false`, and a date stands there) | **not found** |
| a pair against a label of one year (`FY2027`) that may name either; a year alone ("approved in 2025"); a stretch of days with no pair | can't be told |
| names no year and no day; read by a machine and without it | can't be told: never "not found", since a heading may give it |

Never asked elsewhere in the paper: other years stand there as a rule. A band of days counts by its first and last year against a pair.
## A5. What is said, word for word (`W/money-screens.ts`, or a file of the unit's own)
- `screen.money.amount-not-found`: "This amount wasn't found in the words cited for it, as they were read. It is what {member} entered."
- `screen.money.year-not-found`: "The words cited for it, as they were read, name another year or day. This one is what {member} entered."
- `screen.money.amount-untold`, after "Undetermined": "because it can't be told from the words cited whether they give this amount"
- `screen.money.year-untold`, the same: "because the words cited don't settle its year or days, which may stand elsewhere in the document"
- `screen.money.not-found-help`, in the opened row: "Look at the passage. If it was read wrongly, withdraw this figure and read it in again. If the passage does print it, another member can vouch for it." (The last sentence only of a typed figure whose amount alone is missing and that nobody vouched for: the act takes no other.)
- `screen.money.sum-not-found`: "{count} of the figures counted here weren't found as entered in the words cited for them. The sum rests on what members entered."
- `screen.money.tension`, its first sentence: "Each column says what was read of the figure in its own source. Where the words cited for it don't give it, that is said with it."

Where: "not found" at once, in the list too; "can't be told" only in the opened row and on the figure's own page, since most lines of a budget have their year in a heading.
## A6. Who must act
| Who | What |
|---|---|
| SU `money-figures.ts:190`, `:174` (amount, period), `:413` `panel` | the trail and the figure's own page: one helper, `figureDoubt(inText, by)`, beside `amountOf` (`money-page.ts:419`) |
| SU `money-figures.ts:562`, `:534`; `money-states.ts:144`; `money-checks.ts:116`; `money-forms.ts:239`, `:408`; `money-aside.ts:96`; `money-graph.ts:76` | the comparison, the other states, the choice of which counts, adjusting, bringing in, set aside, the picture's card |
| SU `money-states.ts:233` `figureParts` | by the label: what a check counted and left out (`money-checks.ts:418`, `:425`), a duty's limits (`due-limits.ts:196`); `FactLabel` has no name, so "a member" |
| SU `money-checks.ts`, above the sum | `sum-not-found`, by the labels of `counted`. MS's contract stays |
| SU `calculation-figures.ts:600` `nameIn`, `person-graph.ts:178`; `ui/document/src/figures.ts:58` | Calculation, the lines between people, "Figures read" on a document |
| `substrate/analysis/src/inputs.ts:440` | `why` is `"testimony"` where the grade is; contract `:609`, "bound to no source" gains "or a figure its passage lacks" (6 bytes are free there: shorten beside it) |
| MS `detector-run.ts:297` `standingFacts` | leaves out a figure with `false`: no detector raises something of a government by it. Tradeoff: a true figure wrongly not found raises nothing either |
| `slice/contradiction-acts/src/consumer.ts:150` `takeFact` | no row in `HELD_AMOUNT` for one with an amount not found: no machine sets two sources in tension by it. A member still may |
| `slice/contradiction/src/shown.ts:119` `sideDisclosed` | `notFound?: true` on such a side, for the conflict's page and the case (contract at 99,970: shorten). The sentence in a case: `slice/case-document`, `case-words`, **Port's: a notice** |
| `substrate/obligations/src/condition-read.ts:59` `liesTo` | an amount or a limit not found: `undetermined`, with a fifth `ConditionUndetermined` of `obligation-forms:376`, `amount_not_found` ("because the amount wasn't found in the words cited for it"). Else a wrong key starts a duty and calls an office late |
| `substrate/obligations/src/occurrences.ts:524` `factDate` | `isDayUnfound` where the fact's own period, not an event, is the day and is `false`: the rule for days of `s9p9w3` |
| `slice/projects/src/amounts.ts:125`, `ui/projects/src/objective-measure.ts:641` | `unfound?: true` beside a total, and the sentence `sum-not-found` without its count |
| `slice/export/src/render-money.ts:60`, `render-others.ts:303` | `inText` in an item; columns `amount_in_text`, `period_in_text` in the table: `yes`, `no`, `undetermined` |
| M `model-uses.ts:47`, `:52` (the assistant) | "`inText` says whether the words cited have the amount (`figure`) and its year or days (`period`): of `false` say that it is what a member entered, never what the source states; of `null`, that it can't be told." |
| M `find.ts:195` | `as_printed` left out of one with an amount not found; the digits stand |
| none | `interest-checks` (goes by sides and kinds), `organisations` ties, `understanding`, `app/plane/asked.ts`, `case-evidence`, `case-checks`, `question-reading` (ids, documents and grades), `moneyLane` (gives no amount to the page) |
- **Tables and registers.** A row's amount is the cell itself (`record.ts:239`), marked "read by a program" already: not asked, `inText` absent. A register's find is read in by `recordFact` with its passage (`ui/find/src/recording.ts:340`): asked like any other. A proposal still open isn't asked; once taken up it is.
## A7. Cases
`in-figures`: every row of A3 and A4, the walk's two first (`Harbour fair 9000` / `£90,000`; `Year 2026-27` / "2031-32"). M: kept and answered; D, B by another, D again with the year; expunged: both `NULL`; an old row; a table's row without it. Obligations: `£90,000` over a limit of `£50,000`, not found: no duty falls late. MS: no detector. SU: the row, a comparison, a check's sum, can't be told only when opened. Old cases: those with a made-up `MoneyFact` stand, the field being optional.
# B. Small mends, each cause checked
1. **1-3, comparing.** Cause as told: `MS/src/questions.ts:175` gives one code, `told_apart`, for "never alike" and for "both of one document"; `money-figures.ts:505` offers both buttons whatever it is; `M/src/figures.ts:743` refuses. Mend: M offers `unlikeOf(money, ctx, a, b)`, the axes of `Figures.unlike` (empty where alike); MS answers a third code, `not_alike`. Said for it, not as undetermined: "These are figures of different kinds, stages, periods or sides, as shown below, so they are never recorded as one amount. They may still belong to one contract." **Neither button**: nothing waits for the other, and of a price approved and then signed it is untrue. `told_apart` (`codes/substrate-money-sums.ts:86`) becomes "because one document gives both, and nobody has said whether they are one amount". The refusal's second line (`refusals.ts:3408`): "Each of them counts by itself, and nothing more need be said." No tie "approved, then signed" is built.
2. **1-5, "no day stated".** Cause as told: `money-figures.ts:166`, `:127`, `W/money-screens.ts:207`, `:213`. **a (words):** the cell: "Undetermined, because nobody has recorded when it moved"; opened, where its period is one day: "Its source gives {day} as its period. If that is when it moved, record the event." with the link to the Timeline of its sides; else the old help, without "no day stated". **b (the act):** the figure can't be tied afterwards: `CONCERN` is written by `holdFact` alone. New op `tieToEvent` in M (fact, event): the checks of `readConcerns`, a row in `CONCERN` with two new columns, who and when, and the mark of `moneyMoved`, since detectors and duties read it; refused on a withdrawn fact. In the row: the menu `itsEvent` (`money-forms.ts:274`) with "This is when it moved". A tie made wrongly goes as today, by withdrawing the figure. a alone mends what is untrue; the notice closes with b.
3. **1-6, the count.** Not `money.ts:161` but `:469` and `:238`: `included.length`. `MoneySet` gains `withdrawnIncluded: number` (`sets.ts` knows it, the list has no facts to go by). Said: "figures included: {count}, {withdrawn} of them withdrawn"; with none, as now.
4. **F21.** Cause as told: `ui/action/src/dating.ts:135` puts the typed day into `anchor`; `due.ts:138`, `:166` word every anchor by the rule's start. Mend: `workedOut` takes whether the day is one that the record holds as the receipt (the entry's `receipt.at` is that day, or the anchor is an event); `dating.ts:386` and `action-when.ts:195` tell it. Else, for any of `STARTS`: "Counted from {day}, the day a member gave for the count". Nothing is recorded as a receipt by it. `SU/due-working.ts:110` has the same words for a duty: not in the notice, untouched. Stand on the branch where F20 is mended, which changes the same function.
# Commits and builders
| | Package | Lines, cases |
|---|---|---|
| **Builder 1** A-1 | `app/plane`: `in-figures.ts`, one line of `compose.ts` | 210, 170 |
| A-2 | M: contract shortened (a commit by itself), then slot, columns, grade, labels, find, assistant | 110, 110 |
| A-3 | `obligation-forms`, `obligations`, MS, `analysis`, `contradiction-acts`, `contradiction`, `projects`, `export` | 90, 120 |
| **Builder 2**, after A-2 | A-4: `edge/words`, SU, `ui/document`, `ui/projects` | 130, 110 |
| B-1, B-3 | M, MS, `edge/words`, SU | 70, 60 |
| B-2a; then B-2b alone | SU, words; M, SU, words | 25, 20; 80, 60 |
| B-4 | `ui/action` (Port's package, by its word), words | 20, 25 |

Builder 2 waits for the builder now in SU `money-figures.ts` (sm-b24-twice). For Arch: `s9p9w3` loses "figures" from "Not built yet"; `qqjv86` or `gf8az9` names the testimony grade of A2.
