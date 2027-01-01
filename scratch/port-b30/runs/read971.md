# Blind read of 971 at 11741b91b (found/formats). "run" = seen in a throwaway test, "read" = from the code.
Paths under packages/found/formats/src. All concern `active` as given by structure(). On main a web page gave `null` and the others `[]`.

## 1. A mark is seen, the bytes can't be told, and the answer is still an empty list
Principle broken: 8ghvb1; the notice ("say it was looked for" only where it was).
a. files/scan.ts `run()` (the last branch) and kinds.ts `judged` with no declared type: base64 of a text in Windows-1252 is
   not UTF-8, so it is "unknown", and unknown under 16,384 bytes is dropped. `{"name":"s.txt","content":"<b64>"}` and
   `<file name="s.txt">` / `<Attachment name=...>` with 11 to 12 KB of a standard's text holding one "§" or "é": `active: []`,
   `unread: []`. The same text in UTF-8 or UTF-16 is told. Run. On main: also `[]` for JSON and XML.
   The contract discloses the 16,384 line for "no kind known"; a Latin-1 text is a kind that could be known.
   Mend: try windows-1252 too (all printable but line ends/tabs) => "text"; and/or give `unread` from 1,024 digits when mixed.
b. letters.ts is used only where the text opens as a mailbox or has a boundary with a part's head in the FIRST window (text/index.ts,
   `opensParts(view.head)`). Otherwise `Content-Transfer-Encoding: base64` is passed in silence: a pasted head with no
   boundary ("Hello:\n\nContent-Type: application/x-y; name=s.enc\nContent-Transfer-Encoding: base64", 6,000 bytes) => `[]`;
   the same quoted with "> " => `[]`; in a JSON string => `[]`; a boundary 3 MB into the text => `[]` (told at 1 MB). Run. As main.
   In a mailbox, `Content-Transfer-Encoding: "base64"`, `(c) base64` and an unknown encoding are taken as no encoding: a
   short part of 160 bytes, and one of 11 KB in Latin-1, => `[]`. Run.
   Mend: a base64 run right behind a line `Content-Transfer-Encoding:` is an embedded-file/unread whatever its size,
   in scan.ts for every format.
c. scan.ts PACKED: `begin 644 name` counts only at a line's very start in raw text. `<pre>begin 644 a.pdf`, `> begin 644`,
   an XML element's first line, and `\nbegin 644` in a JSON string => `[]`. Run. As main (web page: main said not looked for,
   so this one is WORSE than main). Mend: allow `>`, `> `, `\\n`, `"` before it, still asking for a data line after it.
d. A JSON byte array (`{"type":"Buffer","data":[37,80,68,70,...]}`, how Node writes a file), 60 KB PDF => `[]`, no unread. Run.
   As main; the contract doesn't name it among what is passed over. The same as `new Uint8Array([37,80,...])` in a page.
   Mend: a run of, say, 256 numbers 0-255 parted by commas: judge its first bytes, else `unread`.
e. A web page with 3 MB of base64 of no known kind in an attribute, or 108 KB base64 of plain text in a hidden input or
   `atob()` => `[]` or only `script-event`. Run. Disclosed in the contract ("both are passed over"), but the ANSWER doesn't say so, and
   main said `null`, "not looked for". Mend: in a page tell base64 that decodes to words and isn't JSON from 16 KB on;
   leave the unknown (ViewState) but say it as `unread` or in `unread` of the structure.

## 2. srcdoc is known only after white space
scan.ts:41 `PAGE = "\\ssrcdoc..."`. `<iframe class="x"srcdoc="<h1>..45 KB of a standard..">` (what HTML minifiers write; every browser
takes it) and `<iframe/srcdoc="...">` => `[]`; nothing unread, and the reader reads no words of a srcdoc. Run. Worse than main (null).
HANDLER, four lines on, does allow `["'/]` before `on...`. Mend: `[\s"'/]srcdoc`.

## 3. Hex as databases write it: a PDF is not told
scan.ts RUN / `run()`: `0x25504446...` (mysqldump --hex-blob, SQL Server) and `\x2550...` (Postgres): `x` joins the run, so
`/^[0-9a-f]+$/` fails. A 7 KB PDF => `[]`; 60 KB => `unread`, not `embedded-file`; the same in quotes without `0x` is told. Text and
CSV. Run. As main. Mend: strip a leading `0x`/`x` before judging.

