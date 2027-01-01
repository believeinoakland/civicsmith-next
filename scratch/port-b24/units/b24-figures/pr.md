# A figure, or its year, that its passage doesn't have is told as a member's wherever it is given; and Money trail asks for no answer that can't be given

Of a figure read from a passage, the text there is asked whether it has the amount, and the year or day, as it is recorded or taken up from a proposal. The answer is kept with the figure and told wherever it is: it has it, it hasn't, or that can't be told. Every page that gives the figure says so. Nothing is refused, no grade changes, and no office is called late by it.

## What changes, by package
- **`app/plane`**, `src/in-figures.ts` (new, 431 lines with its comments): the reader of the numbers and years of a text, registered in `compose.ts`. `in-text.ts` exports what it shares; no rule of days, words or persons changes. A new dependency, `found/calc`.
- **`substrate/money`**: `FigureInText`, `FigureReader` and `registerFigureReader`; `inText?` on `MoneyFact`, `FactLabel` and `FigureState`; one column, `in_text` (`FACT`, step 6). A search no longer gives an amount that wasn't found as `as_printed`, and then says by `~` where its digits are approximate.
- **`substrate/obligations`, `substrate/obligation-forms`**: a duty by an amount, and a payment that meets one. **`slice/contradiction-acts`**: pairs of amounts. **`slice/determinations`**: `FigureRead`. **`slice/export`**: `amount_in_text` and `period_in_text` in the table, `inText` in an item: `yes`, `no`, `undetermined`, nothing for a figure that cites no passage.
- **`edge/words`**: `figure-screens.ts` (new), 13 sentences; some of Money trail's that gave a figure as its source's own; three of a due date (`screen.due-date.starts-*`); the second line of the refusal `not_one_figure`.
- **`ui/subjects`**: Money trail, its picture, checks and forms; Calculation; the picture of Person; a duty's limits. **`ui/document`**: the amounts read in a document, and a contradiction's page, which asks what an amount among its sides is called. **`ui/matter`**: the figure of a determination and of a success, and the choice of one.

## Decided, as rulings (a session, under Bob's delegation of technical questions; none of it his words)
1. **The grade stays C or B, and the answer stands beside the figure** (gf8az9, qqjv86). Not found doesn't change how a figure was taken in. *Tradeoff:* whoever reads the grade alone isn't told.
2. **It is asked once and kept.** A worse or a better reading later, an attestation and a hold change nothing; a figure is then read in again. With a document expunged it goes too. *Tradeoff:* a true amount that a broken layer of text hides stays "not found" whoever vouches for it, until it is read in again from a better passage.
3. **"Not found" is said of an amount only where every number there was read and none may be it.** The text was read whole, by no machine, with nothing hidden, in the language whose words are held; at least one number stands there that could be an amount; and nothing leaves a doubt: another sign or currency; the same digits anywhere in the passage, one after another; a thousand, a hundred thousand, a million and so on times or through; digits that a space, a comma, a line or a glued letter parts, tried as one number; a rounded figure's own range; a word of scale or an amount in words that belongs to no number read; a sign for a half, a fraction ("3/4") or a power of ten ("1.5E+06"); digits or numerals of another script. A date, a pair of years, a share of a hundred, a bare 1700 to 2199, a length of time, a day beside its month and parts of an identifier are no amounts, nor are two such parts a range. *Tradeoff:* some wrong keys read "can't be told", as three zeros too many, or a small figure whose digit stands in another number.
4. **Of a year, only where the passage names another surely**: two years that follow on, after "FY" or a word for a year, or in a form of the place's papers; not two years alone in their line or cell, which may be the number of a resolution or a contract; never with a slash and a second part up to 12; and not where any pair that doesn't follow on stands there, or either of the figure's two years, in four digits or two, nor where the figure's year lies between two that stand there ("2025-26 to 2028-29"). Of a day, as for an event. A band of days shorter than some eleven months, a figure of one calendar year and a label without a year are never "not found". *Tradeoff:* most lines of a budget have their year in a heading, and read "can't be told"; so does a wrong year beside a column headed by two years alone.
5. **Of some lines of a page that lack an amount or a day, the page is asked too**; where it has it, it can't be told. Of a year it isn't, since other years stand there as a rule.
6. **The words cited with no number that could be an amount**, as a row's label, can't be told of. The paper isn't searched for it.
7. **No duty is set running, and none is cleared, by an amount, or a limit, that wasn't found**: `undetermined`, `amount_unsettled`, in place of within and of outside. A payment on a day that wasn't found is neither late nor in time: `due_day_not_found`, as an event's.
8. **No machine pairs two amounts for one payment where one wasn't found.** A member still may set them against each other.
9. **It is told to whoever a source's words are kept from too.** It says something of the amount entered, which they are given, and none of the paper's words.
10. **A figure that rests on another figure, a table's row and a proposal still open are not asked**, and carry no answer. One recorded before this reads `null` twice.

