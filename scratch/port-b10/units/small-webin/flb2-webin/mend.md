# The mend of 971 after the blind read (runs/read971.md)

Common mistake: "none" was what was left when no known case fitted. Now one pass (scan.ts) meets every mark in any place, measures the
stretch behind it, and one table (kinds.ts) says by first bytes, then declared type, from how many bytes it is told and as what.

| Bound | What |
|---|---|
| 256 bytes | a file known by its first bytes (PDF, ZIP, compound, RTF, TIFF, archive); uuencode, yEnc, BinHex, encrypted message; words of a page within a page |
| 768 / 6,144 in a page | words with no declared type |
| 1,024 | what an address declares as another type; gzip (6,144 where a page has it with no type) |
| 6,144 | what nothing tells: `unread`; JSON |
| 16,384 | drawing by lines, sound, film, captions; a key or certificate's block |
| never | a font, wasm, source map, style, script, ASP.NET state: each by a checked header or its text |
Whatever is text, encoded, and isn't told is itself gone over (one level in, each smaller than the last).

| # | True | Mend at the cause | Its like |
|---|---|---|---|
| 1a Latin-1 | yes | words are judged in windows-1252 too | declared types, hex, byte lists: same judge |
| 1b transfer encoding | yes | the header is a mark in every format; the digits behind it are told from 96 bytes; unknown names of an encoding are encodings | quoted `> `, JSON's `\n`, joined strings in a run; letters.ts the same rule |
| 1c begin | yes | after `>`, a quote, `\n`, white space; data lines are read and counted | yEnc, BinHex, PGP |
| 1d byte array | yes | a list of byte values is a mark (decimal, 0x, pairs, `{"0":37}`) | percent, `\x`, `\u00`, numeric references; base32 |
| 1e page | yes | same table for a page: `unread` from 6,144 | contract's "passed over" list |
| 2 srcdoc | yes | the name may follow a quote or a slash; `.srcdoc =` too | HANDLER had it; tags' attributes are not otherwise read by name |
| 3 hex | yes | `0x`, `x` dropped before judging; size of hex is half; lines of xxd -p are one stretch, sums' widths are a list | |
| 4 cost | yes | binary search for the place; the comma of many addresses looked for once; at most 200,000 told, then one `unread` | the re-reading for each 50,000 |
| 5 asked without need | yes | the table | a README with a MIME example is no letter's body; a declared font or map |
| 6 fonts, sounds | yes | headers checked, else `unread` | wasm, ID3, RIFF, ftyp, ViewState |
| 7 the slice | yes, there | the unit's page: 965 must count `lookedFor` false as "may hold" | |

Found while mending: a page's settings (JSON) and percent-written settings asked of real pages (3 of 130), so in a page they are told only where a
sentence stands in them. In html/names.ts the names `role`, `class`, `id`, `aria-modal` and `href` are still looked for only after white space, for
telling what is furniture; a link's own address isn't (hrefOf reads each attribute). Left: a mend moves paragraph numbers, which imported addresses use.
