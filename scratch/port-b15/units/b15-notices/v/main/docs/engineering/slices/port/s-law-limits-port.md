# Items 399, 400 and 401 brought into the merged code: report

23 December 2026, branch `claude/s-law-limits`, from `main` at pull request 292.

**Done.** (1) No list is held back from a case or an export because it names donors (item 399). (2) No telephone number is taken from a source, and of an address its town, postal code, neighborhood and council district are kept (item 400). (3) A weekly scan four weeks late has a share of each batch: Bob's own answer to `qqqtp06y8` is "As recommended.", which is B, and `n8zqgv` was folded to say so while this was built (item 401). (4) The citation to Gov. Code 7928.215 is not settled: see "Questions". Not built: whether an address printed in a published document is covered (`qnjk2s07v`).

## Contract changes

| Item | Change | Why | Users |
|---|---|---|---|
| `slice/content` `UseLimit`, `Carried` | `noList` and `list_withheld` gone | 399, `p454x5` | `slice/case-preparation` (`Carried`); `slice/registers` fills `RowPlaces`: contracts alone |
| `slice/registers` `UseLimit`, `RegisterStated`; `ListExported`, `listExported` | `noList` gone; the two removed | 399 | none: `slice/export` never had the code |
| `slice/registers` `ColumnRole`, `ColumnLeftOut`, `RegisterFound`, `ColumnIsContact`, `RowFilter`, `CellRead`, `Cell`, `RowExtract` | a column of addresses is kept as what remains of each | 400, `3gq50j` | none |
| `slice/registers` `EMPTIED_CELL` | now `PHONE_LEFT_OUT` and `ADDRESS_LEFT_OUT`, with `AddressKept` | 400 | none |
| `found/jurisdictions` `localityReader`, `contactFinder` and their types; profile sections `address_form`, `localities`; `locality_invalid`; two conflict codes; "Apt" and "Apartment" among the words of a unit | new | 400, `3gq50j` | `found/recognisers`, `found/readers-civic`, `substrate/organisations`, `money`; later `slice/registers` |
| `found/readers-civic` `LegistarRow.localities` | new | 400, `n9s455` | `intake/acquisition`, which passes it on as a fact |
| `substrate/organisations` `PersonFactKind`, `EXPORT_CLASSES` | `address` gone; `address_or_contact` is `contact` | 400 | `slice/export` (tests) |
| `substrate/organisations` `recordPersonFact`, `recordLine`; `substrate/money` `recordFact` | refuse `phone_in_text`, `street_address_in_text` | 400 | the edge |
| `intake/file-safety` `startFileSafety` | words alone | 401, `n8zqgv` | none |

The staff directory's reading (`found/recognisers`, now version 2) has no `phone`, and its lines hold neither a number nor a street; the reading says what was left out (`leftOut`). Found beyond the places named: a line's title in `substrate/organisations`, and a party's words in `substrate/money`.

## Tests

Added: 12 (jurisdictions 7; one each in file safety, recognisers, readers-civic, organisations, money). Dropped: none whole. What proved only the withheld list now proves that such a document travels whole, and what proved that an address is held now proves that it is refused. The recorded answers in `oracle.json` were changed for the four directories alone, by a rule written apart from the code. No old test bears: the old code kept both. The tests of all 11 changed packages pass, and the 102 packages type-check. `slice/registers` has no code, so none of its contract is tested.

## Notices taken

`nbnnrf778`, `nfz8mj1e5`, `nzepajpa6`, `n66ejgbtq` (`p454x5`); `nj05qrntp`, `nvfdmbj6r` (`qcvbre`); `nrdd9zd3a`, `nggkcs9e4`, `nec5c2s3x` (`vkn739`); `ndcbc25cp` (`n9s455`); `n2j54zqpq`, `nra51ngmz` (`3gq50j`); `n2p1w5kv7`, `nmazje332` (`n8zqgv`); `nwq9rm7f3` (`razm7v`: it asks nothing of a full export). The other open notices on these packages were not taken: none bears on this change.

## Decided here, each with its tradeoff

