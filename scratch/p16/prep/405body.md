Writes `intake/acquisition` anew, from its contract and the canon, since a compacted builder had written it (harvest map §6 items 482, 488, 489): about 14,500 lines and their tests when first opened, more since. By their own accounts, nobody who wrote it had opened the earlier code; three workers printed names, sizes or documentation lines of it by searches, and said so.

**The package is not divided:** what caused its most serious faults is rebuilt at its cause instead (item 517 (2)). A division was designed (`acquisition-split.md` on `claude/p11-acquire-split`), and of it only step 2 is in here: one holder for each fact.

**It rests on #398 (`claude/p10-older-files`), #404 (`claude/p11-web-links`) and #411 (`claude/p11-textlost`)** and holds their commits until they merge, so its diff shows theirs too; their descriptions tell of those. It stays open on purpose until Bob answers `q483tkv5a` and `q5btd6cta`.

## What it does

- **Every section of the contract:** reading a document's text, telling where that text stands, showing it, what a document's kind says, interpreting a part, readings that a machine proposes or a member states, comparing two captures, and calibrating engines. The package's `CLAUDE.md` says where each is.
- **Large PDFs.** Up to 24 MiB a PDF is held whole. Above that it is read from a copy without its pictures. One still too large, or whose opening ended the program at every try, is read a page at a time. An encrypted one of 24 to 64 MiB is asked of the PDF worker.
- **Stored bytes that are no longer those captured.** When a worker answers `digest-mismatch`, the file is read whole and hashed here. If it is altered, the document is `held` (`file_altered`) and leaves the index. Its bytes are read again each day, and once they are the captured ones again it is read from its start.
- **A web agenda's files are tied to its items**, by the paragraph each link stands in.
- **Hidden words**, and struck-out words that may be deleted ones, are told by `unreadOf` and leave a document whole. Words read in a picture are `hidden` where the file hides that picture.
- **Telephone numbers and streets** are left out of every label, key and fact of what a document names, whatever its kind (`vkn739`, item 407 (a)), until Bob answers `qp33h3kqn` and `qqbx640ak`. The document's text keeps them, and a search finds them there. An item whose label lacks one is still found at its place.
- **A page as it lands is one table of states** (`src/page-states.ts`), judged by the page's row alone. Landing, listing, asking again and keeping all follow it, and one test walks it.
- **What a note says beside the text** (whether the text given stands without it, and which lists may lack something) is one table by code in `found/formats` (`src/units.ts`); a site that knows better says so.
- **A list never stops short because of what the caller may not see.** Before, an empty page with a `next` told that hidden documents existed.
- **A document read only in part says so:** a part whose text was too long to give whole is `not_done` with `text_given_in_part`, and earlier names past the cut aren't marked gone.
- **What is missing at a place has one answer.** `coverageAt` (`src/coverage.ts`) says how much of a place was read, how much the reader of the document's kind was given, and where the gaps are. How complete a text is, a passage's `read`, an interpreted part, a comparison of two captures and what was looked for all ask it. Whether one item means lost text is its reader's own word (`textLost`), not a list of codes; `found/reading` now counts by the same word.
- **A passage says whether it was read** (`read`: `whole`, `in_part`, `not_read`), so an empty one no longer has to be looked up elsewhere.
- **An agenda's items begin and end where their reader says** (`stretch`, from #411); the search for them here is gone.
- **A register behind a fee** is read as one where Civicsmith fetched it signed in at a member's act.

## How it was checked

- `pnpm check` of `intake/acquisition` and `found/formats` passed on the code of `c3094d3b`, the head, and Biome is clean. `found/reading`, `edge/words`, `slice/content` and `operations.test.ts` of `slice/operations` passed earlier, before `d4a9d848`, and weren't run again. `main` has brought nothing newer. `ci` runs the rest.
- `ci` had failed on `072ee68d` in `slice/content` and `slice/operations`. A copy put back now goes on with the feed's count from the feed itself, and `slice/content`'s test compares the page and rectangle, not the words of a `ref`.
- **First blind reading, in two halves:** 17 findings; 16 were mended or answered by a sentence in the contract, and one, the OCR floor, needed no change. How many were serious was not recorded.
- **Second reading, in two halves:** 13 findings, all real. **Three were serious: two in the first half, one in the second.** Ten are mended in code, three (H1-6, H1-7, H2-4) by the contract's words. The serious ones:
  - First half: words read in a hidden picture weren't told as hidden.
  - First half: a web page with a tag too long to judge, or a document with more links than are held, was said to lack text.
  - Second half: a PDF agenda's item whose number stands twice, or not at all, could be given another item's files.
