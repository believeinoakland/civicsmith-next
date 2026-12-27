Two flaw notices: `ns3nzkw7x` (`intake/file-safety`) and `n22n6v7d2` (`found/formats-pdf`).

## What a member is now told

A file that has something joined to it is graded high, "because what it is made of could not be read", where it was graded low if the team fetched it and nothing else spoke against it. The note names why. What could act in the file is told beside it, as before.

| The file | Was | Is now |
|---|---|---|
| A PDF with bytes before its header or after an end of it (a program, a second PDF, a ZIP before a later saving) | `checked` | `unread`, `joined-bytes` |
| An office or OpenDocument file, or a ZIP, with bytes before, between or after its entries that its directory doesn't list | `checked`, `archive` | `unread`, `joined-bytes` |
| An office file that is two archives in one, or whose entries overlap | `checked` | `unread`, with that code |
| A `.doc` or `.xls` with anything but zeros after the last sector that it uses | `checked` | `unread`, `joined-bytes` |
| A text, table, JSON, XML or mail with a NUL that its encoding doesn't explain and that more follows, as where a ZIP or a program is joined to it | `checked` | `unread`, `nul-in-text` |

TAR, gzip, bzip2, xz and Zstandard already refuse data after their end, and rich text already told it. Pictures and web pages stay judged by their source alone (`ggtd9f`).

A PDF made to use up the reader no longer does. One of 99 KB whose object streams open into 64 MB of small dictionaries took 25 s of processor time and takes 7 s (about 4.5 s by the clock), and is read whole.

## How

- `PDF_PARTS` names every kind of part but the three that say "not looked through", so a new kind fails the type check.
- Whether a format accounts for its bytes is in the new `src/covered.ts` of `intake/file-safety`.
- As an object of a PDF is first read, two bits note whether it may name a file and whether it may act. The two walks through all objects parse only those with their bit again, where they parsed every object. It takes no memory for a document's objects, and one byte for each replaced one.
- `binaryString` went through a typed array one byte at a time; it takes a ninth of the time now.

## Decided

- What is joined counts as not looked through, whatever it is: nothing here looks at such bytes. *Tradeoff:* a PDF with a stray word after its end is graded high too.
- The search for a ZIP's end in a PDF's last 64 KB stays, after `joined-bytes`: `found/formats-pdf` says in its contract that it doesn't tell bytes between two objects, and `unzip` opens a ZIP that stands there. Other bytes between two objects are held to that contract.
- In a compound file only what stands after the last used sector counts. What Word leaves in a sector that it uses no more, among the others, isn't told, since ordinary files have it.
- A ZIP's comment is part of the ZIP. One that holds a second archive is refused as two in one.
- Zeros after a text or a compound file are filling, and no joined bytes.
- The bound on a walk counts what a PDF's object streams open into up to 16 times the file's length. Files packed less than that have the bound they had. A smaller file packed more tightly reaches it only where more than 16 MB of its objects may name a file or act; then it is told as before, `over-bound` and `unread`.
- The same file made so that every object must be read again ends at that bound, in about the same time.

## Tests

Rows in the grade cases for each kind above, and for a UTF-16 text and a text filled up with NULs that stay low; one test of compound files made by hand; one that counts the characters the PDF reader makes of a file (no clock), which fails without the mend. `pnpm check` passed for `found/formats-pdf`, `intake/file-safety`, `intake/file-tools` and `intake/acquisition`.

## Must act

- `found/formats-pdf` `ActiveItem` -> none: its comment says how much of what is packed in a file counts toward the bound; no kind or code changes.

## Raised

`nv0f7djw4` on `found/formats-pdf` `readPdfRange`, for its own mend: what a reading parses again outside the two walks, as for a page that names two large objects in turn in its annotations, has no bound. It is on `main` as it is here. The same words were joined to `n22n6v7d2` when they were first raised on `readPdf`; that notice closes with this pull request for its first part, and the rest is this one's.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegAvAg2q1kWY5tmMPT
