# `intake/file-safety`, second round: report

23 December 2026, branch `claude/s-file-safety2`. It carries out what the discussion session found when it read `file-safety-port.md`.

## Done
1. **A web page the team's copy fetched is judged by its source alone** (`ggtd9f`), so it is low with a script or something from another host in it, if nothing else makes it high. The look at a page is noted as a page's (`StructureState` gains `page`), and `src/grade.ts` leaves `active_content` out for one that was fetched. A page that anyone brought in is still high, with the script named.
2. **Every picture is judged so too**, a GIF and a WebP as a PNG and a JPEG were.
3. **The structure of rich text and of mail is checked,** by `src/rtf.ts` and `src/mail.ts`. Each takes a file in pieces cut anywhere, so its size doesn't matter; nothing is decoded, opened or run. One not read whole reads `structure_unread` and stays high.
4. **The text for harvest map §6** in `file-safety-port.md` is corrected by all six points. `n8zqgv` is folded (`cgetv2fqr`, `docs/canon-index/population/rulings/fold-375-file-safety.json`); map 14 was run again and agrees. The fold was made on the coordinator's word under items 208 and 243, not on a ruling of Bob's.
5. **`ten` fleet members:** nothing was left to change. The one place, `contract.ts` at `objectForUse`, already said nine.

## Contract
No type or signature changed. Doc comments did:

| Item | Now says |
|---|---|
| `ThreatReason` (`active_content`) | it is no reason for a web page the team's Civicsmith fetched |
| `ThreatGrade` | `active` is everything found that could act, among the reasons or not |
| `ActivePart` | an embedded file includes a mail message's attachment |
| `verdictNotes` | a document that arrives after a finding is told at the next firing or request, and may be in use until then; it said "at once", which was wrong |
| `MONTHLY_BUDGET` | which calls aren't counted, that a paid plan can be overrun, and that the screen says so |
| `startFileSafety` | the weekly scans may fall behind without limit |

No other package uses any of these.

## Tests
130 pass: 115 in workerd, 7 in Node and 8 for the files. The type-check and `biome check` are clean. Three cases are new (web pages, rich text, mail) and one is longer (what is low). The new case on pages took over the page rows of "what in a file could act": they are uploaded there, since a fetched page is now low, so each still proves that its script or address is found. The row that had an RTF high as `format_unchecked` is gone, being overturned.

Old tests: the one on RTF and mail in `r56-structure` is kept, all four of its files proved here. No other old test bears on this change.

## Notices taken
`nbzg23ymb` (`ggtd9f`) is point 1. `nd9dr6xc9` (`n8zqgv`) is this unit's own fold; the code already did it. `nak8jph6q` (`expungeDocument`), `n11bnzke3` (`RefusedWhy`) and `nccjef21g` (`createRecord`) ask nothing of this code. All five are to be closed with this pull request.

## Decided here, each with its tradeoff
1. **Every kind of picture, not GIF and WebP alone:** TIFF, HEIC, AVIF, BMP, JPEG 2000 and icons too, since `ggtd9f` says "an image" and the old code did so. *Against:* nothing here can read them, so a damaged one isn't noticed. An SVG is XML, which can hold a script, so it is still looked into, as before.
2. **The two readers are in this package, beside `markup.ts`,** and `found/formats` is unchanged: only file safety asks what could act, and neither format is read there. *Against:* if either is ever read as text, some of this is written twice.
3. **More is found than the old code found,** in what it looked for:
   - *Rich text:* every control word of an object; a field by its name, spelled across groups or over a line end; `DATABASE`, `IMPORT`, `INCLUDE`, `RD` and `EMBED` fields; a next file or a subdocument. A field that hides its name counts as reaching outside.
   - *Mail:* folded headers, comments and split file names; a message within a message; files set among the words (`begin 644`); a part kept elsewhere.
   - *Against:* a few harmless files are high.
