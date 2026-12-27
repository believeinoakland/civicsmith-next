# `flb2-webin`: the files that a page, an XML file, a text or a mailbox holds are told

The flaw notice `n7rk0wb7r` (`found/formats`), and the two forms of it found in reading pull request 965: a mailbox and a letter of Apple's Mail. What is told, and by what, stands at `ActivePart`; so does what stays beyond reach. The decisions are in the pull request's description.

## Pull request 965

- `slice/case-checks` (`src/unfree.ts`), as it takes this in:
  - `holdsFiles`: drop the line that answers `true` for `xml`. Move the line that answers `false` for `html` below `if (!active.value.lookedFor) return true;`: a page is looked through now, and only its links are still told elsewhere.
  - `HOLDS_NO_FILE`: take `text`, `json` and `delimited` out. Their files are told too, a mailbox's attachments among them; only `jpeg` and `png` stay.
  - `FILES_WITHIN` stays: `embedded-file` and `object` are the kinds told. An `unread` makes `lookedFor` false, as in an office file. A `script-event` is no file.

## Must act

- `found/formats` `ActivePart`, `openDocument` -> none: `found/reading` passes the list on as it comes; `intake/file-safety` looks at pages, XML and texts by its own reader, and what is told more of an office file it already knows; the others don't read it.
- `found/formats` `Detection` -> none: `variant` was a text or `null` before, and nobody names its values.
- `found/formats` `DocumentStructure` -> none: `intake/text` says that the files were not looked for in what was read before.
