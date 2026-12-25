# `slice/registers`: findings of the blind verification

23 December 2026, on `83a6155f`. Judged against the canon entries the package implements and cites, `contract.ts`, the contracts of the packages it uses, and the four standards groups. The package's own tests were not run. "Probe" means seen in workerd, with the verifier's own cases over the package's test world, on one-register files of a few rows unless said. The port report was opened, by mistake, after the first two of three rounds of probes; no finding rests on it.

Paths are from `packages/slice/registers/`. Most serious first. 26 findings: 20 defects, 5 gaps, 1 departure from a standard.

Not found: two people joined by name alone; a hidden project's import, filter or id told to another member (but see V13); a neighborhood guessed; state kept between requests; old ids, old comments, TODOs or foreign SQL. Not examined closely: `inflate.ts` and `zip.ts`, the assisted part beyond reading it, and any register of millions of rows.

## V1 (defect) Rows whose kept file has the same bytes as one kept before are lost
`src/reading.ts:1238-1255` (`keepNext`), with `intake/capture`'s `fileArrival`, which answers bytes held already with the document that has them.
Where the document stands in `segment` already, nothing is written of the rows, though it may be another register's, another part's, or an earlier version. The reading still ends `done`.
Probes:
- A one-row register whose amount goes 250.00, 9, 250.00: the third reading counts 0 changed and 0 held, and the row goes on reading 9, `versions` 2, on that reading and on the fifth.
- Two parts with the same row: 1 added, 1 row held, not 2.
- A second register with the same rows: 0 added, nothing held, `searched` empty, `done`.
Breaks: `RowId` ("No row is dropped"), `ImportReading`; canon nnapet, 3gq50j.

## V2 (defect) A row alone in more than one kept file can't be removed, and its cells stay
`src/removing.ts:169` (`removeRow`), `src/tables.ts:147` (`segment.document` is unique).
The emptied copies of two kept files of the same length are the same bytes, so capture answers one document for both and the update breaks the unique column: `TypeError ... SQLITE_CONSTRAINT_UNIQUE`.
Probes: one row, two versions, each alone in its file: `removeRow` throws, throws again when asked again, and "secret word" is still in a captured file. Two rows each alone in a file: the first is removed, the second throws. A watched filer or license with one row at a time is the ordinary case.
Breaks: `removeRow` ("removes the row in every version"); canon 9vk4q9, d5kpaf, 19f91f.

## V3 (defect) A filter by several numbers marks rows that stand as not found
`src/planning.ts:76-90` (`filesFor`), `src/reading.ts:461` (`cover`), `:997` (`coveredIn`).
Each number's answer is a file of its own, but the rows looked for in each are all that the whole filter meets. So the answer for one number is held to lack the rows of the others.
Probe: two filers, 77 and 88, through `rowsFor`. The first import ends with 2 added and `notFound` 1, row 77 being `not_found`. Read again unchanged: `notFound` 2, `held` 2, 77 still `not_found`; the feed says `not_found, came_back, not_found, came_back, not_found`, and a search of standing rows finds one of two. Files are flagged and followers told each week.
Breaks: `RowStanding`; canon 8ghvb1, wwwc20, j2vacr. No test asks for two numbers.

## V4 (defect) One blank cell in a register of one kept column stops every register's rows for good
`src/delimited.ts:131`, `src/indexing.ts:126`, `src/indexing.ts:61-71` (`takeRows`).
`recordWritten` writes such a row as `""` so that it is a record, and `RecordReader` reads it as a blank line and passes over it. The index then has fewer rows than the file and throws; `takeRows` goes through the files in order, so each later one waits behind it at every firing.
Probe: one kept column, three rows, one blank, then another good register: `register-rows` throws at each firing, and both imports stay `awaiting_verdict`. Removing a row of a one-column register writes the same line.
Breaks: `RegistersConsumer`; canon p5p0rd, 19f91f.

