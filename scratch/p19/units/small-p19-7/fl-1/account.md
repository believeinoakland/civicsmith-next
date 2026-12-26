fl-1: account (worktree /home/user/fl-1, branch claude/fl-1, commit a443c9fa8, not pushed, no pull request open)

Done
- Flaw notice n49q578sx, mended in intake/file-safety. The new src/ranges.ts has `rangeOf`: it takes `lookBegun` before the storage is asked, compares what came with what the range has within the file as captured, and where they differ calls `markAltered`, arms the alarm and answers `files_unavailable`. Each caller then asks again whether the file is in use, so where the mark took it refuses `file_not_in_use`.
- (a) `readForUse` and (b) `captureReader` read by it. captureReader then refuses `document_not_in_use`.
- (c) src/original.ts reads its pieces by it: a short piece was handed over before the next one failed; now the file is marked and the stream ends in an error, giving none of that piece.
- (c) src/files.ts: `sourceOf` moved to src/ranges.ts and takes the context and the row. A short piece was passed on as whole to the look at a file's structure (scan, deeper check). Now the file is marked, and the look ends as `file_unreadable`.
- (c) src/viewing.ts: unchanged. `viewedFiles` promises to answer as `RawFiles` does and is told no size; intake/safe-views compares each piece with the size it knows (`isShort` in its src/view.ts) and doesn't loop. No flaw notice was needed. I read src/view.ts and src/kinds.ts of that package to settle this.
- CLAUDE.md of the package and the table in src/altered.ts name the new way.

Contract (87,128 bytes): the comments of `readForUse` and `captureReader` alone, no signature and no code. Users are listed by `canon merged --dry-run`, which says the merge would raise no contract notice. "Must act" is in docs/engineering/slices/port/owed/fl-1.md, with none to act.

Tests
- intake/file-safety, bytes.cases.ts: one new case. A file really cut short in the bucket is read by a range past the cut, by one that begins after it, and by `captureReader`.
- intake/acquisition, standing.cases.ts: one new case, `readAgain` over a stored file cut short; the run ends and the document is held as `file_altered`.
- One older case was changed, no assertion touched: "a doubt from an instant still to come" (bytes.cases.ts) left its stand-in storage serving the first file's 11 bytes while the second, of 8 MB, was scanned. That file is now rightly found altered, so the stand-in is set before the file is brought in.
- `pnpm check` of both packages: the first run failed on that one case; the second passed whole. biome is clean on both.
- Not run: tests of other packages. `ci` runs what is affected.
- Not tested: the marking in src/original.ts and in the look at structure has no case of its own, since the task named two. The older case above did meet the second.

Notices to close with the pull request: n49q578sx. Neither package had another open one.

Technical decisions
1. One helper marks and refuses for every caller, instead of code in each. Cost: three small indexed reads more for each range (`lookBegun`).
2. More bytes than the range has within the captured file (a stored file that is longer) count as other bytes too; before, they were handed out. A range that begins past the captured end is still `range_malformed`, unless bytes stand there.
3. A mark is for one file of one document, as everywhere in the package. Where two documents hold the same cut capture, `captureReader` marks the first and answers `files_unavailable`; the next call marks the second and refuses `document_not_in_use`. Marking both at once would be quicker, but would withdraw a document nobody asked about.
4. In a scan or a deeper check the note says `file_unreadable`, as a rebuilding that meets other bytes already does; that the file is altered is told by its hold.

Questions for Bob: none.

For whoever lands it: push, open the pull request, and let it close n49q578sx.
