# `intake/file-safety`: blind verification of the code

22 December 2026, on branch `claude/s-file-safety` at 9af8ab70. Paths are from `packages/intake/file-safety`. The package's own tests were not run. Evidence marked "Probe" was run in workerd over the cases' own world, or in Node for `structureOf`.

Checked and found to hold, by reading: limited material reaches an outside company only through `sendTo`, for its receiver; a waiting file reaches only the team's scanner; no answer or row found that shows a tool's key; citation titles match the canon; no old ids, TODOs or foreign SQL. `AskOf` follows item 357 (c) through `whoMayOpen`.

## V1 (defect)

- **Where:** src/notes.ts:76-88 (note), src/scan.ts:201-208 (settle), src/deeper.ts:209, 274, 324, src/tools.ts:474, src/addresses.ts:241-252
- **What:** Work in flight when a document is expunged writes about it again. `note` inserts its row, and any hold, without checking that the file is still held; `settle` looks for the file's row only after noting. The rows stay for good, and notes and holds are exported.
- **Evidence:** Probe: scan held open, `forgetDocument` run, no row names the document; the scan then ends with a finding: 1 row in `note` and 1 in `hold` name it again. By reading, `spend` (USED), SUBMITTED and ADDRESS rows are written the same way after a wait.
- **Breaks:** canon:2tmbhk; contract `forgetDocument` ("removes everything held here of its files")

## V2 (defect)

- **Where:** src/deeper.ts:233-238 and 283-303, src/scan.ts:247-257, src/copy.ts:222
- **What:** Altered bytes found by anything but the weekly or opening scan do not withdraw the file. A deeper check's built-in scan, an outside tool or a rebuild that answers `digest-mismatch` only leaves a note (or a `file_unreadable`); `markAltered` is not called, so the file stays in use.
- **Evidence:** Probe: file in use; deeper check in which both clamav and metadefender-core answer digest-mismatch: two notes say `file_altered`, `useOf` still says released.
- **Breaks:** canon:e7qaa1; contract `HeldWhy.file_altered` ("as the last to read it whole found ... withdrawn whatever they were")

## V3 (defect)

- **Where:** src/original.ts:129-146 (openOriginal), src/reading.ts:62-68 (readForUse), src/reading.ts:105-120 (captureReader)
- **What:** A file withdrawn while the storage answers is handed over all the same: none of the three judges it again after the last wait, as `objectForUse` does. `openOriginal` waits on `raw.size` and then opens a file that is under a standing hold.
- **Evidence:** Probe: a release is taken back during the storage call. `objectForUse` refuses `file_not_in_use`; `readForUse`, `captureReader` and `openOriginal` all answer ok while `useOf` says `scan_hold`.
- **Breaks:** canon:81qzj2; canon:a6888d (under a scan hold: never); canon:a7gg5j (goes out of use at once); contract `openOriginal`

## V4 (defect)

- **Where:** src/notes.ts:126, with src/deeper.ts:272 and 314, src/scan.ts:248
- **What:** A second engine's clean look in the same run as the finding does not release the hold. `asked` is taken before `sendTo`'s waits, in the same synchronous step that placed the hold, so it equals `since` and `asked <= since` passes it over, though the file is sent later. In Workers the clock does not move between the two. A deeper check, or the weekly scan with a tool of every file, therefore leaves the file held until another look.
- **Evidence:** Probe: clamav finds, metadefender-core finds clean 20 ms later in one deeper check: note at .020Z, hold placed at .000Z, still stands with `secondEngineMay` true.
- **Breaks:** canon:a7gg5j; contract `releaseHold` (a look made after the hold began to stand)

## V5 (defect)

- **Where:** src/scan.ts:162-170 (scanBatch), 217-233 (nextScan)
- **What:** Every retry of the built-in scan sends the file again to every tool that works on every file. While signatures are absent or stale, or the scanner cannot decide, that is up to once an hour for each file, and it spends the tool's monthly budget.
- **Evidence:** Probe: signatures absent, one file, a tool of every file with a budget of 20: sent 20 times within a day, budget spent.
- **Breaks:** contract `MONTHLY_BUDGET` ("a call for each file each week"); canon:2g5qmf

## V6 (defect)

- **Where:** src/view.ts:80-104 (show), 294-307 (drawPicture); src/kinds.ts:63, 122, 174
- **What:** A view made here is never held to the file's digest. A picture is redrawn from altered bytes and kept as the file's view with nothing noted; text and cells are shown from bytes already known to be altered, where the contract has `none`, `file_altered`.
- **Evidence:** Probe: storage answers other bytes: the picture view is `made` from the other picture and the file stays released; a file whose use says `file_altered` still shows the other text as its view.
- **Breaks:** contract `NoView.file_altered`; canon:e7qaa1; canon:mmht2j

## V7 (defect)

- **Where:** src/view.ts:118-121 (begin)
- **What:** A view that ended `file_altered` is never made again once the file is itself again: only `not_drawn` and `scanner_absent` are tried anew.
- **Evidence:** Probe: safeView answers digest-mismatch once; a week later the scan is clean and the file is in use, but `askSafeView` still answers `none`, `file_altered`.
- **Breaks:** canon:2ssvay; contract `NoView.file_altered`

## V8 (defect)

- **Where:** src/judge.ts:157-167 (heldSince), 55-68
- **What:** `since` of a held file moves with each scan that says the same: it is the latest note's time for `scan_undecided`, `unscannable`, `encrypted`. A member is told that a file held for a week has been held for minutes. An undecided file also gains a note at each retry.
- **Evidence:** Probe: `since` for an undecided file went from 22 Dec 09:30 to 29 Dec 09:45, for an unscannable one to 29 Dec 09:30; the undecided file had 173 notes after a week.
- **Breaks:** contract `FileUse` ("held: why; since when"); canon:hdw49z

