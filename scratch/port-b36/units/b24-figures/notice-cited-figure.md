Package: `substrate/analysis`. Item: `InputRef`. Kind: flaw. Weight 2. Like nygr4g9e9, in another way in: found by reading the code, made by nobody yet.

On `substrate/analysis` `InputRef`, kind flaw. Weight 2. A figure that a member types into a calculation with the passage that prints it is never held against that passage, and a case gives it as written there.
Way: Calculation > a spreadsheet of their own > tie a cell to "a figure" > "90,000", with "The passage that prints it" a line that prints 9000 > a finding that rests on it > a case.
Said: on the page the figure beside its passage (`inputSaid`, `ui/subjects` src/calculation-page.ts); in the case "As it was written where it was read: 90,000" (`label.input_as_read` of `slice/case-words`, filled in `calculations` of `slice/case-document` src/content.ts), and "Read from: ..." the document.
Should: as a figure of money has it since the unit "figures" (s9p9w3): asked once of the passage and kept with the input, and what wasn't found told as what a member entered, on the page and in the case.
Cause: the input `{ figure, cites }` is taken with no reader of the text. `app/plane` src/in-figures.ts has the reader of numbers; it answers `FigureReader` of `substrate/money`, and no figure without a currency yet.
To mind: the contract stands at 99,994 bytes of 100,000.
