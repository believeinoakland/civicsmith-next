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
- The same in "Check a claim": step 6 (Work it out) and step 7 (Draw a random sample) on `/app/calculation`, step 8 on `/app/add`: "The button isn't on this page now", while "Draw a random sample" does stand on that page as a button.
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

## F7 — A total is stated for a period that its rows don't lie in (weight 1)
- `/app/calculation/table-…` (payments-2026.csv read in; "Date" said to be days, each row of a day) › Work it out, as ann: From 2026-09-01, To 2026-09-30, Total of "Sum", rows whose "Contract number" is 2026-14. "Look at its figures first" and "Work it out" take it without a word.
- Stands there: "What was paid on contract 2026-14 in September 2026? · A computed fact · Total · September 1, 2026 – September 30, 2026 · 81,500.00 GBP".
- The paper: one payment in September, 2026-09-04, 36,000.00; the others are of 2026-11-27 (36,000.00) and 2026-12-04 (9,500.00). September's total is £36,000.
- From and To only label the result: no row is left out by them, and the form doesn't say so. The nearest to a warning is "with no exact days: 3", which isn't so either, since each row has its day. (Under "How its figures are taken" the form says "One that crosses the edge of the period you choose is left out and named.")
- With the year 2026 the same total is right (81,500.00).
- Should: rows outside the stated period are left out and named, or the result says that they weren't looked at for their dates (55y2x9: a total names its quantity, scope and period).
- Pictures: shots/f/e1-sept.png, d9-res.png

## F8 — "No amount committed is recorded", where one is; and no word of what is missing (weight 2; untrue of the record)
- `/app/money/MSR-2026-0001` › Committed against paid › Contract No. 2026-14 › "Add them up over this period" (Year 2026). Before it, ann read in £72,000, Payment, Actual, Committed, September 1, 2026, "What it is about": Contract No. 2026-14, and three payments (£36,000.00, £36,000.00, £9,500.00) about the same contract. Done twice (the first £72,000 had an open end; withdrawn, and read in again with both days).
- Stands there: "Committed against paid · Undetermined, because no amount committed is recorded · Looked for in what your team has recorded, and no further." Nothing tells how to go on.
- "Bring in a figure you hold" of the same contract lists "£72,000 · Payment · Committed".
- What is meant: a committed amount counts only where it is tied to an *award event* of the contract (g2kmmr; `substrate/money-sums/src/contract-money.ts:59-97`). Should (43kvbx): say that no committed amount is tied to the contract's award, and lead to recording it.
- Beside it "The figures that were counted" opens on nothing useful, and "Amount signed against amount awarded · Undetermined, because no signed amount is recorded".
- Picture: shots/f/e6-cvp.png

## F9 — The picture of a trail with six figures runs out of its frame and loses its figures (weight 4)
- `/app/money/MSR-2026-0001`, as ann, wide, six figures from the City to Dray and Sons. Two of the six lines leave the frame at both sides; two amounts (£72,000.00 of September 1, £36,000.00 of September 4) stand nowhere in it; the amounts of the others stand between the lines, one beside the box of the City, so none can be matched with its line. No line shows which way the money goes, though the heading is "Where the money went, as a picture".
- Picture: shots/f/e5-six.png

## F10 — Two equal payments can't be told apart where they are brought in (weight 4)
- `/app/money/MSR-2026-0001` › Bring in a figure you hold › Contract No. 2026-14: twice the same row, "£36,000.00 · Payment · Paid · City of Port Ellery · Dray and Sons", with no period; the member is to give a reason for each. They are of September 4 and November 27.
- F8, more: an "Award" was then recorded on the contract's own timeline (September 1, 2026, from the contract). In "Read a figure" with the City as who paid and "Contract No. 2026-14" as what it is about, "The event it comes from" doesn't offer it: only events of who paid (else of who was paid) are looked for (`ui/subjects/src/money-forms.ts:102-104`), never those of what the figure is about. So the one event that would make the comparison work can't be chosen, unless it was recorded as concerning the City too. (shots/f/f5-form.png)

