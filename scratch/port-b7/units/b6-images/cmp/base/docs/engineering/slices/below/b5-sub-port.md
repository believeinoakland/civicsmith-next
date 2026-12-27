# Refused citations, log tools, the readers' limits and list numbers: report

22 December 2026, branch `claude/s-b5-sub`. Packages changed: `substrate/law`, `policies`, `standards`, `judgments`; `fleet/file-scanner`; `found/formats`; `found/runtime-limits`. No new dependency. `substrate/norms` itself needed no change.

## What was done

1. **Why a citation is refused.** Law's, policies', standards' and judgments' acts pass on what norms says with a refusal: the document (`items`), why it is held (`heldFor`), and the bound the passage lies outside (`outside`). `correctProceeding` dropped it too.
2. **The log tools.** Splunk, Sentinel, Google SecOps and Elastic are offered: their `sharing` is `no-sample-sent`, since they get counts and never a file. The catalog's helper also gave every tool whose maker's companies were not recorded an empty list, which read as "none"; it now says `not-stated`, for the log tools and the others. The two address tools (Cloudflare, Web Risk) stay held.
3. **The readers' limits (`63h1kb`).** The body of a `docx`, `doc` or `odt`, and the slides of an `odp`, are of any length: a reading holds a window of the text and walks the part again for the next (`src/office/window.ts`). A window ends where the rest of the reading leaves no room, and shows in nothing it answers. Characters past U+00FF are counted as the two bytes they take. The markup a document may unpack to was 100 MB, so a file of some 10 MB could be refused; it is now 1 GB.
4. **List numbers.** An `odt`'s numbered paragraphs and headings have theirs as `lead`; slides, notes, boxes and headers, whose paragraphs are one unit, have them as `numbers`, each at its paragraph's place in the text, for `odp`, `pptx` and an `odt`'s pieces. The rules for OpenDocument were checked against LibreOffice 24.2 over some 50 small files; the test's expectations are what it showed.
5. **Small heaps.** Only `found/formats` measured in a thread, which `NODE_OPTIONS` overrides. `found/readers-civic` (80 MB) and `found/runtime-limits` (54 MB) start a program with its own flag, which stands over `NODE_OPTIONS` (checked: it ran out where it should), so their figures are true; `found/calc` and `fleet/pdf-worker` measured growth after collection, which no heap size changes. `found/formats`' helper now starts a program too, so its tests run on this machine instead of refusing.

**Measured in a true 128 MB heap:** 900,000 paragraphs of 110 characters (DOCX, ODT) in 14 to 16 s; 700,000 table cells (DOCX, ODT), deck lines (ODP) and paragraphs (DOC); 45 million Cyrillic characters; 75 million characters beside 240,000 bookmarks, 33 to 36 s, since windows are then small; a text and a web page of 100 MB; a CSV of 47 MB; and in 60 MB, 900,000 spreadsheet rows. A deployed Worker is not measured.

## Tests

