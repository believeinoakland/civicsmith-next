# The code of claude/sm-b33-rows, read by somebody new

1 January 2027. Read at 6f80af9e6, mended at 2fbdf018d67528ee7b8ce25266fffa4b271db841. **SOUND with the mend.** By reading, but for one file run.

## Mended
1. **Weight 3. A tab or a bar let a cut part "unless" or "not" from what it limits.** With a tab, `STATES` isn't asked, and `LEADS` has "to" and "the" but no "not", "unless", "if", "except". "Late work<tab>The City shall not pay for any of it unless / Elm Paving<tab>shows that the Council approved it." became two sentences; so did a tabbed line beginning with "unless waived". The same without tabs at the line before the first row ("All are due except / Elm Paving $4,100.00 / ..."). Now `OPENS` (a line's end, unless the word is a cell by itself, as "no" in a column) and `CARRIES` (a line's beginning, small letters) keep them whole. Tradeoff: a first row may stay with the line that leads to it.
2. **Weight 2. Rows of filled-up columns were not seen:** `GAP` took exactly one space before a bar and none before a tab, so "| Elm         | $4,100 |" showed no cell.

Three cases in `rows.test.ts`. No VERSION goes up again: each already went up in this unlanded branch.

## Looked at and sound
- **"or":** `partsIn` goes as deep as `takeAll` (`MOST_AROUND`), and an "or" inside "recipe" is handed over by itself. An id beside its answer, spellings, "or" as a whole text: right. A right recipe is sent back only for an "or" around one "always", told as the tradeoff.
- **Time:** every pattern goes through a line once; `isRowAt` is asked once for a line's first sentence.
- **VERSIONs** of the six jobs went up; no pin's digest and no word told to an AI moved; old cases hold by reading.
- **No page read,** each way: nothing matched, search cut, some words not searched: "Nothing was found in the text that was searched", true of each, with the words and what was not searched beneath. Pages found and not read, no text, no search, an empty scope: "No page was read for this". Neither says that there is nothing. Nothing hidden is told of: pages hidden or kept from the AI are not among the pages found, and the line on texts for members only stands always.

## Left, weight 1, as today
- A row's own heading ("Bills not paid") is another sentence than the row; it was already where it is short. An abbreviated month or a year of two figures shows no day. "subsection 3.05" at the end of two lines running passes for an amount.

## Runs
Types of `found/ai-jobs`; `rows.test.ts` once, green. Needless: none. To run at the joint: as left.md.
