# TAR, GZ, 7z and the other compressed files in `found/formats-container`

22 December 2026, branch `claude/s-b5-archives`. Asked for by `intake/capture` (`w55c14`, `integration-contracts-intake.md`).

## Done

- Two items beside the ZIP reader: `listPacked` lists an archive, `cutPacked` cuts its files in one pass. Formats: `tar`, `seven-zip`, `gzip`, `bzip2`, `xz`, `zstd`, the names `found/formats` gives them. The last four hold one file (`qxcxec` reads single `.gz`, `.bz2`, `.xz`, `.zst`) or a TAR, which is seen through: a `.tar.gz` is one archive, not two deep, and its limit is counted once.
- As with ZIP: range sources, reads and chunks of at most 1 MiB, nothing held whole; each file proved by size and CRC-32 or the stream's own checksums; symbolic and hard links named and never followed; ambiguity refused whole; the same published limits; codes, never exceptions, on malformed input.
- Code in `src/packed/` (about 3,750 lines), no dependency, 13 KB more in a gzipped bundle.
- `found/runtime-limits`: one row, `limit.archive.window_bytes`.

## Tests

- Old code: it opens ZIP only, so there was nothing to port. Kept 0, dropped 0.
- Added 23 in `test/packed.test.ts`, one row in `runtime-limits`' table test. Every refusal code, verdict, cut code, ambiguity and limit is reached. Fixtures were written by GNU tar, gzip, bzip2, XZ Utils and p7zip (`test/support/packed-fixtures.ts`, 70 KB) or by `node:zlib`.
- Final run: `formats-container` 118 of 119, one skipped as before; `runtime-limits` 25 of 25. All 63 typecheck tasks of the dependents pass; Biome is clean.
- By hand, not committed: 43 MB of mixed files through about 100 variants of the tools' settings, all equal by SHA-256; 314,000 damaged archives, none throwing or hanging; exactly 2 GiB listed and one byte more refused, at 140 MB of process memory.

## Contract changes

All are additions; no signature changed.

| Item | Users to notify |
|---|---|
| `PackedFormat`, `PackedOptions`, `PackedVerdict`, `PackedRow`, `PackedArchive`, `PackedListing`, `PackedAmbiguity`, `PackedOverInline`, `PackedRefusalCode`, `PackedRefusal`, `listPacked`, `PackedCutCode`, `PackedCut`, `PackedMember`, `cutPacked` | none yet; `intake/capture` will be the first |
| `BoundNames.archive` and `BoundKey` gain `window_bytes` (standard 2 GiB, inline 32 MiB) | users of `found/runtime-limits`; none lists the keys exhaustively, and all type-check |

`intake/capture`'s contract must change before its code; nothing was changed there:

1. `ArchiveRefused` takes `PackedRefusal["code"]` too, less `source-unreadable`, `not-the-format` and `over-inline-bound`.
2. `EntryState`: a `hard-link` is `no_file: "link"`; a `special` entry (a device, a pipe) needs a word of its own.
3. `NotAnArchive` names four kinds; it should name `.bz2`, `.xz` and `.zst` too.
4. `ArchiveEntry.name` is a string, and a compressed file may state none (`name: null`): capture names it from the archive's own name.
5. `over-inline-bound` is not a refusal: the archive waits to be read where there is more memory (question 1).

## Notices

None open on `found/formats-container` (`0ctfxz`). None taken.

## Decisions

1. **Same package, not a sibling.** With no library there is nothing to keep apart, and it shares the ZIP reader's sources, limits and hashing. A bundle that does not import it does not carry it.
2. **No library.** Reasons in the package's `CLAUDE.md`. Cost: the decoders are ours to keep.
3. **Beside `listArchive`, not merged with it.** Its rows are ZIP's own, and `tool/case-checker` and `found/formats` use them. Cost: capture calls one pair for ZIP and one for the rest.
4. **A compressed file is unpacked to list it and again to cut it.** Otherwise a TAR's files would be cut before the checksum over them was met. Measured here: 90 to 210 MB/s for gzip, 40 to 150 for Zstandard, 16 to 65 for XZ, 16 to 50 for bzip2 (listing alone; a Worker was not measured). By that 2 GB of bzip2 or XZ takes up to about two minutes of CPU a pass, so capture must run it with the 300-second limit, a pass to an invocation; a cut can't resume midway without unpacking again from the front.
5. **Window of 32 MiB inline.** It holds every tool's default dictionary. Above it (`xz -9`, 7z "Ultra") only an archive whose content is itself larger is left for later. The caller may allow more.
6. **The ratio limit is not applied.** It is set above what deflate can reach; the others reach far more honestly. The unpacked limit stops a bomb as it is passed.
7. **Refused as ambiguous:** anything but zeros after an archive's end; a TAR whose two headers state different sizes; a link or folder that says it has bytes. A TAR without its closing zeros is `archive-truncated`, since it can't be told from one cut short.
8. **Not read, each named:** PPMd, Deflate64 and filters for old processors in 7z or XZ, sparse files in a TAR, a Zstandard dictionary kept outside the file. No tool uses these unasked for documents, but macOS's `tar` does store a file with holes as sparse. Such a file is `member-method-unsupported`; the others in the archive are cut.
9. **A TAR's files have no checksum in the format.** Uncompressed, they are proved by size alone, and `crc32` in the row is null to say so.

## Questions

All technical, for the coordinator; the recommendation is followed meanwhile.

1. **`w55c14`, `63h1kb`: where is an archive read that needs a window over 32 MiB?** It is within the published limits, so it may not be refused. *Recommend:* a fleet container calls these two items with a larger `windowBytes`. No package in the plan owns this; until one does, capture has nowhere to send it.
2. **`w55c14` names ZIP, TAR, GZ and 7z; `qxcxec` also reads single `.bz2`, `.xz` and `.zst`.** *Recommend:* open them as archives of one file, and a TAR so compressed as a TAR; add them to `w55c14`.
3. **`2r9zeb` describes "a captured ZIP".** *Recommend:* "a captured archive".

For Bob's list of limits, as decided: an archive with something after its end is refused whole, as a ZIP already is (decision 7).
