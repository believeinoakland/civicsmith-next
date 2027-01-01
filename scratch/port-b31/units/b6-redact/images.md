What goes wrong: a PDF of 11 KB ends the process that cleans it, for want of memory. `cleanPdf` (`src/clean/pdf.ts`) holds every object of the file as a parsed value from the start, by `objects()` of the PDF reader it is given, and then every rewritten one until the copy is written. Each may weigh up to 16 MB once parsed (`limit.pdf.object_weight`), and nothing counts them together. It is what `nkt2rzrjt` said of `found/redaction`.

What it breaks: a Worker has 128 MB in all (`pwc60v`), and one that runs out of memory gives no answer: no copy, and no refusal.

Where: `cleanDocument` for a PDF; `PdfObjects` in `packages/found/images/contract.ts`, which gives the values.

What to do: walk by number and read each object as it comes up, as `found/redaction` now does by `pdfRevision` of `found/formats-pdf`; hold only what the rewrite changed, by its weight (`pdfWeight`), and refuse past a bound. `PdfOpener`'s document would then offer a revision in place of `objects()`, which nothing else uses.

How likely: for a file made for it, always; an ordinary large one, by its size. How sure: run by hand, 27 December 2026, with a heap of 110 MB: twelve object streams, each with one list of 75,000 empty strings, named by the catalog's page labels.