- **Final runs, all passing:** law 54, policies 57, standards 42, judgments 56, file-scanner 105, runtime-limits 25, formats 493 (six failed first, only because the old helper refuses this machine's heap; after the helper was changed its three files were run again and passed). Type check of these and of every user of the changed contracts, 63 of 63. Biome clean. Whether a citation's title is stale was not checked: the tool needs `npm ci` in `tools/canon`; the titles added were copied from `canon show`.
- **Added:** file-scanner 1; formats 7 (`odf-lists` 5, `long-bodies` 1, `pptx` 1). The five citation cases of the substrate now hold the whole refusal where they held its code.
- **Changed on purpose:** more paragraphs than the limit are read, and what stands beside them is refused by it (docx, doc, odt); a `doc` of over 67 million characters is no longer refused; the counts of numbers not given; the limit on declared markup.
- **Old tests:** none ported; the old code has none of this.

## Contract changes

| Item | Change | Users |
|---|---|---|
| `fleet/file-scanner` `SampleSharing`, `SharingStatement` | `no-sample-sent` | `intake/file-safety` (by `Handling`) |
| `fleet/file-scanner` `Handling.subProcessors`, `ToolCatalog` | wording | the same |
| `found/formats` `Unit` | optional `numbers`; `lead`'s wording | `found/reading`, `intake/acquisition` |
| `found/formats` `ListNumber` | new | none |
| `found/formats` `list-numbers-unread`, `openDocument` | wording | `found/reading`, `intake/acquisition` |
| `found/runtime-limits` `office.streamed_text_bytes` | standard 1 GB, was 100 MB; `boundOf` unchanged | `found/formats`; `found/formats-container` (no effect) |

**Notices taken:** nw2av2sgt, n7wcznsxg (law); nczewm9av, np1gdnj4k (judgments); n1h3a0n5h, naf2fjx34, nydz3je7k (policies); n5e6hy049, nn4wgr5yb (standards); and on `fleet/file-scanner` n3sjqk6t2 and n555g5954, whose text the catalog now keeps in full.

## Decisions (technical)

1. **Windows are read again from the start of the part.** *Tradeoff:* a very long body costs a walk for each window, against keeping a half-read part between calls. Every window has room for a sixteenth of the limits, so the walks stay few.
2. **Numbers beside a unit, not in its text,** as with `lead`. *Tradeoff:* a search for "3(a)" in a slide must read `numbers`.
3. **OpenDocument is counted as LibreOffice shows it.** In a deck it counts on across lists that the format's text says begin again. *Tradeoff:* a program that follows the letter shows another number there.
4. **PowerPoint's counting is from knowledge of it, not checked against it:** an unnumbered paragraph ends a count, an empty one does not. Letters past `z` are stated, not guessed.
5. **1 GB of markup,** below the 2 GB an archive may unpack to, where a file would be told as damaged. *Tradeoff:* a walk of so much takes a minute or more, so the host needs the longer CPU limit.
6. **The generic log tools** (syslog, webhook) are offered, and called only under their administrator's statement, which says nothing of samples (V4).

## Left

- **Still held to the limits, though a file may be within 100 MB:** what stands beside a body (over 250,000 links, changes, boxes or tables, or 67 million characters of them), one notes or comments part, one slide, one paragraph; and a workbook whose shared strings take over 64 MB. No such file is known; each would need a design of its own.
- Numbers in the notes, headers and boxes of Word files are stated, not given: whether Word counts them with the body's was not checked.
- LibreOffice shows `0.` for a heading that restarts with no start stated; the format's rule, its style's start, is given.

## Fixes

After the blind check, `b5-sub-verify.md`: nine fixed, one fixed in part.

- **V1, fixed.** LibreOffice counts a list as a tree, now in `src/odf/tally.ts`: a level that no paragraph shows begins where the style of the level above it says, or the list's own. The sixth text was another cause, a level under a paragraph with no number, and is right too. The verifier's 260 texts and 900 more all agree with LibreOffice 24.2.
- **V2, fixed.** A `text:numbered-paragraph` has its number, by its `list-id`, or with the last one at its level where it names none; in a style the file does not hold it is stated. 600 of those texts mix them in.
- **V3, fixed in part.** A field that ended was still counted, so a document of ordinary fields (page numbers, references) was refused for things it no longer held, and a field link counted double. In DOCX and DOC, fields that keep nothing are now unlimited, and 130,000 field links are read. The rest stays, see the question.
- **V4, fixed.** The two generic log tools show `no-sample-sent`; their administrator is not asked about samples, and an answer given is ignored. How the tool treats what it is sent is still asked.
- **V5, fixed.** The numbers are given, not only stated: `src/pptx/inherited.ts` looks in the layout, the master, its styles and the deck's default style, as LibreOffice does with six decks made for it.
- **V6, fixed, the number changed.** LibreOffice shows, and saves, an item's start as counted from its style's, so that is what the deck's author saw. The comparison also found a wrong carry of a style's start from one list to the next. 450 random decks agree, leaving out those whose PDF puts a number apart from its words.
- **V7, fixed.** `UnitShown` and `UnitIndexed` have `numbers`. `intake/acquisition` has no code yet, so it is only its contract.
- **V8, fixed.** The contract says that PowerPoint's counting was not checked against the program, and what rule is followed. LibreOffice differs in one point: it counts on after a paragraph with no number.
- **V9, fixed.** The question is removed.
- **V10, fixed.** The two comments say what an op's refusal does carry, and what it has no place for.

**Contract changes of the fixes**

| Item | Change and reason | Users |
|---|---|---|
| `fleet/file-scanner` `ToolStatement.sharing` | optional, since a log tool is not asked (V4) | `intake/file-safety` (by `FileScanner` alone; it does not name this type) |
| `fleet/file-scanner` `ToolEntry.generic` | wording (V4) | `intake/file-safety` (by `FileScanner` alone) |
| `found/formats` `openDocument` | wording (V5, V8) | `found/reading`, `intake/acquisition` |
| `intake/acquisition` `UnitShown`, `UnitIndexed` | optional `numbers` (V7) | none |
| `substrate/norms` `DetailRefused`, `RestrictionRefused` | wording (V10) | `substrate/standards`, `substrate/judgments` |

**Tests of the fixes:** file-scanner 106, formats 498, norms 171, all passing; added 1, 5 (`odf-lists` 3, `pptx` 1, `docx` 1), 0, and cases in two more. One assertion of the catalog's case changed on purpose: a generic log tool no longer shows `not-stated`. Type check of these, `intake/acquisition`, and every user of the changed contracts passes. Biome clean.

## Question

1. **`63h1kb`, for the coordinator (V3).** A small file with over about 170,000 tracked changes, 250,000 links, boxes or tables, or a workbook whose shared strings pass 64 MB, is still refused, for `structure()` gives all of it in one answer. Recommend a unit of its own that gives a document's structure in pieces, as its text is: it changes the contract of `found/formats` and its users `found/reading` and `intake/acquisition`. *Tradeoff:* a larger change to merged packages, for files no one has yet met. Until then the contract states the limit.
