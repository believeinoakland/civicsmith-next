# The readers, the reading ladder and the profiles: what intake's contracts changed

22 December 2026, branch `claude/s-b6-found`. Packages changed: `found/reading`, `found/formats`, `found/formats-pdf`, `found/jurisdictions`. No new dependency. `fleet/file-scanner` needed nothing (below).

## Done

1. **Pictures beside text make a document read in part** (`x48v7a`, item 325 (b)). A PDF page's marked pictures already did. Three gaps were left:
   - *One page whose pictures could not be listed silenced the whole range* (up to 100 pages): no page of it was marked, and it read as whole. Each page is now listed by itself, and one that cannot be is marked `images-undetermined`.
   - *An encrypted PDF read as whole,* though the PDF worker says nothing of its pictures. Each of its pages with text now carries that mark. `found/reading` counts a page so marked as `skipped`, so the reading is `partial`; the mark calls no worker, and the document's words have no total.
   - *Office files stated a picture only where nothing else stood in its place, and workbooks stated none.* Every reader now states each place that shows a picture: DOCX, DOC, ODT, ODP and PPTX with their notes, headers and masters; XLSX, XLS and ODS at the cell, behind a sheet, and in printed headers and footers.
2. **Windows whose own decoding disagrees** (`qna2sa`, item 329 (a)): `TextEncodingRead.disagree`, for a plain text, JSON, XML and a web page, by the byte each window begins at, the same however the text is cut into pieces.
3. **Kinds of action and their guides** (`vh1bas`): a combined view says of each kind `held`, `withheld`, `missing` or `none`. In the first profile, five are held; media, request for comment and "other" follow no procedure; **seven guides are owed**: State Controller referral, litigation support, party participation, assessment challenge, taxpayer action, consent decree motion, constitutional claim.
4. **Any text within the size limit** (`63h1kb`): bodies of any length were already read (`claude/s-b5-sub`). No code was added here. See "Left open", 1.
5. **Joe Sandbox and VMRay:** already right on `main` (`6d3c4a6`): `joe-region` (Europe), `joe-files` (1 to 30 days), `vmray-files` (as the customer sets). Read against `file-scanner-port.md`; nothing to change, nothing run.

## Tests

- **Final run**, once for each package: reading 132, formats 501, formats-pdf 212, jurisdictions 223, all passing (two of `formats` failed first, on the new field in a delimited file's head; the assertions were changed and their file run again).
- **Added 6:** pictures in XLSX and in ODS; disagreeing windows; a page whose images cannot be listed; a reading that cannot tell a page's pictures; guides of a view. Also cases for picture list marks and Excel's pictures in tests that stood.
- **Changed on purpose, none weakened:** about 30 assertions that a picture beside words, or a page not walked, says nothing. They held the old rule. **Dropped:** none. The old code has none of this, so no old test was ported.
- Type check of every package that uses the four contracts, 67 of 67 tasks. Biome clean on the four.

## Contract changes and their users

| Item | Change | Users |
|---|---|---|
| `found/formats` `TextEncodingRead` | new `disagree` | `intake/acquisition` (`ReadingHeld.encoding`, by type) |
| `found/formats` `picture-unread` | stated wherever a picture is shown | `found/reading`; `intake/acquisition` |
| `found/formats` `UnitsCursor` | wording; the stored form is now 3 | `found/reading` |
| `found/formats-pdf` `MarkerReason` | new `images-undetermined`; `ImagesUnread` wording | `found/reading`; `fleet/pdf-worker`, `found/redaction` (no effect) |
| `found/reading` `Counters`, `Completeness`, `PageRecord` | wording; stored states are now form 3, so a reading in progress begins again | `intake/acquisition` |
| `found/jurisdictions` `guideStates`, `GuideState` | new; `procedure: "none"` on a kind; `kind_invalid` also for a guide of such a kind | `slice/guides`, to come |

**What others must change.** `intake/acquisition`: `UnreadItem`'s `page_in_part` needs a field for a page whose pictures could not be listed (its mark is `images-undetermined`), or such a page makes the document partial with nothing said of it. `slice/guides`: answer a kind with no guide by its `guide` in the view, so that "missing" and "none needed" read apart.

## Notices met

`n4b1hvs34` (`found/reading`), `ng4drwbm9` (`found/formats-pdf`), `naeph4f6b` (`found/jurisdictions`). None was open on `found/formats` or `fleet/file-scanner`.

## Decisions (technical), each with its tradeoff

1. **An encrypted PDF is always read in part.** *Against:* many public PDFs are locked only against editing and hold no picture, and they will never read as whole until the PDF worker lists pictures. The other way claims what nobody looked at.
2. **A page whose pictures cannot be listed counts as `skipped`,** not `owed`: the same reader would list no better.
3. **Every picture counts, a logo or a letterhead too.** *Against:* most office files with a logo read "in part". Nothing tells a logo from a chart. On a PDF, pictures under a thousandth of the page are still passed over, as before (bullets).
4. **Not pictures:** a list's picture marks; the likeness of an embedded object in OpenDocument and `.doc`, whose object is stated as not opened. A hidden picture is stated.
5. **A window is judged by the rule the file is judged by,** few stray bytes allowed, and also where the source declared the encoding. *Against:* a few bad bytes among much UTF-8 show in the count of replaced characters and not here.
6. **The windows are read a second time to be judged,** beside each piece; a page's all at its last. A text that is ASCII throughout is not read again. *Against:* up to twice the reads, against a scan split over pieces and kept in the cursor.
7. **A kind of which a profile says nothing follows a procedure,** so its missing guide shows as missing. Litigation support is left so.

## Questions (not raised here)

1. `jnzxdh` with `x48v7a`, technical: **nothing can read a picture beside a page's text.** Tier 3 runs only on a page with no text layer, and a request for such a page is refused (`page-not-a-picture`), so "until their pictures are read" (item 325) has no act behind it. *Recommend* a request that reads one picture by its rectangle, its text a unit of its own. Meanwhile it is counted `owed`, as before.
2. `x48v7a` with `1vxe1w`, technical: does a web page's picture make the page read in part? *Recommend* no: it is a document of its own. Followed.

## Left open

1. **What stands beside a text is still held to a limit** (`63h1kb`): notes, links, boxes or changes past 500,000 things kept, one slide or paragraph past 64 MB, a workbook's shared strings past 64 MB. It is item 3 "for the coordinator" of `integration-below5.md`: `structure()` in pieces, a unit of its own that also changes `intake/acquisition`. The canon forbids the refusal, so it is owed.
2. **Word before 6 and Excel before 5** wait on Bob (`qjbx1rhhd`). They are named `legacy-word` and `legacy-excel` in `src/registry.ts`, and nothing here touches that.
3. **Pictures not stated:** a page's background in ODS, and a picture placed inside an Excel cell (a form newer than the format's own drawings).
