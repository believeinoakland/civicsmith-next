# Findings, verify fl22-t (blind), HEAD 02d693430
Paths under /home/user/sm-22-t/packages/found/jurisdictions. Every example was run.

V1 defect src/phone-runs.ts:146-181 (MOST, NEXT) - with a word, the second of two numbers joined by "/", a blank or a line's end is cut in the middle and its last digits stay readable: "phones 7123 4567 / 7123 4568" -> "7123 4567 / 7123" (4568 left); "tel 612 345 678 / 612 345 679" -> 679 left; "phones 7123 4567\n7123 4568" -> 4568 left. "/" is a list sign in `another`, but NEXT takes it into the run first. "phones 555-0100 / 555-0101" was two places on main and is now one. Breaks contract (numbers "that follow in one list on that line" are found); vkn739; North American as before.
V2 defect src/phone-runs.ts:202-212 (MOST_ZERO) - international numbers dialled with 011, and Mexico's 044/045, are cut short, last four left: "011 44 20 7946 0958" -> "011 44 20 7946"; "011 52 55 1234 5678" -> "011 52 55 1234"; "044 55 1234 5678" -> "044 55 1234". Contract's list of what isn't found doesn't say it. vkn739, item 756.
V3 defect src/phone-runs.ts:37-41 (`(?!\d|JOIN\d)`), 161, 246 - a date range joined with no blank is a telephone number: "05/01/2026-05/31/2026", "01/05/2026–01/12/2026", "01.05.2026-01.12.2026", "06.12.26 07.12.26", "06/2026-07/2026"; "call 12/26/2026-12/28/2026". None found on main. Contract: none is "what begins with a date"; by a word "None is a whole date".
V4 defect src/phone-runs.ts:199-220 (no parcel word asked) - "APN 012-345-678", "Parcel No. 012-345-678", "APN 012-345-678-000", "APN 0123456789" are found as telephones, none on main. A word names them a parcel's. Contract: "Where a parcel's word is the nearer before them, they are the parcel's"; the task: "a parcel's by its shape or word".
V5 defect src/phone-runs.ts:125 - "7123 4567 (tel.)", "(cell.)" not found: `after` allows no point after the word. Contract: a word "right after them in parentheses".
V6 defect src/languages/en.ts:735-742 with phone-runs.ts:124 - "Tel. No. 7123 4567", "Tel. No.: ...", "Ph. No. ...", "Fax. No. ..." not found: no point may stand between the word and "no". Task (1), contract "By a word".
V7 defect src/phone-runs.ts:68 - "a code of two digits in parentheses with seven to nine more" isn't kept: "(84) 912 345 678", "(34) 612 345 678", "(91) 98765 43210", "(33) 6 12 34 56 78", "(11) 9 1234-5678" not found.
V8 gap contract.ts "So these are not found" - presented as all, but also not found and unsaid: "55-1234-5678", "11 91234-5678", "91 123 45 67,91 123 45 68", "0 30 / 12 34 56 78", "(0 30) 12 34 56 78", "0 11 91234-5678", "06·12·34·56·78", "M0612345678" (a letter right before), "room 12,020 7946 0958" (only "020 7946").
V9 gap src/languages/en.ts:735-750 - words: "called/texted/dialed 612 345 678", "called from", "call Maria 612 345 678", "WhatsApp me on", "7123 4567 (his cell)", "(home phone)", "(mobile/WhatsApp)" not found by the word. The contract doesn't say so.
V10 gap src/languages/en.ts:744-750, phone-runs.ts:70,78,132 - other kinds that the text names are found: "Permit # 012345678" ("#" and a blank), "No. 0612345678", "case 012345678", "account 0123456789", "ISBN 0306406152", "EIN 04-2103580", "SSN 012-34-5678", "$ 012 345 678". None on main. Task (2): "a case, ordinance or account number by a sign or word that the text gives".
V11 defect src/contacts.ts:217-220,240 (`extended`, ANOTHER) - quadratic: every number found takes ANOTHER to the end again. "06/12/34/56/78/" repeated: 50 KB 133 ms, 100 KB 517 ms (main 2 ms); see 200/400 KB run.
V12 standard src/phone-runs.ts:15-16 - `BLANK` is exported and nothing imports it; src/contacts.ts:83 states the same again.
V13 defect (small) src/languages/en.ts:737 - "pH 7.35-7.45" is a telephone: `ph` read in any case.

Runs that ended after the list was written: V11 200 KB 1.9 s, 400 KB 7.6 s (main 11 ms). V2 also "011 44 7700 900123" -> "011 44 7700"; "011 33 6 12 34 56 78" and "011 49 171 1234567" not found at all.

# From the account
A1 gap account.md decision 9; src/languages/en.ts:735 - "M: 612 345 678", "T: 612 345 678" stay readable; left as "a matter of the English list alone", and no text of the contract tells it. Item 756, vkn739: in doubt a number is found.
A2 defect account.md "MEASURED" - "linear on 23 hostile strings" doesn't hold: V11.
