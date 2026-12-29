Whether a file's stored bytes are still those captured is now a fact of `intake/file-safety` alone, and is judged by reading them, whoever says they aren't. It comes before the code of `intake/text`, `intake/interpretation` and `intake/acquisition` (wave 6, items 525, 528 to 530), which use it.

**What it does**
- `judgeBytes` takes a worker's word that a file isn't the one captured, with when it said so, and reads the stored file whole. It answers `captured`, `altered` (the file is withdrawn in the same commit, with all that follows from a withdrawal) or `under_way`. `soundSince` says since when a file once altered is whole again.
- A file up to 8 MiB is read within the call. A larger one is read by `file-scan`, 8 MiB at a time, under a claim, in the first quarter of a run.
- A file found altered after it was captured is read whole each day, and scanned once it is the captured one again.
- What rests on a look begun before the last one that found the file whole withdraws nothing: the file is read at once instead.
- After every wait on the storage or a tool the file is asked for again before anything is told, a refusal included, so that a document taken from the caller's sight meanwhile answers as one not held.

**Mended beside it**, all there before: that last fault, in `readForUse`, `objectForUse`, `captureReader`, `openOriginal`, `fileSafetyOf`, `safeView`, `waitingView` and `safeCopyBytes`; `objectForUse` gave out an altered file of a copy put back that no run had taken up yet; a file never cleared, whose last scan met other bytes, went on saying `file_altered` once found whole.

**How it was checked**
- A blind check against the contract gave ten findings and one on the tests. All are mended. The new and changed cases for six of them were run against the earlier code and failed there. The repeated structure look has no case of its own.
- `pnpm check packages/intake/file-safety` passed after main was merged in: 42 tasks, 0 failed. Main's new clock for the cases (#589) no longer has the wait that one new case used; that case now waits as main's do.

**Contract changes** (99,472 bytes of the 100,000; 97,141 before)
- `BytesJudged`, `judgeBytes`, `soundSince`: new. Must act: none; the three pieces take them with their code.
- `startFileSafety`, `FILE_SAFETY_PACKAGE`, `FILE_SAFETY_READINGS` and the head: comments alone. Must act: none.
- One difference from the paper, which is deleted: `under_way` is also the answer while the instant asked with is still to come.
- `canon merged --dry-run`: "The merge would raise no contract notice."

**For harvest map §6**

**Whether stored bytes are still those captured is judged by one package, by reading them** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) `intake/file-safety` reads the stored file whole before a worker's word withdraws it. *Tradeoff:* each new doubt costs a reading. (2) A file over 8 MiB is never read within the call, and `file-scan` begins the next whole reading of it 15 minutes after the last at the soonest. *Tradeoff:* whoever asks may wait that long with `under_way`. (3) A reading under way isn't begun anew for a later doubt: it ends, and another is owed. (4) The daily look at an altered file is the package's own reading, so it works with no scanner. *Tradeoff:* the last to read the file whole governs, so if a scanner wrongly says "other bytes" each time, the file comes back at each day's reading and goes out at the scan after it. (5) *Reading* of `file_altered`: a file that capture gave as not sound isn't read daily, but waits until it comes again; it is in use only once read whole. (6) The column `file.altered_at` stays, unused. *Tradeoff:* dead weight in each row, since dropping it would run before the new table had copied it.

**Left open**
- The contract has 528 bytes left: nothing more goes in without a cut.
- How altered bytes are put back is `intake/captured-files`' (`nzb7vvby1`, claude/sf-captured). Until then a file altered in storage stays withdrawn, as the contract says.

**Known faults:** none.

**Notices**
- Met: `n58cx2a6h` (`j69h1r`, the two kinds of a team's copy). No table here is a source's, and each already travels by its export class, so it asks nothing of the code.
- Passed, all of packages that this branch only uses and doesn't change (item 533):
  - `intake/capture`: `nee07ts06`, `n9n5sk9q0`, `n37hemscx`: how a failed capture, a digest not made and a link's version are told; none is about stored bytes.
  - `intake/fetch`: `nbcbp264x`, `n72edy8ab`; `fleet/browser`: `nckq250j3`: fetching and rendering pages, which nothing here does.
  - `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`, `n64q7711z`: putting a team's copy back, a source's records and an archive's instant; no receipt is touched here.
  - `kernel/store`: `n1stn6078`: how a restoration is closed.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
