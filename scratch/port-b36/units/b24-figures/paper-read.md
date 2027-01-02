# "Figures", read blind: what is built
Read at /home/user/sm-b24-twice (8e71973bf3). Nothing was run or changed; bytes were counted by a script. **This file governs over paper.md**: a builder needs this one alone. Paths are under `packages/`. M = `substrate/money`, MS = `substrate/money-sums`, SU = `ui/subjects`.

**READY TO BUILD, as cut here:** A some 290 lines and 290 of cases (the paper: 540 and 510), B some 45 and 55 (195 and 165). Sizes are guesses.

## 1. What weighs, and what is overruled
| # | The paper | Ruled |
|---|---|---|
| 1 | The reading's grade falls to D, testimony | **Out: the grade stays C or B, and a mark stands beside the figure** (§2) |
| 2 | Detectors leave out a figure that wasn't found (`MS/src/detector-run.ts:297`) | **Out: it would make something untrue.** With one commitment left out, "more was paid than was committed" comes out of nothing. Detectors' results are shown to nobody before their false alarms are measured |
| 3 | The whole paper is asked where the words cited have no number | **Out.** No number there that could be an amount: `null`. One rule less, and no budget of 300 pages is read for it |
| 4 | A fifth `ConditionUndetermined`, `amount_not_found` | **Out:** `amount_unsettled` says it already ("what is entered of the amount doesn't settle whether it is owed"), and the mark stands beside the amount |
| 5 | `analysis`: `why: "testimony"` | **Out**, with 1. It would also say "bound to no source" of a figure that cites one |
| 6 | Three sentences of M's contract are shortened | **One is enough** (§4) |
| 7 | A word before two years isn't looked at | **Mended:** "Resolution 2024-25" and "Bill 2025-26" are no fiscal years. By the paper's table they make a true year "not found" (§3) |
| 8 | Said nowhere: what a caller is told from whom the words are kept | **Ruled:** `inText` is told with `membersOnly` too. It tells of the amount entered, which that caller is given anyway, and none of the paper's words. Left out, the assistant would take the amount for the source's |
| 9 | Forgotten by leaving the grade: a determination's and a success's figure | `slice/determinations` tells the mark itself (A-3) |
| 10 | B: `unlikeOf` in M, `not_alike` in MS, `withdrawnIncluded` in M, `tieToEvent`, a parameter through `workedOut` | **Out.** Each has a mend in the screens or the words alone (§6) |

Agreed: one question asked once, at the recording, and kept; three answers; nothing refused; two answers, for the amount and for the period; a table's row, a proposal still open and a fact that rests on another fact have none; "not found" at once and "can't be told" only in the opened row; a contradiction isn't proposed by such an amount; a duty isn't set running by it.

## 2. The grade, followed
Where D would go: `M/src/facts.ts:148` -> `flows.ts:53` (a flow's own grade becomes undetermined, since it is no capture letter) -> `analysis/src/inputs.ts:424` (the whole input D by one figure of many, without saying which) -> `determinations/src/figures.ts:229` -> `ui/matter/src/figure-from.ts:60` (the member's name beside the grade) -> `question-reading/src/earns.ts:238` and `:116` (a duty's and a calculation's leg) -> the finding's own strength on capture -> the case, held to the project's bar.
Why not:
- **The canon.** `gf8az9` and item 296(a): a typed figure enters as one transcription, at C, and a second member's word makes it B. "Not found" doesn't change how it was taken in. The capture scale a fact's reading earns by is A to C. `s9p9w3` (1358) marks words, days and facts of a person, and lowers no grade for it.
- **A case would say what isn't so.** It explains a capture D as "a grade lowered: because the source is not named ..., or by a declared bias statement" (`slice/case-words/src/words.ts:690`). Neither is the cause.
- **Who bears a mistake.** A true figure wrongly not found would push a finding under its bar. A team of one couldn't lift it: reading it in again gives the same answer.
- C stays true: one member read it. Of an attested one B and "Vouched for by" stand, with the mark beside them.

