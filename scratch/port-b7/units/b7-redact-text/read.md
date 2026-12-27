# Blind reading of 1070 (diff, contracts, notices; before the description)
1. middle: base64 behind a path or an id (`/u/TWFy…`, `u_TWFy…`, a cell `/x/…`) isn't decoded: `/`, `-`, `_` are digits too, so the run is out of step. Name stays, copy given. MEND.
2. middle: a value without quotes emptied to `href=` takes the next attribute for its value; the copy is refused still_hidden (a common page can't be published). MEND: the attribute goes / `""`.
3. middle: `</scripture>` ends a script, nested <template>s end otherwise than found/formats reads them: copy_differs refusal. MEND.
4. low: `<meta charset name=author content=…>` keeps the author. MEND.
5. low: `data:x,…` (type not of two parts) stays. MEND.
6. low: what stands in a tag past a `>` in an unquoted value isn't gone through. MEND.
7. low: XML: a name parted by a comment, or by a tag/PI with `>` in it, stays. MEND by the scanned text.
8. low: `=20` alone without the word quoted-printable; `%u0020`. MEND.
9. low: punycode, letters turned round by direction marks, ruby between: say so in the contract.
10. middle: findPlaces quadratic on `<!--<!--…` (1.2 MB > 100 s; on main too). MEND.
11. middle: the member is told "files attached to it" where a web page's own pictures are left out. MEND words (edge/words, slice/case-document). A picture whose address is left out for its long digits is told as program data. MEND.
12. images: `--!>` ends a comment in a browser, here all to the next `-->` or the end goes: words shown lost. `<xml>` never closed takes the rest of the page, and is quadratic. MEND.
13. HIGH (on main too): every XML whose declaration names its encoding other than exactly `UTF-8` (`utf-8`, `iso-8859-1`) is refused copy_differs: the copy's own declaration is compared with the original's. MENDED.
All of 1-13 mended but 9 (told in the contract).
Files on disk gone through: 446 pages, tables: as on main but what goes.
