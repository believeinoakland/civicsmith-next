Five finished units in one, so that the packages they share are checked once: the black over an address in a PDF and a duty's hidden day (item 1224), a covered cell of a table (item 1226), photos that were public (item 1217), facts about people in a case's own words (unit `material-trait`, to Bob's items 1180 and 1185), and pull request 1284: a copy of any letter the team sent, and a duty's amounts under a leg (item 1246). The first four stand on item 1204, which is on main.

## Item 1224: a duty's hidden day, the black over words in a PDF, an old title

1. **A duty whose law ended out of the owner's sight** (notice `njgrz556e`, `xpbt1b`). Where the record gives an occurrence another day than the owner sees, or says that its law had ended before it was due, what the case reaches says that something is withheld, and the owner's own day is no longer passed off as the record's. It holds for the end of a law and for the date of an event alike. Test: a law's end that only one project's document states.
2. **The black over words found in a PDF** (notice `nam833n7m`, `vdyj3p`, `vkn739`).
   - The black goes along the line from what stays before the words to what stays after them, or to the page's edge, so it is the same whichever address stood there. It stops at each letter, picture, drawing, comment and field that stays.
   - A picture beneath the words loses the same stretch, and the copy then says "drawings" among what it leaves out, since something may have stood there that wasn't marked.
   - A line beneath the words, a box about them, or a colored ground goes with them where it ends as they do, or begins or ends among them, also where it begins at words before: it told the width as well. The copy then says "drawings" where such a thing reached past the words. A clip that ends as they do is written wider.
   - Which way the words' line runs is read from their letters, so that one figure alone, words turned upside down and a script written from the right are covered, and told of, on the right side.
   - An area that a member drew by hand is black exactly as drawn.
   - Copies of PDFs made before are made anew, and a prepared case that stated one lapses.
   - **Limit, now told:** where something stays close behind an address ("..., Oakland"), the gap itself shows how wide it was. The copy lists each such place (`followed`), by one rule without exceptions: a letter, or a drawing, a comment or a field no higher than a few lines, that begins less than about two letters' width behind the words, or behind a telephone number that is covered right after them. An address that nearly fills its table column is therefore listed too, sometimes needlessly. Each on a line that isn't level is listed as well, where the black is the higher the longer the address was. The member may mark a larger area there by hand, over the words after it too.
   - **Why not cover the whole line there:** it would hide the town, the ZIP code and the rest of the sentence, which stay visible by `vdyj3p`; moving them would alter the document. Where nothing stays behind the words, the whole line is covered already.
   - **Limit, not listed, said in the contract:** in a line set to the right, to the middle or to both edges the words before it can tell too, and so can a column or a box of several lines as wide as the longest of them. Telephone numbers aren't listed, since nearly every font sets all figures equally wide.
   - Nothing is built for lists of persons (items 1207 and 1216).
3. **An entry cited by its old title** (notice `n0x0z867a`): both places in `slice/publication`, and the renamed entries in what this pull request changes otherwise.

**Must act:** `ui/case` shows `followed`, which stands on no screen yet (docs/engineering/slices/port/owed/br-after-x.md).

## Item 1226: a covered cell of a table (notice `nam833n7m`, `vdyj3p`)

In a sheet, a table of separated values or a table of an office file, only the house number and street, or the telephone number, are taken out of a cell. The town, the ZIP code and whatever else the cell says stay, in the copy's file and in the text that goes with it. Before, the whole cell went.

1. One mark of fixed length stands for what went. Of an address over several cells of a row, each cell loses only what of the address it holds.
2. A workbook's cell goes whole, as before, where it holds a number, a date, a formula or what one gave, a heading its table names its column by, or words the format writes by codes. Where more went that way than was to be covered, the copy says so: a new reason, "whole cells of a sheet, and results of its formulas, that could tell what is covered", on the case's page and on the screens.
3. The copy is still proved by reading it back: each cut cell must say exactly what it said with marks in the gaps, and what was covered is looked for by itself in every other cell and hidden part. A copy in which another cell holds the same address is refused and says where.
4. A house number and a street that stand in two cells are looked for as one address: a street called Main refuses no copy that says "Main contractor". `redactFile` takes this as a new option, `together`.
5. **What a formula gave, and what stands beside the cells, by two short lists.** Before, `=LEFT(A2,6)` kept a piece of the street and `=LEN(A2)` its length. Nothing is followed to find that out: what isn't on a list goes, so the rule can be checked by reading it once.
   - A formula keeps its result only where it is made of numbers, texts, signs of reckoning and comparison, single cells, ranges with both ends written, and these functions: `SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`, `COUNTA`, `COUNTBLANK`, `PRODUCT`, `MEDIAN`, `ROUND`, `ROUNDUP`, `ROUNDDOWN`, `INT`, `TRUNC`, `ABS`, `SIGN`, `MOD`, `SQRT`, `POWER`, `IF`, `IFERROR`, `AND`, `OR`, `NOT`, `TRUE`, `FALSE`, `ISBLANK`, `ISERROR`, `ISNUMBER`, `ISTEXT`, `LEFT`, `RIGHT`, `MID`, `LEN`, `TRIM`, `UPPER`, `LOWER`, `PROPER`, `CONCATENATE`, `VALUE`, `DATE`, `YEAR`, `MONTH`, `DAY`; and where none of those cells is covered or lost its own result.
   - Of every other formula a mark stands for the result, and the formula stays, so that a program works it out again when it opens the copy.
   - A chart, and a shape that shows a cell, keep their figures and words only where all they are drawn from is such ranges with nothing covered and no lost result in them. Else a chart keeps its form and where it is drawn from, and loses its titles too.
   - Of the parts beside the cells only those of a known kind stay, and only where the workbook leads to them.
6. With these go a filter's values, and the row heights and column widths that a program had fitted to such cells.
7. Covered copies of workbooks (XLSX, ODS) made before are made anew, and a prepared case that stated one lapses, as with PDFs.

**Limit: which results are lost though they may tell nothing, once any cell of the workbook is covered.**
- Every total and count over a range with a covered cell in it, and whatever is worked out from it.
- Every formula with anything beside the list above, whatever it reads: a named cell or range, a look-up (`VLOOKUP`, `XLOOKUP`, `INDEX`, `MATCH`), a sum or count by a condition (`SUMIF`, `COUNTIFS`), `SUBTOTAL`, `TODAY`, `TEXT`, a table's column by its name (`Table1[Payee]`), a whole column or row (`B:B`), an array or a spilled range, another workbook, several sheets at once, a table of trial values, an add-in's function. *Tradeoff:* a workbook written with these shows marks in many places until a program works it out again; the copy says that results were left out.
- A chart drawn from a named range, a whole column or figures of its own loses its figures and words.

**Limit: what else goes from such a workbook.** What a form's controls were set to (in OpenDocument of those linked to a cell), scenarios, queries and connections, named sheet views, what the workbook kept of other workbooks' cells and of live data, properties linked to a cell, the fields of a linked data type, and pictures placed in cells, which then show as an error. A dynamic array becomes an array of the older kind.

**Limit: which workbooks give no copy once a cell in them is covered.** The member is told that the file can't be copied, and may give another, such as the sheet saved without that part.
- One with a pivot table, whatever is covered (in Excel as before; in OpenDocument new).
- An Excel workbook with an ActiveX control, a sheet of old macros (Excel 4) or old dialogs, drawing by hand in ink, or any other unknown part that its sheets name.
- One with a linked ("camera") picture of cells, unless they are a plain range with nothing covered.
- An OpenDocument workbook with a scenario, or with an object in it that is neither a chart nor a formula.

A workbook in which nothing is covered is copied as before.

**Limit: what is looked for, but not taken out by itself.** A formula's result that somebody pasted as a value is searched for the covered words, whole and by four words together. A short piece of an address there stays, as in any other cell of plain words. A row that a filter hid stays hidden; what the filter asked for is gone.

A cut cell is written as plain words in the cell's own look: a bold word within it is no longer bold.

## Item 1217: photos

A photo that was public is shown in a published case as it is, faces and license plates included (item 1217; Bob, item 1216: "There's no justification for faces in a public photo to be obscured."). Stands on item 1204.

**Public.** Item 1204's one rule decides. Such a photo goes with nothing covered, in the case, its review copies and its docket. Its camera details are taken out, as of every copy, and the picture itself is left as it was coded, so a progressive JPEG, a GIF and a WebP go too. The Photos step asks nothing of it and says why.

**Not public,** such as the team's own: members mark it as before, and now a person's home address or telephone number in it too, as a photo of a letter shows it (`vdyj3p`). The same act now asks one thing more: does the photo show a list of private persons with their race, sex, age or the like? If so, nothing of it leaves the team. The case may name it as support, by a sealed fingerprint, and no finding rests on it alone.

**Labels.** Each photo's label says what was done to it: "Faces, plates and camera details removed for publication; the team holds the original. If the photo showed where a person lives or their telephone number, that is covered too.", or "Shown as it was taken, with only the camera details removed; the team holds the original".

#### How it is decided, for Bob or Arch to overturn
1. A mark that a member made on a public photo covers nothing, and a new one is refused where the record shows that it was public. In a public document a member's own mark still covers (`vdyj3p`); of a photo no entry says so: `jbyp51` has a public one "shown as it is", with "only its camera details" taken out, `rjqgja` says "nobody is covered" in it, and Bob sees no justification for a hidden face there. What members marked is kept and shown on the photo's page, and covers again if the photo turns out not to have been public. *Tradeoff:* a member can't cover somebody in a public photo even where they would want to, but can leave the photo out.
2. The member may say where anybody can get a photo not found public: a web address, or an office that gives it to anybody. It then goes uncovered. The owners of a case, and whoever signs an entry of its docket, see before they sign who said so and where, as of a document. The member is told that before they say it. To everybody else a mark names nobody, as before. *Tradeoff:* a wrong word shows people uncovered, which can't be called back; and the owners learn that this member looked at the photo.
3. The question on lists has nothing preselected, and without an answer the mark isn't saved. The answer stays with the photo, for every case, until its mark is taken off with a reason. *Tradeoff:* one member's wrong "yes" keeps the photo out of every project's case until somebody takes it off; a wrong "no" publishes the list.
4. A photo marked before is asked this one question alone, once; what was marked still covers. Of a public one nothing is asked, and its copy is made anew with nobody covered. A case already prepared with a covered copy of it is prepared again.
5. **Formats.** The copy of a public photo is made without decoding it: the camera details, comments, thumbnails, second pictures and whatever follows the image are left out, and the image data stays byte for byte. That works for a JPEG of any kind, a PNG, a GIF and a WebP, moving ones too. How the photo is turned is kept, and so is its color profile, but for the profile's name, maker and date, which can name somebody's screen or scanner.
   - Civicsmith can't read the pixels of a GIF, a WebP, a progressive JPEG, an interlaced PNG or a very large picture. The case then states none, and says that the copy is verified by its file. That goes against the letter of `fdjans`, by which a published image is verified by its pixels and its file's hash only informs. It is a session's reading, for Bob or Arch to overturn: `fdjans` came over from the old specification, no ruling of Bob's on it was found in harvest map §6, and what it is for still holds, since a file with the same bytes shows the same picture. *Tradeoff:* the same picture saved again counts as a changed file there, though nobody changed what it shows; the other choice was that such a photo could not be published.
   - A HEIC, a TIFF, an AVIF, a BMP and a PNG with several frames still stop the signing, a public one too, though `wzpvt6` asks it only of one that wasn't public. In a HEIC the details stand in tables that lead into the image data, and taking them out surely is a work of its own. The owners are told what to do: add the same photo as a plain JPEG or PNG, and say there where anybody can get it. *Tradeoff:* each such file costs somebody a step.
   - A photo that wasn't public still has to be a plain JPEG or PNG, since only there can an area be covered.
6. A copy is made of every public photo as it comes into use, as of every document a member supplies, whether or not a case relies on it. *Tradeoff:* storage for copies that nobody may need, against a case that waits.

#### Beside it
- A copy could have been kept with nothing covered under marks that cover something, where a mark that makes the photo public was made and taken off again while its copy was made. The areas are now read together with the marks the copy is kept by.
- The checker and the case's own check no longer call it a fault that a photo travels as such a list.
- `isWebAddress` and `WhereToGet` moved from slice/case-evidence to slice/renditions, where both looks use them.
- The case's Photos step knows its photos from the check itself, so "there may be more photos" is gone.
- The checker said of a photo saved again that it "is a copy with parts covered". It now says that the file is not the one listed and that the picture is checked by itself.
- A color profile whose parts overlap could have made a small photo's copy too large to hold; such a profile is left behind. So are words put where every decoder passes over them, in a PNG, a GIF or a WebP.

## Items 1180 and 1185: the case's own words (unit `material-trait`)

A published case gives somebody's race, sex, age or the like in its own words only where a member says why that is material, and never an address or a telephone number that isn't an office's (Bob's items 1180 and 1185, with 1207, 1216 A and E, 1218).

