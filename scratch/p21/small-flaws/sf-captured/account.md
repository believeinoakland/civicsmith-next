# sf-captured: account

Branch claude/sf-captured, worktree /home/user/sf-captured: one commit on main as of #571. Not pushed, no pull request. `pnpm check packages/intake/captured-files` passed (2 tasks ran, 0 failed); biome is clean; the key list agrees with the canon.

**The flaw is real, by reading the code; not run on the old code.** `keepWhole` skipped the store altogether for a file in state `held`, and `finish` marked the parts of one done at once, so altered bytes stayed.

**Done** (/home/user/sf-captured/packages/intake/captured-files)
- As the same bytes come again to a `held` file, `wordOn` (src/naming.ts) asks the registered reader about each document that names it as a document, part or waiting copy (an archive's entry isn't judged). By file safety's contract altered bytes are the first cause given, so no other cause hides `file_altered`; one document saying it is enough.
  - Altered: the stored bytes are read, put again where wrong, and the file is given again. In parts, it goes `unread` with its parts kept, and `capture-read-back` makes it anew and gives it.
  - In doubt (the reader throws, isn't registered, answers in another shape or answers `file_unreadable`; no document names the file, or more than 20 do): the stored bytes are read back whole, and the file is given again only if they were wrong.
  - Any other answer: kept once, nothing read.
- src/tables.ts has the new rows and a table of the judge's word against the way of coming; the code follows it. Nothing of the judge's answer is kept.
- Bytes are removed only after their like stands in two parts and the row is `unread`, so a call cut off leaves them altered, or a file the read-back makes. Under the claim they are read once more, so two arrivals at once put them once.
- Its like, mended too: a held file found wrong because a part of another file is the same bytes was put again but not given again; an empty file's bytes were never really compared; a read while bytes are being put again answered `file_absent`, now `files_unavailable`.
- Not brought back: a published edition's files are another store; an expunged or destroyed document names nothing here, so nothing of it is asked or given; a file being removed (`going`) is as before.

**Contract: comments alone, no signature.** `startCapturedFiles`, `FilesUnavailable` ("or put again"), `registerFileUse` (this package asks it too), `FileArrived.sound`, `filesTaken`, `KeptFiles`. No package on main uses them; `canon merged --dry-run` raises no notice.

**Must act: none.** By its contract file safety scans every file `filesArrived` gives, and holds `file_altered` only as the last to read it whole found. For claude/w4-capture-family: two comments of `intake/capture` (`filesArrived`; the filing's "A file that was not sound is put again") say less than this now does; the words to add are in docs/engineering/slices/port/owed/sf-captured.md.

**Tests:** 27 pass. Two cases added: the walk of the new rows (three answers, whole and in parts), and altered bytes mended by a second arrival, which comes twice at once, with a read meanwhile.

**Notices, to close once the pull request has its number:** `nzb7vvby1` (mended); `nab2b77w9` (`ybn987` names one more package; asks nothing of the code). Both still stand open and block a merge until then: `canon notices-done nzb7vvby1,nab2b77w9 --by <number>`.

**Technical decisions, with their tradeoffs**
- The judge is asked before anything is read. Alteration it hasn't found yet isn't seen at an arrival; it is mended at the first arrival after its next weekly scan (daily for held files, once w6's paper lands). Reading every arrival would find it sooner at the cost of a whole read each time.
- Past 20 documents the file is read instead of asking further. The cost is one read at each arrival of such a file: 5 MiB at most as a stream, or its whole size in parts or by `keepOutside`.
- A file nobody names is read at each re-arrival, since nobody can be asked. Such a file lives a day, or waits outside the record.
- Until the judge has looked again it still says altered, so another arrival in that time reads the file and gives it once more. That costs a second scan; the bytes aren't put again.
- One of two arrivals at once may be answered `files_unavailable`, as already happened for a file not sound; the act may be made again.
- A file of one byte can't stand in parts, so it is marked `altered` before its bytes are replaced. Cut off there, it is given as not sound and mended by the next arrival.

**Questions for Bob:** none. **Left to do:** push, open the pull request, close the two notices.
