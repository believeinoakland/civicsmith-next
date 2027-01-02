What goes wrong: a PDF with bytes joined to it that are no part of it is graded `checked`, with nothing found, unless they are a ZIP whose end lies in the file's last 64 KB. A program before the PDF's header, a second PDF after its end, or a ZIP before a later saving goes by without a word.

What it breaks: `ggtd9f` (a file is low only if every condition holds, and it holds no active content) and `1qw1cd` (what wasn't looked at is never read as clean).

Where: `src/structure.ts`. `hasZipEnd` looks for the end record of a ZIP in the last 64 KB alone, and `PDF_PARTS` drops a kind of part that it doesn't list.

What to do: `readActive` of `found/formats-pdf` tells such bytes as the active part `joined-bytes`, with `where.key` `%PDF-` for bytes before the header and `%%EOF` for bytes after an end, once the branch claude/sm-b4-pdfin (its notice `n5ebpyxhx`) is on `main`. Take that part as a file whose structure was not all read, as `zip-joined` is taken now, and let `hasZipEnd` go where the part covers it. Make `PDF_PARTS` name every kind, so that a new one can't be dropped in silence.

How sure: by reading the code, 26 December 2026; not run.