**The case's own words** are what members wrote or named in it: its title, claims, account, statements, reasons, captions, what the team says of a document, and a calculation's question, terms and columns. Quotations, documents' titles, registers' rows and rules' texts are the record's and stay as they are. Of a document, a standard and a rule the program takes a member's words from one table over the case's type, which a new field doesn't compile without; everywhere else it reads all but what is named as another's. A letter isn't bound: the entries speak of a published case.

#### How it works, for Bob or Arch to overturn
1. The draft has a new part, "Facts about people that this case gives": which fact, why it matters to the case, and the findings it matters to, one at least. The published case prints it. No assistant drafts it, and a next edition begins without it. *Tradeoff:* the entry asks for "material to the case"; naming a finding is one press more, and lets a reader hold the reason to something.
2. Why a private person is named beside such a fact is written with that person, by an owner alone, and printed there. *Tradeoff:* a contributor has to ask an owner.
3. Civicsmith finds two things by itself: a calculation that goes by a column whose heading reads as race, sex, age or the like; and, in a case that gives such a fact, each person who is named for another reason than their position. Of all of it together one owner is asked once whether it tells such a fact about anybody. Until then the case can't be signed. *Tradeoff:* an owner who presses without reading lets it through; the word ends as soon as the case's words change.
4. No word in a sentence is refused or flagged. Every case shows its owners which facts are called material, or that none is, and asks them to read the words, captions and quotations. *Tradeoff:* a sentence that gives somebody's age goes out if no owner sees it. A list of words would flag "black ice" and miss "an African American widow".
5. A telephone number or a street address in the case's own words holds the case back wherever it comes from, a public document too. If it is an office's or a place's, or no such thing at all (a case number that reads as a telephone number), a member lists it where the draft already lists those for a review copy. *Tradeoff:* a case about a building has to list its address. An address in a form that Civicsmith doesn't know isn't found. Digests, ids and a calculation's figures aren't read, since their digits may run as a telephone number's do. What a member observed, and their signed account of a document, are held to it too, since the case carries both in their words; the member writes another, so an owner who isn't that member has to ask them. If it is taken off that list later, a case prepared by it ends. Only owners are told of such an address, as of everything that would tell of a person.
6. An official named with such a fact is only warned of, by the same line as 4. 
7. A figure by group states no one person's trait, but the rule "only where material" is held to it (3). That a group under ten is told as "fewer than ten" isn't built here.