What dates and facts of a person do besides the mark is done here too: **nobody is late by it** (A-3). As with days, it stays undetermined until the right passage is cited.

## 3. The rule (`app/plane/src/in-figures.ts`, new)
Exported for it from `in-text.ts`: `textAt`, `isForeign`, `unnumbered` (`hasWords` and `givesDay` are already). Pieces are joined by a line's end. Superscripts go before anything else, then NFKC.

**Amount.** A range: both ends, each so; one `false` makes it `false`, both `true` make it `true`.
A *number* is digits alone or parted in threes by commas, with or without decimals after a point, with no letter, digit, point or comma glued to it, and with its sign or code and a scale word beside it. It is read by `parseFigure`. It *could be an amount* unless it stands in a date (`matchers.dates`), before `%`, in a pair of years, or is bare and from 1700 to 2199.
1. `true`: one that could be an amount has the figure's value, the same sign, and no other currency; or `matchers.amounts` gives one in words that has.
2. `false`, only where **all** of these hold:
   - the text was read whole (`isWhole`) and isn't foreign (`isForeign`, from eight words on);
   - at least one number there could be an amount;
   - none has its value with another sign or currency; or is it times or through 10³, 10⁶, 10⁹, 10¹² (or 10⁵, 10⁷, for lakh and crore); or lies in what the figure may stand for (`figureReading` of `found/calc`, for a rounded or approximate one);
   - **the net:** all digits of the passage one after another don't hold the figure's own digits, decimals included where it has any. This catches at one stroke a number cut by a line or a cell, parted by spaces, points or apostrophes, glued to a note's number, or inside an identifier;
   - no scale word (`magnitudes`) is left over that belongs to no number that was read, and `matchers.amounts` gives no amount in words that it can't read (`?`).
3. Else `null`. For some lines of a page that lack it, the page is asked as `dayGiven` does: has it -> `null`.

| Real line | Typed | Answer |
|---|---|---|
| `Harbour fair 9000` | £9,000 / £90,000 | found / **not found** |
| `9,000`, `9000.00`, `£9k`, `9 thousand`, `GBP 9,000`, `nine thousand pounds` | £9,000 | found |
| `Transfers 9` under "in thousands", said there or not; `£000 9` | £9,000 | can't be told |
| `9 000`, `9'000`, `9.000,00`, `9,000¹`, `9,0001`, `9,0` with `00` in the next line | £9,000 | found for `9,000¹`; the others can't be told |
| `(9,000)` or `-9,000` of +£9,000; `9,000` of -£9,000; `€9,000` of £9,000 | | can't be told |
| `Salaries 412,350 428,900 4.0%` | £428,900 / £482,900 | found / **not found** |
| a split row: `Total 1,250` and `000` | £1,250,000 | can't be told (10³, and the net) |
| `4,187,342` | £4.2 million | can't be told |
| `£10,000-£12,000` | the range / £11,000 | found / **not found** |
| `Harbour fair`; `Harbour fair, 2026-27`; a text that a machine read and that lacks it | any | can't be told |
| a sum that the member added up, or a year's from twelve months | | **not found**, rightly: it isn't printed |

