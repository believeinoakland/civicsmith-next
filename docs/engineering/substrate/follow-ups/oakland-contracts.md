# Follow-up 10: a contracts source for the jurisdiction profiles

21 December 2026. `FOLLOW-UPS.md` item 10, for `substrate/contracts`' `holdTerms` (through `found/passages`' `instrumentKey`).

## Added: `oakland-alameda`, the City of Oakland's purchase orders

`standard_sources` entry "City of Oakland purchase orders": kind `contract`, issuer "City of Oakland", level `city`, key `city-of-oakland`, series `po` ("Purchase order"), placed last in the list.
Pattern (case kept, as printed): `\b[CS]?PO(?:\s*#)?\s+(?<number>(?:19|20)\d{8})\b`. The number is the ten digits; the CPO/PO/SPO prefix is not part of it.

Evidence, read 21 December 2026 (the basis names both): the city's own memoranda "City Administrator Contract Authority Report", Finance Director to Mayor and Council under OMC 2.04.020.C, Attachment A "City Administrator's Office – Approved Contracts":
- FY 2020-21 (2 February 2022): https://cao-94612.s3.amazonaws.com/documents/FY-2020-21-CAO-Contract-Authority-Report.pdf — `CPO 2018004930`, `PO 2019006168` ("REPLACEMENT FOR PO 2019006168").
- FY 2019-20: https://cao-94612.s3.amazonaws.com/documents/FY-19-20-CAO-Contract-Authority-Report-with-Attachment.pdf — `CPO 2018000068`, `CPO 2018005092`, `CPO 2018007944`, `CPO 2019001509` ("ON-CALL CONSTRUCTION SERVICES"), `CPO 2019004216`, `CPO 2020006198`, `SPO# 2020002152`.
Every value seen is a four-digit year and a six-digit sequence. The term contracts appear as CPOs, so a term contract is cited by its CPO number.

Corroboration, the old repository's measurements (`docs/development/measurements/M-119.md`, `M-132.md`): the city's contract and PO numbers are assigned in Oracle E-Business Suite (its SB 272 catalogue, data.oaklandca.gov `98qm-7hcy`), which publishes no interface; no dataset carries one. They are seen only where the city reprints them in prose.

Tests (`packages/found/jurisdictions/test/standard-sources.test.ts`, the last test): the seven lines above as printed; near-misses from the same reports (requisitions `REQ# 202002482` and the ten-digit `REQ# 2021003184`, `5050P-2020-0001504`, NASPO's `Contract Number AR627`, Union Pacific's `Agreement #WP12915`, "PO TO PAY INVOICES", "NEEDS SPO", a C.M.S. resolution) and one-digit or one-word variants; the policy fixtures' citations and NOT_CITATIONS; and no other Oakland source matching a PO, so `instrumentKey`'s first match is this one. The families test now leaves out the contracts source. `typecheck` and `test` pass for found-jurisdictions and its 52 dependent tasks; biome is clean.

## Not established

