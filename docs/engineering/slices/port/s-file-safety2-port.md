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
