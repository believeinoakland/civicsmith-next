# H2 findings (blind)

H2-1 defect. packages/intake/file-safety/src/scan.ts:363-383 (lookUpDue) with src/addresses.ts:94-104 (lookUp) and src/state.ts `within`.
A tool of web reputation turned on while a lookup of a file goes on past its 8 s wait isn't asked about that file for a week.
lookUp takes the tools once, as it begins. It outlasts ANSWER_MS and goes on under `addresses N`. testSecurityTool turns T2 on: lookUpAgain sets look_due = now. The alarm fires: lookUpDue claims the row (look_due = now + 20 min) and `within` JOINS the old lookup, which knows no T2. As that ends, `look_due > now` holds, because of the claim, so look_due becomes a week. T2 is never asked; the grade reads `address_waiting` (high) for the week. The new WHERE `look_due > now` and its comment ("stays due") cover only the case where no firing came between.
Breaks: lookUpAgain ("every address ... looked up again, with that tool too, from the next firing"); ggtd9f.

H2-2 gap. packages/intake/file-safety/src/door.ts:43-49 (lookUpAgain) with src/addresses.ts:36-52 (saidOf).
Between lookUpAgain and the next lookup a file reads `address_waiting` only where the tool has never said anything of the address. A tool switched off (or not_offered, test_failed) and turned on again keeps its id, and its old rows of ADDRESS count at once: a "not_listed" of months ago makes the file low, though the address waits. Where the tool then can't be asked, INSERT OR IGNORE keeps the old word.
Breaks: lookUpAgain ("Until then a file whose address waits for it reads address_waiting"); ggtd9f.

After the account: nothing further. Its fault 1 of the moved code ("mended") is mended only in part: H2-1.