## F11 — The answer of "Committed against paid" is the program's own notation, and reads the wrong way round (weight 3)
- `/app/money/MSR-2026-0001` › Committed against paid › Contract No. 2026-14, Year 2026, once a committed £72,000 was tied to an Award that concerns both the City and the contract.
- Stands there: "Committed against paid · Hint · machine work · paid=GBP +81500.00;committed=GBP +72000;relation=higher committed · Looked for in what your team has recorded, and no further."
- The amounts are right (36,000 + 36,000 + 9,500 = 81,500 paid, 72,000 committed). But a member reads "higher committed" as "more was committed than paid", and it is the other way round: £9,500 more was paid than was committed.
- Should (43kvbx): a sentence, such as "Paid: £81,500.00. Committed: £72,000. More was paid than was committed."
- Cause: `substrate/money-sums/src/checks.ts:232` (`derivation`), drawn as it is.
- Picture: shots/f/f5-cvp.png

## F12 — A figure whose source names nobody is lost once the page is left (weight 2)
- `/app/money/MSR-2026-0001` › Read a figure, as ann: £48,000, Revenue, Proposed, FY2026-27, from estimates-2026-27.xlsx; "Who paid" and "Who was paid" left out, as the form says ("Only where the source names them. Otherwise leave it out: it is then shown as not stated."). "Recorded by ann". It stands in the list below for that moment, "nobody has said yet".
- After the page is opened again it isn't there, and nothing leads to it: "Bring in a figure you hold" asks "Whose money is it?" and knows only a person, body or thing named by a figure; the money of the City doesn't list it; Find finds no figure; the document's page says nothing of it. So it can be neither put in a trail nor withdrawn. A line of a budget is mostly of that kind.
- Should (81va3k, tkg27c): each figure read can be included or left out, with a reason, later too.
- Picture: shots/f/b7-read.png (listed), b9-bring.png

## F13 — Acts that the canon gives Money trail aren't on the screen, and are named nowhere as owed (weight 3)
- `/app/money/MSR-2026-0001`, every row opened, a committed, an adopted and a paid one, as ann. Not there: "Why B, and what would raise it", "Get the city's own copy", "Ask a member who knows budgets", "Keep my reading as a hunch" (ctghwy). The grade "Capture C" of a figure can't be pressed, and nothing says why it is C, though the document's own page says "Capture B".
- Neither the plan's section 5 nor `docs/engineering/slices/port/OWED.md` names them. (The reading of a figure: `substrate`'s; "Ask the city for the record" is named, and left out here.)
- Picture: shots/f/h1-paid.png

## F14 — A code of the program's instead of a reason (weight 4)
- `/app/calculation/table-…` › Draw a random sample, 500 of 200 rows: "Refused. The sample is larger than what it is drawn from, or its starting number is empty. Reason: draw_too_large. Choose a smaller sample. Nothing was changed."
- And in the method of a share, "0.620000000000 · 124 of 200" (`/app/calculation/CALC-2026-o5vegm9w17e5bm1h`).

## F15 — A share cited in a question loses its form and its denominator, and is "checked" by the one who made it (weight 3)
- `/app/question/INQ-2026-hwb98uyyjlobyttm`, as ann, after citing the calculation (its own page: "124 of 200 · 62%", "Agrees · … · accepted by ann").
- Stands there: "Share of reported potholes mended within 10 days, 2026 · Worked out from what your team holds · It came to 0.620000000000 · checked by ann".
- Should: "124 of 200, 62%" (07x2fv: the share with its denominator). Ann made the calculation and accepted it herself; nobody else looked at it, so "checked by ann" says more than was done (its own page says "accepted").
- Picture: shots/f/k3-q.png

