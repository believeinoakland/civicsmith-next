# Integration of the PDFs left owed by §6 item 312

22 December 2026, branch `claude/fix-formats-pdf`. One unit, whose reports are `pdf-large-port.md` and `pdf-large-verify.md`. The branch stands on `claude/found-readers` (pull request 133). `origin/main` is merged in; nothing conflicted, and neither the root `tsconfig.json` references nor the lockfile needed rebuilding by hand.

## Change made for the unit

`found/reading`: `PdfWorkerAnswer.pages[].unread` takes `"page-over-bound"`, which `fleet/pdf-worker` now answers for a page too large to hold alone. The type is widened, and no rule of the package reads the field yet.

## Checks

- Type check: every package, 55 of 55. Biome: clean on `found/reading`, `found/formats-pdf` and `fleet/pdf-worker`.
- Tests run here: `found/reading`, the one package this integration changed, all passing. The unit ran those of `found/formats-pdf` and `fleet/pdf-worker`; `ci` runs them again with every dependent.

## Owed by others

- **`found/reading`, unit M:** `PageUnread` has no word for a page too large to hold. When the machine adopts the PDF worker's answer, decide whether `page-over-bound` becomes a value of its own (settled) or is folded into another. It is not `page-unreadable`, which says the page could not be reached.
- **Intake, whoever sends the PDF worker its request:** pass a capture held in parts as `parts` (`fileKey` of each part's digest, and its bytes, in order), and ask for ranges of pages, since the whole file is digested at each request.
- **`fleet/ocr-worker`, technical:** it does not check a file held in parts against its digest when it cuts one page. The streamed digest in `fleet/pdf-worker/src/capture.ts` would close that, at the cost of a full read a page. To be decided with that worker.
- **Not measured:** the memory and processor time of a deployed Worker. The figures in the report are Node's and Miniflare's.

## Notices

Three are open for `found/formats-pdf` (`nwxmvcfr0`, `nyqdgpazq`, `n56qyjdfx`). They concern the text beside an office file's body, CSV files, and `.doc` and `.xls`. Nothing in the package cites those keys, so it needs no change; they are closed after the merge. The same changes stay owed by `found/formats`. None is open for `fleet/pdf-worker`.