**Found by chance, and left so** (nothing is said then, which is today's state): the same number in another row or column of a passage that takes in several; a fund's or an account's number with the amount's value. A wrong key of exactly three zeros reads "can't be told". **Doubted though true, and left so:** the cell cited is a label with a number in it ("Fund 1010"), and the amount stands in the next cell. The sentence is then true as it is worded, of "the words cited for it". pr.md names these four.

**Period.** The figure's pair of years: of the first and the last day of its period, where these follow on; else, of an undetermined one, the pair in its label.
1. `true`: the label stands there letter for letter (`hasWords`) and holds a year; or the same pair in any form (`2026-27`, `2026/2027`, `FY26-27`); or the one day of its period, or both ends of its days (`givesDay`).
2. `false`, by years: read whole; the figure has a pair; at least one *sure* pair stands there; no pair there, sure or not, is the figure's; and outside the pairs neither of its two years stands, with four digits or two ("revised FY27"). **Sure** is a pair of years that follow on, and that stands alone in its line or cell, or right after `FY`, a word for a year (`time_units`), or as a form of the place (`fiscal_year_forms`). With a slash and a second part up to 12 it is never sure (`2011/12` may be a month).
3. `false`, by a day: its period is one day, a date stands there, and `givesDay` is `false`.
4. Else `null`: "the coming year"; no year; a year alone; `FY2027` against a pair; a figure of one calendar year; a band of days.

`Year 2026-27` of "2031-32": not found. `2025-26 actual, 2026-27 budget` of "2026-27": found. `Resolution 2024-25` of "2026-27": can't be told.

## 4. Part A, by builder and package
**Builder 1. A-1, `app/plane`** (some 125 lines, 110 of cases): the rule; one line of `compose.ts` after `:1578`. The tables above are the cases, one list each; of a page: some lines lack it and the page has it.

**A-2, M** (60, 65). First, as a commit by itself, the contract: the imports `x as xImpl` of `declare`, `handle`, `together`, `resting`, `expunged`, `find` and `feed` become `import * as`, as `intake/text` has it, no word touched: **100,910 to some 99,000**. Of `recordFact`'s text, sentence 2 ends at "as `AccountingPeriod` states." (the rest stands there word for word in meaning, `:496-511`): some 215 less. The new text, some 1,090, leaves it under 99,900; count before you push.
```ts
/** Whether the passage that a fact cites has its amount, and its year or day, as its text was read when the fact was
 *  recorded: `false` only where that was read whole, by no machine, and has the amount in no form, or names another year
 *  or day; else `null`. What is `false` is its recorder's word, and never told as the source's. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type FigureInText = { readonly amount: boolean | null; readonly period: boolean | null };
/** Tells that, asked once as a fact citing a passage is recorded or taken up; until it is registered, `null` of both. */
export type FigureReader = (ctx: CallContext, passage: CitedPassage, stated: { readonly figure: AsJson<Figure>; readonly period: AccountingPeriod }) => Promise<FigureInText>;
export const registerFigureReader: (money: Money, reader: FigureReader) => Outcome<true, SlotClosed> = handle.registerFigureReader;
```
- `inText?: FigureInText` on `MoneyFact` ("absent of one that cites no passage"), `FactLabel`, `FigureState`.
- **Kept:** `FACT`, step 6, one column `in_text TEXT`, as JSON. `NULL` of a row from before, or from a table: read as `null` twice where the fact's own source is a passage, and absent else.
- **Asked** in `recordFactRun` (`record.ts:61`, beside `matchedSides`) and `acceptMoneyProposalRun` (`proposals.ts:363`), after the judging and **before** `isOfNow()`, and given to `holdFact`.
- **No hole:** a hold by the scanner, a paper out of use and a worse reading leave the kept answer as it is (`nfaek133w` came of asking anew). Of a paper expunged, or a file that gave way, `takeWords` (`expunged.ts`, the `UPDATE` of `FACT`) sets `in_text = NULL` with the figure, which nobody sees any more (`nvjre4zx7` came of a day that stayed). A copy put back brings the column along. Nobody learns of a hidden paper: who sees a fact sees its document. A better reading later lifts nothing; the figure is read in again.
- `find.ts:195`: no `as_printed` where the amount is `false`; its digits stand there already.
- `model-uses.ts`, of `read_money_fact`, `money_of` and `money_fact_labels`: "`inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told."
- Cases: each answer kept and told by all three reads; a proposal taken up; a row from before; a table's row has none; expunged, `NULL`; attested, still `false`, and B; kept words, still told.

**A-3, what would otherwise call an office late, or tell it above** (30, 55)
- `substrate/obligations/src/condition-read.ts:95`: where `conditionStands` says `within` or `outside` and any state counted, of the amounts or of the limits, has `inText?.amount === false`: `undetermined`, `amount_unsettled`. One clause in `obligation-forms/contract.ts:368`; the contract of `obligations` (99,909) stays.
- `occurrences.ts:523` `factDate`: `isDayUnfound: read.value.inText?.period === false` on the last line. No payment is then told late, or in time, by a day that isn't there.
- `slice/contradiction-acts/src/consumer.ts:153`: an amount that is `false` is held as none, so no machine sets two sources against each other by it. A member still may.
- `slice/determinations`: `inText?` on a fact's `from` in `FigureRead`, from `figures.ts:222` (contract 99,635; some 95 more). No pin: it never changes.
- `slice/export`: `amount_in_text` and `period_in_text` in the table, `inText` in an item; `yes`, `no`, `undetermined`, none for a table's row. It goes to others, with the citation beside the amount.
- Cases: £90,000 not found, of a duty over £50,000: no time falls late; the limit itself not found; a payment's day not found; no pair of amounts.

**Builder 2, after A-2. A-4, `edge/words` and the screens** (75, 60)
One helper beside `amountOf` (`SU/src/money-page.ts:419`), `figureDoubt(inText)`: the phrases for what is `false`; the opened row adds those for `null`.
| Where | What |
|---|---|
| `money-figures.ts:190` amount, `:174` period; `:413` `panel`; `:562` compared | "not found" at once; "can't be told" and the help in the opened row. This is the trail, the figure's own page and the comparison |
| `money-states.ts:144`, `:233` `figureParts`; `money-checks.ts:116` | the other states; every figure told by its label: what a check counted or left out, a duty's limits, the forms |
| `money-checks.ts`, above a sum | `sum-not-found`, by the labels of `counted`, since these are folded away. A label not read yet counts for nothing |
| `calculation-figures.ts:600` `nameIn`; `person-graph.ts`; `ui/document/src/figures.ts:58` | beside the name |
| `money-graph.ts:76`, `money-aside.ts:96` | on the card; beneath the row |
| `ui/matter/src/figure-from.ts:83`, `:128` | the figure of a determination or a success; the choice of one |
| `ui/document/src/contradiction.ts:213` | of a side that is an amount, its label is asked (`factLabelsOf` is among this package's ops) |

Not touched: the menu of what a figure changes (`money-forms.ts:239`), which only names one.

Words, in the paper's sentences but for the two that named the member, since a label doesn't know who (the opened row says "entered by" already):
- `screen.money.amount-not-found`: "This amount wasn't found in the words cited for it, as they were read. It is what a member entered."
- `screen.money.year-not-found`: "The words cited for it, as they were read, name another year or day. This one is what a member entered."
- `screen.money.amount-untold`: "because it can't be told from the words cited whether they give this amount"
- `screen.money.year-untold`: "because it can't be told from the words cited whether they give its year or day"
- `screen.money.not-found-help`: "Look at the passage. If the figure was entered wrongly, or the wrong passage was cited, withdraw it and read it in again." **Without "another member can vouch for it":** a vouching lifts no mark.
- `screen.money.sum-not-found`: "{count} of the figures counted here weren't found as entered in the words cited for them. The sum rests on what members entered." For one: "One of the figures counted here wasn't found ...".
- `screen.money.tension`, its first sentence, as the paper has it.

Cases: the row, closed and opened; the walk's two; a comparison; a sum; a label; a determination's figure; an amount that is found says nothing.

## 5. What is left, each a flaw to raise, and what is untrue until then
1. **Port's, weight 1, before any team publishes:** in a case, and wherever `SideShown` goes, a conflict that a **member** laid between two amounts still gives such an amount as the side's own words (`slice/contradiction/src/shown.ts:117`, contract at 99,970; `slice/case-document`, `slice/case-words`). That stays untrue, and is the one place left. The conflict's own page says it (A-4).
2. **Port's, weight 2:** a case that rests on a calculation tells its figures without the mark (`label.figure_told`). It gives the sum, and names no source as printing it.
3. **Weight 3:** an objective's "comes to" (`slice/projects/src/amounts.ts`, `ui/projects/src/objective-measure.ts:641`) has no mark. It is the record's own sum, and cites nothing.
4. **Weight 3:** a true amount that a broken text layer hides stays `false`, and its duty undetermined, whoever vouches for it. Whether a second member's word should lift that is for Arch.

**A notice and no change** (`MoneyFact`, `FactLabel` or `FigureState` has an optional field more): `slice/projects`, `slice/question-reading`, `slice/case-evidence`, `slice/case-checks`, `slice/understanding`, `slice/breach-effects`, `slice/success-records`, `substrate/organisations`, `substrate/interest-checks`, `substrate/datasets`, `substrate/patterns`, `substrate/analysis`, MS. Changed by Port's word: `obligations`, `obligation-forms`, `contradiction-acts`, `determinations`, `export`.

**For Arch:** `s9p9w3` names figures, their years and days beside words, days and facts of a person; "a duty isn't set running, nor anybody late, by such an amount or day". `qqjv86` and `gf8az9` stay as they are.

## 6. Part B, apart, and after A-4 in SU (some 45 lines, 55 of cases; M and MS aren't opened)
1. **1-3.** `SU/src/money-figures.ts:505` `relatedOn` is given `told.differs`. Where `related` is `told_apart` and these name `kind`, `phase`, `stage`, `currency`, or `basis` with neither side `undetermined`, the two can never be one amount (`M/src/alike.ts`, `#differences`, by the same comparison). Then, in place of "Undetermined" and **with neither button**: "These are figures of different kinds or stages, as shown below, or counted in another way, so they are never recorded as one amount. They may still belong to one contract." True and useful: it ends the waiting, names what differs beneath, and asks for nothing. "They are two separate amounts" is untrue of a price approved and then signed. A period or a side that differs keeps both buttons: that they are two is then a fair answer, and for a period the two texts may differ where money can't tell. The refusal's second line (`refusals.ts:3410`): "Compare what is named here. Nothing more need be said of them, unless one was entered wrongly." Two picked in the table still have the act; the refusal says it.
2. **1-5, words alone.** `money-screens.ts:213`: "because nobody has recorded when it moved". Opened, where its period is one day (`helped`, `:127`): "Its period is {day}. If the money moved on that day, record that on the Timeline, read the figure in again with that event, and withdraw this one.", with the link there. Of any other period the help of today stays as it is. **`tieToEvent` isn't built:** it writes to a fact after its recording, needs who and when, a way back and a place in the feed that detectors and duties read. It is its own notice, weight 3, and 1-5's wish ("let it be recorded from there") stays open in it.
3. **1-6.** On the trail's page only (`SU/src/money.ts:469`): "figures included: {count}, {withdrawn} of them withdrawn", where every included one was read and one is withdrawn. The list of trails (`:238`) stays: it says what was included.
4. **F21, three words and no code.** `edge/words` `screens.ts:8216-8218`: "Counted from the day given for when the office received it:", "... for when it was sent:", "... for when it was served:". That is so whether the day was typed or is the recorded receipt, and no longer says of the office what the page calls undetermined. `SU/src/due-working.ts:110` shares them, and they are true there too. No parameter through `workedOut`. No test names the old words.

Cases: a contract's price and the minutes' (no button, no "Undetermined"); two of one stage and one document (both buttons); a payment whose period is a day, and one whose period is a year; a trail with two withdrawn, and one cut at 100.

## 7. Landing
A-1, A-2 and A-3 are one builder's, A-4 and B the other's; A lands as one, since A-2 by itself tells nobody, and B may go with it. What opens M makes most suites due, so it goes with the landing that does so anyway. Both stand on claude/sm-b24-twice once its builder is done with `money-figures.ts`.
