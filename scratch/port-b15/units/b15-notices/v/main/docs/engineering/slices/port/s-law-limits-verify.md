# Items 399, 400 and 401 in the merged code: blind verification

23 December 2026, branch `claude/s-law-limits`, `origin/main...86a39f65`. Judged against the canon, the rulings, the contracts and the four standards groups. No code was edited and the package's own tests were not run. The builder's report was opened and partly seen before judging; no finding rests on it.

**Item 399 holds.** No `noList`, `list_withheld` or `listExported` is left in `packages/`; a document rows were taken from travels `whole`; the kept file stays a `register_extract`. No old title of `p454x5`, `qcvbre` or `n9s455` is left in `packages/`. `canon stale` still lists some, at lines this branch has already changed.

**V1, defect.** `packages/intake/file-safety/src/scan.ts:262, 281 (with 160)`

A file whose first scan came back `unknown` never gets the late share. `settle` sets `scanned = 1` for an `unknown` verdict, but `nextScan` answers `owed: null`, so `owed` stays NULL. The file then sorts behind every new file and `owed <= now - LATE` never matches it, so it can wait without limit. It is also out of use meanwhile. `src/tables.ts:33` promises that `owed` is null only 'until it was first scanned'.

*Evidence.* Probe in workerd (scratch w/probe.cases.ts): one old file, 210 new files, clock on 8 weeks. First scan `clean`: the file is in the first batch of 200. First scan `unknown` / `tool-undecided`: it is not.

*Breaks.* n8zqgv (item 401); file-safety contract.ts:232-237.

**V2, defect.** `packages/found/jurisdictions/src/localities.ts:195`

A neighborhood is guessed for a house number the town's points do not hold. A number with a letter that is not held falls back to the bare number, though the contract says such an address is `address_not_found`. The test at test/localities.test.ts:47 asserts the guess.

*Evidence.* In the test profile 14 Quay is in District 2 and 14A in District 1. `14C Quay St` answers District 2, and `12B` answers as 12. Likewise `12-20 Quay St` answers as 12 alone.

