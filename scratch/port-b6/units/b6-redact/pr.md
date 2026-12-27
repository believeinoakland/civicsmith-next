Mends the flaw notice `nkt2rzrjt` (`found/redaction` `findPlaces`, `redactFile`).

## What a member is now told

A small PDF made to hold more than a Worker's memory no longer ends the process that looks for places in it or redacts it. Its pages are read, or said to be unread; a copy is made and proved, or refused as `file_unreadable`, `too_large`. An ordinary file is answered as before.

| With a heap of 110 MB | Before | Now |
|---|---|---|
| The notice's file, 5 KB: places looked for | out of memory | found, 2.6 s |
| The same, redacted at a place with no words in it | out of memory | `place_empty`, 2.7 s |
| Twelve heavy lists that the copy keeps, 11 KB, redacted | out of memory | a proved copy of 2.7 MB, all twelve in it, 14 s |
| The same, each changed for the copy | out of memory | places found; the copy refused, `too_large` |
| Twelve of the thirteen other hostile files made for 1002 (nested forms, trees of names, one text of 64 MB, saved states) | out of memory | read, or their page unread; the copy refused |

## Rulings

- **An object is parsed as it is asked for, by the reader's own keeping of what it parsed.** `found/formats-pdf` offers `pdfRevision`: the numbers of what a value leads to, each object by its number, and whether what may be read is spent. The bounds are those of 1002: some 36 MB kept, `limit.pdf.work_bytes` and 128 times the file's length read. The tradeoff: a value may be parsed again, so it is known by its number and never by identity. `objects()` stays as it is for `found/images`.
- **An object that was changed or added is held for good, and never read again from the file.** All of these together may weigh 32 MB; past that the copy is refused. Writing them out and reading them back would refuse fewer files, at the price of a second form of each. The most of 1,327 real files is under 7%.
- **An object that needs no change isn't held**, and is still looked at, whether or not a page leads to it: the cleaning, the two searches of streams and the proof each go through every object there is.
- **An object that was there and can't be read again is never taken for nothing:** the file is refused.
- **Fonts are let go together where the next has no room (16 MB), and read again when they are met.** A file of many fonts is so slower and not refused.
- **Its like**, what is gathered from few bytes beside the objects: the resources in scope of nested forms, by weight and no longer by count; saved states; a page's letters; an operation's operands; code maps; what is gathered before a content is written again; one content named again and again in a page. Each has a bound, past which a page is unread and a copy refused.
- **A font written in a page, and not an object of its own, is known by what it says.** Two that say the same are one, as one object that two pages name already was.

## Mended on the way

- A reference to an object that isn't there could come to name one that the copy added, since new numbers began after the last object and not after the last number named. This is the one copy that differs below.
- A pattern or a font whose drawings can't be read made only the first page that uses it unread. Every such page is now.
- How wide a glyph numbered past 65,535 is isn't known, where a file could state millions.

## Compared with the branch's base

1,327 real PDFs, places looked for in each and cut out, or its first page cut whole; 322 come to a copy. Every place, every refusal and every page said to be unread is the same, and so is every copy byte for byte but one. That one (`ocrmypdf-22.pdf`) had an outline whose first entry isn't in the file, and which in the base's copy named the page's own content; it is now left out.

Ordinary large files, processor time for both together, the two run side by side: 42.4 s for the base and 44.7 s now over seventeen files, ten of them over 3 MB; the slowest single one is 10% slower.

## Tests

`test/heavy.test.ts` looks through and redacts three such files in a worker thread with a heap of 110 MB: one copied whole, with what was removed gone from what no page shows; one refused; one whose page is unread. One test in `found/formats-pdf` for `pdfRevision`.

## Raised

`found/images` `cleanDocument` holds a PDF's objects the same way, on `main` too, and the 11 KB file ends it: `nka772ee5`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedioVDbsu6ue5ZyAux