**Found by chance, and left so** (nothing is then said): the same number in another row or column of a passage that takes in several; a fund's or an account's number with the amount's value. **Doubted though true, and left so:** the cell cited is a label with a number in it ("Fund 1010") and the amount stands in the next one; what is said is then true of "the words cited for it". So too an amount told as a dozen, in shillings, in lakh wholly in words, or in a letter that a file's own text has for a digit ("$l,500") where nothing says that a machine read it, if another amount stands there. A wrong key of exactly three zeros reads "can't be told".

**Differs from the paper:** two years alone in a cell (ruling 4). "nine thousand pounds" reads "can't be told" wherever the place's words hold no name of its currency, as none does today; "nine thousand dollars" is found.

## The screens, as rulings (the same delegation)
12. **"Wasn't found" stands at once beside the figure; "can't be told" only in the opened row**, as undetermined, with why. It reads "This amount wasn't found in the words cited for it, as they were read. It is what a member entered.", and of a year or day that the words name another. The opened row then says to look at the passage, and to withdraw the figure and read it in again if it was entered wrongly. That others may vouch isn't offered: a vouching lifts nothing. *Tradeoff:* whoever never opens a row isn't told that a figure couldn't be looked for.
13. **Where only the amount is given, only the amount's doubt is**: another state, an adjustment, one set aside, a duty's limit, a document's list, a side of a contradiction, a determination's and a success's figure. Where its period stands beside it, both.
14. **A result says how many of the figures it counts weren't found**, above what it counted, in Money trail's checks and in Calculation: "The result rests on what members entered." A check that is undetermined gives no result, and says nothing. Only amounts are counted so, by the labels that were read; Calculation lists the first 100 of an input and goes by those.
15. **Money trail no longer says that a figure is its source's own**: its first sentence, what the columns Amount and Period mean, what a figure is, and a period whose dates can't be told ("Its period is given as ..."). True of a figure that was found too.
16. **Of a side whose label could not be read, a contradiction's page says so**, since the amount stands there as the side's words.
17. **Two figures of another kind, phase, stage or currency, or counted in two stated ways, get no button and aren't called undetermined**: the page says that they are never recorded as one amount and may still belong to one contract, and what differs stands beneath. Where a member said already that they are two, "one amount" isn't offered either, there and in the opened row. A period or a side that differs keeps both buttons. *Tradeoff:* two such figures keep no record of being looked at. Two picked in the table still have the act; its refusal now asks for nothing more.
18. **A payment without an event says "because nobody has recorded when it moved".** Opened, where its period is one day, that day stands there with what to do and the way to the Timeline. Of an event that the member can't see it says that instead, for somebody did record it.
19. **A trail's heading counts the withdrawn apart** ("figures included: 7, 2 of them withdrawn"), only where every included figure was read, so not past 100. The list of trails says how many were included, as before.
20. **The day a date is counted from is told as the day given for the count** (F21): "Counted from the day given for when the office received it:", and so for sent and served, in `ui/action` and on How this date was worked out. It is so whether the day was typed or is a recorded receipt.

