claude/w9-registers: slice/registers is written whole from its contract, in two parts, and pushed (9703f6b13). src/later.ts is gone. `pnpm check packages/slice/registers` passed (41 s; 3 plain and 25 workerd cases), biome clean, contract 89,242 bytes (under 90,000), key list current. No old code was opened.

DONE
- Part 1: the files side by side and in order, settleFile, both tables at RowStanding, comparing, marking, keeping, a reading's outcome, the slot, RegisterUse.
- Part 2: searchRegisters, readRow, rowsBetween, citeDifference, citeRow, extractOf, matchRow, removeRow, both feeds, keptFileOf, rowPlaces, rowsNamed, registersResting, the forgetter, the marks (src/barring.ts), a member's own redacted copy (src/copies.ts), registersRebuild. docs/engineering/slices/port/owed/w9-registers.md says how the package is started and with what, each code with a sentence, and the codes nobody meets.

MENDED IN PART 1 BY PART 2
- The sheet of a kept file is named `csv` (content knows no other), not Sheet1.
- A file "hadn't" a row only once all its reading brought was kept (`pass.owed`); before, a reading cut before its rows were kept could have a row told as gone.
- What the profiles change of a register or its limit is told by register-rows, without a reading.

CONTRACT CHANGES
- slice/registers `WhyLesser`: words only. (b) of the coordinator, item 777: whoever is told of the hidden better file reads `none_given`, everybody else `none_needed`. Must act: none.
- slice/register-list `forgetStatedWords`: words only, (a) of the coordinator. Must act: none.

NOTICES to close with the landing: new10q472, n2363re3q, nz270fskv, nyc4xngpb, n3jgfs3k5, nxpap4jfs, nrn5g6s3d, n1h7danhm, nnpdkxr3q, and this package's share of ndq3mkvfv, ne3tezdp4, nkd028mj3, ns51gq5c6, n29z840w1. slice/register-imports': n5xgxk5p4, nxtynbw0y, n4df3fj3s, ncfd20abg.

FOR THE DISCUSSION SESSION (gaps of the contract, left as they are, each technical)
1. `ImportsSeen` tells only an import's LAST reading (9pvqmf, 2x4bv8). So a member who alone sees a hidden project's file loses it from filesOfRegister, and with it `none_given`, once that import has read a later file; and `sourceFileOf` takes no call, so it answers what everybody is told. Recommended: `ImportsSeen` gains `reads: (reading) => boolean`, `sourceFileOf` takes `ctx`.
2. `sourceFileOf` isn't told the register: of two registers that read one document as a part of one name, the last is told. Recommended: it takes the register's id.
3. `FileTraveling` (razm7v): fingerprint and size are `null` where something was left out of an answer. What was left out of rows that weren't kept reaches nobody here, so every `answer` has them `null`. Nothing is disclosed, but one from which nothing was left out lacks its fingerprint. Recommended: `FileToPlace.from` says whether anything was left out.
4. `recordSourceStatus` of intake/capture (j2vacr) flags where the status CHANGED to modified: a second row of the same kept file that changes later flags nobody again. Read in its contract, not run. Recommended: it flags at each call that says modified.
5. After a new key, a removed row's mark holds by its cells alone, since a digest can't be made again for another key; read otherwise under the new key, it would come in. The contract promises no more (RowRemovedAlready).

DECISIONS (tradeoff)
- Rows known by 128-bit digests (smaller tables; no practical collision). Bytes are put by, and kept files kept, among the derived files (twice the storage; single rows are read without the whole file).
- Told apart by blank lines at the end, so line numbers don't move. A column described since is no change of a row.
- A search reads the blocks whose bounds can hold a row, the best first, and stops once its page is full; by name or place it reads all blocks (slow on a very big register; an index of names would hold words outside the file).
- A search's position holds the last row's place, sealed; rowsBetween looks through at most 5,000 rows an answer, so a page may be short and not the last.
- What a hidden reading found as it was is told to who sees it only while nothing before that file was said or settled since; else nothing is told (undetermined, never a wrong version).
- An expunged document's rows get their marks from register-rows, a part at a time; from the act's commit no cell is read. Meanwhile the part can't be compared, and a row of it alone answers `row_removed`.
- An expunged SOURCE document: its rows stay in the kept file, `not_read`, and come in by no later file; the file loses the document, the words quoted from it and its name in an archive.
- A member's own redacted copy is matched line by line: a row stays only where its cells are the same at its own line. Until it is judged safe the part can still be compared.
- removeRow answers `row_being_kept` also while rows of the part are being moved or marked. Its member's reason is what readers of the copy are told. After each step the rest of that file is unsearched until its copy is judged.
- Every step of every removal takes a number, held or not, so that the feed under a hold goes on in a copy put back and the export tells of no hold.
- registersResting names the kept files (and, of one being kept, the source), not single rows.
- An abandoned file is ended after 20 minutes; a claim lasts 15. Amounts with a decimal comma and days with two-digit years are undetermined.

NOT TESTED: a row removed whose period was corrected before; a scan over many blocks; that citing a kept file is flagged on a change (seen once by hand by part 1). edge/words' tests are the joined unit's: the new codes have no words yet.

QUESTIONS FOR BOB: none from this package. (c): qbvwmqbbs stood in neither `canon questions` nor `canon questions answered` here; Port #18's list calls it open. Nothing here rests on it; slice/register-imports is to look again.
