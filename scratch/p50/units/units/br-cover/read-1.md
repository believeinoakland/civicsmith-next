# br-cover, first reading (by reading alone; nothing run but the type check of five packages, which passes)
Head read: 38b33d1f7d. Head now: 015dd34ed0 (0d353c1fd0, 015dd34ed0 are mine, read by nobody else).

## Mended
1. **Decision 3 went against item 1218** (weight 2). In a document that was public an address that it prints may stay in sight; the branch refused it there too. `redactorOf` (app/plane src/outside.ts) now asks `wasPublic` of slice/renditions; the Redactor is given the document's id. In a document that wasn't public nothing stays, as before. Screens say so.
2. **A case's copy could be refused with no way on** (2). In a case nobody can say "may stay", and its refusal names no page at the act. A name within a place marked by hand, which a case never covers, stopped the copy wherever it stood. New options `namesMayStand`, `homesMayStand`; a case passes all its places for names.
3. **A whole page in a case, and the same page once more elsewhere, was copied with no word** (2): `mayStand` let the page's whole text stand. Now only the parts in it may; the page as a whole stops the copy again.
4. **The box couldn't let a name stay where it stood beside a covered home address** (3): `neverStand` bound names and numbers too. It binds addresses, telephone numbers and mail addresses.
5. **Not looked for, now they are** (2): a social security number (taken for a day); "Hart, Nils" against "Nils Hart"; "J. Hart", and a name with its initial; "123 SE 4th Avenue"; "100 West Street"; an address in small letters; a name written straight after a street with no comma (it was taken for the town).
6. **A paper that names Hewlett Packard had no copy** (3): every sRGB profile says that name. Makers of profiles and fonts are set aside there.
7. **Folders on somebody's machine** in a workbook's links and a mail merge (3): the file's own name alone stays.
8. A covered word of endless length could take minutes to look through; repeated names of a list are weighed once; the texts of one page are no longer joined to be looked through.
9. The screen says that "Cover this too" on a page takes the whole page, and that choosing the words covers less (a letterhead).

## Where each way out is closed (found right)
- Streams, compressed or nested, object streams, older revisions: written afresh from the catalog by one table (`kept.ts`); the proof goes through every object of the written copy, and refuses a stream with no use.
- UTF-16, PDFDocEncoding, octal, hex, `#xx` names, `%`, XML entities, ligatures, soft hyphens, accents: undone in `saidIn`, `sayings`, `unescaped`, `fold`, alike in the making and the proof.
- Bookmarks, ActualText/Alt/E, field names and tooltips, who wrote a comment, layers, labels' words, XMP, Info: always out; proved for Info, XMP, outlines, Dests; the rest by the words alone.
- Attachments, thumbnails, scripts, signatures: out. Fonts: name and program. Pictures: details out; a kind that can't be stripped is searched and refuses.
- Office: properties, writers, people, shared strings, defined names, charts, links: out or searched in every part.
- The copy's own name: an approved copy is filed with none, and shows the original's to those alone who see it.

## Not closed (none is new; say them in the notice or leave them)
- House number and street in two paragraphs or two cells of one document aren't found as one address, but in a case.
- After a street and a comma a name is taken for the town ("4 Mast Lane, Jane Hart").
- No proof of its own that an office copy names no writer; that is by construction alone.
- A column of some 70,000 different names may now be too large for a copy (reckoned, not measured).
- In a case's refusal the member isn't told at which pages words still stand (as before; `cover_refused` gives the code alone).
- A case's maker isn't told of `stillShown` (notice 2 stands, and now covers names beside a marked place too).

## Test files
Each new and changed file held line by line against src: what-tells, called, may-stand, office, pdf-fields, pdf, outside: expectations right as read. New cases are in what-tells.test.ts and outside.test.ts. Older cases above (renditions covering and copy-text, case-document covered, case-evidence, withholding redacting): no expectation changes. In renditions `textOf` and digests hang on no fixed value, so `MADE_AS` breaks none.
To run by whoever lands it: what-tells and outside first, then found/redaction, app/plane, slice/renditions, intake/withholding, edge/words.

## For found/images `cleanDocument`: what of found/redaction it can share
found/redaction stands above found/images (it imports `stripMetadata`), so nothing can be imported downwards. Share by moving down or by copying a list:
- PDF: the key lists, as data: `UNSAID`, `LEFT`, `gone` of a layer's Usage and of OCProperties' settings (`src/pdf/kept.ts`), `DESCRIBES` (`scrub.ts`). In `clean/pdf.ts` they fit `DROP_EVERYWHERE` and `DROP_FROM_ANNOT`. Mind: `/T` and `/E` mean other things in other dictionaries, so never drop them everywhere; field names must become numbers, not go; a link to a named place needs `gatherAims`/`aimOf` if `/Dests` goes; descriptions in a page's content need `scrubbed` with no passages.
- Office: `office-writers.ts` needs only `relationships`, and the last half of `removeProperties` (every child of the properties' root) fits `ownRules` as it is.
- Best order: move `forgetWriters` and the property rule into found/images and have found/redaction call them there; leave PDF as two lists, each naming the other.
- A question first: k8jkfx keeps a member's document whole but for hidden details. Descriptions for people who can't see the page are of use to readers of a published case, and nothing is covered there. Dropping title, subject, keywords, bookmarks' words and field names is the notice; dropping descriptions is more than that.