**No mark, and told untruly by silence:** a figure that rests on one that wasn't found (ruling 10; notice-resting-figure.md); and figures set beside each other while a calculation waits for a choice (notice-differing-figures.md).

## Money's contract: 100,910 to 99,869 bytes
First, as a commit by itself (4ff90855ee): the imports of `declare`, `handle`, `together`, `resting`, `expunged`, `find` and `feed` are taken by file, as `intake/text` has it: 99,004. No comment and no type changed.
Then, of `recordFact`'s text, one sentence ends earlier, at "as `AccountingPeriod` states." What went, and where it stands, at `AccountingPeriod`:
- "by the fiscal year of the body it names, whatever the team states, else by the team's own statement or its jurisdiction's": "A label naming a body is placed by that body's fiscal year in the profiles, whatever the team states; one naming no body by the team's own statement, else by the fiscal year the team's profiles give where they agree."
- "where no year can be read, the fact is held with its period undetermined, stating why": "Where no year can be read, the fact is held, not refused, with `undetermined` saying why ... and its `period` is `null`".
No other sentence went.

## What an AI is told
11. **`read_money_fact`, `money_of` and `money_fact_labels` each say what `inText` means, and to say whose word it is** (commit f0137a6108). Settled by Arch under item 1315: it lands with the rest. Of a table's row and a figure that rests on another nothing is said, as no `inText` stands there. *Tradeoff:* some more words in each look; their share of a part's looks in its budget (src/tools.ts of `app/plane`) wasn't measured anew.

## Canon texts asked of Arch
- s9p9w3: of its "(Not built yet for figures, for a day on the page of a proceeding, and for a plan's dates on the plan's own pages.)" the words "for figures" go with this. Add to its last paragraph: "No duty is set running or cleared, and nobody is told to be late or in time, by an amount or a day of a figure that wasn't found either, and no machine sets two sources against each other by it." qqjv86 and gf8az9 stay.
- For Arch to settle, weight 3: whether a second member's word that the page does print it should lift "not found" (tradeoff of 2).

## Notices met
- **nygr4g9e9**: whole, once notice-case-conflict.md and notice-case-calculation.md are raised: a case's words, which it names too, aren't in this change.
- **nsexq9g6s**: 1-3 and 1-6 whole; of 1-5 the words and the way to the Timeline. That a figure already recorded is tied to the event from there isn't built: it closes once notice-tie-to-event.md is raised. What was left of its part 2 came with claude/sm-b24-twice.
- **ngzzwgsts**: whole, with claude/sm-b24-leads, which mended who began to hold an office, and F20. F21 is here.

## To be raised (texts beside this file; none is raised by the builders)
notice-case-conflict.md (weight 1), notice-case-calculation.md (2), notice-objective-total.md (3), notice-tie-to-event.md (3), notice-resting-figure.md (3), notice-differing-figures.md (3).

## Old cases changed
- `substrate/money` test/workers/reads.cases.ts: the two labels told in full have `inText`, `null` twice, since nothing reads the texts there.
- `slice/breach-effects` test/workers/figures.cases.ts (Port's): the same of the figure told in full. One line and its comment; no code of that package changes.
- `slice/contradiction-acts` test/workers/world.ts: a case may give a reader (`figures`).
- `ui/subjects` test/money-compared.test.ts: two figures of another stage read `never-one`, and `told_apart` no more.

New: `ui/subjects` test/figure-in-text.test.ts; `ui/document` test/amount-unfound.test.ts; `ui/matter` test/figure-unfound.test.ts; `app/plane` test/in-figures.test.ts; `substrate/money` test/in-text.test.ts; `substrate/obligations` and `slice/contradiction-acts` test/figures-in-text.test.ts.
