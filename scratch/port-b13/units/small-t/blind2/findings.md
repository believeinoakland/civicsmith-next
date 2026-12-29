# Findings (written before the unit's page and description were read)

Scripts: a.ts (signs), b.ts (other things' digits), c.ts (letterheads, budgets, corpus), d.ts (North American, fuzz, time), e.ts (headings), g.ts (git-tracked texts, 41 MB). "was" = 27dbf8ad0^.

1. ZIP+4 before a telephone word is marked, though digits follow the word. `bare` lets only signs stand between.
   "Oakland, CA 94612-2034 Telephone No. (510) 555-0100" => 94612-2034 marked; same with "telephone number", "Phone/Fax", "Phone & Fax:", "| Tel. +1", "Fax No.", "Telephone (voice):". was: only the number.
   Contract: "unless digits follow it, which it then speaks for".
2. Code sections and account strings before "Telephone"/"Cellular"/"Mobile": "17.128.110 Cellular antennas", "10.16.110 Telephone poles", "17.128.010 Telephone Facilities", "Sections 54950-54963 Telephone", "1010-53100-000 Telephone", "53100 1010 Telephone", "1 200 000 telephone", "2025 2026 2027 Telephone", "2024-25 2025-26 Telephone", "pp. 1201-1215 telephone" => digits marked. was: none.
3. Letter with no colon:
   - an initial ending a name: "Lee, Pat M. 125000.00 13000.00", "LEE PAT M 110234.56", "Smith, John P. 1234567", "Pat H 94612 100.00", "Pat Lee, Apt C 94612-2034", "100 Main St W 94612-2034" (address + ZIP)
   - small letters: "p. 1234 1235", "p 123 124 125", "p. 123-124-125", "c. 17.136.040", "p. 17.136.040"
   - figures with decimals: "c. 17.136.040", "C 22000.20 22000.30", "F 12.5 13.5 14.5", "W 122.27082", "P 0.0001234"
   - table rows: "M 1200 1300 1400", "F 100 200 300"; hours "M 0900-1700"; years "C. 2025-26 2026-27"
   was: none.
4. No./number: "Smith v. Jones, No. 21-1234567", "EIN, no. 94-6000384", "APN, no. 008 0123 456", "Number 1000 1100 1200", "their number 1 200 000". Heads a line "No. 1234567". Mostly as the contract says.
5. Missed: "612 345 678 (home)", "(work)", "(h)", "(m)", "[mobile]"; "home: 612 345 678", "work:", "office:", "direct:", "mob."; "(m) 612 345 678", "(mobile) 612 345 678"; "home 612 345 678".
   In 41 MB of the repository's texts, "home|work|office|direct|mob" + colon + 7 digits: 0 hits; in brackets after digits: only "54953.8.3(C)", "21168.6.7(f)", by single letters after decimals.
6. North American numbers and addresses: 2717 combinations, none lost; 60000 random texts, no throw, order kept, nothing left by the cutter; time linear to 40000 characters.
7. Headings: equal to h.csv, oth, pas2; second limit matches all three, not NAME/CITY/STATE/ZIP_CODE nor even with EMPLOYER, OCCUPATION, dates, amount. The two entries are alike but for headings; register-list takes the first that fits and tells limit, law, words alone. No fault.
8. sp-5 "Owed by others": says app/plane's `listed` stands on main in `startRegisters` with the limits alone. On main it is in `startRegisterList` with `...publicRegisters(view)`. Stale.
Corpus g.ts: 8 new marks in 3933 files, all in the unit's own page.

After reading fl22-t.md: its costs name neither finding 1, 2 nor the small letters and name initials of 3; its known gaps name "612 345 678 home" alone, not "(home)", "home:" or "(m)". Its corpus result (no false mark in the repository's texts) is confirmed by g.ts; those texts hold few budgets' or payrolls' tables.
