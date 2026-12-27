fl22-t: `contactFinder` finds a telephone number of any country (mends `nr107z9pb`). Committed on claude/sm-22-t, two commits; not pushed.

DONE (found/jurisdictions alone)
- New src/phone-runs.ts, asked by src/contacts.ts after the North American shapes and the streets. It only adds stretches; the old merge joins what overlaps.
- By a word: `phone_words` right before digits, or in parentheses right after: any 5 to 15 digits, whatever their shape, and the next numbers (7 digits or more) of a list on that line. A parcel's word wins where it is the nearer before.
- By shape: 9 to 12 digits beginning with 0, grouped or run together; "00" and a country code; without a zero, only 2-3-2-2, 3-2-2-2, 3-3-2-2, 2-4-4 (no years), 1xx-4-4, and "(11) 91234-5678".
- The contract comment says the rule and lists what isn't found. contract.ts is under 55,000 bytes.

MEASURED (scripts in the scratch folder: measure.mjs, count.mjs, try.mjs, linear.mjs)
- 9,810 text files, 105 million characters: 3,373 stretches found before, 3,425 now. 53 are new or longer (my own page of what is owed left out). All were read: two are telephone numbers (readers-civic's roster test), the rest are code, bytes, hex and build notes. None is in a civic record's text.
- Why three shapes without a zero stay out: 3-3-3, 4-4 and 2-2-2-2 are what budget tables ("121 306 122", "13 13 53 40") and terms of years ("2007 2009") look like in the fixtures.
- Time: 7 s against 1 s over all of it, and linear on 23 hostile strings.
- The PDFs and workbooks in the repository were not run through it.

CONTRACT CHANGES
- `contactFinder`: comment alone. 15 packages use it; none must act.
- `languageWordKinds` (with `LanguageWordKind`, `LanguageWords`): two kinds more, `phone_words` and `reference_words`. No other package uses it.
- `canon merged --dry-run` raises no notice.

TESTS
- One new test with tables (by shape, by word, side by side, must not be), and rows in two older tests.
- FOUR ROWS OF "must not be found" WERE TURNED ROUND, please look: "024-048-1012", "024 048 1012", "(012) 345-6789" are now asserted as found; "0240481012" was taken out and "0612345678" is asserted as found. They stood on "no North American number begins with 0", which is the flaw itself: 3-3-4 with a trunk 0 is how Ireland, Israel, Thailand and South Africa write a number.
- `pnpm check packages/found/jurisdictions` passed on the committed code; biome is clean. Of the users' tests only readers-civic's roster.test.ts holds such digits by the measure: run on the committed code (31 pass). Digits that a user's test puts together at run time would not show in the measure; `ci` runs those.

NOTICES: `nr107z9pb` taken whole. No other was open on the package.

DECISIONS (technical), each with its tradeoff
1. Run-together digits beginning with 0 count too (the task says "in groups"), since "0612345678" is a usual way to write one. Tradeoff: a parcel's "0240481012", or another ten-digit identifier that nothing names, is marked until a member's word keeps it.
2. A parcel's shape beginning with 0 (3-4-3, 3-4-2, by one sign or blanks) stays none without a word. Tradeoff: a number grouped just so, "030 1234 567", isn't found; the contract says so.
3. `reference_words` needs its number word ("case no.", "permit number"), but for docket, invoice, ordinance and resolution, so "please check 06 12 34 56 78" is found. Tradeoff: "Case 0612345678" is marked.
4. After a word, a whole date with its year in four digits, a time and an amount with commas are none. Tradeoff: "text 9.04.020" and "call it at 127.0.0.1" are marked.
5. A number goes on over a line's end, but where nine digits or more stand run together. Tradeoff: up to 15 digits after a word, 12 beginning with 0, may take in a figure that begins the next line.
6. A five-digit group beginning with 0 before a North American number is a postal code and stays.
7. What blanks part from a number that begins with 0 is of it up to 12 digits, but for one digit alone and after five twos or digits run together. Tradeoff: "087 123 4567 12 people" loses the 12.
8. A word after a number counts only in parentheses. A bare one ("612 345 678 mobile") occurs nowhere in the files, and is not found.
9. A letter with a colon ("M: 612 345 678") is no word of the English list.

FOR WHOEVER CHECKS IT: 2, 8 and 9 are where a real number can still be missed. The contract tells 2 and 8 ("in parentheses"); 9 is a matter of the English list alone.

QUESTIONS FOR BOB: none that must be asked. If one is wanted: numbers such as "612 345 678" with no word beside them stay visible, since a table's figures look the same; marking them all would cover budget figures.
