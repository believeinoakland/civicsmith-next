# `found/redaction`: blind verification

22 December 2026, read-only, on `9b46d5b`. Sources: canon `n86pp6`, `ebkgzt`, the four standards groups, `contract.ts`. The package's own tests were not run. Every "probe" below is a file made for this check and given to `redactFile`; it returned a copy (`ok: true`) that was then searched, unless it says otherwise. Paths are under `packages/found/redaction/`. In the probes the removed passage is "Maria Gonzalez" unless another is named.

**In short:** the marked place itself is cut well. The proof is not: the contract says a copy is given only where "no removed passage is found in any part of it", and in 16 of the findings (V1-V13, V15, V18, V20) a copy given as clean still holds what was to go. The common cause is that the proof searches a list of known places, not every part, and does not refuse what is outside the list.

## Defects

**V1. PDF: what a content stream holds and does not paint is never searched.** `src/pdf/content.ts:587` (`marked`), `:262` (`keep`), `src/pdf/redact.ts:597` (`proveHidden` checks object strings only). Probes, each leaving the name with `leftOut` and `unsought` empty: `/Span <</ActualText (Maria Gonzalez)>> BDC` on a page not marked; a `%` comment on a page not marked, and one between an operand and its operator on the page that was cut; a string given to an unknown operator inside `BX … EX`. ActualText is what screen readers and copy-and-paste give. Breaks: contract `redactFile`, "no removed passage is found in any part of it".

**V2. PDF: contents that no page paints stay, unread.** `src/pdf/redact.ts:488` (only `XObject` lists are filtered). Probes: a tiling pattern, and a soft mask's group, listed in a page's resources, used by nothing, drawing the name. Breaks: contract, "nor a picture or a drawing no page paints", and as V1.

**V3. PDF: a form field's or annotation's words in an array, a nested dictionary or a stream pass both checks.** `src/pdf/redact.ts:415`, `:446`, `:553-559`, `:601`. Keys in `SEEN` are skipped by the hidden check at any depth, and the shown check reads only direct strings. Probes: `/Opt [(Maria Gonzalez) (B)]` (a drop-down's choices), `/V [(…)]`, `/MK <</CA (…)>>` (a button's caption), `/RC` as a stream. Breaks: as V1.

**V4. Percent-encoded addresses keep the name, in PDF and office files.** `src/pdf/redact.ts:446`, `:601`; `src/office.ts:586-588`. Probes: a PDF link to `https://x.org/?q=Maria%20Gonzalez`; a Word relationship whose target is `…?q=Maria%20Gonzalez%2DRuiz`. `src/text.ts:300` decodes these for web pages only. Breaks: as V1.

**V5. Word: a field code in another paragraph is not searched where that paragraph also has words.** `src/office.ts:601`: `hiddenOf` passes over a whole paragraph once the reader told any of its words. Probe: `HYPERLINK "mailto:maria.gonzalez.ruiz@x.org"` in a paragraph that says "mail" stays; the same field alone in its paragraph is emptied. Breaks: as V1.

**V6. Marked paragraphs keep hidden words the reader does not give.** `src/office.ts:420-442` clears field codes only where they look like a link, and nothing else unseen. Probes, the whole paragraph marked, "secret hidden words" left: `instrText` of a `COMMENTS` field; a picture's `docPr` `name` and `descr`; OpenDocument `text:hidden-text` with `text:string-value`. `leftOut` does not tell of it. Breaks: contract, "The data itself goes", and `text_descriptions` (an office file's descriptions where changed).

**V7. OpenDocument: words deleted with changes tracked stay.** `src/office.ts:103`: `deleted` knows only Word's `delText`. Probes: in `report.odt`, a `text:deletion` of "the tenant at number 12", anchored by `text:change` in the paragraph changed; in `payments.ods`, the previous value of the very cell removed (`table:cell-content-change` … `table:previous`). `tracked_changes` is not told. Breaks: contract `LeftOut` `tracked_changes`; canon `n86pp6`, "its earlier saved states".

