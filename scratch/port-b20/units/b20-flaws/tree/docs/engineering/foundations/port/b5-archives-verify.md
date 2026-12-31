# Verification of TAR, GZ and 7z in `found/formats-container`

22 December 2026, blind, of commit `9fb7b8e` on `claude/s-b5-archives`. Paths are under `packages/found/formats-container/`. The package's tests were not run; the evidence is from probes of my own, on Node 22.

## Findings

| Id | Severity | Where | What |
|---|---|---|---|
| V1 | defect | `src/packed/seven-zip.ts:260` | What a 7z's inner coders unpack to is held to no limit |
| V2 | defect | `src/packed/zstd.ts:627`, `src/packed/lzma.ts:363`, `src/packed/inflate.ts:277` | Small archives of empty frames or blocks take seconds per MB to list |
| V3 | defect | `src/packed/seven-zip.ts:258` | The memory bound leaves out decoders that are not LZMA |
| V4 | defect | `src/packed/seven-zip.ts:154` | The number of packed streams has no limit: a 1.3 KB file exhausts a 128 MB heap |
| V5 | defect | `src/packed/tar.ts:126` | A TAR volume label that carries bytes is dropped without a word |
| V6 | defect | `src/packed/archive.ts:174`, `:247` | A row no listing gave is cut as `ok` in every format but 7z; an empty file asked for twice too |
| V7 | defect | `src/packed/seven-zip.ts:248`, `src/packed/archive.ts:260` | A coder setting this package does not read is listed `ok`, then called corrupt |
| V8 | defect | `src/packed/row.ts:30` | One stray byte turns a UTF-8 name into windows-1252 |
| V9 | gap | `src/packed/seven-zip.ts:350` | A device or pipe in a 7z is listed as a file that can be cut |
| V10 | gap | `src/packed/archive.ts:95` | An empty TAR, once compressed, is listed as one nameless file |
| V11 | gap | `test/packed.test.ts:631` | The unpacked limit is untested for a compressed file that is not a TAR |

### V1. What a 7z's inner coders unpack to is held to no limit

`readFiles` holds the files' sizes to `limit.archive.unpacked_bytes`, but a folder's inner coders may state any size and are decoded in full. A deflate stream of empty stored blocks writes nothing, so LZMA can unpack without end into it while the file stays five bytes.

Evidence, a folder of deflate over LZMA whose one file is `hello`, always listed `ok` and cut `ok`:

| 7z file | Inner stream | Time to cut |
|---|---|---|
| 19 KB | 128 MB | 7 s |
| 76 KB | 512 MB | 29 s |
| 454 KB | 3.2 GB, over the 2 GiB limit | 203 s |

The same folder as the archive's compressed directory makes `listPacked` itself take 29 s (512 MB); `wholeFolder` (`:398`) checks only the last size. A further LZMA layer should shrink the file again; I did not build one.

Breaks `w55c14` (2 GB unpacked) and `listPacked`'s promise that an archive over a limit is refused as soon as the limit is passed. Every coder's stated size could be held to the limit, on listing.

### V2. Small archives of empty frames or blocks take seconds per MB to list

Each Zstandard frame and each XZ block makes a new `Window`, up to 1 MiB of zeroed memory, though it may hold nothing. Each fixed deflate block builds both fixed tables again.

| 1 MB file, unpacking to 0 bytes | Time to list |
|---|---|
| Zstandard, 9-byte frames stating a 1 MiB window | 13.2 s |
| gzip, 10-bit empty fixed blocks | 7.1 s |
| XZ, 16-byte empty blocks | 3.5 s (`xz -dc`: 0.014 s) |

The time should grow with the file: at the 500 MB upload limit that is about 1.8 hours for Zstandard and 1 hour for gzip, so an archive within the published limits can't be opened in a Worker's 300 seconds. Breaks `w55c14`. Keeping the fixed tables, and reusing or lazily making a window, would remove most of it.

### V3. The memory bound leaves out decoders that are not LZMA

`windowsOf` counts only LZMA and LZMA2 dictionaries. Each bzip2 coder holds a 3.6 MB vector and up to 5.4 MB of lookahead, and a folder may have 32 coders.

Evidence: an 11 KB 7z of 31 nested bzip2 coders, holding `hello`, is listed `ok` under the 32 MiB bound and held 176 MB of buffers while cut. By reading, not run: an LZMA coder's probabilities reach 6.3 MB each (`lc` 8, `lp` 4, `src/packed/lzma.ts:66`) and are not counted either.

Breaks the promise of `over-inline-bound`, and the row `limit.archive.window_bytes` ("the windows of one archive's decoder take together"). An isolate has 128 MB.

### V4. The number of packed streams has no limit

