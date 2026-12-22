# Integration of the PDFs left owed by §6 item 312

22 December 2026, branch `claude/fix-formats-pdf`. One unit, whose reports are `pdf-large-port.md` and `pdf-large-verify.md`. The branch stood on `claude/found-readers` (pull request 133), merged since. `origin/main` is merged in; `found/reading/contract.ts` alone conflicted, where both sides had changed the PDF worker's answer, and both changes are kept; neither the root `tsconfig.json` references nor the lockfile needed rebuilding by hand.

## Changes made for the unit

- **`found/reading`:** `PdfWorkerAnswer.pages[].unread` takes `"page-over-bound"`, and the reading machine, now on `main`, records it. Before, such a page was called `encrypted` in an encrypted document, `undecoded` in another, and was passed over where tier 1 had found nothing on it, so the reading could be called whole. `PageUnread` gains `page-over-bound`, settled: the page is recorded unread with that word, counted as skipped, and the reading is `partial`. Text tier 1 gave of the page stands. A page that is only a picture is still owed to the OCR worker.
- **`fleet/ocr-worker`:** its answer about a page (`PageReading`, `NothingRead`, `NotLegible`) says in `digestChecked` whether the file was held to its digest. Its contract said on the request which case is not checked, and the answer said nothing of it.

## Checks

- Type check: the whole tree. Biome: clean on both packages.
- Tests run here: `found/reading` (131) and `fleet/ocr-worker` (48), the packages changed, all passing. `ci` runs the rest, the OCR worker's cases in the Workers runtime included.

## Owed by others

- **Intake, whoever sends the PDF worker its request:** pass a capture held in parts as `parts` (`fileKey` of each part's digest, and its bytes, in order), and ask for ranges of pages, since the whole file is digested at each request.
- **Intake, whoever passes the OCR worker's answer on:** `found/reading`'s `OcrWorkerAnswer` does not carry `digestChecked`, and no rule there reads it. For a scanned PDF put in parts, the PDF worker is not asked unless the text layer needs it, so nothing else may have held the file to its digest; whoever sends the request must know that the whole was checked when it was put.
- **Not measured:** the memory and processor time of a deployed Worker. The figures in the report are Node's and Miniflare's.

## Text for a harvest map §6 item

> **PDFs over 64 MiB and captures held in parts (pull request 140).** Technical decisions, taken by the sessions.
>
> - *A large PDF is read first whole without its pictures and attached files, then a page at a time.* Encrypted and damaged files are read by the same code as small ones. Cost: a second way in, and a wasted attempt for the few files with over 64 MiB of text and drawing. Such a file that is also encrypted, damaged in its index, or over 5,000 pages is refused `over-worker-bound`.
> - *The PDF worker digests the whole file at every request, before it gives any text.* Cost: a full read of the store a call, so callers ask for ranges of pages.
> - *The parts of a capture carry no digest of their own; the whole's covers them.* Cost: a wrong part is not named by the worker; `kernel/provenance`'s `partsHeld` names it.
> - *The OCR worker does not check a file held in parts against its digest, and its answer says so (`digestChecked` false).* Checking would cost a full read of the file for each page. Cost: a scan's text can rest on bytes no one checked at that reading, which the caller is told and must not hide.
> - *A page too large for the PDF worker to hold alone is `page-over-bound`, a reason of its own, and settled.* `page-unreadable` would say that it could not be reached, and `undecoded` that its characters could not be told. The reading is partial, never whole. Cost: a later worker with a higher bound reads the page only when the document is read again, since a settled page is not listed as owed.
> - *A page on which tier 1 found nothing, and which the PDF worker could not hold, is unread.* Cost: a page that is truly blank but very large is stated unread.

## Notices

Three are open for `found/formats-pdf` (`nwxmvcfr0`, `nyqdgpazq`, `n56qyjdfx`). They concern the text beside an office file's body, CSV files, and `.doc` and `.xls`. Nothing in the package cites those keys, so it needs no change; they are closed after the merge. The same changes stay owed by `found/formats`. None is open for `fleet/pdf-worker`.
