V1 defect packages/found/jurisdictions/src/contacts.ts:150-154 (with NOT_ONE :44, runAt :55)
A telephone number joined to the next one's area code, a blank after that, is no longer found. "555-0100-510 555-0101", "555-0100–415 555-0101", "555-0100-555 0101", "555.0100.510 555.0101": main finds both numbers, the branch only the second (probe check/p2.ts). At the first match the joined run is taken as "555-0100-510", 3-4-3 by one sign, and dropped as a parcel's; the second match, found in the same digits, then judges the run "555-0100-510 555-0101" as whole numbers, but the first was already dropped. Contract: "Where all that is so joined is whole numbers ... each of them is found". contactCutter hides it, since it looks again; users of `in` that look once do not (slice/review-copies/src/cover.ts:141 shows 555-0100 to an outside reader; slice/renditions/src/covering.ts:62; slice/registers keeping.ts:115). By the same path a parcel followed by a number loses its end: "224-0481-212 555-0100" gives the phone "212 555-0100", since PARCEL_BEFORE knows only parcels beginning 0 or 1. Breaks vkn739 and contactFinder's contract.

V2 gap packages/substrate/analysis/src/proposals.ts:163 with src/workbooks.ts:1318
A lint explanation on a sheet whose cut name is shared can't be taken up as the contract says. proposeToAnalysis (contract.ts:1512-1514): where several sheets are left the same, "the member takes it up with the name edited as the file has it". judgeLintNote compares the name only with the held one ("Lee [telephone number left out] (2)"), so the file's name answers finding_unknown; and one proposed under the file's name is held as "Lee [telephone number left out]", without its place, which matches no finding. Only bindWorkbookInput resolves the file's name (sheetNamed). By reading.

V3 gap packages/substrate/analysis/src/sheet-names.ts:47-60
Names in a formula that are neither quoted nor a plain word keep the number. formulaHeld leaves "SUM(Contacts[510-555-0123])", "Contacts[[#This Row],[510-555-0123]]", "SUM(Contacts[Lee 510.555.0100])" whole (probe check/f.ts), a table column's heading that is cut where it stands as a cell; and a defined name beginning with a backslash is renamed in names but kept, number and all, in the formula that calls it. The held envelope then has the number in a row. Also the drawn name left_out_1 is not checked against a name the workbook defines itself, so two names are held alike. Breaks vkn739; CLAUDE.md:42 "wherever they stand: in cells, formulas".

V4 gap packages/found/jurisdictions/src/contacts.ts:36 (the lookbehind before TOGETHER)
Eleven digits run together after a point, "12.15105550100", and "3.5105550100-0107" are not found. The contract exempts only "ten digits that are a decimal's fraction"; any other digits that hold a number are found whole with what is joined.

V5 gap packages/slice/renditions/src/covering.ts:51
The finder's stretch now begins with what is joined before the number ("2.510.555.0100"), but isWrittenAsNumber tests from the start of the stretch (^\d{3}[./]...), so this one is still passed over in the copy published. Breaks vkn739. (main didn't find it either: not worse, but the mend doesn't reach it.)

V6 gap packages/found/jurisdictions/src/contacts.ts:55-58
runAt goes back over every digit, dash and point before a match, and is asked afresh for each match whose run is short: "555-0100--" 5000 times (50 KB) takes 3.0 s against 3 ms on main; the comment at :152 says a run is looked at once. Time grows with the square of the text, in a Worker, on text a source supplies.

From the account:
A1 gap packages/substrate/datasets/contract.ts:46 (account, "Possible question for Bob")
A telephone number in a heading of a source's file ("Pat Lee 510-555-0123") is still held and can go out with its table. The account knows it, recommends refusing such a heading, but leaves it as it is, with no notice and no question raised; the unit's page doesn't name it. The unit's rule is to build by its recommendation or raise a notice at once. Breaks vkn739, which knows no exception for a heading (the contract makes one).
