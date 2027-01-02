# Findings, story 1 (copy s1, main at c8aa3b89c5; wide, as ann unless said)

## 1-1. The guides. On "A file or photo" a guide says that the button isn't on the page, while "Add this file" stands there. Weight 3
- Get there: Pier 7 > Add a document > A file or photo > Show me how > Follow the money > Start it > Show me where.
- Stands there: "The button isn't on this page now. Something may have to be opened or chosen first, or this act isn't one you can do." On "From an address" it rings Capture. A budget or a press release on a member's own machine is the plain case of this step.
- Should: the act that brings the budget or the claim in is rung, by file too (a0ngsg, 1sxerg; item 1354).
- Code: ui/wizards/src/library.ts:152, 179, 236, 257 know `capture_address` alone; ui/intake's file form marks its button with no `data-act` or `data-leads` of it. So "Get a record", "Check a claim" and "Follow a proceeding" have it too. No open notice on ui/wizards or ui/intake.
- Picture 1-1-guide-file.png. Nothing logged.

## 1-2. Money. A figure or a year that its passage doesn't have is told as the source's own, without a word. Weight 1 (untrue of a government), by one wrong key
- Get there: Money trail of Pier 7 > Read a figure > passage "Harbour fair", budget-2026-27.xlsx (it prints 9000, and "Year 2026-27") > "£90,000", Spending, Proposed, FY2026-27 > Read a figure. The same with "£9,000" and the year "2031-32".
- Stands there: "Spending … Proposed FY2026-27 £90,000 … Capture C", and beneath the table "Each column says what the figure's own source says." The passage is never shown beside it; the row opened says only "Typed by a member". Nothing says that the passage has no such number, or year.
- Should: as a day, a person's fact and a rule's words have since the first walk: held against the passage's text, and where it isn't there told as the member's reading (s9p9w3, whose body names words, days and facts of a person and not figures; zmnmcn "as the source printed it"). Nothing refused.
- Code: substrate/money `recordFact` keeps no answer of it; ui/subjects/src/money-figures.ts. Open notices of substrate/money and of moneyTrail (nsexq9g6s, nfsry6s34): none has it.
- Made twice. Picture 1-2-ninety-thousand.png. Nothing logged. The £ isn't printed in the workbook either; the form asks for it, so that alone isn't told here.

## 1-3. Money. "Nobody has said whether they are one amount", yet saying so is always refused; only "two separate amounts" is taken. Weight 2
- Get there: Money trail "Pier 7 decking" > pick both rows (contract £72,000.00, Committed, 1 September; minutes £72,000, Adopted, 14 September) > Compare the two > They are one amount, told more than once > a reason ("The minutes approve this very contract at this price.").
- Stands there: "Undetermined, because what is recorded of the two differs, or one document gives both, and nobody has said whether they are one amount"; then "Refused. These figures can't be recorded as one amount: what their sources say of them differs. In: Proposed, adopted, adjusted or actual / In: How far the money has gone / In: Period. Compare what is named here. If they are separate amounts, say that instead."
- So the page waits for a word that it never takes, and sends the member to the other button, which is untrue: it is one price of one contract. A price approved and then signed is always so.
- Should: the difference named (stage and day), and a way to say that both state one price; or, where a plan and a commitment are never one amount by design, no button and no "nobody has said", but that the two are stages of one thing (pzv6rp, 08rvry).
- Code: substrate/money/src/alike.ts (phase, stage, period hold two apart), substrate/money-sums/src/questions.ts; ui/subjects/src/money-checks.ts offers it. What is left of the first walk's F4, whose "They state two payments" is gone. No open notice. Seen by Ben too. Picture 1-3-compare.png

## 1-4. A contract's own page, and Explore from it: "The record joins nothing here yet", while £72,000 is recorded on it. Weight 3, untrue of the record
- Get there: Money trail "Pier 7 decking" > the row of £72,000.00 opened > "What it is about: Contract No. 2026-14" > its page. Then Explore connections there.
- Stands there: "The record joins nothing here yet. A connection comes when a document names this beside something else, or when you add a fact below." Explore: "The record joins nothing to this by the kinds you follow, on that day", with Money among the kinds. "Its money", in the closed fold "Follow from here", has the £72,000 from the City to Dray and Sons on this very contract.
- Should: the figure that concerns the contract is among its connections by money, or the page says that there is money recorded on it, with the way there (56qa64, 4f0xx6, 9yzbj1). "Front door: Explore connections on any … contract".
- Code: substrate/traverse knows money as from payer to payee alone, never by what it concerns; ui/subjects/src/person-graph.ts says "nothing". Same kind as the first walk's F20, which is mended between two parties. No open notice on substrate/traverse, ui/find, ui/subjects. Picture 1-4-contract-page.png