**V8. Excel: a shared workbook's log of changes keeps the removed cell's words.** `src/office.ts:79` gives any text under `is` the role `cell`, in every part, and `:601` then passes over it. Probe: `xl/revisions/revisionLog1.xml` holding the new value of A2, "Maria Gonzalez". Breaks: as V7. The phonetic text (`rPh`) of a cell still shown passes the same way (probe).

**V9. A picture's own details inside an office file are not searched.** `src/office.ts:695` searches only `.emf` and `.wmf`. Probe: `word/media/image1.png` with a `tEXt` comment holding the name. Member names are not searched either: `word/media/Maria Gonzalez Ruiz.png` stays. By reading, a PDF's JPEG streams (EXIF) are not searched either; not probed. Breaks: as V1.

**V10. A picture blacked in an office file still shows in its vector twin.** `src/office.ts:447`. Word stores an SVG as a PNG fallback and, in the same `a:blip`, an `asvg:svgBlip`, which current Word draws. Probe: the PNG goes black and the SVG stays whole; the answer says only `unsought: [0]`. Breaks: contract, "a picture there goes by its own extent"; `ebkgzt`, "removes data and does not mask it".

**V11. Web pages: names written with entities the package does not list are not found.** `src/text.ts:163`, `:191`: 25 names, lower case only, and only with a semicolon. Probes: "Ángel García" removed, `<title>&Aacute;ngel Garc&iacute;a hearing</title>` stays; so does `Garc&iacutea`. Breaks: as V1; contract `hidden_words`.

**V12. With `shownElsewhere: "allow"`, one place shown switches off the check of the rest.** `src/text.ts:320`, `:106`, `:426`. Probes: a web page with the name in a paragraph and in its menu gives a copy whose `stillShown` lists the paragraph alone; JSON with the name once plain and once as `Zo\u00eb` gives a copy silent about the second; so does a text where the name runs over two paragraphs. Breaks: contract `RedactOptions`, "in a hidden part it is never allowed", and `stillShown`, "lists where a removed passage still stands".

**V13. A page or a passage with letters its font does not tell is passed as searched.** `src/pdf/content.ts:449-451`, `src/pdf/redact.ts:255`. Probes: (a) page 2 shows the name in an embedded font with no letter map: a copy, `unsought: []`, though a reader sees the name; (b) the marked name's font does not map "z": the package looks for the name without it, misses "Maria Gonzalez" in plain Helvetica on page 2, and answers `unsought: []`. Breaks: canon `n86pp6`, "refuses any file it cannot prove clean"; for (b), contract `letters_unknown` ("Words in the place … written in a font that does not say which letters they are") and `unsought`.

**V14. Emptying "hidden" attributes damages office files when the passage is a number.** `src/office.ts:628-632`. Probe: a cell of a Word table changed to "1440" and removed: the copy's page margins become `w:top=""` and `w:bottom=""`, which the format does not allow (Word was not run). The proof does not see it, since only words are compared. Any four-digit figure or year can match a width, colour or id. Breaks: contract, "everything that was not marked reads as it did", and "An office … file keeps its other parts as they were".

**V15. PDF: letters whose place is guessed are not refused.** `src/pdf/fonts.ts:154-159`, `:164`. A Type 3 font with `FontBBox [0 0 0 0]` (allowed, meaning unstated) is taken as one em high. Probe: a glyph three ems tall, with its top in the area and a word beside it, stays. A code with no width stated is taken as width 0. The proof uses the same guesses. Breaks: contract `letters_unplaced`, and `area`, "Every letter … in it goes".

**V16. PDF: a carried font without the six-letter tag is left whole.** `src/pdf/font-cut.ts:69`, `:92`, `:171`. Probe: the test's own compact font named `/ABCDEF+X` is cut; named `/X`, its program is unchanged and nothing is said. The tag is a naming custom, not proof that a font is whole. Breaks: contract `font_tells`.

