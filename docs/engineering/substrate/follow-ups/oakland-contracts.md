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