## V5 (defect) One byte that is not UTF-8 garbles every other row of its stretch, and changes them
`src/reading-file.ts:353-363` (`Decoded.#decode`).
A whole stretch, up to 1 MiB, is read again as Windows-1252 when one byte in it is not UTF-8. Where stretches end depends on how the body comes, so the same file may read otherwise the next time.
Probe: `Poé` and `Róe` held; the next edition adds one row with a Latin-1 `ñ`. The two are read as `PoÃ©` and `RÃ³e`: `changed` 2.
Breaks: `Cell.written` ("what the source wrote"); canon 2nan1z, 8ghvb1. No test has mixed bytes.

## V6 (defect) A telephone number or a street in a postal code column is kept
`src/keeping.ts:102`, `:168` (`#postalCode`, which ends `return first ?? cell`).
Probe: a `postal_code` column holding `510-555-0177` and `12 Quay Street` keeps both, in the captured file, the index and the answer, and `emptied` counts neither. `94612 1234` is kept whole there, and `ZIP 94612-1234` in a column of words.
Breaks: `PHONE_LEFT_OUT` (judged "in every column but those of numbers, amounts and days"), `Cell.written` (a postal code "only as far as `localityReader` keeps one"); canon vkn739, 3gq50j.

## V7 (defect) What the profiles learn is told as a change of the register's
`src/keeping.ts:134-150`, `src/matching.ts:20` (`digestsOf`, over the cells as kept).
A row's digest takes in the neighborhood and district worked out here, so any change of the profiles makes every row with an address "read otherwise".
Probe: the same bytes read again under another profile: `changed` 2 of 2; what the rows said before is an earlier version, the files are `modified`, and what cites them is flagged. When Oakland's neighborhoods are merged, this happens to every row with an address there.
Breaks: `readingRows` ("A difference is what the register did"), `RowMoved`; canon j2vacr, 4v8k5m, k96jgc.

## V8 (defect) A row is called gone though its line was there and could not be read
`src/reading.ts:963` (`isWhole`), `src/arriving.ts:117-123`.
`gone` is told whenever the whole file was read, whatever lines of it were `undetermined`.
Probe: row 3 is there, with one comma too many: `gone` 1, `undetermined` 1, standing `gone`.
Breaks: `RowStanding` ("has no row of its key"; `not_found` where it cannot be told); canon 8ghvb1, wwwc20.

## V9 (defect) A key given to a register makes rows that share it twice
`src/matching.ts:193` (`byKnown`), `src/indexing.ts:113-116`, `src/reading.ts:426` (`knowAnew`).
A register with no key keeps no turn for a first row. Given a key, two rows held that share it are both known by the key alone, and one hides the other.
Probe: an original and its amendment held with no key; then keyed by `id`, the same rows read: `added` 1, `notFound` 1, and "250.00" is held twice, once `not_found`, once `stands`.
Breaks: `RowId` ("each such row is known by its kept cells"); canon nnapet. The test of a new key uses rows that share none.

## V10 (defect) Where only an amendment is left, it is called not found and the original is changed into it
`src/matching.ts:227-236`.
Held: an original known by its key, and its amendment known by its cells. The next edition has the amendment alone, as it stands. `match` takes it for a later version of the original, and never looks among those known by cells.
Probe of `match`: `changed` the original, `lost` the amendment, `kept` 1. Through the ops V1 hides the copy: the original, "250.00", `stands` and the amendment, the only row there, is `not_found`.
Breaks: `RowId` ("No row is dropped or taken for another's change"), `RowStanding`; canon 8ghvb1. An amendment that takes its original's place is usual in campaign finance.

## V11 (defect) A plan calls figures counted that were guessed from the first 2,000 rows
`src/planning.ts:214`, `:237`, `:264`.
Probe: 2,000 rows held, a file of those and 1,000 new ones: `adds` 0, `changes` 0, `holds` 3,000, each `counted`. The import would add 1,000.
Breaks: `Figure`, `ImportPlan`; canon 8ghvb1, 3gq50j.