4. **What isn't read whole is high:** rich text cut short, with something after its end or a NUL in it, and mail whose parts are themselves encoded or whose headers pass 1 MiB. The old code called these low. *Against:* some sloppy but sound files are high.
5. **A mail's own HTML words aren't looked into for scripts,** as in the old code and as a web page is judged by its source. *Against:* one that shows a picture from another host is low, and a mail program may fetch it.
6. **An attachment of any kind makes a mail high,** a picture or a signature file too, as in the old code. *Against:* most signed mail is high.
7. **An Outlook message (`.msg`) is still high as unchecked:** it is a compound file, which the old code didn't read either.

A structure already noted isn't looked at again, so a file noted before this change keeps its old grade. No team's copy exists yet, so nothing was done about it.

## Questions
None.

## Left for others
- **The edge:** the screen that asks for a tool's monthly budget says that tests, lists and hourly figures aren't counted, so a budget set at a paid plan's limit can overrun it.
- **The packages that cite `n8zqgv`** get a notice of its new paragraph. It speaks of captured files alone, so it asks nothing of them.
- **The coordinator:** place the text for §6, and close the five notices with the pull request.

## Fixes

23 December 2026, after the blind verification (`s-file-safety2-verify.md`). All twelve findings were real and are fixed; none is rejected. Each has a test, but for V12, which is a comment's form.

- **V1, fixed:** `opensMail` (`found/formats`) asks for three different usual headers, one of them mail's alone, in all of the first headers, however folded; or for a `Content-Type` in parts. A memorandum is still text. A mailbox stays a text to every reader, and file safety alone looks through its messages.
- **V2, fixed:** `opensRtf` passes over a byte order mark and any white space in the first 64 KiB, and asks for `{\rt`.
- **V3, fixed:** every line after a message's first headers is read as words too, wherever it seems to stand.
- **V4, fixed:** quotes are read before comments, and a file name is looked for in the header as given too.
- **V5, fixed:** in a field's name, any control but those of how letters look, and any start that is no letter, counts as hiding it. A formula (`=`) does not.
- **V6, fixed:** a drawn shape's picture named by an address, or linked by its flags, and a mail merge's source are outside references. A picture put in from a drive is not.
- **V7, fixed:** a picture of any kind, a JPEG and a PNG too, is noted `not_scanned`, with its kind as the limit. Its grade is as before; a deeper check of one ends `incomplete`, never clean.
- **V8, fixed by looking:** decision 5 above is overturned. A mail's words are read as a page's where any part is HTML, out of quoted-printable and base64 too, and a file set among them is found in both. Another way of writing them is `structure_unread`. A calendar counts as a file. The text for harvest map §6 is corrected.
- **V9, fixed:** a table claimed from its declared type is asked again without that type; bytes that are no text are `format_unchecked`. `found/formats` is unchanged there, since its reader of tables states the cells it cannot read.
- **V10, fixed:** a control or a symbol after the end counts as something after it.
- **V11, fixed:** each behavior named has a test.
- **V12, fixed:** wrapped again.

**Contract:** no type, signature or promise changed; `verdictNotes`' comment is wrapped again.

**Tradeoffs:**
- A mail whose HTML shows a picture from another host is high, as most newsletters are: `ggtd9f` judges a page by its source alone, not a mail.
- A mail told by fewer headers than before has no reader in `found/formats`, so its words are no longer read as a plain text's, as for every mail told before.
- A mail made of a line for every letter takes about 0.4 seconds a megabyte to look at; any usual one takes about 0.04.

## Landing (23 December 2026)
`main` was merged in with no conflict, and the whole tree type-checks. `main` had changed neither `intake/file-safety` nor `found/formats`, so no test was run again; `ci` runs them. No change listed for another package could be made here: the screen that asks for a budget isn't built.

**Notices:** the five above were closed already. Four newer ones were read and are closed with this pull request, none asking anything of this code: `ng17em4mq` (`deleteFile`, which now takes imported files too; only derived ones are deleted here), `nr0g2v9jw` (`RECORD_PACKAGE`, words on an export), `ntygbbkfk` (`Receipt`, whose `source` may now be a giver not carried; only its fetch and hops are read here) and `nbg23gx9m` (`y830vm`, which gained the web search engine; the tools' part is unchanged).

Nothing here is Bob's to answer, and nothing here speaks of credit, so item 368 doesn't bear on it.

## Text for harvest map §6
It is the last section of `file-safety-port.md`, which this branch corrected; one item covers both rounds.
