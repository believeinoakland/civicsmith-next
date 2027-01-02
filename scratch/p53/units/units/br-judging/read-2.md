# br-judging: second reading, 1 January 2027, of 6918570349. Mended in fa23715f4c1ad5d76d39d47ae1325586d603c327

## 1. The commit, line by line
**Wrong day, mended:** a case number of letters and a year, "PLN-2026-14 December 2026", "PLN22-14 December 2026" (the code's pattern took a year only with nothing joined before it); "pp. 2, 3 May", "§§ 2, 3 May"; names that the list lacked: document, reso, subdivision, book, supplement, minute, bid, box, task, option, goal, count, type, category, region, apartment and the like.
**Right day lost, mended:** "Date of order 3 May 2026", and so of a permit, a contract, an application, an appeal, a claim and the like, "the" before it too. The first reader had left it as undetermined; a form's own words for a day are clear. Not so of a resolution, an ordinance, a section or an item.
**Time:** each pattern looks at 80 or 90 characters before a number, and DAY_BELOW looks back only from a day before a month. Nothing found that grows faster than the text. By reading, not measured.
**One judge:** program and checker still both call checkSentences and numberNamer.
case-needs.ts, outcome-screens.ts, matchers.ts, stated.ts: nothing to mend.

## 2. n581eq6qf
Not as the notice asked ("entered" in the list of words): then "In this case the clerk entered ..." would pass as the team's own word. Instead the WHOLE sentence must be one of Civicsmith's forms (`ONLY_AS_ENTERED`, sentences.ts): "A member of the team entered $90,000", "As a member of the team entered it: $90,000", "$90,000 is what a member of the team entered, and not the source's own words", "The result rests on what ...", "This amount was not found in the words cited for it". Several of them in a row pass. The amount is still held to members' words.
Refused, and so the author must part it: "A member of the team entered $90,000 for the rent."
**Port B (690e23e4b0):** merges with no conflict (git merge-tree, no merge made). Its two label sentences (figure_amount_entered, calculation_counts_unfound) pass, and it moves what a marked calculation holds to membersWords, which the mend goes by. The joined code was not run.

## 3. Who must act
docs/engineering/slices/port/owed/br-judging.md, for public-docket, public-read, and also found/recognisers and slice/case-check-forms, which this unit changed. The dry run now names two others, kernel/record-declared and slice/project-stances: see left.md.

## Left as they are
"adopted the resolution 3 May 2026", "issued the permit 3 May 2026" in running text: no day, since "the Item 3 May 2026 report" looks the same. "Bus 3 May 2026", "CMS-3 May 2026" (three letters or more, no year): still a day in the documents' reader.
