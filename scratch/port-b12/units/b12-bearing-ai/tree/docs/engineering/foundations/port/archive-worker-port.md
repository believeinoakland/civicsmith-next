# `fleet/archive-worker`: report

22 December 2026, branch `claude/s-archive-worker`. New package, contract first (`18z6y5`; harvest map §6 item 331 (h)). The package's folder, contract and `CLAUDE.md` did not exist; its canon entry did, so nothing was folded.

## Done

- **Contract:** `archiveWorker(binding)` with `list`, `cut` and `version`. `list` answers the `PackedListing` that `listPacked` gives; `cut` streams the same `PackedMember`s as `cutPacked`, each with its digest and proof. A caller uses one path for both, and rows listed in either place may be cut in the other.
- **Worker** (`src/worker.ts`): streams the archive from the file store to its one container and the answer back, holding neither.
- **Container** (`container/reader.ts`): `found/formats-container` itself, not a copy, allowed 3 GiB of windows. It holds the archive to its digest, keeps it in a file for one request, and reads one at a time.
- `tsconfig.json` (root) and the lockfile name the package. No new third-party version: `@cloudflare/containers` 0.3.7 as in the file scanner. `tools/workers-test` is unchanged.

## Not proved: the image

**The image was not built, pulled or run: there is no container service here.** Not shown, therefore: that the pinned base exists and its Node strips types (22.18 or later; it is the file scanner's digest); that Cloudflare starts it, and gives it 4 GiB; the time a real one takes.

Proved without it: the tests carry out the Dockerfile's own `COPY` and `RUN` lines in a folder and start its `CMD` with Node 22.24, behind the Worker's code and the client; and the `.dockerignore` lets through exactly what is copied. The Worker runs in workerd with a stand-in for the container.

By hand, not committed: an XZ of exactly 2 GiB that states a 4 GiB dictionary, listed and cut twice in a row through the whole path. The digest equals `xz -dc | sha256sum`; memory peaked at 3.13 GiB and did not grow on the second pass; 17 s to list, 55 to 59 s to cut. That file compresses to 310 KB, so real ones take longer: about two minutes a pass by the reader's measured rates, more on half a processor.

## Tests

- Old code: it opens ZIP only, inline, so there was nothing to port. Kept 0, dropped 0.
- Added 27, all passing: client 8, image 12, Worker in workerd 6 and the suite that holds them. Every code of the contract is given on by the client; those the Worker and the container make themselves are made by them. Not tested: the ten-minute release of decision 8, and the memory figures, which are by hand. The archives are a TAR by `xz -9`, a 7z with "Ultra"'s 64 MB dictionary, and `zstd --long`. **No 7-Zip was here:** the 7z's data is XZ Utils' own LZMA2 and the fields around it were written by hand.
- Final run: typecheck and tests of this package once, and Biome on it, clean.

## Contract changes

None to any existing package. This contract is new and has no user yet; `intake/capture` will be the first.

## Notices

None open on `18z6y5`. The two open on `0ctfxz` (`nbsknnvft`, `njqbyymfk`) belong to `found/formats-container`, which was not changed.

## What others must do

- **`intake/capture`**, before its code: depend on this package; on `over-inline-bound` ask `list`, then `cut`. Every `Unanswered`, `route-unknown` and `NotReached` code but `over-limit` leaves the archive waiting and says why (`k2b07q`); `digest-mismatch` and `request-malformed` will not mend by waiting. It checks each digest as it stores the file (`kernel/store` does).
- **Capture's runner:** a listing sends nothing until it is done, which may outlast an alarm's 15 minutes at worst. Run it where a long wait is allowed.
- **The bundler and installer:** entry `src/worker.ts`; class `ArchiveReader` (SQLite Durable Object) as `READER`, with `ContainerProxy`; `CAPTURES`; `VERSION`; image context `packages/`, build argument `BUILD`; `standard-1`, at most one instance.
- **The edge's words** for the codes, and the absent member's sentence (`th776m`).

## Decisions (technical), each with its tradeoff

1. **One instance, one archive at a time; another is told `reader-busy`** (`hgsrwd` asks for a cap). A second archive waits, against two of 3 GiB ending the container for both.
2. **3 GiB of windows in a 4 GiB container.** Windows cannot exceed the 2 GiB an archive may unpack to, and a 7z's nested coders add under half a GiB. So what needs more is over the published limit and refused as that, never for memory. Cost: under 1 GiB to spare at the worst.
3. **The archive is sent again for each request and never kept.** Up to 500 MB moved twice inside the platform, against a limited document lying in a container between requests.
4. **The files stream back; the worker stores none** (`qjapzr`). Up to 2 GB passes through the main program, which stores it.
5. **The client checks sizes and form, and does not hash.** The container proves each digest and the store checks it again; hashing a third time would load a decoder's package with the contract (item 312 (a)). A cut broken off is `source-unreadable` for its file and each after.
6. **The image is built from `packages/` with no bundling step**, so what runs is the source that was tested. Cost: its build context is wider than the package, held in by a `.dockerignore`.
7. **An answer names the Worker's build and the image's** (`6hh8mt`), as the platform may replace them at different times. `version` does not wake the container, so it names only the Worker's.
8. **A sender or taker that stands still for ten minutes is let go**, so one lost caller cannot hold the only reader.

## Questions

None. The canon settled what was asked.

## Fixes

After the blind verification (`archive-worker-verify.md`), 22 December 2026. Twelve findings: 12 fixed, 0 rejected.

- **V1, fixed.** The program listens for SIGTERM, finishes the answer under way and exits with 0. The test tells that exit from an end by the signal. That Cloudflare runs the `CMD` as process 1 is still not shown.
- **V2, fixed.** `return()` before the first file cancels the answer, and the reader is free. The contract says that a caller who wants none of the files calls it.
- **V3, fixed.** The archive is read in a thread of its own (`container/reading.ts`), so the server answers `reader-busy` at once, and ends the thread, with its memory, when the caller leaves. A decoder has no place to pause for the server, so a pause within one thread would have meant changing `found/formats-container`.
- **V4, fixed here; its cause is below.** The Worker passes the rows on in pieces and never holds them. `ROWS_MAX` is worked out from the published limits (333 MB). Tried by hand with the verifier's archive: 329,506,754 characters of rows, listed and all 10,000 files cut. The thread is allowed 3 GiB of heap, since Node's own 2 GiB was too little to list it.
- **V5, fixed.** The Worker holds the request to a key or parts, a digest, a known format, a `tar` that is true or false and the opening of a list, before it reads the store or wakes the container. The client sends rows only as a whole list.
- **V6, fixed.** Whatever cannot be written as a request is sent as an empty one, so the Worker answers `request-malformed` and says who it is. A missing archive is met the same way.
- **V7, fixed.** The limit is on each wait for the next bytes, and `requestTimeout` is off. An answer is also written in pieces of 1 MiB, so a slow taker of a large listing is not let go.
- **V8, fixed.** An archive may be named by `parts`, as in `fleet/pdf-worker`, and `part-not-found` names the first that is missing.
- **V9, fixed.** An ending with `ok: true` is held to the row's verdict and CRC.
- **V10, fixed.** Every answer that is not read is cancelled, one with a malformed build included.
- **V11, fixed.** Each has a test. `STALLED_MS` sets the time limit; without it, it is ten minutes.
- **V12, fixed.** The test records what the Worker calls on the file store (`get` alone) and compares the store before and after. The test of internet access now sees what the container is started with.

**Contract changes**, with no package yet using any of them: `StoredArchive` takes `key` or `parts`, with the new `ArchivePart`; `NotReached` gains `part-not-found` (V8). The words of `request-malformed`, `file-not-found`, `digest-mismatch`, `list` and `cut` say more.

**Memory by hand again**, since the thread changed it: the 2 GiB XZ stating a 4 GiB dictionary, listed and cut twice, digests equal, 17 s and 57 s as before. The peak over the whole run, which began with the archive of long names, was 3.45 GiB; that archive alone reached 3.10 GiB.

**`found/formats-container` must change** (not touched here). Its TAR reader does not count a name repeated by a global header against `limit.archive.directory`, so a 5 MB TAR lists to over 120 MB. And `hex` in `src/images.ts` builds each `nameRaw` two characters at a time, which cost 2.3 GB of heap for that archive where the result takes 130 MB. The main program, which reads a plain TAR itself, would run out of memory at either; here, such names together with a window near 2 GiB could pass the container's 4 GiB.

**`fleet/file-scanner`**: its two images start `node` by `CMD` with no SIGTERM handler, as V1 found here.

The section "Done" above speaks of one program in the container; it is now a server and a thread. `intake/capture` treats `part-not-found` as it does `file-not-found`.