## V12 (defect) A plan counts removed rows as to be added, and a row beside another of its key as changed
`src/planning.ts:287` (`metOf`).
It asks neither what is barred nor whether a key is on several rows, as `match` does.
Probes: after a removal, `adds` 1 `counted`, where the import passes it over. A held row with an amendment beside it: `adds` 0, `changes` 1, where the import adds 1 and changes none.
Breaks: `ImportPlan`; canon 8ghvb1.

## V13 (defect) A hidden project's reading that found nothing new is told to everyone by a figure's date
`src/reading.ts:708`, `:761` (`noteSizes`); `src/planning.ts:316` (`minutesFor`).
Each reading writes the sizes of a register again with the time.
Probes: sam's import for a hidden project is read again a week later, unchanged. `held.lastRead` stays for ann, as it should, but `parts[].bytes.at` and `rows.at` move from 22 to 29 December. Also, a count by one member, which keeps nothing, turns another's `minutes` from `null` to 1.
Breaks: `RegisterHeld` ("That somebody read it again and found nothing is told to nobody else"); canon m3nb22, 2x4bv8. The test of this looks at `lastRead` alone.

## V14 (defect) A search says rows came in by an import that brought nothing
`src/searching.ts:330-341` (`searchedTold`).
Every import the call sees is listed, whether or not a reading of it came to its end.
Probe: rows held of one place; then an import of the whole, cut at once (`source_refused`). A search for a name finds none, and `by` lists the filter that asks for everything, so the "no" reads as the whole register's. The same holds while a first reading is under way.
Breaks: `Searched` ("by which rows came in ... unless one of them brought it in whole"); canon wwwc20.

## V15 (defect) An expunged import's filter stays in the tables, and leaves in an export
`src/removing.ts:370-392` (`forgetImport`); `src/tables.ts` (`reading` is exported).
The plan of the same filter is deleted, and the count's reading, which has the filter and the member, is not. With its plan gone, the daily upkeep never finds it.
Probe: a count, its import, then `expungeRegisterWords`: nine days later `reading` holds `"organizations":["harborsecret"]` with `as_member`. Where the filter asked for a number through `rowsFor`, `file.address` and `file.source` keep the address with that number. While a plan stands, its count's reading is in an export too, marked with no project.
Breaks: `expungeRegisterWords` ("the import itself, with its filter"), `REGISTERS_PACKAGE` ("Plans ... never are"); canon 9vk4q9, 2tmbhk. The test makes no count.

## V16 (defect) A reading stopped while a run works leaves its set-aside rows for good
`src/reading.ts:674-707` (`arrive`), `:972-993` (`setAgainst`); `src/reading.ts:265` (`cutReading`).
No step asks, as it writes, whether the reading is still under way. One stopped meanwhile has its pieces cleared, and then written.
Probe: `stopReading` during the run that reads the file: nine days later the reading is `cut`, its file `aside`, a piece of 3 rows is held, and the names are in the bucket. Nothing sweeps them, and `removeRow` does not reach them.
Breaks: `PIECE` ("let go of when the reading ends"), `stopReading`; canon c4p7nt, d5kpaf.

## V17 (defect) A correction beneath a reading that has kept nothing does not cut it once its file has arrived
`src/reading.ts:602` (asked in `arrive` alone).
Probe: a reading waits at `matching` while the bucket is away; `correctRegister` changes what a column holds, and is accepted. The reading ends `done` with 3 rows held under what was said before, so the register is now in use with rows read by another description.
Breaks: `correctRegister` ("goes by what was said when it began, and is cut"), `RegisterInUse`.

## V18 (defect) A removal while the hold could not be asked is told as under a hold in place
`src/removing.ts:198`.
Probe: the hold check answers `null`, ground `unlawful_to_hold`: `rowsRemovedUnderHold` says `in_place`. `"unknown"` is never written.
Breaks: `rowsRemovedUnderHold` (`"in_place" | "unknown"`); canon 5qbxm3, 8ghvb1. No test has the second.