- **Oakland contract numbers other than POs.** None of the city's own was found. Council-awarded contracts are cited by their authorising resolution (`Resolution No. … C.M.S.`, an ordinance source) or Legistar file number; every "Contract No." seen in the city's records was another body's (NASPO AR627; Sourcewell 101221 and Caltrans 1382.18 per M-119). A professional services agreement with no PO number in its citation still gets `instrument_key_unresolved`.
- **`5050P-2019-0001982` / `7101P-2020-0001399` forms** (216 rows in FY 2020-21, Public Works): their meaning is not stated in the report, so they are left out.
- **Whether CPO, SPO and PO share one sequence.** The values seen do not collide, and Oracle Purchasing numbers its document types from one sequence per organisation, but this was not measured. The key does not include the prefix; if two types ever share a number, the key would merge them.
- **"Purchase Order No." or "P.O. No." in prose** with this number: not seen, so not matched.
- **Alameda County** (the same profile covers it): no evidence read. Host alamedacountyca.gov, like oaklandca.gov, oakland.legistar.com, webapi.legistar.com and data.oaklandca.gov, is blocked by this session's network policy. Its contracts get `instrument_key_unresolved` until a reading adds a source.
- `test-port-ellery` already had its source (#73); there are no other profiles.

## Contract changes

None. Users to note: `found/id-spaces`' `recognizeSeries` reads every series, so until FOLLOW-UPS item 11 the `po` series reads as a recognised designation to `substrate/policies`' family check. The l45b Q2 refusal (a matched source not of kind `contract`) is not needed for Oakland today, since no other source matches a PO.

## Second pass, 21 December 2026: Alameda County, and the City's own contract numbers

With oaklandca.gov, data.oaklandca.gov, oakland.legistar.com, webapi.legistar.com, acgov.org and alamedacountyca.gov allowed (and their `www.` hosts).

### Added: two Alameda County contracts sources

Both read in the City of Oakland's Single Audit Reports, "Supplemental Schedule of Expenditures of Alameda County Awards", whose "Contract Number" column prints the County's contract with the city. Issuer "Alameda County", level `county`, key `alameda-county`, placed after the purchase orders.

- "Alameda County SOCSA contracts", series `socsa` ("SOCSA contract"): `\bSOCSA-(?<number>\d{4,6})\b`. Examples `SOCSA-900163` (FY 2008 to FY 2016; printed bare, `900163`, from FY 2017 on), `SOCSA-6217` (FY 2008), `SOCSA-7418` (FY 2009 to 2011).
  https://www.oaklandca.gov/files/assets/city/v/1/finance/documents/sar/sar-2008.pdf, …/sar-2009.pdf, …/sar-2014.pdf (also sar-2010 to sar-2016).
- "Alameda County PHSVC contracts", series `phsvc` ("PHSVC contract"), the County Public Health Department's: `\bPHSVC-(?<number>\d{4})\b`. Examples `CONTRACT PHSVC-2270` and `PHSVC-2388` (FY 2005), `PHSVC-2917` (FY 2006, 2007), `PHSVC-3526` and `PHSVC-4305` (FY 2008, 2009), `PHSVC-5940` (FY 2010).
  …/sar-2005.pdf, …/sar-2008.pdf, …/sar-2010.pdf.

Tests (the last test of `packages/found/jurisdictions/test/standard-sources.test.ts`): eight schedule lines as printed; near-misses from the same schedules (bare `24632` and `900163`, `C-12902`, `C-93-1058`, `C2004-423`, `SE06-206`, `MOU SEO-136`, `CONTRACT 03-ALA-08`, the state's `Contract No. 23F-4002`, HUD's `E-13-MC-06-0013`) and one-character variants; the fixtures' citations and NOT_CITATIONS; and no other source of the profile matching either form. The purchase-order test gains near-misses from the city's pages: State Clearinghouse `2015022038`, `Contract No. 22F-5002`, `PROJECT NO.: 1003447`, the agreement form's empty "Contract Purchase Order No.", unlabelled ten-digit numbers in the County schedule, and "CPO" as the Chief Privacy Officer. Typecheck and test pass for found-jurisdictions and its dependents (52 tasks); biome is clean. No contract change.

The evidence is the city's record of the County's numbers, not the County's own: the County's board letters and purchasing pages could not be read (below). Neither report expands SOCSA or PHSVC, so the labels keep the prefixes.

### Oakland: what this pass found

- The city's agreement forms carry a field "Contract Purchase Order No." (the Capital Contracts Division's bid book for project 1003447 and RFP 1004857: https://www.oaklandca.gov/files/assets/city/v/1/public-works/documents/ccd/1003447-bid-book-final.pdf, …/rfp-1004857-lincoln-recreation-center.pdf). So a CPO is the city's "Contract Purchase Order", and its number is the contract's own; no separate contract-number series was found.
- Capital contracts are announced by project number and resolution ("This project 1001433 Pump Station Improvements is awarded to … Reso # 88401", …/ccd/notice-of-awards.pdf); the project number names the project, not the contract.
- Council agenda reports hosted on oaklandca.gov (the zero-waste procurement history, eight reports 2015 to 2017) name contracts by contractor and resolution, with no number.
- data.oaklandca.gov has no contract, purchase-order or vendor-payment dataset (catalogue searched for contract, purchase order, procurement, vendor); its "contract" items are scanned pages of single agreements.

### Still not established

- **"Contract Purchase Order No." filled in, or CPO numbers in prose**: the field was seen empty only, so no pattern for it.
- **Whether CPO, SPO and PO share one sequence**: no dataset or record on the allowed sites shows it.
- **`5050P-` / `7101P-` forms**: not found on any allowed site.
- **Alameda County's own numbering**: its master contracts ("900163" bare, the schedules from FY 2017), procurement contracts (`C-2335` … `C-16062`, `C2004-272` … `C2007-854`, `C-93-1058`, bare `15654`, `24632`, `13044`) and exhibit or PO numbers (`SE08-140`, `20890`, and ten-digit `2013005884`, `2023003522`, `2023013345`, whose issuer the schedule does not say) are printed without a label of their own, `C-2879` appears in both columns, and other bodies' "C-" numbers stand in the same reports (`C-47-10-007`); none can be matched without taking other bodies' numbers. A County record printing "Master Contract No." or "Procurement Contract No." with numbers would settle it.
- **The County's purchase orders**: nothing read.

### Sites that refused or could not be reached

- oakland.legistar.com and webapi.legistar.com: HTTP 403 from the site; accepted, not retried another way.
- www.acgov.org/board/bos_calendar/ and www.acgov.org/gsa_app/gsa/purchasing/: HTTP 403 "Forbidden" from the site.
- The County has moved its pages off the allowed hosts: www.acgov.org redirects purchasing to gsa.acgov.org, board documents to bos.acgov.org and agendadocsearch.acgov.org, and the CAO, Auditor, Public Works and HCD to cao.acgov.org, auditor.alamedacountyca.gov, www.acpwa.org and www.achcd.org; this session's network refused each (not the sites). Reading the County's own numbering needs gsa.acgov.org and bos.acgov.org (or agendadocsearch.acgov.org) allowed.
- The FY 2019-20 and 2020-21 Contract Authority Reports (first pass) sit on cao-94612.s3.amazonaws.com, not an allowed host here; not reread.

## Third pass, 21 December 2026: the County's own records

With gsa.acgov.org, bos.acgov.org and agendadocsearch.acgov.org allowed.

### Added: "Alameda County procurement contracts"

Issuer "Alameda County", level `county`, key `alameda-county`, series `procurement` ("Procurement contract"), placed last: `\bProcurement\s+Contract\s+(?:No\.|#:)\s*(?<number>\d{5})\b`. Read in the County's own Board of Supervisors documents for the meeting of 15 December 2026 (Social Services Agency items 2 to 4), served by its agenda document search:
- Board letter, senior centre agreements: `Procurement Contract No. 30860` (City of Fremont), `No. 30862` (City of San Leandro). https://agendadocsearch.acgov.org/api/documents/b9784c3c-80ad-cf3d-8d52-a2390fe00000
- Board letter, Family Caregiver Support Program: `No. 30887`, `30891`, `30892`, `30894` (one broken across lines). https://agendadocsearch.acgov.org/api/documents/00254f40-d98f-cee3-8c3c-a237dc800001
- Board letter and contract, CBO master contract amendment: "(Master Contract No. 901416, Procurement Contract No. 25080)"; the contract form prints "Reference Master Contract #: 901416", "Procurement Contract #: 25080", "PO #: 19922". https://agendadocsearch.acgov.org/api/documents/90886359-2c3e-cfc5-9237-a23d4f300000, …/a579f858-30c1-c981-857d-a20f68100000

So the County numbers a contract three ways: a master contract (with a contractor), procurement contracts under it, and purchase orders. The search page itself names the County's fields: Master Contract Number, Procurement Contract Number, BOS Contract Number, each with the hint "Do not use the leading letter in the number".
Tests (the last test of `standard-sources.test.ts`): six lines as printed; near-misses (the master contract and PO lines, the RFP and resolution numbers, four- and six-digit and unlabelled forms, the other sources' numbers, the fixtures); and no two contracts sources of the profile taking the same line. Typecheck and test pass for found-jurisdictions and its dependents (52 tasks); biome is clean. No contract change.

### Still not established

- **Master contracts** ("Master Contract No. 901416") and **County purchase orders** ("PO #: 19922"): one number each in the County's own records, so no pattern. `900163` (printed `SOCSA-900163` in Oakland's schedules) has the six-digit shape of `901416`, but no County record read here labels it a master contract.
- **The leading letter** the search page mentions, and so the `C-…` / `C2004-…` forms of Oakland's schedules: no County document read prints one. `SE08-…` exhibits: not seen.
- **SOCSA and PHSVC**: no County document read expands either. The County calls its service contracts "Standard Services Agreements", which may be what the SA stands for, but nothing says so.
- **BOS Contract Number**: a field of the search, never filled in the documents read.

### Sites that refused or could not be used

- bos.acgov.org redirects to bos.alamedacountyca.gov, which this session's network refuses; not tried otherwise.
- agendadocsearch.acgov.org answers, but its search runs only over a live Blazor connection, which fails here ("An unhandled error has occurred"; a plain form post gives HTTP 400 or the default list). Only the documents of the default list (the 15 December 2026 meeting, 11 documents) could be read; no older Board letters, so no older numbering.
- gsa.acgov.org: its contracting pages carry no contract or PO numbers; its "Purchase Order Fraud Advisory" is on acgovt.sharepoint.com, not allowed, not fetched.
