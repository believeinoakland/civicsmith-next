What goes wrong: a Word, Excel or OpenDocument file of 12 to 95 KB ends the process that redacts it, for want of memory. `openParts` (`src/package.ts`) holds every part of the package unpacked, with each XML part's text and its markup as objects, from the start until the copy is proved. What is unpacked is bounded (64 MB together); what its text and markup weigh is not: a tag of six bytes becomes an object of a hundred or more.

What it breaks: a Worker has 128 MB in all (`pwc60v`), and one that runs out of memory gives no answer: no copy, and no refusal.

Where: `redactFile` for the office and OpenDocument formats, by `openParts` and `setText` in `packages/found/redaction/src/package.ts` and `scan` in `src/xml.ts`. `findPlaces` is not met by it: it reads by `found/formats`, piece by piece.

What to do: count what each part's text and markup weigh together as they are scanned, as `Room` does for a PDF's objects, and refuse past a bound (`too_large`); or scan a part when it is come to and hold only what changes, as the PDF side does since 1031. The bound alone would refuse large ordinary workbooks, so what real files weigh is to be measured first.

How likely: for a file made for it, always; an ordinary large workbook, by its size. How sure: run by hand, 27 December 2026, with a heap of 110 MB, asked to clear the author alone: nine files, each with one part of 7 to 30 MB that deflates to a thousandth: empty paragraphs, one long text, attributes, relationships, content types, cells, merged cells, shared strings, table rows. All nine ran out of memory.