The checker holds each fact to a reason and a finding, and each reason beside a person to a case that gives such a fact. It says that it can't tell from the file whether a sentence gives another.

#### Not met: `23w6jr`
The entry allows a person to be named beside such a fact only where "a document's own words that the finding rests on state it". The owners are told so where they write the reason and before they sign, and nothing more: nobody has to say which passage states it, and a reader of the case isn't shown one. No program can read whether a passage states a person's race; but a case could ask for the passage, print it beside the reason, and refuse the reason without one. So the notices njtb640mn, nsqz7c64f and nb8dm1wjw stay open.

#### Not met either: a flaw as old as the check, raised on `judgeCase` of `slice/case-checks`
Somebody named in a member's signed account isn't held to a recorded basis (`277yj4`, `0pq0q9`), though the case prints the account.

## Item 1246: a copy of any letter the team sent, and a duty's amounts under a leg (pull request 1284)

**`slice/filings`: a copy of any letter the team sent is nobody else's words** (`n0k85543e`). A letter that another action recorded as sent without a text could be quoted as a source's, from a copy of it in a file with other bytes, or from a reply that has it beneath. Both are refused now. So is a copy of the paper by which another action sent a text, where that paper differs from the text, as one changed by hand does. Letters of an action that the call may not see are still as none (`ba1qzw`). The contract's rule says so, and is a little shorter (97,636 bytes).

