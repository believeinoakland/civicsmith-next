# br-clean, read by another than its writer
Read: `git diff 38b33d1f7d..7a247ea987`. No test was run. The type check of found/images, slice/renditions, edge/words and ui/case passes.

## Found and mended (all in found/images src/clean)
**PDF**
- A page that was taken out of the file but is still named in it (by the structure, a link, a field) went out whole. It goes.
- A field that no page shows (hidden, or on no page) kept its value; a hidden comment kept its words.
- Words of its own that TeX and others leave in a put-in picture (`PTEX.*`, `Author`, `Title`, `Producer` and the like), paths of files, links to `file:` and to files beside it, scripts under `JS`, a signature field's list of names and signers, a field's first value, template pages, a page's small picture, any text stated in a content (but its language).
- The name, maker and date in a colour profile: a screen's own often bears its owner's name. The same bare profile as for photos.
- A picture written into a content could be held to end inside its own data, and its bytes then be blanked. Looked at more closely.

**Word, Excel, PowerPoint, OpenDocument**
- The preview picture (writer's open point) goes, with its relationship or its line in the manifest. So do signatures (certificates name the signer), OpenDocument's earlier versions, the sensitivity label, and a mail merge with its recipients.
- Links to files on somebody's computer: the address becomes `x`, so the file still opens. Word's field codes with a path are emptied; their shown result stays.
- Excel: paths and commands of data connections, and members' own views of a shared workbook, which Excel calls by their names.
- Word's and LibreOffice's numbers of sittings (rsid) and Word's document ids, by which two papers of one hand are matched.
- The file name or path that a program itself gives a picture. Descriptions somebody wrote stay.
- Word filled title boxes from the properties when opened; with these empty, a cover page would have lost its title. The tie is cut, the words stay.

**Web page:** what its scripts hold, and its hidden fields (a page saved while signed in says there who is), and addresses on a computer. Tradeoff: a page that only its scripts draw shows nothing in the copy.

**Told to the member (asked by Arch):** one new sentence, `screen.case.cleaned-without`, on the case's documents and where a docket entry is signed: title, signature, bookmarks and descriptions are gone. Notice written: notices/descriptions.md.

## Left open, not small
- Names of fonts, and what a font's own program says; kinds of a PDF's structure; Word's bookmarks, styles and content controls; names of Excel's sheets, defined names and connections; PowerPoint's tags. Something else in the file leads to each by its name, so each needs renaming everywhere at once. None is told to the member.
- Content that a page doesn't show but the file holds: layers that are off, white or cropped text, hidden sheets and rows, a pivot table's stored rows, values kept of another workbook. Not properties; the member isn't told.
- A web link that itself names somebody (`mailto:`, a personal share) stays, since links are to work.
- A TITLE or AUTHOR field in a Word header may be drawn empty once Word draws it anew.
- An office file isn't opened again after writing.

## The other side
- Nothing published changes: `carriageLapsed` is asked for a case in preparation and a docket entry before it is signed. A case in preparation that holds an older copy lapses and is prepared again with the new one.
- Nothing waits for ever: older rows get a due time once; one with a claim has its own; one out of use is told of when it is used again; a refusal from before is tried anew.
- The checker and the case document know a copy by its digest and its kind alone; neither changed.
- Judged from the code, not seen: that Word, Excel and PowerPoint open such a copy. Worth one look by hand: an Excel file with a link to another workbook (address `x`).

## Tests held against src
Changed: clean.test.ts (preview pictures, a page's small picture, the count of pictures), clean-support.ts (a picture's name). New cases: three in clean-unseen.test.ts. Read line by line; none was run.