- **Third reading, in two halves:** 12 findings (one found by both halves, so 11 faults), all real. **Three were serious: one in the first half, two in the second.** Nine faults are mended in code, two (H1-2, H2-5) by the contract's words alone. The serious ones:
  - First half: a document whose first reading had landed text, whose saved state was then lost, was emptied if the reading begun again failed before anything new landed.
  - Second half: a file linked at an agenda item's subject line was given to the item before, where the item repeats its title before its number.
  - Second half: pages that a damaged PDF had lost were told as pages that differ.
- **After that, what caused the most serious faults was rebuilt at its cause** (items 497 and 517): what text is missing, and where an agenda's item begins. A verifier's five findings on the rebuild were all real and are fixed, each with a test:
  - Pages read again after the kind's reader ran were told as if it had read them. What it found now says which pages these are (`readSince`), so names and items there aren't told as gone.
  - While pages were read again, text that the earlier run had was told as whole.
  - A page whose text had landed only in part, when the reading ended, was listed nowhere. It is stated now as unread (`reader-ended`).
  - A deck with more links than are held said that its links had been looked for.
  - A rectangle of a page counted every unread picture of the page, and now only those it meets.
- **A verifier's four findings on those mends (V1 to V4, two serious)** were all real and are mended at one cause, in `c2b9ef25`: each commit that lands any of a page now writes that page's own account, as unread (`reader-ended`) until all of it has landed. So a reading begun anew, a copy put back and a whole reading again no longer take a half landed page for a whole one; pictures unread elsewhere stay told meanwhile; and a part that was not read is not told as looked through, though no text is missing for it. Three test cases cover it, one of them the old one on links, widened. `pnpm check packages/intake/acquisition` passed on that commit's code, and Biome is clean.
- **A further verifier's six findings on `c2b9ef25` (V1 to V6; V1, V2, V4 and V5 serious)** were all real and are mended in `072ee68d`: a whole reading keeps the landed words of a page read in part where the engine gives nothing (V1, in `found/reading`); a page asked for again is done only with the last of its words, and a model whose answer was lost with its saved state is not asked again by itself (V2); a model may be asked for a page read in part (V3); what was looked for beside the text is judged item by item (V4, V5, V6).
- **Then the two causes behind these faults were rebuilt** (item 517 (2)): a page as it lands, and what a note says. Setting the table of states beside the code showed seven more faults, F1 to F7 (nobody marked how serious each was), all mended:
  - F1, F2: a half landed page of the file's own text wasn't owed; it is now, by a whole reading.
  - F3: a page's row could land with none of its words.
  - F4: a whole reading that couldn't read a page, by no fault of the page's, lost the words held of it. It now changes nothing.
  - F5: `rest` was told of a document whose every page has its own account.
  - F6: a first reading begun again could lose text that had come further.
  - F7: batches laid out by another build were counted.
- **A blind verifier's four findings on that rebuild (V1 to V4; V1 and V2 serious)** were all real and are mended in `d4a9d848`:
  - V1, serious: an agenda item whose label had lost its street was no longer found at its place, so a rectangle of three items answered that one was found.
  - V2, serious: a PDF worker that is gone was told with the wrong reason. It is `no-pdf-worker` now.
  - V3: a document refused whole, after its reading had begun again twice, left a body behind.
  - V4: Word styles and numbering, and a deck's comment authors, were said to leave every list incomplete.