**`slice/filings`: an occurrence that lies outside its duty's limits is none** (`n7ytkpc6q`), by the amounts the call itself sees. Nothing is said to be withheld, which would hint at an amount kept from that reader.

**`slice/question-reading`: a leg on a duty with limits counts by its amounts too** (`ny1hrh6fv`).
- The amounts held of the event, and the limits, bound the leg on capture: by how each figure was read, and by its document's capture. Where it can't be told whether the event lies within, the letter can't be told.
- Their documents are among those the leg was read through, so shared origins and a source withheld in public go by them.
- An amount that a call may not see is told as `withheld` alone: neither that the occurrence moved nor that it is gone. That holds too for an amount by which it stood when the leg was written, and that was withdrawn since, and for every state of a limit's figure.
- The package takes money's handle. The program and the worlds of nine test suites and tools give it, one line each.

#### Decided here: harvest map §6 item 1246 (sessions, items 208 and 243; none of it Bob's words)

- **Money's handle, not `standsOn` alone.** The notice said "by `standsOn`". That answers ids without telling which are the amounts, and never how a figure was read (C, or B once a second member attested it), so the letter would have been too strong.
- **One bound, `trigger`,** for the day and the amount, so that the closed list `BoundKind` of `slice/basis`, and with it the checker's recompute, stays as it is.
- **An amount in a limited document doesn't limit the leg.** `withheld` tells it, as with a document that a passage's connection came through.
- **An amount read from a table has no document that the record tells.** The leg's letter then can't be told, since that document may have come by a weaker way than the figure was read, and two legs aren't said to be independent. Port B's `documentUnder` of `substrate/money` will tell the document; the leg takes it in once that is on `main` (`owed/b13-condition.md`).
- **No day is compared for a copy of a letter sent without a text:** nobody can say since when its words are the team's. For a reply only a letter that isn't known to be later counts, since a later one may quote the reply.

