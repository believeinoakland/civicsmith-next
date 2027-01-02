# A PDF page that wasn't read says so, and one read in part goes to the fuller reader (item 1435, unit A)

Two faults made a paper look read where it wasn't. A page whose words stand in a stamp or a typed note counted as blank, so that "nothing was found" could be said over it. And a page read in part was never sent to the PDF worker when the pages around it had been read well.

### What changes for a member

- **A page with words laid over it says that it wasn't read, or not all of it.** Laid over a page are stamps, typed notes, reviewers' comments, filled fields and signatures that show a name. Their words are not read by this change; they are told as missing. A search no longer says "nothing was found" as if it had seen the whole page.
- **Not told:** links, empty fields, buttons, highlights without a comment, and what is hidden or is neither seen nor printed.
- **The PDF worker is asked for every page that it could better,** however well the rest was read. Until now the undecoded runs of up to 100 pages were weighed against all of their letters.
- **Without a PDF worker, such a page is listed for a later reading,** where it was settled before. More papers will say so.
- **More pages are read at once:** fonts that write their letters' table in two bytes, and their letters in one, are read right.
- **A paper read again without a PDF worker takes the new reading when every page has the same words.** Else the same offer to read it again would have come back each time.

Papers read before are not read again by themselves. A member who asks for the whole paper again gets all of this.

Everything under "Rulings" is a session's technical reading, for Bob to overturn. None of it is his words.

### Rulings

1. **A page is sent on only where the PDF worker's text could take its place** (`mayBeWon`): characters counted as undecoded, or nothing read of it for a reason that counts none. *Tradeoff:* a page with text beside a part of unknown size isn't sent, since by `0aqrrp` its text would stand whatever came back. The range is sent whole, up to 100 pages and not one page.
2. **Words laid over a page are told and not read:** one mark a page, `form-text-unread`, count 0, with a `rect`, the box around them. *Tradeoff:* a reason of its own would be plainer, but 17 packages use the list of reasons. The sentence shown for a page in part, "some letters could not be made out", is true and not apt; better words are left to unit C.
3. **Such a mark sends a page nowhere, weighs nothing between two readers, leaves a scan to the OCR worker, and outlives the PDF worker's text.** No reader of ours reads annotations. It is kept with its `rect` where the state shortens a page's marks, or a scan of many strips under a stamp would no longer be known for a scan.
4. **A field counts as filled by its value, or, where it states none, by what it draws itself.** An empty string or a space in its look is an empty field.
5. **What can't be reached is told:** a reference to nothing, a list that can't be read, what the bound on the work left out. Looking through an annotation's words counts toward that bound, or one long blank comment that thousands of annotations name would hold a reading up. A reference to an object that is there and is `null` is a deleted note, and isn't.
6. **A page cut out of a large file says only that something is on it,** unless that is links and the windows of comments alone. *Tradeoff:* in such a paper an empty field or a plain highlight is told too. Up to 200 annotations of the page are looked at, after all that the page itself needs was read.
7. **A reviewer's comment is told though it isn't printed.** Otherwise its words are in the file and nobody says so.
8. **A simple font's code is one byte,** in whatever width its map writes it. A code that the map lacks stays marked. A font that names no known kind is read by its map, as before: nothing says that its codes are single bytes.
9. **The same words cost a document nothing** (`costsWords` in `intake/text`), whatever is newly told of the page. A page with other or fewer words is judged as before.
10. **`RangeAt.needed` is gone.** With ruling 1 it could add nothing. A reading stored midway by an earlier build has the field still; nobody reads it, and it goes on, so `FORM` stays.

**Where the code differs from the paper.** A whole reading looks for what is laid over its pages while it goes through their links, in a part of its own. Done with the text, as the paper had it, a file of a few large annotations would have been parsed once more. Any unforeseen failure in looking is told as the mark, and never costs the range.

### For the folds

**`jnzxdh`**, title as it is: Text is produced in up to three tiers, each run on its own condition

> Text is produced in up to three tiers. Tier 1 runs in the main program, always. Tier 2, the PDF worker, runs when on any page tier 1 counted characters that it could not decode, or read nothing of a page that it does not hold for blank or a picture, however much of the rest was decoded; it is asked for the range of pages that page is read with, and tiers merge page by page. Tier 3, the OCR worker, runs when a page has no text layer, or when a member asks for one picture that stands beside a document's text, and only where the file is not encrypted. Words that no tier reads, as those of a note or a filled-in field laid over a PDF page, call none: the page says that it was not read whole, and is never counted as blank.

- **Changed:** tier 2's condition (was: "runs when tier 1 left more undetermined than it decoded"), and the last sentence.
- **What the code does NOT do of it:** in an encrypted PDF nothing tells of words laid over a page. Its pages with text already say that their pictures can't be listed, so none is ever read whole. And a stamp or a signature that is only a picture isn't told.
- **Owes:** none. The places that cite it (`fleet/pdf-worker`, `fleet/ocr-worker`, `intake/acquisition`, `intake/text`, the tests) were looked through, and none says the old condition; `found/reading`'s own were mended here.
- `0aqrrp`, `0mw9ck` and `e9yzxn` stay as they are.

### Notices met

- **`ndv66jegx`**: the PDF worker is asked for any page that it could win, and simple fonts are read by single bytes. Not sent, though the notice says "any undecoded sign": a page with text beside a part of unknown size (ruling 1).
- **`nvdt7bzcp`**: a page whose text stands in an annotation's look is told as not read. Left, each for a notice of its own: encrypted papers, and looks that are only a picture.

### Old cases changed, and why

- `found/reading` rules-tiers: the three cases that weighed marks against letters now say the new condition.
- `found/reading` machine-pages: a page in need among five read well is owed `no-pdf-worker`; the page with one undecoded run is given a PDF worker that does no better.
- `found/formats-pdf` picture-places: a cut page with a link alone tells where its picture stands; a stamp is set beside it for the page that doesn't. work: the page whose annotations passed the bound has the mark.
- `intake/text`: no old case expected a text to stay over identical words.

### What ran

- Types of all that stands above `found/formats-pdf` and `intake/text`: 151 type checks ran, none failed.
- Each new file once, all green: `found/formats-pdf` laid (5 cases; a sixth and a page of another came with the reader's mends), `found/reading` rules-laid (3), `intake/text` costs (1).
- The suites of `found/formats-pdf`, `found/reading` and `intake/text`, once, together, with the reader's mends in: all passed (18 tasks ran, none failed).
- **Not run:** `found/redaction` test/find.test.ts. `pnpm once` answered "passed already": by its rule a change behind an unchanged contract item makes no test above it due, and `ci` goes by the same rule. By reading it holds: redaction finds the words by its own walk, and the bound on the work, by which that case is told as unread, is spent on the fonts' maps and not on the width of their codes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
https://claude.ai/code/session_018BhcedwpaGKxcgNhqsnih8