## 4. A mailing list's archive of old attachments costs minutes: quadratic in a batch
scan.ts:248 `tellAt` does `places.findLast` for each thing told, over up to a batch (262 KB) of paragraphs, one a line.
8 MB of `begin 644 aaaaa\n`: structure 47 s against 0.3 s for the units (what main's structure cost); 40 MB: 64 s to the
over-limit. 95% in findLast (profile). `data:;base64,...` 40 MB: 25 s. Run. New. No throw, no loop, memory flat (<600 MB).
Hostile only: ordinary 40 MB text 2.5 s against 1.0, web page 3.7 against 3.0. Mend: binary search, or a pointer that moves on.

## 5. Asked without need
a. kinds.ts `judged`: a declared type that is neither OWN nor SHOWN is "file" at any length, with nothing to show: an empty frame
   (`data:text/html;base64,<html></html>`), `data:application/json` of 27 bytes (a Lottie or a widget's setting), `data:text/vtt`,
   a cursor (`data:application/octet-stream`, 00 00 02 00), and a page or text that writes about addresses
   (`<code>data:text/html,%3Ch1%3EHello`, `data:application/pdf;base64,JVBERi0x...`). A member is asked for each. Run.
   Mend: ico's sibling cursor as a picture; text and JSON declared types from 1,024 bytes, an html one where it has words.
b. srcdoc with a `<title>` alone and no words is told (an ad's frame). `page()` strips tags but not the title. Run. Mend: strip it.
c. PACKED tells `-----BEGIN PGP MESSAGE-----` with no data after it, as a text on PGP quotes it. Run.
d. An SVG whose `<svg` stands after 1,024 characters (a licence comment) is a "file", though declared image/svg+xml. Run.
   Mend: where nothing but XML is known, go by the declared `image/`.
e. `H4sI...` (gzip) of 1 KB in a hidden input or a script's state is told as a file. Run.

## 6. A text that begins as a font or a sound does is no file
kinds.ts FONTS "true", "OTTO", "LP" at byte 34; MEDIA "ID3", "RIFF". A 34 KB `data:text/plain;base64` or bare base64 whose text opens
"true and correct copy of the standard" => `[]`. Run. New way of silence, rare. Mend: "true" and "LP" with a second mark
(true: a table count with 0 in byte 4; EOT: version at byte 8).

## 7. Seam, for slice/case-checks (read, on claude/sm-b4-docket, not in this change)
`holdsFiles` returns false for text, json, delimited and html where `lookedFor` is false, and `unread` isn't in FILES_WITHIN. So every `unread`
this change tells (60 KB unknown base64 in JSON, a hex PDF) asks nobody, and the file goes out. The mend is there:
an active part `unread` counts for these formats once this lands. The notice's "may ask whether it was looked for" should be "must".

## Held (run)
Capitals, entities (also every digit), breaks in `data`, false/missing/nonsense type, commas and long parameters, %-written, CSS escapes,
nested srcdoc, comment, template, noscript, SVG image/foreignObject, XML entity, Markdown, CSV, .ics, .emlx, folded heads, quoted-printable links, a file at 8.8 MB:
all told. Signatures, certificates, PGP keys, hashes, lock files, DNA lines, fonts, tracking pixels, source maps, ViewState: silent.
Pictures of a page in every element: stated `picture-unread`, but in `<template>`, which the contract doesn't name.

# After reading the description and the unit's page
- 7 is handled: the unit's page tells 965 to answer `true` where `lookedFor` is false, which an `unread` part causes. The branch of the
  slice does the opposite today, so 965 must take those lines before or with this. Not a fault of 971.
- Tradeoff "undeclared digits of no known kind in a web page are passed over" FAILS 8ghvb1 as it stands: `lookedFor` turns true for a page
  while the comment, and not the answer, says what was passed over. Main's `null` was honest (1e). The slice reads no comment.
- Tradeoff (2), unread from 16,384 bytes: holds for binary; fails for a Latin-1 text (1a) and where a mail's or an attribute's own word says
  "base64" (1b), since there something does declare it.
- Tradeoff (1), pictures from 500 by 500: holds; it means a saved news page with its photos asks a member, stated openly.
- "No known fault", "a letter's body ... are texts whose file is told": not where the encoding is quoted, or the boundary stands past
  the first window, or the head has no boundary (1b).
- (5) and the measured times: a 2 MB page of addresses holds; lines of `begin 644` do not (4).
