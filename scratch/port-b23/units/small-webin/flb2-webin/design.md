# How one file stands in another, by format, and what is told

"Told" = an item of `active`. `part` = the paragraph (or rows) it stands in or beside, and the element or key: `¶12 (embed)`.
One scanner (`src/files/`) goes over the characters of every text format; nothing is unpacked: at most 3,072 bytes are decoded, to see how a file begins.

## A web page (HTML living standard; RFC 2397; URL and Fetch standards)
| Way | Before | Now |
|---|---|---|
| `data:` address in any attribute: a/area href, iframe/frame/embed/script/img/source/video src, object data, link href, form action, button formaction, meta refresh, background, poster, ping, SVG href/xlink:href, data-* | not looked for | embedded-file, by the judgment below |
| the same in a style (attribute, element, `url()`, `@import`), a script's text or JSON, a comment, a template, a noscript, inside a srcdoc | not looked for | the same |
| the address written with character references, tabs or line breaks, `\/`, `\u003a` | - | the same |
| `srcdoc`: a page in an attribute, whose words are no text here | not looked for | embedded-file where it has words that show, or goes on past 4,096 characters |
| base64 or hex of a whole file with no address: a hidden field, a script's string, a data-* | not looked for | embedded-file where its first bytes are a file's |
| base64 whose first bytes say nothing (ASP.NET's view state, wasm, packed state) | - | beyond reach, said in the contract |
| a file a script puts together or decrypts, an address written by CSS escapes | - | beyond reach, said |
| `<script>` and handlers | not looked for | one `script-event`, so that "none" is not said of a page that can act |

## XML
| Way | Now |
|---|---|
| ODF flat: `office:binary-data` in `draw:object-ole`, `draw:object`, `draw:image`, `draw:fill-image`, fonts | embedded-file by its first bytes; unknown bytes there too; small pictures and fonts not |
| ODF flat: a whole `office:document` within `draw:object` | object; a chart or a formula is a drawing whose words are in the text |
| ODF flat: `ooo:module` | macros, not read |
| Word 2003 `w:binData` (`oledata.mso`, pictures), `w:ocx` `DATA:...;BASE64,` | embedded-file; `editdata.mso` macros |
| Flat OPC (`pkg:binaryData`): embeddings, media, `vbaProject.bin` | embedded-file; the last macros |
| Excel 2003 (SpreadsheetML) | saves no object; what is put in by hand is found as any base64 |
| any other schema's base64Binary or hexBinary (UBL, Atom, XDP, plist, court filing, InfoPath's attachment) | by its first bytes; of unknown kind and 16 KB or more: `unread`, so "not looked for" |
| SVG: `data:` in image, a, use, style; script | as a page |

## Plain text, Markdown, JSON (ipynb, HAR), delimited, iCalendar and vCard
`data:` address; bare base64 or hex by its first bytes; base64 of a text of 1,024 characters; unknown of 16 KB or more `unread`; uuencode, yEnc, BinHex, `begin-base64`, PGP message, PKCS7/CMS.

## Mail and joined files
| File | Before | Now |
|---|---|---|
| `.eml`, `.mht`, `.mhtml` (headers) | `email`, no reader | same; a folded `Content-Type:` multipart too |
| `.msg`, `.oft` | `legacy-office` | same |
| `.mbox`, Eudora's `.mbx`, MMDF, UW `*mbx*` | text, nothing told | text (its words stay read), `variant` `mbox`; each part that is a file or whose words are encoded told |
| `.emlx` | text, nothing told | the same, `variant` `emlx` |
| a multipart body without its head | text | text; its parts told as a mailbox's |
| `winmail.dat`, PST | no text: undetermined, not read | same |

Why mailboxes stay text: they are read and searched today, and calling them `email` would take their words away (x48v7a).

## Which are told, by first bytes, then declared type
| First bytes / type | Told |
|---|---|
| a file's (PDF, ZIP and office, compound, RTF, archive, page, XML, mail, TIFF, database) whatever is declared | always |
| a picture of points | not under 4,096 bytes, nor with a side under 500 points: no page can be read there. Else told |
| SVG, a metafile, sound, film | from 16,384 bytes |
| a font; a page's own style, script, wasm, manifest, source map | never |
| any other declared type with something in it | always |

## Office packages
`data:` in a link's or an outside reference's address, and an ODS or ODP object written in its content part itself: told now. An `altChunk` is a link by hash and `part-not-opened` already.

## Added in finishing
- What stands within a file that is told is told with it: an address's end ends the search in it. Without that a file of nothing but `data:,` cost the square of its size.
- XML: a script written at an event of a drawing (`onload`) is a `script-event` too, by a list of the events, since another schema's attribute may begin with "on".
