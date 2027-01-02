# `fd-reading`: who was asked for a page, and what a PDF holds beside its text

Closes `nwb4c9mzn`, `n71k0pxpy` and `n8ktw71e9`.

## Must act

- `found/reading` `PageRecord` -> `intake/text`: takes `triedBy` into `ReadingPast.producers` of an attempt that ended in nothing.
- `found/reading` `ReadingPiece` -> `intake/text`: takes the same of `stood`, the pages asked for in vain whose earlier reading stands, for which no page record comes. Lands `structure` of a PDF as of any document: its links, active parts and properties come there and nowhere else. A structure's `end` may name `named` and `envelope` in `unestablished` too. Of a PDF it always names `images`, which stand on the pages' records, so pictures count there as looked for by those.
- `found/reading` `OcrWorkerRefused`, `PagesAnswer` -> `intake/acquisition`: the one written anew in wave 6 passes on `build` and `engine` of the OCR worker's refusal, no longer lands `range.links` itself, or each link stands twice, gives `active: null` with a page read from a file of its own (`pageSource`), and answers a `pages` step for pages whose text it has landed already, as it does any other: a range with more links than one piece gives is asked for again for the rest. The one on `main` is brought into step here.
- `found/reading` `PictureRead` -> `intake/text`: a refusal of the OCR worker names its `producer` now, so an attempt at a picture tells the engine it was tried with; `null` stays for a failure alone.
- `found/reading` `ReadingState`, `stateJson` -> none: the state is bounded as before, to one piece's text; what a PDF says of itself, a few short strings, is named beside it.
- `found/reading` * -> none: `StructureRead`, `ReadLink`, `ReadActive` and `PageStood` are what those items are made of, and nothing else is changed.
- `found/formats-pdf` * -> none: `PdfRangeReading` has `active`, `PdfMetadata` the author and the dates, and `Note` the codes `property-undecodable` and `links-unread`, by which no text is missing, and `title-undecodable` for a title that is no text or isn't there too; `fleet/pdf-worker` reads none of them.
