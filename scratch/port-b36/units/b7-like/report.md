# b7-like: words removed that stay, in every other format (27 December 2026)
Tries: web.mjs, pdf.mjs, more.mjs, c.mjs (run `node --no-warnings <file>` here). Texts of the notices: n/1.md to n/7.md. Code read: claude/sm-b7-like (bd7e64418), nothing changed or pushed.

## MIND: the five on redactFile are not notices of their own
The canon joins reports on one item while a notice on it is open. n/1 to n/5 were raised on `found/redaction` `redactFile` and stand as further reports in **njx2k57rv**, the memory notice that 1054 mends. So `notices --below` now counts them against 1054, and `notices-done njx2k57rv --by 1054` would close all five unmended. I closed, moved and raised again nothing. Whoever lands 1054 has either to mend these first, or raise n/1 to n/5 again after closing.

## Accepted and refused
redactFile and findPlaces go by the one `formatOf`: pdf, docx/xlsx/pptx/odt/ods/odp, delimited, html, text, json, xml (SVG too), jpeg, png. Tried and refused by both under null, text/plain and text/csv: rtf, gif, tiff, webp, OLE (doc, xls, msg), zip, gzip. A letter with a mail's usual headers: refused. By code alone (no row in `formatRows`): heic, avif, bmp, jp2, rar, 7z, tar and the like.
NOT refused: a mailbox (declared so, or beginning "From "), and a letter with fewer than three usual headers: read as text. Random bytes declared text/csv: findPlaces answers, redactFile refuses.

## Faults, each shown by a try
| n | where | what stays | weight | notice |
|---|---|---|---|---|
| 1 | PDF, redactFile | value/choices of a field, a Popup's or IRT's comment, in no page's Annots | high | in njx2k57rv |
| 2 | PDF, redactFile | content of a page out of the tree but still named (hex or kerned text); packed streams under RF or unknown keys | high | in njx2k57rv |
| 3 | PDF, redactFile | a cut picture whole, named by OBJR, Alternates, MK; bytes after a raw picture's last row | high in effect, seldom | in njx2k57rv |
| 4 | HTML, redactFile | name broken by a tag in comment/template/script/srcdoc; base64 data: address; doctype, `<! >`, closing tags, names of attributes and elements; old escapes | high (first), middle, low | in njx2k57rv |
| 5 | text/JSON/XML/CSV, redactFile | mailbox's base64 and quoted-printable; vCard; data: address; markup or CDATA in a value; CSV escapes; `unread` always empty | high (mailbox), middle, low | in njx2k57rv |
| 6 | found/images cleanDocument | HTML called clean with its author, last author, times; a PDF comment's author by IRT alone | middle | nqse7dp1s |
| 7 | found/images stripMetadata | PNG: bytes after the last row, or after the deflated stream | low | n0gnfpsww |

## Sound, by a try
- PDF: attachments by EmbeddedFiles, XMP, Info, bookmarks' titles, named destinations, thread info, structure's ActualText, unused Properties, signatures, field without Rect, an off-page field's appearance; a layer that is off, invisible text and text off the sheet are found and cut; Alternates of the cut picture itself; a picture only a page out of the tree paints.
- HTML: plain comment, plain noscript/template text, srcdoc without tags, percent-coded data:, meta, JSON-LD, CSS content, CDATA, `<?`, hidden element, textarea. Refused (safe): menus, SVG text in two pieces, noscript with inline tags.
- XML with tags between: refused. Attribute with a reference, JSON \u escapes: found and cut. ICS folded line: refused.
- Pictures: area covered in a PNG: written afresh, nothing trailing.

## Sound, by reading alone
- JPEG: APPn (thumbnail with it), COM and all after EOI are dropped (`strip.ts`); PNG text and unknown chunks too. Fonts: ToUnicode is searched as bytes, and fonts are cut (`font-cut.ts` not read line by line).
- slice/renditions: makes covered copies by redactFile, so has faults 1 to 5; its own `coveredText` looks for all letters in every unit of text; the cleaning after only takes away. A photo's copy is written by coverAreas.
- intake/withholding: keeps what redactFile gives; no search of its own. A letter's cut copy (`removePassage`) is a new text of the words given, not a cut file, by its contract; its code was not read.

## In doubt
- Fonts (font-cut, Type 3 glyphs), JPEG bytes hidden inside a scan's data, GIF/WebP/JP2 in stripMetadata: not tried.
- Whether XFA or other parts of a PDF kept by cleanDocument name an author: not tried.
- Office files were left to the other worker. How often faults 1 to 3 occur in real files was not measured; my "ordinary" is a judgment.