## V9 (defect)

- **Where:** src/lists.ts:22-27 (mirrorDue)
- **What:** Signatures stop being asked for while the scanner has none. Whether they are owed is read from the latest scan note of any file, and a file still unscanned for the same reason adds none; so one later note of another cause ends the asking.
- **Evidence:** Probe: asked 3 times in 12 h; then one too-large file is scanned; no further ask in 24 h though the first file is still `signatures_absent`.
- **Breaks:** contract `fetchSignatures` ("while it has none this package asks it every six hours"); canon:t6kyg6

## V10 (defect)

- **Where:** src/structure.ts:217-237 (MARKUP, markup)
- **What:** A fetched page or XML file that fetches from outside, or runs a script, reads as `checked` with nothing active, and so may be low. Missed: CSS `url()` and `@import`, `srcset`, a relative source under an outside `<base>`, a script address written with character references, an external XML entity, an `xml-stylesheet` instruction.
- **Evidence:** Probe of `structureOf` with each of these: state `checked`, active []; the plain `<img src="https://...">` gives `outside_reference`.
- **Breaks:** canon:ggtd9f; contract `ActivePart` ("something it fetches from outside itself")

## V11 (defect)

- **Where:** src/scan.ts:199-201 (settle)
- **What:** `settle` clears `altered_at` before it checks its claim. A scan begun before capture gave the file as not sound, and ending clean after, puts the file back in use, though its due time is null and nothing scans it again.
- **Evidence:** By reading: `takeOne` sets `altered_at` and claim NULL; `markAltered(..., false)` runs first and does not depend on the mark. Not probed. Related: `rowOf` and `useReader` ignore a not-sound arrival of a file already taken up until the next run (src/files.ts:70-80).
- **Breaks:** contract `HeldWhy.file_altered` (parts that no longer make the bytes, "until they come again"); canon:e7qaa1; canon:c4p7nt

## V12 (gap)

- **Where:** src/state.ts:105-119 (within), src/scan.ts:101-114
- **What:** What outlasts its wait is not followed up when it ends: nothing arms the alarm, so capture and the followers hear of a file released, or withdrawn, only at the next firing for another cause. The promise is also held by the handle alone, not handed to `waitUntil` (`FileSafetyStart` gives none), and a late failure is swallowed.
- **Evidence:** Probe: a scan ends late at 09:30:08; the TELL row stays and the alarm stands at 09:50, the end of the claim. The test "a scan that outlasts its wait" checks use alone.
- **Breaks:** canon:kr2j97; canon:sdgnch; contract `useChangesAfter`

## V13 (gap)

- **Where:** src/scan.ts:174-179 (lookAtStructure)
- **What:** Where the storage does not give the bytes for the structure look, the scan goes on and may clear the file, and the structure is not looked at again until the next weekly scan. A file that needs a password can be in use meanwhile, and its grade says `structure_waiting` for a week.
- **Evidence:** By reading: `unavailable` returns without a note or a changed due time; `settle` sets due to a week on. No test covers it.
- **Breaks:** canon:nwtrhw; canon:zxxqde; the package's CLAUDE.md spine ("never in use for a moment")

## V14 (defect)

- **Where:** src/notes.ts:66 (sameAgain)
- **What:** A safe copy not scanned again for the same reason, by the same tool, adds a note each time: `copy` looks are left out of the rule.
- **Evidence:** Probe: scanner absent for two weeks with one copy: 8 identical `not_scanned`, `scanner_absent` notes.
- **Breaks:** contract `verdictNotes` ("adds none")

## V15 (defect)

- **Where:** src/deeper.ts:261-263 (runTool)
- **What:** A sandbox that could not be called is noted as a `scan`: `notLooked(part.tool, "scan", ...)` whatever the tool's kind.
- **Evidence:** Probe: catalog unreachable in a deeper check with joe-sandbox: note is looked `scan`, `not_scanned`, `service-unreachable`.
- **Breaks:** contract `VerdictNote.looked`; canon:vnqq4n

## V16 (gap)

- **Where:** src/reading.ts:86-90 (objectForUse)
- **What:** `objectForUse` reads the stored size and ignores it, and answers the recorded one. `openOriginal` marks the file altered in the same case.
- **Evidence:** By reading: `size.value` is not used after `size.ok`.
- **Breaks:** canon:e7qaa1; contract `HeldWhy.file_altered`

## V17 (gap)

- **Where:** src/items.ts:104-119 and 275-298 (producer)
- **What:** A page of items cannot be read on from once its last item is gone: `second_words` and the tools in trouble hold only what stands now, so a hold released between two pages makes the position malformed and the producer fails. `standingHolds` handles this case.
- **Evidence:** By reading: `rowsAfter` answers null where the place is not found. No test reads a second page.
- **Breaks:** contract `FILE_SAFETY_ITEMS`; `kernel/notice` producers' positions

## V18 (gap)

- **Where:** test/ (contract.ts:259, 463, 480, 912)
- **What:** Refusal codes with no test: `file_absent` in `readForUse`, `objectForUse` and `openOriginal`, and `op_name_taken` of `startFileSafety`. Nor is there a test of an act that ends after its document was forgotten, a withdrawal during a read, or a retried scan with a tool of every file (V1, V3, V5).
- **Evidence:** Search of test/ for each code of the contract; the two are in no file.
- **Breaks:** canon:2nzkzj (a promise its contract makes)
