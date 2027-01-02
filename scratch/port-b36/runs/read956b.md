# Second blind reading of PR 956 (2fb94d250...19bac2185, within origin/main...19bac2185)

Written before the pull request's text and flb2-made.md were read. "Run" = seen in a throwaway test, removed since.

## 1. A hidden second copy of a register's file closes every row of it (high; run)
`packages/slice/registers/src/kept.ts:98` (`isKnownThere`), used at `:115`, fed by `holdersOf` in `carriersOf` `:43`.
Who: a member of project P holds the register's file as X2, limited to P. The same file is held openly as X; the rows read from X are kept in K. A member declares a paid standard from ONE row of K. `bo`, unsigned (the assistant alike), searches the register.
- without X2: one row given, `membersOnly: true`.
- with X2, and nothing else changed: `not_a_session`, no row.
Why: `keptIn(X2)` is whole only because of K itself (X2 = X -> K). X is excused by `isKnownThere`, since K came out of it; X2 isn't tied to K directly, so it isn't.
Broken: `8vc2p7` (an answer moves with a document the caller may not see), and the package's own rule in CLAUDE.md that a document known by the kept file "asked beside it would close every row for one". main gave the one row.
Mend: excuse a carrier too where it has the same bytes as a document that K came out of. Nothing is lost: X2 and K stand in one kin in `intake/text`, so `keptIn(K)` already answers whatever is declared from X2 or along its line. The same for the words of the file in `fileTold`, if they are to follow.

## 2. A paid standard beside a register's file in one archive closes the whole register file (high; run)
`packages/slice/registers/src/kept.ts:43`: `holdersOf` gives the archives and pages that name the file as entry or part.
Who: X (register file) and S (a paid standard) are both held; the rows of X are kept in K. A standard is declared from S. Somebody brings in a zip with both files in it.
- without the zip: `bo`, unsigned, is given 2 rows, no `membersOnly`.
- with it: `not_a_session`.
Why: `keptIn(zip)` is whole because of S; the register takes that for its own file.
Broken: contract of `intake/text` ("Two of one page or one archive don't go by each other"), and rows closed without need. By reading, a zip limited to a project does the same, so it is a leak like 1. main gave both rows.
Mend: take from `holdersOf` only the documents that ARE the file. What is declared from the archive itself is still answered through X's own line. Where no document is the file, keep the archive as now (it can't be told).

## 3. `came_of` names a removed document in the open part of every copy (medium; run)
`packages/slice/registers/src/copies.ts:62-86, 100-106`; `tables.ts` `KEPT_FILE` (class `exported`); `forgetting.ts` `forgetSource` never touches it.
Who: a row of K is removed, so a copy K' takes its place and `came_of = [X]` is written. X is then expunged as confidential. `FILE.document` becomes NULL, but `kept_file.came_of` still holds X's id beside K', and goes so, unsealed and for no administrator alone, in both kinds of copy.
Broken: "names no removed document to anybody"; the comment of `GONE_LINE` in `intake/text` seals exactly this tie, "since no copy may say that the bytes of one removed as confidential are held elsewhere". No op answers it, so it is seen in a copy alone. Other open tables (`deletions`, an arrival's `from_document`) hold ids of removed documents already; new is the tie, for a row whose own arrivals had gone.
Mend: take X out of `came_of` in `forgetSource`, and write none that is expunged already. `carriersOf` doesn't need it then: `intake/text`'s sealed line still keeps K' for a text declared from X.

## 4. Rows whose key is not there open the text (low; read)
`packages/intake/text/src/sealing.ts:68` and `line.ts` `leftOf`: rows in `GONE_LINE` without a row in `LINE_KEY` are read as no ties. The next expunging then draws another secret, and the old rows are unreadable for good, silently.
Broken: ruling 925 (2): marks that can't be read are "can't be told", "which keeps the text inside". Both tables are of one class, so an ordinary copy carries both; only a copy taken over a team's FIRST expunging, with the key's table left `apart`, could have the one without the other.
Mend: rows and no key: keep whole. (`substrate/norms` marks each row with `under` for the case of another secret.)

## 5. Three forms of a 10,000-file archive pass the storage's limit of 2 MB for one value (low; read, not run)
`packages/intake/text/src/line.ts` `leftOf`: the marks of all documents of one step are bound as one JSON text, 67 bytes each, so some 29,850 of them reach 2 MB. An archive of 10,000 files with two redacted copies is one step of 30,000; the assistant's read of any of the three would throw. Only once something was ever expunged.
Mend: ask in parts of some thousands.

## Tried and found to hold
- A real export and restore (`slice/export`, `slice/restore`, the whole-record world, with `leaveLine` as text's forgetter), reduced copy: a redacted copy expunged, copy taken, put back, its scheduler fired; then an archive expunged there, copy taken and put back again. `Line` answered the same for the page, its copy, the archive and its file at every step, and `gone_line` had no id in it. Not run: a complete copy (its signing needs a session that world hasn't); both kinds carry a table by the same function, `carriedAs`.
- `leaveLine` runs before anything of capture goes, in the app's order too.

## The key
`LINE_KEY` is a secret of `intake/text`'s own: not one shared key, but one more of the same kind, as `source_key` (organisations), `bar_key` (registers) and `text_key` (norms) are. No shared key exists in the code. It falls under item 936 (something is recognized again by it; it is no stand-in secret), and it lies as 936 says: `administrators_only`, with its rows, in both kinds of copy, not locked, seen in the exported pages.
- Without the administrators' part: neither rows nor key, so nothing is learned from them (but see 3).
- With it: more than "could test a guess". The stream is made from the secret and the marks in the row alone, so whoever has the part opens every row and reads which removed document was tied to which other, and how, those removed as confidential too. The head of `sealing.ts` and the comment of `GONE_LINE` say only "could test". Since the ids of removed documents stand in the same copy, sealing by the id would add little; the words should say what is so. Whether that is within what Bob was asked in 936 ("test a guess") is his or the coordinator's to say.

# After reading the pull request and docs/engineering/slices/port/owed/flb2-made.md

- Tradeoff (6), "an entry on any of these ... closes all rows read from the file": holds by the contract as written, but covers neither 1 (the entry is on the kept file K, on one row, which "doesn't close them all" by the same text) nor 2 (the entry is on S, no holder of the file). Tradeoff (2), "but not the other files there", is broken by 2 in `slice/registers`.
- Decision "`came_of`: its ids are kept beside the copy": fails by the page's own reason for sealing `gone_line` (3).
- Tradeoff (4), "could test whether two documents were tied": understated. Whoever has the administrators' part opens every row outright. To be said so, before it goes to harvest map §6.
- "Known faults in what this changes: none" doesn't stand while 1 to 3 do.
- "A copy put back is tried ... not by a whole export and restoration": tried now, for `intake/text` and `intake/capture`, reduced copy, twice in a row; it holds.
- The other tradeoffs (whole document where the place can't be told; untold older rows taken for an archive's file; a purge of one document leaves its rows) stand by the contracts.
