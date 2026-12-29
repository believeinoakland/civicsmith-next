# How a PDF can hold another file (ISO 32000-1 and -2), and whether readPdf tells it

"list" is /Names /EmbeddedFiles. "link" is intra (or undetermined with why), source null unless said.

| Way | Today | Mended |
|---|---|---|
| list, portfolio (/Collection), encrypted payload of an unencrypted wrapper (both in the list) | link, embedded-file at Names | as is |
| FileAttachment annotation, on a page | link with the page, embedded-file at FS | as is |
| the same, on no page's /Annots | embedded-file only | link too |
| /AF of the catalog, page, annotation, XObject, structure element, DPart, marked content's /Properties | nothing | link, embedded-file at EF of the object with the specification |
| /F of an action: GoToR, GoToE, Launch, SubmitForm, ImportData, Thread, Rendition | the action (unsupported-action, launch) | the file too |
| rich media /Assets | rich-media | the file too |
| Movie /F, media clip /D, screen, renditions, slideshow /Resources, /F of any stream, /Ref of a form | nothing | the file too |
| /EF with streams beside the first (UF, DOS, Mac, Unix) | the first alone | each distinct stream |
| /RF related files | nothing | each, at RF |
| a specification no other object names | nothing | the file, as "every object is examined" promises |
| a stream /Type /EmbeddedFile that nothing names | nothing | link, embedded-file at Type |
| the same, or a specification, replaced by a later saving | nothing | told at the object's number |
| /EF whose stream isn't there | told in list and annotation | told elsewhere too |
| before %PDF- | nothing | joined-bytes at %PDF- |
| after an end (%%EOF), the last or before a later saving; a second PDF | nothing | joined-bytes at %%EOF |
| objects not opened: undecodable object stream, over a bound, encrypted | unread | as is |
| nested deeper than the walk (256) | nothing | unread over-bound, note links-unread |
| XFA packet with files in base64 | xfa | said in the contract |
| /PieceInfo private data, metadata, signature bytes, scripts' own strings, comments, bytes between two objects of one saving, an untyped stream that nothing names, an object stream replaced since, content appended within a stream after its data | nothing | named in the contract |
| pictures, fonts, profiles, sounds, 3D models | parts of a page, no file | named in the contract |

Script of a 3D stream (/OnInstantiate) isn't told as javascript: mended beside it.

New value: ActiveItem kind joined-bytes. It passes by type through found/reading (ReadActive) and intake/text (kind: string).
"unread" would have passed too, but makes intake/file-safety grade each PDF with a stray byte unread.
