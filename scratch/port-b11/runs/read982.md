# Blind read of pull request 982 (branch claude/sm-b5-pdfjoin)

Main (git archive of origin/main) against the branch, `structureOf` on the same bytes: 1,388 PDFs (pdf.js's tests, pypdf,
pikepdf, pdfminer, the repository's fixtures, ones made here), about 630 compound files and 600 or so OOXML/ODF files
(Apache POI's tests, python-docx, python-pptx, oletools ...), and about 90 made here. Scripts and samples:
p18/read982/. "Run" = seen by a run, "read" = from the code alone.
What a mistake costs: a file is graded high (`structure_unread`) and the structure note says flagged. Use is not
refused by it: `judge.ts` holds a file for holds, verdicts and encryption, not for this. No content is lost (read).

## Must be mended

M1. A compound file (.doc, .xls) with one line feed after its last sector is graded high. Run.
  intake/file-safety/src/covered.ts, end of isCompoundCovered (`bytes.some((byte) => byte !== 0)`).
  Real files: 5 of the 8 .doc/.xls in POI's tests that are named for the web site they came from (Upper Austria's
  government, kwsymphony.ca, apsme.org.ar, aida-tour, orthodox.cn) end so, byte 0x0a, and all 5 went from checked to
  `joined-bytes`. Whether the site or the crawl added it isn't known. CR LF and spaces do the same (made here).
  The PDF side passes white space, so the two disagree.
  Mend: let white space (9, 10, 12, 13, 32) pass there as zeros do.

M2. An OOXML file with a line feed after its end is graded high (`eocd-not-found`), and main took it as checked. Run
  (nl.docx, made here; no real sample changed so).
  covered.ts unaccountedIn: listArchive wants the end record to reach the last byte; openDocument, which main relied on,
  does not. Mend: leave trailing white space and NULs out of the `source.size` given to listArchive in unaccountedIn.

M3. A PDF with a UTF-8 byte order mark before `%PDF-`, or one Ctrl-Z (0x1a) after `%%EOF`, is graded high. Run (made
  here; none among the real samples). A web script saved with a mark writes the first, old DOS and mainframe transfers
  the second. Neither can be a file. found/formats-pdf/src/document.ts (`joined.before`) and files.ts joinedIn.
  Mend: pass exactly EF BB BF before the signature and a 1A after an end; the contract's "white space apart" says so too.
  This is the weakest of the three as a "must": it rests on what programs are known to do, not on a sample.

## Not must: for a decision, or small

N1. A Word file whose last sector is free and holds remnants is graded high. Run, one real file (oletools,
  embedded-simple-2007.doc, already high for its embedded object); 1 of about 630. The head of isCompoundCovered says
  that Word leaves such "among the others"; it leaves them at the end too. Told apart from a joined file only by size.
N2. A compound file whose writer leaves the table's own sectors marked free, with the table last, is graded high. Run on
  a file made here from a real one (table-last-unmarked.xls); none of the samples is so. I recall that Perl's
  Spreadsheet::WriteExcel and PHP's PEAR writer, common behind older agency reports, write this way. NOT verified: the
  command that would have fetched and run them was refused by the permission check, and I went no other way round.
  Mend, cheap whether or not they do: count the sectors in `table` (and the lists') as used.
N3. High now, by what the change promises, and each may come from an ordinary server or printer: HTTP or mail headers or
  PJL before `%PDF-`; PJL, an HTML comment, a MIME boundary, or a comment past 255 bytes after `%%EOF`. Run, made here.
  None of about 1,300 real PDFs had one: 3 changed, issue6069 (junk put there on purpose), scan-bad (damaged on
  purpose) and issue9713 (a real one: a second `%PDF-1.5` follows the first's end, so truly two joined).
N4. A NUL in a text past what detectFormat reads: a late NUL in a CSV cell, in mail or between messages of a mailbox is
  now `nul-in-text`. Run. Main already called the same NUL near the start `format_unchecked`, so it is consistent; but
  ggtd9f says plain text that the team fetched is judged by its source alone, so the reason ("no text holds one")
  should stand in the description. A NUL then a line feed at the very end is high too: white space could pass (read).
N5. A .docx rewritten by a program that appends the new part and leaves the old one's bytes is high. Run
  (replaced-member.docx, python zipfile). That is "between its parts", as promised.

## Does something joined still pass?

The plain ways are closed. Run, each checked on main and high now: a program or a ZIP before, after and far after a PDF;
after .xls; in a .docx's hollow; after XML, JSON, text and mail. RTF was high already.
Ways left, all of which main passes too, so none is worse:
P1. PDF, after `%%EOF`: a `trailer <<...>>` whose string holds the bytes, `startxref` with any number of digits, an `xref`
  of any length, many comments of up to 255 bytes. Run. The bytes stand in PDF syntax.
P2. PDF, between the signature and the first object: `%PDF-1.4`, 800 raw bytes, then objects, is checked. Run. The
  contract names "bytes between two objects", not these; say it there, or note it with that one.
P3. Compound file: one entry of the table marked used for a sector near the joined end hides all before it. Run (onemarked.xls: 32 KB joined, checked).
  A table that names a sector which isn't there does not pass (run).

## The bound and the marking

Nothing lost. `readActive` answers the same, item for item, on all 1,388 PDFs (265 with something active or unread), and
on 66 made here: 22 ways to hold an act or a file (names by reference and by two, #-escapes, nested arrays, /RF, a list
node without /EF, a value nested too deep), each in the file, in an object stream and replaced. Run.
`soughtAt` against walkActive, specsIn and isEmbedded, key by key: complete (read).
No real PDF became `over-bound`. The bound falls only where object streams open into over 16 times the file. Run.
Hostile files, up to 60 KB opening into some 30 MB, `readActive` alone: main 9 to 18 s, the branch 0.002 to 2.9 s. The
open itself, which this change bounds no further, took 4 to 5 s for them. Times are of a busy machine.
A 300 MB CSV is now read whole, in 300 reads and under a second of processor time beside the storage. Run. Not a fault.

## The description's decisions (pr.md, read after the above)

- "Joined counts as not looked through, whatever it is; a stray word makes a PDF high": sound under 1qw1cd, and rare in
  the samples (N3). It goes too far for a mark or a Ctrl-Z (M3).
- "Zeros after a text or a compound file are filling": right, but white space must be filling too (M1, M2).
- "Only what stands after the last used sector counts, since ordinary files have remnants among the others": the reason
  holds, but they stand after it too, though seldom (N1). The sentence should say so.
- The search for a ZIP's end kept after `joined-bytes`; a ZIP's comment; the bound at 16 times: sound, and the bound
  agrees with what I ran.
- The table's row for .doc and .xls ("anything but zeros") changes with M1. The NUL row lacks its ground against ggtd9f's
  "plain text ... judged by its source alone" (N4).
- "ActiveItem -> none" holds; M3 would change its words "white space apart".
