# Findings, group F

## F1 — No file can be added: "Add this file" does nothing, and says nothing (weight 2)
- `/app/add`, tab "A file or photo", as ann, wide; with and without the wizard's guide; done three times.
- A PDF was chosen, "I was handed it", who it came from, who has held it since, "B: they could compare…", then "Add this file".
- Stands there: nothing. The page is as it was, no progress, no refusal, no link to what came in; Held captures lists nothing new.
- The page threw: `begin_upload is an act of its own, never a step of another`. Nothing reached the program (no request after `source_part_standing`).
- Should: the file is captured and the member led to it (a0ngsg, step 1 of 8tr1fd; the acts of Add).
- Cause, as read: `ui/intake/src/bring.ts:200` sends `begin_upload` as a step of another act; `ui/shell/src/acts.ts:746` refuses that where `mayBeStep` (`shell/src/weight.ts:85`) says no, since `begin_upload` has a rung or an effect. `ui/entry/src/give.ts:297` does the same.
- Picture: shots/f/a8-added.png

## F2 — The wizard "Follow the money" asks at step 2 for an act that isn't on the page it opens (weight 3)
- `/app/money`, as ann, step 2 of 5: "Read just the figures you need, each with its stage and period." → "Show me where" answers "The button isn't on this page now. Something may have to be opened or chosen first, or this act isn't one you can do."
- "Read a figure" stands only in a trail that was opened, or on the money of somebody. Starting a trail is step 3, after it. A new member isn't told which it is.
- Should: 81va3k comes before tkg27c in 8tr1fd, so a figure can be read with no trail; or the guide says to open one first.
- Picture: shots/f/a6-step2.png

## F3 — A fiscal year "as printed" is refused as it is printed, with a reason that isn't so (weight 3)
- `/app/money/MSR-2026-0001` › Read a figure, as ann. Passage: estimates-2026-27.xlsx, whose column is headed "Year 2026/27". "Its fiscal year, as printed" (help: "Such as FY2022. Fill in this, or the dates below, or both."), no dates filled in.
- "Year 2026/27", "2026/27", "FY2026/27", "2026-27", "FY2027": each time "Refused. The period does not begin before it ends, or its dates can't be read. Reason: because the year's name does not fit its dates. Check both dates. Nothing was changed." There are no dates to check.
- Only the profile's own label, "FY2026-27", is taken. Nothing says so.
- Should: what the paper prints is taken (the town's profile itself lists "Year 2026/27" as a form of its fiscal year, `fiscal_year_forms`), or the refusal says which name the year goes by, or that dates are needed (81va3k: each figure with its stage and period).
- Cause: `substrate/money/src/period.ts` `placeLabel` compares the label with `label` of the profile letter for letter; it reads no `fiscal_year_forms`. The words are `label_outside_year` in `edge/words/src/words/codes/substrate-money.ts:105`.

## F4 — One price, stated in two papers, is told as "They state two payments." (weight 1)
- `/app/money/MSR-2026-0001`, as ann: pick both rows (contract, £72,000.00, Committed, September 1; minutes, £72,000, Adopted, September 14), "Compare the two". Done twice.
- Stands there, as a sentence of Civicsmith's: "Two sources compared · £72,000.00 · £72,000 · They state two payments." Nobody has said so.
- The papers: contract, clause 2, "The total price of the works is £72,000."; minutes, "The board approved contract 2026-14 with Dray and Sons for a total price of £72,000." One price of one contract, and neither says that anything was paid (the same screen says "no money moved" of both).
- There is no way to put it right: "They state one payment", with a reason, is "Refused. These figures can't state one payment: what their sources say of them differs. Grade on: Proposed, adopted, adjusted or actual / Grade on: How far the money has gone / Grade on: Period / Compare what is named here, or say that they are two."
- Should (pzv6rp): the difference is named (stage and date), and that they are two payments isn't said unless a member said it (8ghvb1).
- Cause: `substrate/money-sums/src/questions.ts:171-177` answers "two" wherever nobody said anything and the two can't be one; the words are `edge/words/src/words/codes/substrate-money-sums.ts:97-98`.
- In the same place: "How far the money has gone: Committed –" gives nothing for the second; and "2026-09-01 – 2026-09-14" and "Actual – Adopted", two values with a dash, read as a span (weight 4). In the refusal "Grade on:" stands before things that are no grades (`outside/refusals.ts:354`, `refusal.fact.axis`; weight 4).
- Pictures: shots/f/c1-compare.png, c3-one.png

## F5 — "The sum would mix money committed with money spent", where nothing was spent (weight 1)
- `/app/calculation/MSR-2026-0001` ("Work out a total of these figures" of the same trail), as ann: "Look at its figures first", and "Work it out".
- Stands there: "The calculation can't be worked out as it is written. Reason: The sum would mix money committed with money spent."
- The trail holds what the contract commits and what the board approved (a plan, "no money moved: this is a plan"). No figure of it says that money was spent.
- Should: that a figure that was adopted and one that is committed can't be added.
- Cause: `found/calc/src/evaluate.ts:102-103` gives one code, `sum_mixed_stage`, for a different phase and a different stage; words in `edge/words/src/words/codes/found-calc.ts:94`.
- Picture: shots/f/c3-total.png

## F6 — "The columns named do not match the cells", where they do (weight 3)
- `/app/calculation` › Declare the table, payments-2026.csv, its eight columns in order; "Supplier number" said to be "A vendor number" and "Contract number" "A contract or purchase order number", as the form offers for each column.
- "Refused. The columns named do not match the cells. Field: What a column holds, given to two columns. Number: 4. Check the heading row and the kind of each column. Nothing was changed."
- The names do match. What it means is that only one column of a table may hold an identifier; neither the form nor the refusal says so, and "Number: 4" doesn't say that it is the column "Contract number".
- Cause: `substrate/datasets/src/datasets.ts:195` (`schema_refused`, `column_role`).