- **A further blind verifier's six findings on `d4a9d848` and `431ed175` (V1 to V6; one serious, V1)** were all real and are mended in `c3094d3b`:
  - V1, serious: a first reading begun again, and then refused as `encrypted` in a copy with no PDF worker, emptied the document. The text that had come furthest now stands as `partial`, its rest is unread (`no-pdf-worker`), and the document is listed as `readers_newer` once there is a PDF worker again. A file refused for what it is (`password-required`) still empties it.
  - V2: the contract said wrongly what `readingsOf` tells of a model's request after a copy made in its midst is put back. Its words are mended.
  - V3, V4: a label that had lost a street or a telephone number could be found at another's place, or not at all where it was the document's own address. The place of its uncut words in the text is kept now, never the words, and they are looked for as any label's are.
  - V5: the search for contacts ran again whenever names were looked for at a part. It no longer does. The gain was not measured.
  - V6: a workbook's styles over their limit, and its shared strings, were said to leave every list incomplete.
- **Not read by a fresh checker:** `c3094d3b`, which mends the last six findings, one of them serious. Nobody but its writer has read it. The session has ended the rounds here: two tables, their check, and one fresh reading of the mends. That is one reading short of item 517 (3), and Bob is told so under `q5btd6cta`.
- **What stays unknown (item 517 (4)):** serious faults that nobody has found are likely to be left. None of the repeated readings of such a package, this one's among them, was ever clean, and nothing measured says how many are left.

**Not tested:** a half landed page that also needs the PDF worker; an encrypted file whose PDF worker fails in a whole reading, and an office file cut off in one; altered bytes in the midst of a reading begun again; an agenda's file tied across a page read again; a real deck with more links than are held (the test puts the item there by hand); `file_altered` arriving through file safety's own feed; a judgement of bytes over several turns; pictures in hidden shapes, on hidden sheets and in hidden Word paragraphs; a sheet with no text; an agenda item with no place at all; `readersDiffer` where a side has no reading; a file over 24 MiB even without its pictures; storage failing at the opening; the new PDF worker codes; an encrypted file of 24 to 64 MiB; a text really over 8,388,608 characters; memory in a deployed Worker; a real signed-in capture; a purge or withdrawal during a worker's call; the Drive conversion step; the roster table, org chart, staff names, CourtListener and CPUC registers; `notShown`; the real PDF and OCR workers; a Word field that nothing ends; a tag over its limit in a part without words; a real Macintosh Word file whose comments nobody opened.

## Contract changes, and who must act

The lines the merge reads are under "Must act" in `docs/engineering/slices/port/owed/p10-acquire.md`. `canon merged --dry-run` raises nineteen notices, none lacking who must act. Thirteen are this unit's:

- **`slice/find`** (5): `contentRead` refuses `text_waiting` until a first reading has ended; telephone numbers and streets are left out of every thing, whatever the kind of document, so a key may be `null` and the fact `leftOut` may stand there; don't say that words show where `hidden` is `false`, and a picture's words may now be `hidden` (untold where `anchor` is `null`); a passage's answer now has `read`, so say that a place holds no text only where it is `whole` and has no `parts`; a document once `read` may go `held` and then `waiting` with no change in file safety's feed, so ask `textStatesOf` at each use.
- **`slice/content`** (3): the last three of those.
- **`slice/contradiction`** (1): the same of a passage's `read`.
- **`slice/following`** (2): state `memberCapture` as `true` only for a page that came by a member's own act; and take `undetermined` from `compareCaptures` as not settled, never as a confirmation.
- **`slice/operations`** (1): the same of `compareCaptures`.
- **`slice/inquiry`** (1): hand citations over again (`interpretCited`) after a copy is put back.

Two come with #398 and #404, on `found/formats`: `ConstantCell` for `substrate/analysis`, and `DocumentStructure` with `StructurePiece` for `found/redaction`. Four come with #411, and **what they ask is done here**, so close them when they are raised: `Unread`, `Note`, and `Entity` with `Stretch`, for `intake/acquisition`, and `Unread` for `found/reading`. Whichever pull request merges first raises them.

Nobody must act on the rest:

- `found/reading` `ReadingPurpose`: a held page told as unread is asked for anew by a whole reading, or may be asked of a model, and stands where that gives nothing. Words alone; `intake/acquisition` alone uses it, and does so.
- `found/reading` `Counters`: what a reader stated unread counts only where text may be missing for it. A list's numbers, a symbol font's signs, a deck's order and a web page's long tag no longer make a document `partial`; links that may hide text do.
- `found/formats` `Unread` gains `apart` and `misses`, with the new type `ListKind`; `intake/acquisition` alone goes by them, and does.
- `found/reading` `PageUnread` gains `file-unavailable`, which is owed, and `StepFailed` an optional `unavailable`; `edge/words` has the word. The stored state's form is 5, so saved states begin again.
- `intake/acquisition` `UnreadItem`, `besideText`, `contentOf`, `RereadWhat`, `readAgain` and `transcribePages` say what the table of states does; their shapes are the same.
- `text_given_in_part` also covers text that could not be read; `edge/words` says so.
- `found/formats-pdf` `pageSource` also answers `producer`, and how many pages an encrypted file has.
- `InterpretStands` gains `text_given_in_part`, `NamesRefused` its two codes and `UnreadItem` `textLost`; `edge/words` has the words, those for `links-unread` among them.
- The other changed items of `intake/acquisition` and `found/readers-civic` changed in their comments alone, but for two of the third reading: `acceptReading` also refuses with `NoText`, and `DocumentProfile`'s `format.by` and `format.declared` may be `null`.
- `TextRepair`: `readers_newer` also covers a document whose rest was left unread for want of a PDF worker. Words alone, as for the state table's `reading` row and `transcribePages`.
- The table `picture` has a new column, the table `name` has `uncut`, and the table `unread` lost `unopened` and gained `apart` and `misses`, all in their first migration step because this branch isn't merged.

## Technical decisions, as the text of a §6 item