`count` is held only to the bytes left in the directory, which may be 16 MiB and is itself compressed. Each stream then becomes an object. Folders and files are held to `limit.archive.members`; packed streams are not.

Evidence: a 1,290-byte 7z stating 8,000,000 empty packed streams took 3.2 s and 892 MB, and was listed `ok` with no entries. With `--max-old-space-size=128` the process died of heap exhaustion.

Breaks the contract's "nothing here throws on malformed input", and `w55c14`.

### V5. A TAR volume label that carries bytes is dropped without a word

Type `V` skips whatever size it states and adds no row. A link or folder with bytes is refused as `entry-carries-data`; a label with bytes is not.

Evidence: a TAR of `a.txt`, then `secret.doc` as type `V` with 13 bytes, then `e` lists `a.txt` and `e` only. Python's `tarfile` lists `secret.doc` with its 13 bytes; GNU tar 1.35 prints its name and extracts nothing.

Breaks `njnvtz` (the reason is named), `PackedListing.entries` ("every entry") and the promise that what two tools read two ways is refused.

### V6. A row no listing gave is cut as `ok`

`row-invalid` is promised where "the row is not one a listing of this archive gave, or was asked for twice". Only 7z compares the row with the archive.

Evidence, on a plain TAR whose `a.txt` holds `hello`:

- `offset: 0` gives `ok: true` and the header's bytes `a.txt`;
- `size: 3` gives `ok: true` and `hel`;
- `index: 77` gives `ok: true`;
- an empty file's row given twice gives `ok` twice;
- an empty row with `index: 99` is `ok` against a source of three bytes that is no archive, since size 0 is never looked up. By reading, this last holds for 7z too.

The TAR states no checksum, so nothing later catches the first three. The test (`test/packed.test.ts:384`) tries foreign rows on 7z alone. Breaks the contract and `5amcbs`. A TAR's header stands at a known place before `offset`, so it could be read again.

### V7. A coder setting not read is listed `ok`, then called corrupt

`isRead` looks at the method and the number of inputs, not the properties, which `outputOf` (`:277-285`) then refuses as `unsupported`. The cut turns every fault but `window` into `member-corrupt`.

Evidence: a 7z of ARM64 with a start offset, and one of Delta without its property, each list `ok` and cut as `member-corrupt`, `decode-failed`. By reading, a 7z's bzip2 block with the old scrambling flag ends the same way.

Breaks `njnvtz` (the wrong reason is named) and `PackedVerdict`: this is `member-method-unsupported`.

### V8. One stray byte turns a UTF-8 name into windows-1252

`qna2sa`, cited above this function, says "UTF-8 with few stray bytes" is read as UTF-8. `src/decode.ts:97` (`mostlyUtf8`) already does this for texts; `named` does not use it, and applies the guess to a pax `path` too, which the format declares to be UTF-8.

Evidence: a pax path of `Straßenbahn-Übersicht-Größe-`, one stray byte and `é.txt` is listed as `StraÃŸenbahn-Ãœbersicht-GrÃ¶ÃŸe-éÃ©.txt`, `windows-1252`. A leading byte order mark is also removed from a name silently. `nameRaw` keeps the bytes in both cases.

### V9. A device or pipe in a 7z is listed as a file

The Unix mode is read for links alone. An entry of mode `020644` (a device) or `010644` (a pipe) is listed as `file`, `ok`. `PackedVerdict` says `special` is "a device, a pipe". Built by hand; I did not find a tool that writes one.

### V10. An empty TAR, once compressed, is listed as one nameless file

10,240 zeros list as a TAR of no entries; the same bytes in gzip list as one file, `name: null`, `size: 10240`, `ok`, which capture would file. `matches` accepts a first block of zeros and `rowsIn` does not. `listPacked` says a TAR inside a compressed file is found. A lone file of zeros looks the same, so one answer should be chosen and stated.

### V11. The unpacked limit is untested for a compressed file that is not a TAR

The limit's test compresses a TAR header that states too large a size, so neither the count at `src/packed/archive.ts:106` nor `heldTo` (`:64`) is reached. These are what stop a plain gzip, bzip2, XZ or Zstandard bomb. The code is right: see below. A Zstandard file of repeated-byte blocks tests it in 64 KB, though it took 8 to 16 s here.

## Checked and sound

- A Zstandard file of exactly 2 GiB is listed, and larger ones are refused as the limit is passed.
- No name is used as a path, no link is followed, and an archive inside an archive is returned as a file, not opened.
- Encrypted files and encrypted directories are named so; none is called damaged.
- No state is kept between requests; no clock or randomness is read; no promise is left to reject unheard.
- No old id, old comment, `TODO` or SQL was brought. The comments, citations and codes keep to the standards.
