# Blind reading of 971 (770fcd494), found/formats

Probes and the mends tried together: `read971b.files/` (`mend.diff`, applied to a copy outside the repository; there
`text`, `html` and `rows-delimited` tests pass, 80 of 80, but for the last addition (6), run against `text` and `html`).
All paths are under packages/found/formats/src. All findings are of code new against main.

## Must be mended before it lands

1. **A small file hangs the reader.** files/kinds.ts:183 `DRAWING`: `<!--[\s\S]*?-->` inside a repeated group goes back
   over every way to join the comments. A stretch (base64 or `data:`) of an XML with n comments before its root that is no
   `svg` costs twice as much for each comment. Run, end to end through `structure()`: 20 comments 0.2 s, 22 0.8 s, 24 3.1 s;
   so 40 is about two days. Anyone outside can send a page of 1 KB that never ends its reading; an honest XML with a long
   head of short comments does it too, rarely. main: nothing decoded, no such cost.
   Mend, holds (300 comments 0 ms): `<!--(?:(?!-->)[\s\S])*-->`.

2. **Whole files in base64 whose `+` or `/` a program wrote by number are told as none.** files/scan.ts:44 `RUN`, :98
   `DIGITS`. The digits end at each `+`, so every piece is under every bound. Run, a PDF of 40 KB, 40 different ones each:
   - JSON with `\u002B` (what .NET's System.Text.Json writes by default for `+` in a string): 40 of 40 say none;
   - a page's attribute or text with `&#x2B;` (what ASP.NET Razor writes) or `&#43;`: 40 of 40 say none; XML with `&#43;` too;
   - `&#x2F;`, `\u002f` (other template engines and JSON writers): none.
   In a `data:` address the same is read right. Broken: the contract's "base64 ... as office programs, databases and others
   write a file", and "no file inside" is said. Likely: these are defaults of common programs, and whoever takes the value
   back gets the file whole. (That .NET writes so is from knowledge, not run here.)
   Mend, holds (0 of 40 silent, told as `embedded-file`): both patterns and `digitsOf` take
   `\\{1,3}(?:/|u002[bf])` and `&#(?:x2[bf]|4[37]);` for a digit.

3. **Wrapped base64 in JSON is told by luck or not at all.** files/scan.ts:103 `BREAK`, :141 `n < before`.
   - PHP's `json_encode` of `chunk_split(base64_encode(...))` writes `\/`: the backslashes are counted in a line's length,
     so equal lines look unequal and the stretch ends. Run: 18 of 40 PDFs of 40 KB say none.
   - line ends as `\\r\\n` (JSON kept as a string in JSON: queues, web hooks, logs), `\u000a`, `&#x0A;`: none.
   Mend, holds: count digits and not characters; `\\{1,3}(?:[nrt]|u000[ad])` and `x0?[ad]` in `BREAK` and `LINE_ENDS`.

4. **A list of ordinary amounts is told as a file.** files/scan.ts:668 `list`, with kinds.ts's 768 "words that nothing
   declares". A JSON or a text with 768 and more whole numbers between 32 and 126 is taken for words, since each is a
   letter's number. Run: 1,000 heart rates, 1,000 marks of 40 to 100, 800 temperatures in Fahrenheit: each `embedded-file`;
   7,000 points of a chart in a page's script too. 6,200 daily temperatures of -5 to 35: `unread`. Broken: "ordinary data
   ask nobody anything". Likely: open data and pages with charts are full of these.
   Mend, holds: judge a list only if its first bytes are known, or it is text with a sentence in it (`hasSentence`), or it
   has more than 128 different values. A PDF's list of bytes is told as before.

5. **A file in pieces that each break off is silent, though the first piece says what it is.** files/scan.ts:513 `run`.
   A first piece known to be a PDF, a ZIP or an office file but under 256 bytes is dropped, whatever follows. Run, silent
   for a PDF of 40 KB: a JSON array of its lines; Python's strings one under another with no sign between (as wxPython's
   img2py and formatters write); `s = s & "..."` of VBA; a page that shows each line in a `td`, `span`, `p` or `div` (a
   file in GitHub's saved page, an Outlook letter); lines with a blank line between, under a `Content-Transfer-Encoding`
   too; lines after `;`, `--`, `%` or a log's time; a delimited file with one line a row; lines of 76 and 75 by turns;
   `+` turned to a space. The contract states "in pieces shorter than these", so it is told in the contract but nobody
   who gets the answer is told: 8ghvb1 wants `unread`.
   Mend, holds for every case above, six lines: where `is.known && is.from === LEAST && size < LEAST` and 40 digits more
   stand within 512 characters after it, `tellAt("unread", start)`. No other ordinary text of the probes changed by it.

## Should be mended, weightier first

6. **Bytes in a program's string.** scan.ts `NEXT_PLAIN` stops at a space, `<`, `>`, `{`, `"`. A PDF as Python prints it
   (`b'%PDF-1.7\n%\xe2...'`, usual in logs), or a JavaScript string with `\u0000`, after the first 1,024 characters of the text: none.
   The contract promises `\x25`. Where digits begin with a backslash, going on over what prints and `\n`, `\0`, `\\` ends
   it in `unread` (tried, holds). Octal `\045` (C, PostgreSQL's older `bytea`), quoted-printable outside a letter's body
   and raw bytes as Latin letters in a JSON string stay silent: rarer.
7. **A git patch with a binary file** (`GIT binary patch`, `literal 40000`): none, and `git apply` gives the file whole.
   A patch is an ordinary thing to send. Mend, holds: that line as a mark in `PACKED`, told from 256 by its number.
   Of the same kind and not named by the contract: ascii85 (`<~`), and dumps of `xxd`, `hexdump -C` and `od`
   (`xxd -r` gives the file back): all silent (`od` run; the others read), as `.reg`'s `hex:25,50,`. Less likely; a line
   in the contract at the least.
8. **Quadratic on a hostile page.** kinds.ts:175 `showsWords`: `<!--[\s\S]*?-->` and `<style ...` with no end. Run: 5 MB
   of `srcdoc="<!--<!--..."` 42 s, `<style` 23 s, `data:text/html,` 43 s; so 50 MB is seven minutes. Mend, holds (0.2 to
   0.5 s): `(?:-->|$)` and `(?:<\/\1\s*>|$)`, as a browser reads it.
9. **Lists of sums cost many times more.** scan.ts:513: each stretch of 40 digits is decoded three ways and judged. Run:
   50 MB of `sha256sum`'s lines 34 s of processor against 1.2 s on main; 8 MB of CSV 3.1 s against 0.34, JSON 3.0 against
   0.22. All in one `structure()` call. Prose, XML, numbers: 3 times main's (3.3 s against 1.1). Memory as main's within half.
   Mend, holds for CSV and JSON (0.7 s): return at once where a stretch is under 256 bytes, nothing led to it, no head
   speaks of it and `beginsFile` is false. `sha256sum`'s own lines stay slow, since a file's name before the digits is
   taken for a first short line (`led`).

## Slight

10. `unread` for lists of names of one length of 40 and more with both cases and a digit (3,000 paths, or
    `Some_Long_Identifier_..._100001`): scan.ts `isMixed` adds the lines up. And a genome on one line from 8,192 letters,
    a line of 10,000 dashes, 20,000 digits of a number. Rare; `unread` is no lie.
11. A wrapped file of 300 KB that nothing tells, under a `Content-Transfer-Encoding`, is told two to four times in
    8 to 11 of 12 cases, as is a large percent-encoded address (its rest again as `unread`). Asks more than needed, silent never.

## Held

Every mark at the borders of 131,072, 262,144 and 393,216 characters, small and 300 KB, in html, text, xml and part of json: always told.
200,000 pictures and then a PDF: `unread` after them; 199,999: told. base64url, base32, UTF-16, hex, JSON in an attribute,
a mailbox: told. 1,400 files of installed packages and the system (md, js, json, xml, maps, txt): none told. PEM, SSH
keys, JWT, hashes in lines, FASTA in lines, an Excel sheet as XML, long URLs: none. Twenty-five other hostile inputs of
5 MB: under 3 s each.

## The description and the unit's page, read after the findings

12. **"In time that grows with the text's size alone" is not so**, by 1 (doubling for each comment) and 8. "No known fault"
    falls with them. Mend with the code, or not say it.
13. **Decision (2) doesn't name the amounts of 4**, which are no key and no packed state, and which `embedded-file` calls a
    file outright. By the unit's page an `unread` makes the whole document wait for a member, so 10 costs a look each.
14. **"Left open: a file in pieces shorter than the bounds"** is a limit in the contract's comment only. The answer to
    whoever asks is `[]`, looked for, and by the page's own advice for 965 (drop the line for `xml`, go by `lookedFor`) such
    a document then goes out unasked, where on main an XML waited. So 2, 3 and 5 are worse once 965 takes this in: an
    XML file with `&#43;` in its base64 goes from asked to not asked. By 8ghvb1 it stands only for pieces that give no sign; those of 5 do.
15. Hexadecimal lines as wide as a sum (64 or 128 digits) of a file that nothing knows are silent, by the contract's own
    words (run, 40 KB at 64). It can't be told from a list of sums; to ask at each such list would break the other promise. Stands.
Decisions (1), (3), (4), (5), (6) and the note on 951: nothing against them in the contracts. (5) agrees with 11.

**The notice**: the forms it names (a file at a page's `data:` address in link, frame, object or embed; OpenDocument's flat
form, Word's and Excel's of 2003; `html` and `xml` said to be looked for) are met, by the tests and the probes. The wider rule, that "none"
is earned, isn't, until 2, 3 and 5 are mended.