> **How `intake/acquisition` reads documents, written anew** (24 December 2026, decided by the session under Bob's delegation, items 208 and 243; readings marked). (a) A PDF over 24 MiB is read from a copy without its pictures, or else a page at a time. *Tradeoff:* why a page couldn't be cut is told only in general. (b) A kind's reader is given at most 8,388,608 characters, the rest said to be unread. *Tradeoff:* chosen, not measured. (c) Stored bytes said to be altered are judged here, not by a new act of file safety. *Tradeoff:* until its next scan, file safety and what cites the document don't know. (d) Nothing read before an alteration is kept. *Tradeoff:* what a member asked for is asked for again. (e) A link that two agenda items may hold, or that stands after the line of a web agenda's last number, is tied to none. *Tradeoff:* most web agendas say `links-unread`. (f) Two captures are never told unchanged where a picture is unread. *Tradeoff:* noisier for whoever watches. (g) *Reading:* a PDF its reader repaired counts as read in part. *Tradeoff:* all of it may have been read. (h) A list counts only what the caller may see. *Tradeoff:* a walk past many hidden rows has no bound. (i) No floor on how sure OCR must be (item 392 (b)). (j) A claim on work stands in this package's own row. *Tradeoff:* a second place beside the store's. (k) What is missing at a place has one answer, and a loss nobody can place counts at every place that has text. *Tradeoff:* every passage of a damaged PDF reads `in_part`. (l) A page's state comes from its own row by one table, and a whole reading that can't read a page the held one has words of changes nothing. *Tradeoff:* a document whose page a newer reader can never read stays listed as `readers_newer`. (m) Every street is left out of what a document names until Bob answers. *Tradeoff:* members search the text for a place.

Smaller ones, each with its cost:

- If storage can't be read while altered bytes are judged, the doubt is dropped after 3 tries.
- An unread picture shown at a place counts there, so a page with a logo reads `in_part`.
- An unread part with no place in the text makes no gap among an agenda's items.
- Nothing is said to have been looked for in all of a document once a page was never opened or was lost. For a part, only the kinds that its reader says may be missing are.
- An item listed twice keeps the place of its first listing.
- While pages are read again, all that the document's reader drew reads `in_part`, even if every page landed so far is whole.
- A page left half landed is owed whoever read it: one of the file's own text by reading the document whole again, one an engine or a model read by asking for it among the unread, with the whole or by a model. It keeps what had landed where that gives nothing.
- A text that had come further is held whole while a reading begun again goes on, and stands again if that is given up. An engine's pages it hasn't come to are not shown for a while.
- A page read again alone that takes more than one step loses its old words with the first of the new.
- `apart` is `false` for a workbook's strings and styles and for any table of a `doc`, so every passage of such a file reads `in_part`.
- Where a deployment states no build, two builds can't be told apart by the batches they laid out.
- A transcription whose saved state is lost after the model answered ends with what had landed, pages not yet sent among those left unread; a member may ask again, for a cost shown anew.
- Every document with an embedded object that is not opened says that links, pictures, tables and the rest were not looked for in all of it, since its reader doesn't say what the object is.
- A link between two numbers of an agenda with no subject line between them, or two, is tied to no item, and the part of a PDF or office file still says `done`.
- After a reading was given up, any reader's new version lists the document, even one that wouldn't have mended it.
- Each run asks the work order of every row that is due, which costs time with very long queues. Nothing registers one yet.
- Agendas are looked through again for a file that came in later in `text-reading`, so that takes time from first readings.
- A measurement of another version leaves the one owed as it is, so a team moves to the new one by `measureEngine`.
- A date carries no letter, since one could tell of hidden receipts.
- If a large PDF's index then counts other pages than before, the rest is stated unread.
- Each fact asked in several places has one function: a shared layer of about 5,000 lines to know first.
- A page read again gives a new reading id. A body over one batch is partly unsearched until the index asks `unitsHeld`.
- A range that ends the program after a good opening is halved, with 3 tries a size. Storage down for all three tries leaves every page not yet read unread.
- A workbook is read whole once more for its hidden parts; over 20 MB they are "not looked for".
- `readers_newer` goes by version constants raised by hand.
- One row over a list's bound is given whole and alone, so that row can pass the bound.

## Left open

On the page of what is owed:

- **Possibly serious:** `intake/file-safety` has no act by which a reader has a file judged and held at once. Until there is one, `fileSafetyOf`, `captureReader` and what cites an altered document learn of it only by the next scan. Nor does any contract say how altered bytes are put back (`intake/capture`).
- A PDF still over 24 MiB without its pictures ends `not_read` if its index is lost, or if it is encrypted and its page count can't be read. The links of an agenda that large end `over-limit`.
- After a copy put back in the midst of pages read again, what the kind's reader named is still from before those pages.
- `picturesOf`'s `undetermined` says nothing of pages nobody opened.
- After a copy made before a model's cut-off request ended is put back, `readingsOf` tells no attempt where no text had landed, and where some had, the reading as one that ended there, without `reader-ended`. The contract says so.
- A label that doesn't stand word for word in the text is not found at a rectangle of its page.
- An older Word file (`doc`) doesn't tell which list a damaged table was for, so every kind is told as perhaps missing.
- `found/formats` doesn't say which of several pictures stands where in an office file, so all their places are listed as unread until every one has words.
- `found/reading` takes one model for each transcription step, so pages another model answered for are dropped, though they may have been paid for.
- The words of names looked up stay in `slice/looks` after an expunging; #403 is about that.
- For the canon: `r90enf` and `vvz646` don't say that no OCR floor is set. Words are proposed.

Not on the page:

- Dates are drawn from agendas, minutes and policies alone; no contract names the date facts of other readers.
- Nothing below this package tells that a bundle is a question, so any visible team-wide one passes as a purpose.
- No code for an empty `pages` list, or for the same text in other bytes (`only_machinery` is used).
- Quotes are exact here and forgiving of spaces in `slice/content`.

**For Bob:** `qp33h3kqn` and `qqbx640ak`, both on `vkn739`: whether a street beside a person's name in an agenda, minutes or a report stays in what a document names. Until he answers, every street is left out, as item 407 (a) has it. If he keeps them, `src/contacts.ts` and `src/kinds/kind.ts` are where they come back. The merge itself waits on `q483tkv5a` and `q5btd6cta`. The OCR floor is settled by item 392 (b).

**Notices.** This pull request closes none that is open. One stands in the way of the merge, asked again on 24 December 2026 of every package the branch changes: `nqvx91jp9` (`kmjrr7`, on `slice/docket`), reached because `edge/words` uses `slice/docket`'s contract. Only which packages implement that entry changed, since the docket was divided (item 497). The docket's own units close it (#407, #410).

https://claude.ai/code/session_018BhcefMbM8dpT36RhPBNiB


---
_Generated by [Claude Code](https://claude.ai/code)_