**V17. PDF: an annotation that only touches an area goes whole, untold.** `src/pdf/redact.ts:324-356`. Probe: a comment box of 450 by 605 points whose edge enters the area is removed, and `leftOut` is empty. Breaks: contract `LeftOut`, "Something the copy leaves out that no place named".

**V18. PDF: names are not searched.** `src/pdf/redact.ts:603-605`. Probes: a named destination `/MariaGonzalez` in the catalog's `/Dests`, and a button state `/Maria#20Gonzalez` in `/AP /N`. Only `AS` is read. Breaks: as V1.

**V19. Web pages: time grows with the square of the number of scripts.** `src/xml.ts:196` makes the whole page lower case again for each `script` and `style`. Measured: 90 KB with 5,000 scripts, 1.4 s; 360 KB with 20,000, 26 s. One scan of such a page took 2.3 s, and `found/formats` read it in 0.05 s. The limit is 16 MB, and `yieldNow` is not called in the scan. Breaks: contract, "Every input is untrusted bytes"; `56px7a`.

**V20. JSON: a name broken by an escaped line end is not found.** `src/text.ts:303` undoes `\u` only. Probe: "Ana Lopez" removed; `"Ana\nLopez"` stays. Breaks: as V1.

## Gaps

**V21. The contract does not say that pictures elsewhere are not read.** `contract.ts`, `Redacted`: `unsought` covers only marked places in pictures, and "Not proved" does not name the case. A name on a scanned page nobody marked is therefore passed as clean, with nothing telling the caller. By reading; not probed. Breaks: `n86pp6`, "refuses any file it cannot prove clean", or `xh1y8s` if this limit is meant.

**V22. PDF: straight shapes taller or wider than the area stay, untold.** `src/pdf/content.ts:676`. Probe: two bars standing in the area and past its top and bottom, as an "l" or "I" drawn as a shape is, stay under the black box. The contract says "every … drawing in it goes" and states no exception. Either the contract states it or these go.

**V23. Promises with no test.** The V1-V20 cases. Also: `letters_unknown` for invisible words anywhere (`content.ts:449`); an OpenDocument file's signatures, `Versions/` and `ObjectReplacements/` (`office-parts.ts`); a PDF image extent with page and rectangle; `UserUnit`; a name shown in an annotation, or drawn by its appearance; `copy_differs` and `failed`, which the port report admits. Source: `2nzkzj`.

**V27. A passage run on to another word is missed, and the contract does not say so.** `src/words.ts:80-85` finds a passage only from a word's beginning to a word's end. Probe: a Word paragraph reading "Other wordsMaria Gonzalez-Ruiz", which a missing space between two runs gives, stays in a copy with `stillShown` empty; with the space it refuses. The rule is sound for figures ("1234" in "12345"), but the caller is not told. Breaks: contract, "no removed passage is found in any part of it".

## Standards

**V24. Mutable state at module level.** `src/office.ts:547`, `const siblings = new WeakMap`. Its entries can be collected, but the map outlives a request. Breaks `kr2j97`, "No mutable module-level state outlives a request". Pass it in, or make it per call.

**V25. A promise can be lost.** `src/platform.ts:26-34`: if `reader.read()` rejects, `written` is never awaited and its own rejection is unhandled. By reading. Breaks `kr2j97`.

**V26. A needless dynamic import.** `test/office.test.ts:131` imports `read` from `./support.ts` in a test, though the file already imports from it at the top.

## Checked and sound

Trailing data and extra frames of a PNG go; a PNG with transparency is copied; names in hidden and merged cells, tracked deletions and moves in Word refuse; formulas and defined names that hold the passage go. No old ids, `TODO`s, SQL or words for members were found. The one export is the contract, and other packages are used only through theirs.