## 1-5. Money. A payment whose row gives its day reads "When it moved: Undetermined, no day stated". Weight 3, untrue of the paper
- Get there: any figure read as Paid, such as £36,000.00 from payments-2026.csv (its row: Date 2026-09-04), with its period 2026-09-04; open its row in the trail or on its own page.
- Stands there: "WHEN IT MOVED: Undetermined, no day stated · STAGE Paid · PERIOD September 4, 2026", and "A passage that dates it would help, such as an entry in the accounts or a report. Record the event on the Timeline, then read the figure in again and name that event." The passage cited is that entry and dates it.
- What is missing is a payment event that a member records, not a day in the paper. To mend it a member has to leave, record an event, read the figure a second time and withdraw the first, for each payment.
- Should: say what is so, that nobody has recorded when it moved, beside the day of its period; and have it recorded from there ("Record when it moved", an act of ctghwy; 8ghvb1, undetermined says why, truly).
- Code: edge/words money-screens.ts:213 `screen.money.moved-untold`; ui/subjects/src/money-states.ts. No open notice. Picture 1-5-no-day.png

## 1-6. Money. "figures included: 7" counts withdrawn figures, while the picture beside it says 5. Weight 4
- Get there: Pier 7 decking > include a figure > withdraw it on its page > back to the trail.
- Stands there: "Money trail · figures included: 7", "5 figures to Dray and Sons"; two of the seven rows are marked withdrawn, and "Included".
- Should: one number for one thing; a withdrawn figure is no part of it, or is told apart ("7, 2 of them withdrawn"). Code: ui/subjects/src/money.ts, `trailOn`. No open notice. Seen twice (both trails' lists). Picture: shots/s1/e16c.png

## 1-7. Calculation. "Quarter", over payments that reach beyond it, is only refused, and not how to go on. Weight 3
- Get there: a trail of the three payments (4 September, 27 November, 4 December) > Work out a total of these figures > From 2026-10-01, To 2026-12-31, "Over which period are they taken? Quarter", Add up > Look at its figures first, or Work it out.
- Stands there: "This could not be read. The calculation can't be worked out as it is written. Reason: The sum would mix different periods. Step: total. Look at the step named here." No step named "total" stands on the page, nothing says which figure lies outside, nor that From and To choose nothing. (Look first, and press without "how the figures are made one": "Say how the figures of one period are made one.", clear.)
- What works, and is told nowhere there: (over a table the form offers it by itself, "The days above, from the first to the last", and the total is right; over a trail it does not) "A period you name", with the same two days: 45,500.00 GBP, the September payment named as left out.
- Should: the refusal says which way leads on (ktanx7, refusals teach), or the quarter of From and To is offered as that period (55y2x9).
- Code: edge/words codes/found-calc.ts:99 `sum_mixed_period`; ui/subjects/src/calculation-figures.ts. No open notice. Made twice.

## 1-8. Calculation. What the team worked out is listed nowhere but in Find. Weight 3
- Get there: work out a total; go back to Pier 7 > Calculations.
- Stands there: "Count, add up or compare what your team holds", tables, samples, spreadsheets; no calculation, though two were just made and the seed has one more. Neither the trail whose figures were added up nor the project leads to it. In Find, with its name typed, it is there ("… · 45500.00 · GBP · Total · Not checked yet").
- Should: a member, and the one who is to check it, finds it from where it belongs: the trail or the Calculations page (07x2fv, "a second member may check it").
- Code: ui/subjects/src/calculation.ts asks `calculationsOf` only on one calculation's own page (line 912). No open notice. To be looked at against what the canon gives the screen.

## 1-9. Calculation. "Go on to the columns" with no name typed does nothing and says nothing. Weight 3
- Get there: Calculations > Declare the table > choose the document > leave "The names of its columns" empty > Go on to the columns. The member isn't told that Civicsmith doesn't read them from the file's first row, which stands in the passage above.
- Should: say what is missing, as "The names of its columns" in the assistant's own way does (`screen.calculation.columns-needed` is there). ktanx7.
- Code: ui/subjects/src/calculation-forms.ts:177-185 takes an empty list. No open notice. Made twice.

## 1-10. Question. "Ask for a check by expertise" is missing where a project's owner opens the question by its name. Weight 3
- Get there: Pier 7 > draw on the question > press its name in the project's list (two links, both to /app/question/<question>): "Checks asked for: Nobody has asked for a check of this.", and no way to ask. By "Open it" beside it (/app/question/<question>/<project>) the same page has "Ask for a check by expertise".
- Should: the owner can ask from either; or the page says that it is asked from the project, and leads there (4yschd, v1cqjq).
- Code: ui/question/src/doing.ts `checking` (`address.within`); the project's page gives its question links without the project. No open notice on ui/question or ui/matter seen. Made once, read in the links.

## 1-11. Explore connections. Every sum is "A figure of money", so five chains read exactly alike. Weight 3
- Get there: People > Dray and Sons > Explore connections.
- Stands there: five rows "Dray and Sons ← A figure of money ← City of Port Ellery · Steps: 1", and five lines so named in the picture. None says which sum, or whether it was paid, only committed or adopted, and the words lead nowhere; "Show each step's source" names the document alone ("Rests on contract-2026-14.pdf"). The picture on the page of Dray and Sons itself does say it: "£72,000 · Committed · September 1, 2026", "£36,000.00 · Paid · September 4, 2026".
- Nothing untrue: a price only committed is nowhere "Paid" here (the first walk's F20 and its like are mended). But a member can't tell a promise from a payment.
- Should: amount, stage and day on the step, with the way to the figure (cn5er6, each step cited; s4een1).
- Code: ui/find/src/explore.ts words the step by its kind alone; ui/subjects/src/person-graph.ts has the words. Notices of ui/find and ui/shell: none has it (nq3es252q is the lines and labels cut off at the frame, seen here again: "rt of", "C").
- Picture 1-11-explore.png

## 1-12. The guide "Follow the money", step 4: "The button isn't on this page now", on the trail itself. Weight 3
- Get there: the guide, on "Pier 7 decking", step 4 "Include or leave out each item, with a reason" > Show me where.
- Stands there: "The button isn't on this page now. Something may have to be opened or chosen first, or this act isn't one you can do." Every figure there was decided on already. "Bring in a figure you hold", and each row, which when opened has "Leave out with a reason", lead to it, and neither is rung. Steps 1 to 3 and 5 are right (1 but for 1-1).
- Should: what opens it is rung (item 1354; the shell has `data-leads` for it). Code: ui/subjects/src/money-page.ts `opens`, money-figures.ts. No open notice. Made once. Picture 1-12-guide-include.png

## Seen, and no finding
- "Year 2026-27" is refused for the town's own "FY2026-27", with that name given: its profile writes "Year 2026/27" (hqqbnv).
- The list of events for a figure offers another contract's award too, each with its contract named; the walker chose wrongly once, and nothing warned. Put right by withdrawing.
- /app/explore/nonsense (an address that is no id) still says "From something with no name in the record yet". Only a typed address leads there.
- "4,125.50 GBP" in totals beside "£4,125.50" in the trail. Looks only.
- A trail begun by the guide from "On Add" without a project stands under "Money trails of no project". The member isn't asked for which project.

## Notices, looked at again at the walk's end
"No open notice" above was so when each was written. Since then, gathered from this file: 1-4 is in `ndr52tnr3`; 1-7, 1-8 and 1-9 are in `n3x6ybnyc`. For 1-10, 1-11 and 1-12 none was seen on ui/question (looked at before 1-10 was written), ui/matter, ui/find, ui/wizards, ui/subjects. For 1-1, 1-2, 1-3, 1-5 and 1-6 the packages may have been gathered too since; look before raising.
Looked again after that: 1-1 is in `n2nk6rpe5`, 1-2 in `nygr4g9e9`, 1-3, 1-5 and 1-6 in `nsexq9g6s`. Left without a notice: 1-10, 1-11, 1-12.