1. **A number or a street is left out whoever's it is, where the source doesn't say.** `vkn739` lets an office's be kept, but a directory, a register and a Legistar person seldom say whose one is. *Against:* a change of an office's number goes unnoticed; the document still has it.
2. **They are told by shape and the language's street words.** *Against:* "100 Broadway" is missed, and a few words that only look like one are lost or refused. A place whose profile names no language has numbers found and no streets.
3. **A typed fact with one in it is refused, not cut,** so that no member's words are changed. A party written as its own identifier is let through, since a vendor's number can have ten digits.
4. **A ZIP code keeps its first five digits:** the other four can tell one house.
5. **A town that is no town held is kept as written,** but not one with a digit in it or that ends as a street does.
6. **A state is not kept,** since the ruling names a town, a ZIP code and a neighborhood. *Against:* two towns of one name are told apart by ZIP code alone.
7. **The boundaries and points are part of a profile.** *Against:* a city's points may be too much to copy with each view; `s-place-data` measures first, and the function stays the same.
8. **`compareLegistar` reports no change in a person's locality.** It can change with the profile's data and not the source, and where someone lives is no change in public business. *Against:* a move isn't told.
9. **In a register the kept parts stand in the address's own cell.** *Against:* they are the session's words inside the source's row, marked as such.
10. **The share of a late scan is up to 50 of 200 files, and a quarter of the bytes more.** Lateness counts from the day the scan was due, which a failed try doesn't move. Safe copies are not in it: one is scanned as it is opened if a week has passed. *Against:* a batch may hold a quarter more.
11. **Contacts still never leave the team,** as before, though only e-mail addresses and the like are left.

## Questions

- **`9vk4q9`, technical: is Cal. Gov. Code 7928.215 right?** The official site answers 403 to this session, and two public copies of the code are outside its network. A search engine's summaries, read and not the text itself, agree with the citation, the written demand and the 48 hours; they also show that AB 883 (2025) proposed to change the section, and not whether it passed. So the citation stands. *Recommend* that a person opens it on leginfo.legislature.ca.gov.
- **Is a contact that a sender leaves with an inbox item reached?** (`intake/sources`, `slice/docket`.) Read as not: they give their own, to be answered, and it is taken from no document. *Recommend* no change.

## Left for others, in `OWED.md`

`s-place-data`, before the code of `slice/registers`; a roster's address column (`found/readers-civic`); names and places in words (`substrate/entities`, `time`); a person's locality in renderings (`slice/export`). For the units beside this one: `slice/find`, `inquiry`, `following` and `standing` owe nothing.

## Fixes

After the blind verification (`s-law-limits-verify.md`), 23 December 2026. All 17 findings were real: 16 are fixed whole, and one part of V13 is rejected.

| Id | Outcome | Why |
|---|---|---|
| V1 | fixed | A file whose first scan gave no answer is owed its next scan from the day that falls due, so it comes to have the share |
| V2 | fixed | A number is told by its own point alone: not without its letter or fraction, and a range by both its numbers. The two test lines that asserted the guess are changed |
| V3 | fixed | A town not held is letters alone, not a unit, a part of a building or a street, whatever field it stands in |
| V4 | fixed | State, county, code and notes are taken off wherever they stand; a whole address in the street's or the town's field is read; the 14 cities of Alameda County are in the Oakland profile by name (`NOT_YET_REREAD`), so they are told with no comma |
| V5 | fixed | The state is read and compared: a town in another state has none of the view's areas |
| V6 | fixed | The writings listed are found, whole; the roster reader, which had the same gaps, uses the same finder for what it keeps |
| V7 | fixed | An address that is part of an organization's name is none; and a party whose entity is held, and is no person or source, is not reached |
| V8 | fixed | The number of an office or a court is no house number |
| V9 | fixed | Every name a town has is compared, in one profile and between two |
| V10 | fixed, by stating it | `recognisers`' `Reading.leftOut` says that an office's own is left out, and why: such a line often names a person too, and `vkn739` allows keeping an office's number without asking for it |
| V11 | fixed | Tested with 60 late files (50 taken, 150 new) and with large ones (two of three taken) |
| V12 | fixed | `AddressKept` holds each area with its bases, or why it can't be told |
| V13 | fixed, one part rejected | A person's name and alias refuse both; a roster's address columns give the row's locality. Rejected: an event's place in words. `vkn739` reaches a person's home address and number, and `kf1hnz` asks where an event was held: a street there is where something happened |
| V14 | fixed | A town is looked for among as many words as the longest one held has, and a text over 1,000 characters is no address |
| V15 | fixed | `money`'s contract states the limit, and `RegisterFound.readsStreets` has the screen say it |
| V16 | fixed | The code and the comments no longer name an address |
| V17 | fixed | `Reading.leftOut` is in the contract, and says what is absent |

Contract changes, each with the packages whose contracts use it:

