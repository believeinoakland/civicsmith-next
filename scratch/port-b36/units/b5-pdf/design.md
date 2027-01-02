# Design: ns3nzkw7x and n22n6v7d2

## 1. What the state of a file is told as (`intake/file-safety`, `src/structure.ts`)

| the file | state | `limit` of the note |
|---|---|---|
| PDF, nothing found, no bytes joined, read whole | `checked` | none |
| PDF with a part `encryption` or `unread` | `unread` | as now |
| PDF with a part `joined-bytes` (before the header, after an end) | `unread` (was `checked`) | `joined-bytes` |
| PDF with a ZIP that ends in the last 64 KB and lies between two objects or in a stream | `unread`, as now | `zip-joined` |
| office or OpenDocument ZIP, or a ZIP archive, whose entries, directory and end records don't cover every byte | `unread` (was `checked` / `archive`) | `joined-bytes` |
| office ZIP that `listArchive` refuses (two ends, overlaps) | `unread` (was `checked`) | its code |
| .doc or .xls with bytes, not zeros, after the last sector its own table says is in use | `unread` (was `checked`) | `joined-bytes` |
| text, table, JSON, XML, mail with a NUL that its encoding doesn't explain | `unread` (was `checked`) | `nul-in-text` (the code rich text has) |
| web page, picture | as now: the source alone judges them (ggtd9f) | |

What could act is told beside each. PDF_PARTS becomes a full record over the kinds left after the three that say "not looked through".

## 2. The time of a hostile PDF (`found/formats-pdf`)

- Each object is parsed when the PDF is opened. What it may hold is noted there: one bit "may name a file", one "may act". The two walks parse again only the objects with their bit; every other counts as seen. Bounded memory: no byte more a row than now. Whole answer the same.
- `binaryString` spread a typed array through its iterator: `apply` does the same in a ninth of the time.
- What is left is a file whose every object has the bits: the bound on a walk (16 MB + 3 x all that is held) counts what the object streams open into only up to 16 times the file's length. Ends in `over-bound`, part `unread`, as now.
