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
