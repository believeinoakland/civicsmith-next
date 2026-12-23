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
