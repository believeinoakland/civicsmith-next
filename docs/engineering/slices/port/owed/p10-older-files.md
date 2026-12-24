# What the older office files leave for others

## Must act

- `found/formats` `UnreadCode`, `Unit` -> none: `hidden-words-untold` and `deleted-words-untold` are told by `intake/acquisition`, which is in step.
- `found/formats` `ConstantCell` -> `substrate/analysis`: find the lint `number_as_text`, which `LintKind` lists and `lintOf` (`src/workbooks.ts`) never gives: carry the new `numberAsText` into `Envelope.constants` in `addWorkbookRun`, give the finding for each constant where it is true, and take out of `lintOf`'s comment that it can't be told. An identifier of digits alone (`00123`) is true too, so decide whether that is a finding. Lint is made once, as a workbook is added: decide what becomes of those held, whose stored envelope lacks the field.
- `found/formats` `Unread`, `DocumentStructure`, `openDocument` -> none: the comments now say that hidden words which can't be told are stated, with the units and not with the structure; the shapes are the same.
- `found/formats` `TextEncodingRead`, `DocumentHead` -> none: the comments now say that `disagree` is `null` for an `xls` too, and that a cell's own font may set aside the code page of an `xls` from before Excel 97; the shapes are the same.
- `found/formats` `UnreadCode`, `openDocument`, `ExternalLink` -> none: a sheet that an Excel 4 workbook keeps in a file of its own is stated as `part-not-opened`, and a workbook that holds none is refused as `part-unreadable`, `part-absent`, where it was `part-malformed`; the comment of `openDocument` now says that a password on a file of Word for DOS, or for the Macintosh before 4, is not known. `ExternalLink`'s shape is the same.
- `found/formats` `PackageCode` -> none: the comments now cover office files older than the compound file; the shape is the same.
