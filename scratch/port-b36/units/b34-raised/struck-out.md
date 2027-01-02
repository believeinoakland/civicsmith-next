Weight 4. Read in the code of main and of claude/sm-b34-answers, not run.

Words struck out in a PDF read as though they stood. The reader takes a page's words and where they lie, and not the line drawn through them. So an amended ordinance, a redlined contract or marked minutes tell their old words as standing beside the new ones: in Find, in a quote, in a duty worked out from them, and in what an AI is given, all without a word of it.

Should: stretches of a page's words that a line is drawn through are told as struck out, and whoever reads the page, quotes it or is answered from it is told so.

What it takes (drawn by reading the code alone; Arch #47: built after S, item 1420):
1. fleet/pdf-worker src/engine.ts alone names the engine. `shownOn` goes through each page's operators already, and src/line-places.ts knows where each stretch of text stands. It would also follow the matrix (save, restore, transform, form XObjects) and take painted paths: a stroked line, or a filled rectangle under some 0.12 em high, about level with the text. How `constructPath` packs its coordinates hangs on the engine's version, and is to be read in it first.
2. A stretch is struck where such a line crosses it between some 0.2 and 0.5 em above its base line, over most of its width; below 0.1 em it is an underline. Rules of a table and borders of a page stand between lines or reach far beyond the words. A stretch may be struck in part.
3. Annotations of the kind StrikeOut, which reviewers draw, are no operators of the page and are read apart.
4. `PageText` gets one field more, the stretches of its text that are struck; found/formats-pdf has its own reader (src/text.ts); then intake/source-parts, intake/text and slice/assistant hand it on, and the AI and the member are told. Words kept today are read again only when a paper is read anew, so the reader gets a new version.

Scans (fleet/ocr-worker) aren't helped by it: say so where it is told.
