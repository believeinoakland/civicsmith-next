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

## Fixes

After the blind verification (`b5-archives-verify.md`), 22 December 2026. Fixed 11, rejected 0. Each has a test in `test/packed.test.ts`.

- **V1, fixed.** What a 7z's decompressors write, summed over the archive, is held to `limit.archive.unpacked_bytes` on listing, and to `limit.archive.directory` for a compressed directory. A sum rather than each alone, since 32 coders of 2 GB each would still be 64 GB of work. Filters write what they read and are not counted.
- **V2, fixed.** Zstandard frames and XZ blocks share one window, gzip members one buffer, and the fixed tables are made once. Beyond the finding: tables of a deflate block's own codes cover 10 bits and find longer codes another way, as a 28-byte block could call for two of 32,768 entries. For 1 MB that unpacks to nothing, before and after: Zstandard 7.0 s, 0.25 s; gzip of fixed blocks 6.9 s, 0.03 s; of coded blocks 3.7 s, 0.4 s; of empty members 0.9 s, 0.09 s. The test counts the memory made, not the time.
- **V3, fixed.** Every coder of a folder counts to the bound: dictionaries, bzip2's blocks, deflate's buffer, and LZMA tables over 64 KB (smaller ones are left out, so a 32 MiB dictionary still fits inline). bzip2 in a 7z now takes memory by its content's size, so 31 nested coders over five bytes take little and are read.
- **V4, fixed.** Packed streams and coders are each held to eight for each entry allowed, and a folder's inputs to 64. Also found and closed: records repeated in the directory made lists again or walked every entry each time.
- **V5, fixed.** A volume label with bytes is `entry-carries-data`; one without is passed over as before.
- **V6, fixed.** Every row is held against the archive's own entry (raw name, place, size, checksum, verdict) in every format, empty files too, and is cut once. A TAR's headers are read again on the way for this, so a cut that begins late in a plain TAR walks the headers before it. A single compressed file shows its size only at its end: a row that states too little is `row-invalid`, one that states too much is `member-corrupt`.
- **V7, fixed.** Settings are checked on listing; a method found unsupported only as bytes are read (bzip2's old scrambling) is `member-method-unsupported` on the cut.
- **V8, fixed.** Names use `decode.ts`'s rule. A name in an extended header is UTF-8 as POSIX declares, unless `hdrcharset=BINARY` says its encoding is not stated. A byte order mark stays in the name.
- **V9, fixed.** A Unix mode of a device, pipe or socket is `special`.
- **V10, fixed by stating it.** Compressed zeros are a file, and the contract says so: called an empty TAR, a real file of zeros would vanish without a word.
- **V11, fixed.** Two tests unpack past 2 GiB, one of a single file and one through a TAR entry whose size counts to no total. They take 7 to 11 s, nearly all in the CRC-32.

**Contract changes:** comments only, no type or signature: `PackedOptions` (the bound covers all of an archive's decoders), `PackedAmbiguity` (`entry-carries-data` names a volume label), `listPacked` (V1, V10), `PackedCutCode` (V7). No package's contract uses these items yet.

**Final run:** the package's typecheck and tests once, and Biome, clean. By hand, not committed: 400 random gzip files of long codes equal by CRC-32, and directories of repeated records with a 128 MB heap, none of which ended the process.

**Known costs:** a 7z whose files are truly compressed twice over is refused above about 1 GB unpacked, since both passes count; no tool writes one unasked. Files made to be slow, at the 500 MB upload limit, would by extrapolation take about 2 minutes (Zstandard) to 4 minutes (gzip) here, under a Worker's 300 seconds but not by much.
A 7z of a few hundred KB may still unpack 2 GB on the way to a small file, within the limit; by the verifier's rate (not run again) that is about 2 minutes.
