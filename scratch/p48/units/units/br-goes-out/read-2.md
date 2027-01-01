# Reading 2 of br-goes-out (from bc41b4eb33)
e5ab5fe59f read whole, and ceremony-photos.ts of bc41b4eb33. `onNone`, `isPlain`, `isNoted`, `timesAcross`: right as they stand (a soft mask's group, a pattern and a glyph's drawing count as painted, by `Walk.once`; `timesAcross` takes `before` whole, which is at most 80 characters, so nothing is taken off twice).
| # | Weight | Finding | Mend |
|---|---|---|---|
| 1 | 2 | A black box drawn over words (Word, Writer), over cells (Excel, Calc) or over another shape (slides): neither listed nor untold | untold `beneath`, src/unseen-shapes.ts |
| 2 | 2 | Shapes beside an OpenDocument slide, in a group, turned, or placed by a layout: silent | measured for both formats, listed once a slide; one with no place, or past the edge, is untold |
| 3 | 2 | A paragraph some words of which are hidden was listed with no words and `found: []`, as if nothing had been found in it | its whole paragraph is given and looked through |
| 4 | 2 | Words of a web page's tags, Word's field codes (an index entry, what Zotero keeps of a cited work), tips, form help, cell prompts, scenarios with their user's name, names that stand for words: silent | new kind `side_words`, one line for the file, src/unseen-aside.ts |
| 5 | 2 | A first or even page's header that the text doesn't use; pictures in an office file that nothing names; the picture as it was before its ground was removed | `hidden_words`, `hidden_picture`, untold `pictures` |
| 6 | 2 | `found` had no limit: a hidden column of 50,000 addresses gave 50,000, was never kept and was drawn whole | 20 and `more`, which the screen says |
| 7 | 2 | Past 500 things one with a home in it was dropped like any other | such are listed up to 1,000 |
| 8 | 3 | The list wasn't readable: the same footer link once a page, each hidden shape with all its slide's hidden words, "can't be told" once a page for a logo with a mask | repeats told once with how often; one line a slide; the screen opens 5 of a kind (all with a home, first) and folds the rest, and gives each cause one line with at most 12 places |
| 9 | 3 | Black on black, 1-point words, conditional formats in white; parts nobody reads (EMF, WMF, a data model): silent | untold `faint`, `part` |
| 10 | 3 | Every OpenDocument sheet or slide show was called `faint` for styles that nothing in it has | only styles that something has |
| 11 | 3 | A pivot table's kept words without rows, choices of OpenDocument forms and validations, `<select>`, `<dialog>`, `<template>`, a drawing's `<desc>`; HTML attributes in capitals | read |
| 12 | 3 | The Photos step told a public photo's reader to add another file, though nothing is asked of it | ceremony-photos.ts |
## The table
L listed, U said untold, C taken out by the cleaning, S shown, **M** missing. By reading the formats; only the new cases were run.
| Place | Word | Excel | PowerPoint | ODF | PDF | HTML |
|---|---|---|---|---|---|---|
| properties, writers' names | C | C | C | C | C | C |
| hidden words, sheets, rows, slides, layers | L | L | L | L | L | L; by a style sheet U |
| deleted words, comments, notes | L | L | L | L | L | C (remarks) |
| beside or past the page | **M** (a) | S by scrolling | L, U | odp L, U; odt **M** (a) | L, U | U (`faint`) |
| beneath something | U | U | U | U | L, U | U where a style sheet may do it; own `position` **M** (b) |
| white, tiny, on black | U | U | U | U | L, U | U |
| cut, masked pictures | U | U | U | U | U | U by style sheet |
| pictures nothing shows | L | L | L | L | L | S |
| picture descriptions | L | L | L | L | C | L |
| tips, form help, fields, prompts | L | L | L | L | C | L |
| choices | L | L | | L | L | L |
| kept figures, other workbooks, pivots, scenarios | | L | | scenario's remark L, cached DDE tables **M** (c) | | |
| names of bookmarks, styles, shapes, fonts | L | L | L | L | L | ids and classes only where a home or telephone is found (contract) |
| links to somebody | L | L | L | L | L | L |
| embedded files, macros | C (refused) | C | C | C | C (refused) | U |
| parts unread | U | U | U | U | U | U |
CSV, text, JSON, XML: shown whole. Photos: details C; a covered copy is made of its points alone.
Missing, weight 3 to 4, each left for its cost or its rarity: (a) a text's drawing placed off the paper; (b) an element laid over another by its own style; (c) DDE tables cached in Calc; words in a shared-string table that no cell uses; a PNG's colours under full transparency; a form field whose value differs from what it draws; an odd or first-page header in Excel that its sheet doesn't use; a slide that is covered only by its animation.
## Bounded
Shapes of a slide against each other: 2 million steps, then untold. Relationships are counted in the room of 64 MB. Each text is gone through once, a formula's words once however often it is filled down. 500 things (1,000 with homes), 20 finds each, 200 characters each, 500 untold.
## For the lander
`unseenOf` (src/page.ts) now takes `dialog`, `canvas`, `audio`, `video`, `iframe`, `desc`, `metadata` for unshown, so a redacted web page is stricter there too: words allowed to stand where they are shown may not stand in those.
`found/images` leaves a scenario's `user` in Excel (a writer's name): it is listed here, not taken out.
## Runs
unseen-places.test.ts, once, passed. None avoidable.