## V19 (defect) An address that names its town loses the postal code its row gives
`src/keeping.ts:139-148`.
Where the cell gives a town, the row's own columns are not asked at all.
Probe: `12 Quay Street, Port Ellery` with `94612` in the postal code column keeps `Port Ellery; undetermined; Ropewalk; District 2`.
Breaks: `ADDRESS_LEFT_OUT` ("with the town, the state and the postal code of the row's own columns where the cell gives none"); canon 3gq50j (the ZIP code "where the source gives it").

## V20 (defect) A copy put back in the middle of a file counts its rows twice
`src/readings.ts:36-37`.
The file begins anew, and what the reading had counted (`rows_read`, `bytes`, `undetermined`, `emptied`) stays.
Probe: 1,500 rows, 727 read when the copy was taken: `rowsRead` 2,227, `bytesRead` 276,840 of 186,840, and the register is then listed with 2,227 rows, `counted`.
Breaks: `registersRebuild`, `Figure`; canon v0y95w, 8ghvb1.

## V21 (gap) A number of no space is asked at one address, and rows of another kind are missed unsaid
`src/planning.ts:79`.
Probe: two columns of filers, in two spaces, `rowsFor` for one, and the filter `{is: "filer", space: null, value: "77"}`: only the address is asked; the row with 77 in the other column is not brought in, and nothing says so.
Breaks: `RowFilter` ("then any column of that kind is"); canon wwwc20.

## V22 (gap) A listed register whose key names a column left out keeps every row anew at each reading
`src/reading.ts:415-420`, `src/arriving.ts:39` (a heading not kept is dropped from the key in silence).
Probe: `keyed: ["id", "phone"]`, `phone` left out: the second reading adds all rows again, and the first are `not_read`. A member's register is refused such a key; one the profiles list is not judged.
Breaks: `RowId`; canon nnapet. Refuse it (`columns_unsaid`), or judge it where the profiles are read.

## V23 (gap) The limit on a document that rows of two registers came from may be told as none
`src/evidence.ts:281-286` (`LIMIT 1`).
Probe: one document, brought in as a register with no limit and as one under a limit: `limitOn` is `null`.
Breaks: `RowPlaces.limitOn`; canon p454x5.

## V24 (gap) A project's people known only by name are dropped from the filter, unsaid
`src/planning.ts:521-525` (`prefillFilter`).
Probe: a project about a fund with a number and Jane Roe, who has none: the filter has the number alone, and `filled` is `["identifiers"]`.
Breaks: `prefillFilter` ("by number where the registry holds one ..., and by name where it does not"). The code's comment gives the reason, that a row must meet every field; the answer does not, so the member can't know.

## V25 (gap) A cell's list or object from JSON differs from the file, and a row's size is measured otherwise than said
`src/reading-file.ts:419-441` (`jsonRows`), `src/delimited.ts:130`.
Probes: `[1,{"a":2.0}]` is kept as `["1",{"a":"2.0"}]`, numbers made into text. A row with 1.1 million characters in a column left out is not taken, though its kept cells are 9 characters; one of 900,000 three-byte characters, 2.7 MB, is.
Breaks: `Cell.written`; `REGISTER_LIMITS` ("the most bytes of one row's kept cells").

## V26 (standard) What the tests and tables leave
- `test/workers/reaching.cases.ts:130`, `:144`: "fail at any use of the bucket" tries each third use. c5whws
- `test/workers/evidence.cases.ts:84`: a tag drawn by `Math.random`. kr2j97
- Untested: `takeOverStanding` where the browser was never read; an alert's `project_deactivated` and `pause_unread`; a reading of several parts or several numbers; a removal of a row alone in its file. sb2bzx, 2nzkzj
- `src/tables.ts:94`: `reading.paused_ms` is never written or read; `import.off` is written and never read, though its comment says it tells why. The comment on `FILE` leaves out the state `aside`.