#### Notices met by the code already

`n1pvmhtgb`, `nhfejerqh`, `nmp75wc8f`, `nnfy0c2rv`: entries rewritten to what pull request 1264 built. `nfgk4dtz8`: filings asks nothing of the registers. `ncv9240en`: nothing in `slice/question-reading` counts the uses of a policy. `n11ykewt3`: nobody must act on `FaceDisclosure`, since a text says `another_teams_case` as `another_team`, whose form is unchanged.

## Settled as they were joined

- No rule of one unit went against another's. The table over the words of a case (`isMembersText`) needed no new row: photos add no words to the case's type, only `pixels: null`, and why somebody is named beside a fact and the facts themselves have theirs.
- Where two units had mended the same test (`judging.cases.ts` of `slice/case-checks`, what can't be stated or read), main's mend stays.
- The changed packages cite `vkn739` and `vdyj3p` by their titles of now: comments alone.
- `docs/engineering/slices/port/owed/material-trait.md` says of both units what is built, and who must act.

## For the canon to fold

*Item 1217*
- `jbyp51`, `wzpvt6`, `k8jkfx`: strike "not built yet"; add 1, 2 and 3, that a home address or telephone number is marked too, and both labels.
- `wzpvt6`: a public photo of which no copy can be made, such as a HEIC, stops the signing too, and the member is told what to do (5).
- `fdjans`, added at its end (5): "The one exception is the copy of a photo that was public, with nothing covered, whose pixels Civicsmith can't read, such as a GIF, a WebP or a progressive JPEG. The case then states no pixels and says that the copy is verified by its file's own hash, and other bytes are a difference."
- `k8jkfx`: a color profile stays with a public photo, without its words (5).
- `v61dms`: a mark also says whether the photo lists private persons, or where anybody can get it.
- `8y34bx`: the step also asks whether the photo shows such a list.
- `6mfsp9`: a photo or a scan of such a list counts as one (3).

*Unit `material-trait`*
- `ew2jnz`: which words are the case's own; that the member who calls a fact material names a finding; that no word in a sentence is refused or flagged, and the owners are asked to read (4).
- `2d7jtz`: that an owner may say instead that nobody is told of so (3).
- `vkn739` and `vdyj3p`: a telephone number or a street address in the case's own words holds the case back (5); so does one in an observation, which isn't covered, and no entry says that in so many words.

*Items 1224 and 1226:* nothing. They cite `xpbt1b`, `vdyj3p` and `vkn739` as they are.

## Readings

- Item 1224: three blind readings, the last of its mends by the porting session.
- Item 1226: four, each of which found more ways out, so the rule for formulas and for what stands beside the cells was then made anew (5): no longer what must go is listed, but what may stay.
- Item 1217: three, the last a short one.
- `material-trait`: three, and the last one's mends by the porting session.
- What was settled by hand in the join: read by another session than the one that settled it; no fault found.

## Notices

- Item 1224: `njgrz556e`, `nam833n7m` (the width of the black), `n0x0z867a`.
- Item 1226: `nam833n7m`, its other report (that a cell went whole). With both met, it closes.
- Item 1246: `n0k85543e`, `n7ytkpc6q`, `ny1hrh6fv`, `n11ykewt3`, `n1pvmhtgb`, `nhfejerqh`, `nmp75wc8f`, `nnfy0c2rv`, `nfgk4dtz8`, `ncv9240en`.
- Item 1217: the 21 on its entries, those on `wzpvt6` but for a public photo in HEIC, TIFF, AVIF or BMP, which still waits for another file.
- `material-trait`: `nr9s9jwkg`, `nfvs6zsw7`, `nqek36sne`, `njed4bs98`, `npwxkjqzq`, `ncb3ntjbn`, `neya5d1wd`, `nhr7t5crd`. Open stay `njtb640mn`, `nsqz7c64f` and `nb8dm1wjw` (`23w6jr`), and `ny98cshqq`.

## Checks

Passed on this branch, once each, with main taken in: `found/redaction`, `found/jurisdictions`, `slice/case-facts`, `slice/public-docket`, `slice/case-document`, `slice/case-judging`, `slice/publication`, `slice/renditions`, `slice/docket`, `slice/docket-signing`, `slice/case-evidence`, `slice/case-drafts`, `slice/review-copies`, `slice/case-check-forms`, `slice/case-checks`, `slice/case-preparation`, `slice/case-signing`, `slice/success-records`, `tool/case-checker`, `edge/words`, `ui/document`, `ui/published` and `ui/case`. `found/images` passed on its own branch and hasn't changed since. `found/redaction` passed once more after its rule was made anew. What item 1246 changes passed on its own branch, and merging it met no file that the others change. Everything else is left to `ci`.

Four suites failed at first, each by a fault in its own test and none in the code: `slice/case-document`, `slice/docket`, `slice/case-checks` and `tool/case-checker`. The two lists by which `edge/words` knows every code had to learn what photos bring.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