## F16 — "Nobody has recorded a day it was still in force", where somebody has (weight 3; untrue of a rule's record)
- `/app/standard/STD-2026-8p7t9ua4s9t2cg0x` (P.E.B.L. § 21), as ann, after recording that it was known to be in force on December 14, 2026 (clerk's certificate). "Check this date" for December 15, 2026.
- Stands there: "On December 15, 2026: Undetermined, because its source states no end, and nobody has recorded a day it was still in force", while the same page shows "Known to be in force through December 14, 2026 · recorded by ann".
- Should: undetermined, because the last day it is known to be in force is December 14, 2026.
- Beside it: before that record, the very day on which the rule's source says that it came into force ("In force from 1 May 2019"), May 1, 2019, was also "Undetermined, because its source states no end…" (shots/f/l1-8p7.png). A rule is in force on the day it begins.
- And "Check this date" with no day chosen does nothing and says nothing.

## F17 — The two ends of a rule's time are told as a list of days (weight 4)
- `/app/standard/STD-2026-u4ntmr3nygbwttib`, as ann: "in force: April 1, 2026, November 9, 2026", and after "Check this date" for November 9: "It began April 1, 2026 · November 9, 2026". Should: from April 1, 2026 until November 9, 2026. (shots/f/m1.png)
- "Check this date" of the first entry, "In force from: 1 April 2026" and no end, is right for March 31 and undetermined after; and the vote that revoked the order (minutes of November 9) can be held against it only by entering the order again with an end, whose help says "only where the passage above states it": the passage above is the order's own and states none. "Relate to a law" on a policy offers "which rule this one carries out" and no ending.

## F18 — Invented words are shown as the rule's own words that give an office a power (weight 1)
- `/app/person/ENT-2026-0008` (Harbour Master) › Enter a power, as ann: Bylaw No. 1241, "The words that give it" (help: "Copy them from the rule, as they stand there."): "The Harbour Master may close any pier for ever."; "What it lets them decide": "close a pier". Taken at once.
- `/app/power/DUT-2026-wn7gmgr3ngb6zk9u` then says: "Whose power: Harbour Master · Given by: Bylaw No. 1241 · The part that says so: The Harbour Master may close any pier for ever." No mark, and nobody's name beside it.
- The paper (bylaw-1241.docx), which the team holds as that rule's text, has no such words. The seed's own power shows it too: "Clause 5. The Harbour Master may lease a pier for up to ten years." with a full stop, where the paper goes on: ", except as provided in clause 5(a)."
- On the same page a document's reason is told rightly: "Because the mayor's cousin asked for it. · In the office's own document · lease-pier-7.docx · These words weren't found in the document's text as it was read · recorded by ann".
- Should (71c24g: which rule gives it and in which words): the same mark, "These words weren't found in the rule's text", and who entered them. The power was withdrawn after.
- Pictures: shots/f/n6-false.png, n7-said.png

## F19 — A reason that isn't in the document is told as "Stated in the office's own document" (weight 1)
- `/app/power/DUT-2026-vr573pc5ddlzwvug` › State what a document says › The reason given, lease-pier-7.docx, "The office's own", words: "Because the mayor's cousin asked for it." Taken, and there marked "These words weren't found in the document's text as it was read".
- "Make a table of these acts" then keeps it without that mark: `/app/calculation/table-61e4241a0b8de9894a9c1303fca5afe45f6a404c023a837ff566a7af601465ca`, column "The reason given": "Because the mayor's cousin asked for it."; the act opened: "Whether a reason is stated: Stated in the office's own document".
- The lease gives no reason at all. The table is what is measured ("How often is a reason repeated word for word?").
- Should: the mark goes with the words wherever they stand, and such a reason isn't "stated in the office's own document".
- Pictures: shots/f/n7-said.png, o1-acts.png

## F20 — "The record joins nothing to this", where it holds three payments and a contract price between the two (weight 2; untrue of the record)
- `/app/explore/ENT-2026-0009` (Dray and Sons), as ann, "Follow the money", and "Explore" with "Money" ticked; the same from the City of Port Ellery (`ENT-2026-0005`). As of today, September 1, September 4 and with no day.
- Stands there: "As a picture · The record joins nothing to this by the kinds you follow, on that day. That says nothing of what is not in the record." With every kind followed ("Every kind of connection is followed."), no step of money is in any chain either.
- The record holds, between just these two: £36,000.00 paid, period September 4, 2026; £36,000.00, November 27; £9,500.00, December 4; £72,000 committed, September 1; £72,000 adopted, September 14. The money trail of the same figures draws them as lines "Money" between the two.
- Should (6g85g5, cn5er6): each a step, cited and graded; a chain that ends in a payment is what the journey is for.
- Cause, as far as seen: the op `explore` answers `paths: []` for `money_flow` at every `at`, at noon of September 4 too. `substrate/money/src/flows.ts:41-52` leaves out what doesn't hold "on that day", so that on any other day than its own a payment is told as no connection; why it isn't there on its own day either I didn't find.
- Beside it: a preset answers as of today, while the day that the member wrote stays in its field (September 4 in the field, "as it stood on December 31, 2026" at the head). And "Steps at most" takes 0 and 11 without a word (help: "Between 1 and 10").
- Pictures: shots/f/q4-day.png, q2-money.png
- (F20, corrected: with 0 and 11 the answer says "of 1 steps at most" and "of 10 steps at most", so it is told; only the field keeps the number.)

## F21 — "Every step of it cites its source", over two steps that cite nothing (weight 3)
- `/app/explore/ENT-2026-0009` to Tobias Fenn › the one chain found › "Check this chain", then "Show each step's source", as ann.
- Stands there: "Every step of it cites its source, so there is nothing to work out again. Read its sources to check it." Right beneath it: "Dray and Sons ← Concerns ← Vote · It cites nothing." and "Vote → Concerns → City of Port Ellery · It cites nothing." Both rest on a member's own word (grade D).
- Should (cn5er6, pgsq3s): that two of its four steps cite nothing; such a chain is a lead, and those steps are marked "declared, not evidenced", which they aren't.
- Picture: shots/f/q6-check.png

## F22 — The picture on Explore isn't of what was asked, and its events have no name (weight 4)
- The same page: "From Dray and Sons to Tobias Fenn", but the picture shows only what is two steps round Dray and Sons, and neither the Harbour Master nor Tobias Fenn. Three boxes say "an event" and nothing else, though the list calls them Vote, Signing and Award; every box is empty inside.
- Picture: shots/f/q6-check.png

## F23 — A source attached to a declared tie takes the tie's meaning away, and the tie stays "not evidenced" (weight 3)
- `/app/explore/ENT-2026-0007` to Dray and Sons, as ann: the tie "Tobias Fenn → Member of, declared, not evidenced → Dray and Sons", "Attach a source" (contract-2026-14.pdf, page 1).
- Stands there: "It is attached. The step now rests on that passage." But the same step still reads "declared, not evidenced · A lead, not evidence · Attach a source", and a second chain has come: "Connection C · Tobias Fenn → Stated in a source → Dray and Sons". What is stated in a source (that he is a member of it) isn't said; and the passage says no such thing, only that both signed.
- Should (77x9wk): the declared step becomes evidence, still "Member of", with its passage.
- Pictures: shots/f/q8-tie.png, r1.png

## F24 — A thing that isn't there is told as a thing with no name yet (weight 3)
- `/app/explore/ENT-2026-0999`, as ann: "Explore connections. From something with no name in the record yet, as it stood on December 31, 2026." There is no such thing in the record. Every other screen says that there is none that you can see.

## F25 — On naming a register, a document the team holds is said to be asked for outside, and one it holds is told as not held (weight 3)
- `/app/registers` › A register that is not listed, as ann. "Or the document that holds its file": "Kettle Lane Signs" gives "Nothing your team holds that you can see matches “Kettle Lane Signs”. Try another word." payments-2026.csv has these words, and Money, Calculation and Standard find it by them ("Look for its words in the documents your team holds"). Here only names are searched, and nothing says so.
- payments-2026.csv chosen by its name, "Look at this document": "Its site is asked for the beginning of the file, under your name in the record. This leaves your team's Civicsmith. Someone outside will see it." The file is the team's own, handed over by the clerk; there is no site to ask, and nothing leaves.
- The same with "Work out what it would add" from that document: "Its site is asked for a small part now … This leaves your team's Civicsmith."
- And a register named "Anyone can read it", whose file is a document of the team's, can't be described: "Write the address of its file first."; only "Only somebody with an account there can read it" lets the document stand for the file, which is then what the record says of the register.
- Pictures: shots/f/s2-doc.png, s5-cols.png