| Item | Change | Why | Users |
|---|---|---|---|
| `found/jurisdictions` `AddressGiven` | `region` | V5 | none; `readers-civic` in its code |
| `address_form.other_region`; a name given to two towns refused; towns and `AreaUntold` said more exactly | new, stricter | V2 to V5, V9 | none |
| `languageWordKinds` | `not_town_words`, `organization_words`; seven more street words | V3, V6, V7 | none |
| roster roles `address`, `town`, `region`, `postal_code` | new | V13 | `found/readers-civic` |
| `found/readers-civic` `RosterRole`, `RosterTableRow.locality` | new | V13 | none |
| `found/recognisers` `Reading.leftOut` | typed | V10, V17 | none beyond what it already gave |
| `substrate/entities` `createEntity`, `addAlias` | `ContactInText` | V13 | `substrate/organisations` speaks of `createEntity`; its types stand |
| `substrate/money` `ContactInText`; `slice/export` `takeRendering` | words alone | V7, V15, V16 | none |
| `slice/registers` `AddressKept`; `RegisterFound.readsStreets`; `ColumnRole` a `region` | areas with their bases; new; new | V12, V15, V5 | none |

Decided here, each with its tradeoff:

1. **A town the view doesn't hold is taken from running words only where a state or a code follows it.** *Against:* "123 Main St, Fresno" gives no town; without the rule, the name of a building would be kept as one.
2. **A street in small letters is found after any number.** *Against:* a few phrases, such as "a 3 story court", are lost or refused.
3. **A house number after a word such as "Division" is none, where it has one or two digits.** *Against:* "Records Division 12 Quay Street" is kept, which is an office's.
4. **A court is told by its kind** ("Superior Court"). *Against:* a house on a street called Superior Court would be kept.

**Asked of Bob as `qg9zc2c9d`, on `kf1hnz`:** *may an event's stated place be a street where somebody lives?* An event such as an arrest or a search can be held with the place the document states, which may be a home. *Recommend* yes, for the record: it is where something happened, and no rendering gives a place that is only in words (`slice/export`). Whether it may be published goes with `qnjk2s07v`, which is open.

## Landing

23 December 2026. `main` was merged in at pull request 293, with `slice/find` and `slice/inquiry`. The only conflict was in `OWED.md`. The 102 packages type-check. The tests of the 11 changed packages that have any were run on the merged code, since the fixes above and `main` both came after the run under "Tests"; all pass (1,429 tests).

In `ci` one test of `found/formats`, which this unit had not touched, passed its limit of 300 seconds: it read five large files of five formats under one limit, and took 125 to 209 seconds in earlier runs that passed. It is now five tests, one for each format, with the same files, checks and limit for each.

What is left of the three items:

- **399:** nothing in code. A register's rows, with their notice, wait for the code of `slice/registers`.
- **400:** the neighborhoods and council districts of Oakland (`s-place-data`), without which each is "undetermined"; `slice/registers`' own cells; a person's locality in renderings (`slice/export`), which needs a place in each standard's form; and two questions with Bob: `qnjk2s07v`, an address printed in a published document, and `qg9zc2c9d`, an event whose place is a home.
- **401:** nothing.

`9vk4q9`'s citation and an inbox contact are decided as recommended under "Questions": the citation stands until a person has opened it, which `OWED.md` lists, and a sender's own contact is not reached.

## Text for harvest map §6

Recorded as item 407, corrected against the code and the canon first.

> **What a source tells of where people live, and the late re-scan's share, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; carries out Bob's items 399 to 401; `../../engineering/slices/port/s-law-limits-port.md`, which holds every other point with its tradeoff). (a) *A telephone number or a street is left out of the record's own data whoever's it is, where the source doesn't say* (`vkn739`): item 400 (8) lets an office's be kept, and doesn't ask for it. *Tradeoff:* a change of an office's number goes unnoticed; the document has it. (b) *They are told by shape and by the language's street words.* *Tradeoff:* a few are missed ("100 Broadway"), and a few look-alikes are lost or refused. A fact a member types with one in it is refused, not cut. (c) *Of an address, a ZIP code keeps five digits,* since the other four can tell one house, and the state is not kept. (d) *A neighborhood is given only for an address the profile's own points hold,* else "undetermined", never guessed (`3gq50j`). Only the test profile has points yet. (e) *A change in where someone lives is not reported as a change in a legislative record,* since it can come of the profile's data alone. *Tradeoff:* a move isn't told. (f) *Read by the session:* a contact that a sender gives with an inbox item is not reached, since it is given to be answered. (g) *A re-scan four weeks past its due day has up to 50 of a batch's 200 files, and a quarter more bytes* (`n8zqgv`); a file whose first scan gave no answer comes to have it too. *Tradeoff:* a batch may hold a quarter more bytes. Open with Bob: `qnjk2s07v`, `qg9zc2c9d`.