*Breaks.* n9s455, 3gq50j (undetermined where the profile can't tell), 8ghvb1; contract.ts `AreaUntold.address_not_found`.

**V3, defect.** `packages/found/jurisdictions/src/localities.ts:142-148, 177`

A unit, a street or another contact is kept as the town. `townKept` refuses only text with a digit or ending in a street word, and never tests for a unit word, although `unit` is at hand. The contract says a Locality 'never holds the house number, the unit or the street'.

*Evidence.* Oakland profile: `123 Main St, Apt B` gives town `Apt B`; `Rear Unit`, `Upper` and `Attn: Bob` are kept the same way. Through `readLegistar`: PersonCity1 `Apt B`, `Broadway` and `plee@x.example` each come out as `localities[0].town`; the last breaks 'a contact field is never read'.

*Breaks.* vkn739, n9s455; contract.ts `Locality`; readers-civic contract.ts `readLegistar`.

**V4, defect.** `packages/found/jurisdictions/src/localities.ts:178-183, 142-148`

The town, and sometimes the ZIP code, is lost or misread in common writings, and the street is not kept to try again. With no comma, a town is found only if `localities` holds it, and the only real profile holds none. Where the parts come apart, the region and code are not taken off the town.

*Evidence.* Oakland: `123 Main St Oakland CA 94601` gives town null. `123 Main St, Oakland, CA, 94601 (home)` gives neither. `6 Elm St, Oakland, Oregon` gives town `Oregon`; `123 Main, Oakland, Alameda County, CA` gives `Alameda County`. Legistar PersonCity1 `Port Ellery, QX` is kept so and its areas become `not_held`; `Port Ellery QX 04999` loses town and code; a whole address in PersonAddress1 with an empty city loses both.

*Breaks.* vkn739, n9s455, 3gq50j (town and ZIP code are kept where the source gives them).

**V5, defect.** `packages/found/readers-civic/src/legistar.ts:83; packages/found/jurisdictions/contract.ts `AddressGiven`; src/localities.ts:154-172`

The state is dropped unread, so a town of the same name in another state is taken for the profile's own and given its neighborhood. `PersonState1` is never passed and `AddressGiven` has no place for it. In a whole address any state in the `region` pattern is stripped without being compared.

*Evidence.* `readLegistar` with 12 Quay St, Port Ellery, PersonState1 `TX`, in a profile of state QX: neighborhood Ropewalk, District 2. The Oakland `region` pattern accepts every state, so `Oakland, TN` reads as Oakland; it would get a neighborhood once the data is held.

*Breaks.* 3gq50j, 8ghvb1 (never guessed).

**V6, defect.** `packages/found/jurisdictions/src/contacts.ts:19-34; packages/found/recognisers/src/content/types/staff-directory.ts:113-126`

`contactFinder` misses ordinary writings of telephone numbers and street addresses, or takes only part, so they stay in directory entries and pass into person facts, line titles and payees. The contract names only `100 Broadway` and post office boxes as limits.

*Evidence.* `staff_directory` parse kept, in `line` and `label`: `(510) 555–0100` (en dash), `510 - 555 - 0101`, `Tel.510.555.0109`, `No.-510-555-0110`, `12 Skyline Circle`, `123-A Main St`, `lives at 9 elm street`. Taken in part: `123 1/2 Main St` leaves `123 1/`, the house number; `510-555-0107/0108` leaves `/0108`. The finder also misses the non-breaking hyphen, `150 Frank Ogawa Plz`, and `123 Mâcon Street`. `circle` is in Oakland's `same_words` but not in `street_words`.

*Breaks.* vkn739 (not into rows, extracted fields or notes about people); contract.ts `contactFinder`; bounded.test.ts 'whole or in part'.

**V7, defect.** `packages/substrate/money/src/judge.ts:179-182`

A payee that is an organization named after its address cannot be recorded as the document writes it. Any party's words with an address shape are refused, whoever's they are. The contract's remedy, 'the party is named without it', is impossible where the address is the name.

*Evidence.* `contactFinder` over the Oakland view finds `1221 Oak Street` in `1221 Oak Street LLC`, `3400 E 12th Street` in `3400 E 12th Street Associates LP` and `1990 Oak Street` in `1990 Oak Street Partners LP`; judge.ts:181 refuses on any finding. Read from the code and the finder's answer; the op itself was not run.

*Breaks.* vkn739 ('The phone number and address of an office or an organization are not personal, and this rule does not reach them'); item 400 (8).

**V8, defect.** `packages/substrate/organisations/src/lines.ts:179; packages/found/jurisdictions/src/contacts.ts:32`

Ordinary titles of judges and seats are refused as street addresses, because `Court`, `Place`, `Way` and `Square` are street words and any number before a capitalized word starts an address.

*Evidence.* The finder answers `street_address` for `Judge, Department 5 Superior Court`, `Presiding Justice, Division 3 Appellate Court`, `Clerk 2 Superior Court` and `Commissioner, District 4 Park Place`; `judgeLine` refuses a title on any finding. The op itself was not run.

*Breaks.* 282yp2 (the record holds what cited documents state); vkn739 ('Otherwise any personal fact a cited document states may be held').

**V9, defect.** `packages/found/jurisdictions/src/validate.ts:1405-1413; src/localities.ts:128-131, 306; src/combine.ts:59`

A town given twice through `also` is accepted, and the later entry silently wins. Neither `validate` nor `combine` compares other names, though the contract says `locality_invalid` covers 'a town is given twice' and that profiles which differ on a town leave it out and `combine` reports it.

*Evidence.* Adding `{town: 'Marlow', also: ['Port Ellery']}` to the test profile validates. From a second profile, `combine` reports no conflict and `12 Quay St, Port Ellery` reads as town `Marlow`. A second profile calling the town `Pt. Ellery` also wins with no conflict.

*Breaks.* 0qst79; contract.ts `localityReader` and `ProfileFaultCode.locality_invalid`.

**V10, gap.** `packages/found/recognisers/src/content/types/staff-directory.ts:7-8, 197-208`

An office's telephone number and address are lost from a directory's entries, even where the line itself says it is an office's. The header says a directory doesn't say whose a number is; for a line naming an office or a shared mailbox it does.

*Evidence.* `City Clerk's Office (510) 238-3226, 1 Frank H. Ogawa Plaza clerk@city.gov` is kept as `City Clerk's Office , clerk@city.gov`. `phone` is gone from every entry. The document keeps it, and `leftOut` says something was left out, for the whole reading and not by entry.

*Breaks.* vkn739, item 400 (8). A judgment call: keep it where the line names an office, or state the tradeoff in the contract.

**V11, gap.** `packages/intake/file-safety/test/workers/use.cases.ts:379-405; src/scan.ts:28-29`

The share's size is untested. Only one late file is ever used, so nothing shows that late files take at most a quarter of a batch, that new files keep the rest, or that the byte share holds.

*Evidence.* By reading: with one late file the case would pass with LATE_FILES at 200, or with no byte limit. The contract promises 'up to a quarter of its files'.

*Breaks.* n8zqgv, item 401 (b); file-safety contract.ts:235-236; sb2bzx.

**V12, gap.** `packages/slice/registers/contract.ts:520-540`

`AddressKept` drops what `localityReader` answers for each area: its basis, and why it is undetermined. A cited neighborhood then cannot say what boundaries and points it was worked out from, or whether the profile held none. `ADDRESS_LEFT_OUT` says the cell writes `undetermined`, with no reason.

*Evidence.* `neighborhood: string | null` and `district: string | null`, against `AreaRead` in found/jurisdictions. Since the street is not kept, the reason cannot be recovered; the plan to bring place data later depends on telling `not_held` from `address_not_found`.

*Breaks.* n9s455 and 3gq50j (each cited), 8ghvb1.

**V13, gap.** `packages/substrate/entities (docs/engineering/slices/port/OWED.md, the `substrate/entities` row)`

A person's name or alias, and an event's place in words, are still taken with a telephone number or home address in them. The change defers this to OWED as blocking nothing, because 'members write these'. So do they write person facts and payees, which are now refused.

*Evidence.* No use of `contactFinder` in substrate/entities or substrate/time (grep). OWED also defers a roster's address column in readers-civic, whose town and ZIP code are dropped.

*Breaks.* vkn739 (no phone number of a person into Civicsmith's own data); the task: nothing the canon calls for is put off by a session.

**V14, gap.** `packages/found/jurisdictions/src/localities.ts:180-182`

Reading a long address with no comma takes time that grows with the square of its length: each suffix is joined and keyed anew. The function is meant for every cell of a large register, and states no bound.

*Evidence.* `localityReader({whole: 'a ' repeated})`: 12,000 characters took 1.5 s and 24,000 took 6.8 s.

*Breaks.* 3gq50j (large sets, mechanically); 56px7a. Bound the words looked at to the longest town name held.

**V15, gap.** `packages/found/jurisdictions/contract.ts:627-633; staff-directory.ts:184; organisations/src/contacts.ts:8; money/src/judge.ts:180`

`ContactFinder.readsStreets` is read by no code but its own test, so where the view names no language, street addresses are taken with nothing said. organisations' contract notes that limit; money's does not.

*Evidence.* grep for `readsStreets`: contract, src/contacts.ts and test/localities.test.ts only. The support profiles of money and organisations had to gain a `language` for their new cases. `staff_directory` itself reads nothing without a language.

*Breaks.* vkn739, 8ghvb1; xh1y8s.

**V16, standard.** `packages/slice/export/src/render.ts:58; contract.ts:1005; src/render-source.ts:78`

The export still states that it never renders a `person_address`, a kind of fact that no longer exists, and its comments speak of a person's address held apart.

*Evidence.* `NEVER_RENDERED = ["person_address", "person_contact", "person_locality", ...]`, while `PersonFactKind` has lost `address`.

*Breaks.* gjgwft, rgtx4a, 7e3qd3.

**V17, standard.** `packages/found/recognisers/src/content/types/staff-directory.ts:224`

The new code `leftOut` (`phone`, `street_address`) and the loss of the `phone` fact are stated in no contract item.

*Evidence.* grep `leftOut` in packages/found/recognisers/contract.ts and CLAUDE.md: nothing.

*Breaks.* xh1y8s, 19f91f.
