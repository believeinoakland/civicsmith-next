Two flaw notices: `ns3nzkw7x` (`intake/file-safety`) and `n22n6v7d2` (`found/formats-pdf`).

## What a member is now told

A file that has something joined to it is graded high, "because not all of it could be read" (these words are new, and fit a file that was read but for what is joined to it), where it was graded low if the team fetched it and nothing else spoke against it. The note names why. What could act in the file is told beside it, as before.

| The file | Was | Is now |
|---|---|---|
| A PDF with bytes before its header or after an end of it (a program, a second PDF, a ZIP before a later saving) | `checked` | `unread`, `joined-bytes` |
| An office or OpenDocument file, or a ZIP, with bytes before, between or after its entries that its directory doesn't list | `checked`, `archive` | `unread`, `joined-bytes` |
| An office file that is two archives in one, or whose entries overlap | `checked` | `unread`, with that code |
| A `.doc` or `.xls` with more than filling past what its own table of sectors covers, with another file at the start of a free sector after the last in use, or with a broken-off sector that isn't its own | `checked` | `unread`, `joined-bytes` |
| JSON or XML with a NUL that its encoding doesn't explain and that more follows; a text, table or mail with such a NUL that also holds the start of a ZIP, a program, a compound file, a 7z, RAR or gzip archive or a PDF | `checked` | `unread`, `nul-in-text` |

TAR, gzip, bzip2, xz and Zstandard already refuse data after their end, and rich text already told it. Pictures and web pages stay judged by their source alone (`ggtd9f`).

A PDF made to use up the reader no longer does. One of 99 KB whose object streams open into 64 MB of small dictionaries took 25 s of processor time and takes 7 s (about 4.5 s by the clock), and is read whole.

## How

- `PDF_PARTS` names every kind of part but the three that say "not looked through", so a new kind fails the type check.
- Whether a format accounts for its bytes is in the new `src/covered.ts` of `intake/file-safety`.
- As an object of a PDF is first read, two bits note whether it may name a file and whether it may act. The two walks through all objects parse only those with their bit again, where they parsed every object. It takes no memory for a document's objects, and one byte for each replaced one.
- What is filling is said in one place, `isFilling` of `found/formats-pdf`, which `intake/file-safety` asks for every other kind.
- `binaryString` went through a typed array one byte at a time; it takes a ninth of the time now.

## Decided

- What is joined counts as not looked through, whatever it is: nothing here looks at such bytes. So a PDF with mail headers, a printer's commands or a page's markup around it is graded high too: nobody looked through them.
- The search for a ZIP's end in a PDF's last 64 KB stays, after `joined-bytes`: `found/formats-pdf` says in its contract that it doesn't tell bytes between two objects, and `unzip` opens a ZIP that stands there. Other bytes between two objects are held to that contract.
- What a program left in a sector that a compound file's own table marks free isn't told, wherever the sector stands: Word leaves such, among the others and as the last. One after the last in use that begins as another file does is told, since a program joined to a small file would else stand there unseen. The table's own sectors are the file's, though the table mark them free.
- Plain text, tables and mail are judged by their source (`ggtd9f`), so a stray NUL alone raises nothing over `main`; programs leave them in cells and mailboxes. The contract says so at `structure_unread`.
- A ZIP's comment is part of the ZIP. One that holds a second archive is refused as two in one.
- White space and NULs after a file's end, one Ctrl-Z among them, and white space and one UTF-8 mark before a PDF, are filling and no joined bytes: sites and old transfers add them. This holds for a PDF, an office file, a text and a compound file.
- The bound on a walk counts what a PDF's object streams open into up to 16 times the file's length. Files packed less than that have the bound they had. A smaller file packed more tightly reaches it only where more than 16 MB of its objects may name a file or act; then it is told as before, `over-bound` and `unread`.
- The same file made so that every object must be read again ends at that bound, in about the same time.

## Tests

Rows in the grade cases for each kind above, and for a UTF-16 text, a text filled up with NULs, a NUL in a table's cell, and a Word file and a PDF with filling about them, that stay low; rows for the filling about a PDF, and for a file joined behind it; one test of compound files made by hand; one that counts the characters the PDF reader makes of a file (no clock), which fails without the mend. `pnpm check` passed for `found/formats-pdf`, `intake/file-safety`, `edge/words`, `intake/file-tools` and `intake/acquisition`.

Compared with `main` over some 2,600 real PDFs and office files (test files of pdf.js, Apache POI and Python libraries; none is committed), five are graded otherwise: two made by a fuzzer, two damaged on purpose, and one that is two PDFs joined.

## Must act

- `found/formats-pdf` `ActiveItem` -> none: its comment says how much of what is packed in a file counts toward the bound; and that filling is no joined bytes; no kind or code changes. `isFilling` is new.

## Raised

`nv0f7djw4` on `found/formats-pdf` `readPdfRange`, for its own mend: what a reading parses again outside the two walks, as for a page that names two large objects in turn in its annotations, has no bound. It is on `main` as it is here. The same words were joined to `n22n6v7d2` when they were first raised on `readPdf`; that notice closes with this pull request for its first part, and the rest is this one's.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegAvAg2q1kWY5tmMPT
