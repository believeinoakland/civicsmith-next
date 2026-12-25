# From the description of pull request 405: what was found in the held code of acquisition. For a checker alone, after its own findings.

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
