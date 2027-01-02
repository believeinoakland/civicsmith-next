Mends `nzb7vvby1` (harvest map §6 items 531 and 533). A file whose stored bytes were altered after it was taken in had no way back: "the same bytes kept again are kept once", so bringing the file again mended nothing.

## What it does

- As the same bytes come again to a file that is held, the registered reader of a file's use (`registerFileUse`) is asked about each document that names it. Held as `file_altered`, the stored bytes are read, put again where they are wrong, and the file is given again (`filesTaken`). In doubt, they are read, and given again only if they were wrong. Otherwise the file is kept once and nothing is read.
- In parts, the file goes `unread` with its parts kept, and `capture-read-back` makes it anew and gives it.
- Bytes are removed only after their like stands in parts, so a call cut off loses nothing. A read meanwhile answers `files_unavailable`, never `file_absent`.
- Its like, mended too: bytes put just as their file was cleared, by a call then cut off, stayed for good (a digest removed is now removed once more 15 minutes later); a held file found wrong through a part of another file is given again; an empty file's bytes are really compared.
- Mended while landing: an arrival refused with `files_unavailable` left the file its day, though the contract says that nothing was kept. A file expunged within that day stayed until it was over, and so could a new file's bytes. Now a file held keeps the day it had, and one never held is due at the next run.

## How it was checked

- `pnpm check packages/intake/captured-files`: passed, on this branch with main merged in; a formatting of the test file followed it. The new case was seen to fail before its mend.
- The unit's own checker found six faults, all real and all mended. The last mend, made while landing, was checked by its case and by the package's tests, not by a second reader.
- `canon package-keys --check --since origin/main` agrees; `canon merged --dry-run` raises no notice.

## Contract changes

Comments alone, no signature: `startCapturedFiles`, `FilesUnavailable`, `registerFileUse`, `FileArrived`, `filesTaken`, `KeptFiles`. `KeptFiles` now says that its promise holds of each read by itself, so what is put together of several reads is held to the digest.

**Must act: none.** No package on main uses them. What the pieces of capture, still on their branches, are to add is in `docs/engineering/slices/port/owed/sf-captured.md`.

## Technical decisions (text for a harvest map §6 item)

**A file altered in storage is put again from the next arrival of the same bytes** (25 December 2026, a session, under Bob's delegation; notice `nzb7vvby1`). Whether held bytes were altered stays `intake/file-safety`'s fact alone: `intake/captured-files` asks it by `registerFileUse` as the same bytes come again, and keeps nothing of the answer. The main tradeoff: an alteration the judge hasn't found yet is mended only at the first arrival after its next scan; to read at every arrival would cost a whole read each time. Where the judge can't tell, nobody names the file, or more documents name it than are asked about (one for each 16 KiB, never fewer than 20), the file is read at each arrival. The 16 KiB is an estimate, not measured. Where the judge still says altered after a firing has begun, the next arrival reads and gives the file once more, at most once for each firing. Of two arrivals at once, one may be answered `files_unavailable`, and may be made again. `finish` accepts a file of one part found altered since that part came, and gives it as not sound, as it does one of several parts, rather than refuse it as `digest_mismatch`. Each digest removed is removed twice, at the cost of one more delete and one wake. A reading: a call cut off before it could answer counts as having kept the file, so that has its day; one that was refused does not.

## Left open

- For `claude/w4-capture-family`: the words for two comments of `intake/capture`, and holding what a piece puts together of several ranges to the file's digest (the page of what is owed).
- Known faults: none. Questions for Bob: none.

## Notices

- `nzb7vvby1`: met here.
- `nab2b77w9` (`ybn987`): the entry names one more package, `intake/source-parts`. It asks nothing of this code, and the key list agrees with the canon. To close with this pull request.
- `canon notices --below intake/captured-files` names no other.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
