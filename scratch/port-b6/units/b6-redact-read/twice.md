What goes wrong: a PDF of 30 KB whose page's content comes to near 64 MB once inflated (`limit.pdf.page_content`, a text of 64 MB in it, say) needs more memory to be read than a Worker has. A stream is inflated in pieces that are then joined into one array (`concat(chunks, total)`, twice in `src/filters.ts`), so that it is held twice for that moment: 128 MB and what else the reader holds. `decodeContentStreams` (`src/pages.ts`) joins the streams of a page into another array once more, one alone too.

What it breaks: a Worker has 128 MB in all (`pwc60v`), buffers counted, and one that runs out of memory gives no answer. The tests of hostile files bound the heap alone (`--max-old-space-size`), which leaves buffers out, so they pass.

Where: `readPdf`, `readPdfRange`, `pageShowsText` of `found/formats-pdf`, by `src/filters.ts` and `src/pages.ts`. `contentOf` of `found/redaction` (`src/pdf/redact.ts`) joins a page's content the same way, for `findPlaces` and `redactFile`, and keeps the stream it is joined from too.

What to do: inflate into one array of the length that a first pass counted, as `inflateProved` does for large streams, and use one part alone as it is; or, if a content of 64 MB can't be read beside the rest in a Worker, a lower `limit.pdf.page_content`, past which the page is told as unread, as now.

How likely: for a file made for it, always; no real file of 1,327 came near (4.9% of the limit at most). How sure: measured, 27 December 2026, on the branch of 1031, whose reader is `main`'s: the most that array buffers came to while `readPdf` ran alone was 142 MB for `bigstring.pdf` and 181 MB for `q.pdf`, of the hostile files made for 1002; some of that may be garbage not yet collected, the two arrays are not.
