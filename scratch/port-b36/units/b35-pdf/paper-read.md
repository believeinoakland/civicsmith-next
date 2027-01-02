# Unit A read blind against the code (main 59dbb3d0aa). This governs over paper.md
Read by code alone; nothing was run. **READY TO BUILD with the changes under 1 to 7.** What isn't named here stands as the paper has it. Units B and C: A leaves both possible (one look only).

## What changes in the paper (W = weighs)

**1. W. A page is sent on only where tier 2 can win it.** Overrules the last part of ruling 2, and `isForPdfWorker(mark)`.
The paper sends on any undecoded mark. But a page that HAS text beside a hole of unknown size (`content-stream-undecodable`, `content-stream-unresolvable`, `form-stream-undecodable`, `form-text-unread` of count 0) can't be won: `admittedBy` (reading src/rules/tiers.ts:100) gives 0, and `tier2Wins` needs fewer than 0. test/rules-tiers.test.ts pins that ("beside text" keeps tier 1). Such a page would go to a reader whose answer is always thrown away, and with no worker it would be owed for nothing.
Build instead, in tiers.ts:
```ts
/** Whether tier 2's text could take the place of this page's: tier 1 counted characters there that it couldn't decode, or read nothing of the page for a reason that counts none. */
export const mayBeWon = (page: LadderPage): boolean => admittedBy(page) > 0;
export const needsPdfWorker = (pages) => pages.some(mayBeWon);
```
`admittedBy` leaves out pictures' marks, word gaps and laid marks. A damaged, unreadable or over-bound page WITHOUT text gives Infinity and is sent: ruling 2 holds for it. An encrypted page too (rules-tiers.test.ts, last line of the second test).
In machine/pages.ts use `mayBeWon(page)`, which is of a page and not of a mark, at:
- :100 `lacksText`: `mayBeWon(page) && picturePages([page]).length === 0`
- :208 `noPdfWorker: noPdfWorker && !isPicture && mayBeWon(page)`
- :535 in `refusal`: `!mayBeWon(page)` for `!undetermined.some(isUndecoded)`. There the page is the merged one; `won` is tested before it, so that is right.
`isUndecoded(mark)` moves to tiers.ts, written directly (no picture's mark, no word gap), a laid mark included. It stays at pages.ts:114, pictures.ts:163 and begin.ts:78.

**2. `RangeAt.needed` goes.** With 1, pages.ts:461 is `const needed = needsPdfWorker(pages);`: the second half can't add anything. Take the field out of state.ts:124-131, `wholly`, `onwards`, `halved` (its option and :357, :368) and the `{ needed: true }` at :557. First read how `stateOf` takes a stored state: a reading stored midway by the earlier build still has the field, and must go on.

**3. W. `fewMarks` (reading src/machine/state.ts:485) loses `rect`, by which alone a laid mark is known.** Of more than 16 marks, or over 1,024 characters, it keeps one a reason, without `rect`. A scan made of strips with a stamp on it then has a nested form's mark: `isBarePicture` is false, and once that record is held, `pictureOf` (begin.ts) no longer takes the page for a picture, so its OCR can't be asked for again. Key laid marks apart from `form-text-unread` without a `rect`, and keep the first one's `rect`. A case: 20 `image-unread`, `no-text-layer` and a laid mark, through `fewMarks`; `picturePages` still names the page.

**4. W. A field without a value, but whose look shows words, is told.** Changes ruling 6a. The notice says 16 pages have their whole text in an annotation's look, and not of which kind. If those are fields without `/V`, the paper's rule would skip them and the notice would stay unmended. So for `/FT` Tx and Ch:
- `/V` (string, array of strings by `textIn`) has a character other than white space and NUL, or `/V` is a stream: told.
- else the look is decoded and gone through with `tokenize`: told where a text-showing operator carries a string with any byte other than 0x20 and 0x00; also where the look is there and doesn't decode. So `() Tj` and `( ) Tj` of an empty form tell nothing. Only the look's own content, no nested forms. Some 8 lines in laid.ts.
Not `showsText` for these: it says true of `() Tj`.

**5. W. Which annotations that "can't be reached" are told (6d).** As `linkAnnotations` (links.ts:283) judges, and no wider:
- an entry that is written as `null` in the array itself: told. That is the sign page-source.ts:608 leaves in a page cut out.
- a reference: told only where `doc.isLost(entry, doc.resolve(entry))`. One to an object that is there and is `null` says that nothing stands there (document.ts, `dangles`), as after an annotation was deleted. The paper's "null: told" would mark such papers.
- `/Annots` itself as the paper says (`isLost`).

**6. What nobody sees is not told.** Beside ruling 7: an annotation whose readable `/Rect` has no width or no height. pdf.js makes nothing of one (its annotation layer passes over `rect[2]===rect[0]||rect[3]===rect[1]`), and unseen signatures are written so. This comes before the look and before `/Contents`. Exception: a Text note, whose comment is opened from a list, is told by `/Contents` all the same.

**7. Words for the builder.**
- A look whose `/N` is a dictionary of states and that has no `/AS`: no look, nothing told (pdf.js `setAppearance` does the same).
- "Neither notes anything" isn't quite so: `decode` may note `flate-trailing-bytes` or `stream-over-bound`, both `textLost: false`. `isCutShort` of found/redaction (redact.ts:1085) heeds only `textLost` and `over-bound` of `work_bytes` and `object_weight`, so they do no harm. Don't take notes back: one that says text was lost must stay. Don't call `noteSpent` for the part used in `extractText`.
- In `readRange` the mark is added for `unreadablePage` and `failedPage` too, and before `isSpent` is read (reading.ts, after `listed.add`), so that a range whose bound was spent there ends as it does today.
- `laidWords` takes `newDict()` with `Contents` and `Resources` for `showsText`.

## Cases, beside the paper's
Number 11 becomes: one page with a counted mark among 100 good: asked; a laid mark alone: not; text beside `form-stream-undecodable` of count 0: not; the same page without text: asked. Number 4 gains: `( ) Tj` without `/V`: none; `(x) Tj` without `/V`: told; `/V <FEFF>`: none. Number 7 gains: a reference to an object that is `null`: none. One with `/Rect [0 0 0 0]` and a look with words: none. And the case of 3.
Old cases: the paper's list holds. Look also in reading's machine cases for a page with text and a mark of count 0 before the first run; I found none.

## Answers to what was asked
- **Does anything read worse?** Not by the text: tier 2 takes a page only by the unchanged rule, and ruling 4 is right for every simple font. One thing outside the package does, see "For Arch" 1.
- **Is the mark said too often?** With 4, 5 and 6 no: links, empty fields, buttons, plain highlights and unseen signatures say nothing. A filled form, a signature with its name, a typed note and a commented draft are marked, and there words really are missing. Left over: a program that copies marked words into `/Contents` gets a mark though the words are on the page (can't be told apart); and in a paper read page by page for its size, an empty field or a plain highlight is told (the cut keeps no more than that something is there). Both lean toward telling.
- **Round and round?** No. A page sent and not won is settled. With no worker it is owed, offered once a worker is there, and settled by that reading. A worker that ends on a page is found by halves and that page is settled `reader-ended`. A laid mark alone is `undecoded`, settled, so `repairsOf` (acquisition) never offers it.
- **Does a page go where it can't be helped?** With 1, no. The OCR worker refuses anything but a page of one picture (found/images pixels/page.ts:452-467) and the PDF worker leaves annotations out (engine.ts, `annotationMode: 0`), so ruling 8 is right.
- **PDF facts.** Held against pdf.js in node_modules: one byte a code for a simple font (`charsToGlyphs`: only with a `cMap` more), and its two-byte map keyed by the number, so `<0041>` is code 0x41; flags 1, 2, 4, 32; `setAppearance`. All as the paper says. `/Contents` of a link or a field as a description [not held]: a search of the web gave it only at second hand (references that restate ISO 32000, 12.5.2: words to be shown, or, for a kind that shows none, another description of it). It agrees with the paper and with found/redaction's own list. Good enough for A.
- **"Nothing turns firmer" is too much said.** Where tier 2 wins a page tier 1 got nothing of, the damage mark goes (`mergePdfWorker`), though the worker says it doesn't count what a damaged page lost (its contract, `PageText`). That is so today; A lets more pages come to it. Left: mostly the worker simply reads a filter that tier 1 doesn't (LZW), and a mark kept would be false there. A notice.
- **Older papers:** as the paper says.
- **Smaller?** 1 and 2 make it smaller. Nothing else can go.

## The paper's rulings
1 agreed. 2 agreed for pages without text, overruled for those with text (1 above). 3 agreed, by `mayBeWon`. 4 agreed. 5 agreed, with 3 above. 6a changed (4), 6b and 6c agreed, 6d narrowed (5). 7 agreed, with 6. 8 agreed. 9 agreed. 10 agreed, but it is NOT the one page left that counts as blank; see notices.

## For Arch
**Fold 1, `jnzxdh`:** agreed but for the condition, which 1 changes. In place of "runs when tier 1 left any character of a page undecoded that it may read, however much of the rest was decoded":
> Tier 2, the PDF worker, runs when on any page tier 1 counted characters that it could not decode, or read nothing of a page that it does not hold for blank or a picture, however much of the rest was decoded;

The rest as drafted. `0aqrrp`, `0mw9ck` and `e9yzxn` stay as they are. Its "owes" is right, but for point 1 below if it is taken.

1. **W. A new reading may be refused where no PDF worker is installed.** `costsWords` (intake/text src/ending.ts:95) keeps the held text where a page of the new one is unread for a reason the held page didn't have. After A one undecoded letter makes a page `no-pdf-worker` (or `pdf-worker-failed`), where a record from before A says nothing. So reading an old paper again there ends as "stays", though every page has the same words, and `readers_newer` is offered again and again. No words are lost. Mend, in the loop, after `was` is known:
   `if (was !== undefined && was.textSha256 !== null && was.textSha256 === record.textSha256) continue;`
   the same words cost none. It makes intake/text due, which neither br-p1-u7 nor arch47-ai changes. I recommend it with A, as a commit of its own, after a look for old cases that expect "stays" over identical words. If you would rather keep A at two packages, it goes first in C. How many teams have no PDF worker I don't know.
2. **Questions.** 1: (a), agreed, with the notices below. 2: told, agreed. 3: agreed, merged with C. 4: agreed, offered. 5: alike, agreed.
3. **Suites:** found/formats-pdf, found/reading, found/redaction test/find.test.ts, as the paper says; intake/text if 1 is taken. redaction and renditions read no marks (searched).

**Notices to raise once A lands, beside the paper's three (none raised by me):**
- found/formats-pdf: a page whose only content is a picture in an annotation's look (a stamp or a signature as an image) still counts as blank: `showsText` is false of it. Weight 2.
- found/formats-pdf: the text walk reads an inline picture's data as operators (`tokenize` without `inlineImages`, text.ts:757), so a `(` in it may swallow words after it with no mark. By reading only, never seen in a paper. Weight 3.
- found/formats-pdf: a composite font with `Identity-H` takes its codes' width from its `/ToUnicode` (fonts.ts:261); the encoding says two bytes. The sister of ruling 4. Weight 2.
- found/formats-pdf: a map that gives U+FFFD or NUL for its codes leaves no mark, so such a page stands empty and unmarked. Weight 2.
- found/reading: a page with text and a hole of unknown size can't be won by tier 2, even where that reads all of it (a form packed with LZW). Needs a change to `0aqrrp`'s reading. Weight 2.
- found/reading: the damage mark that goes when tier 2 wins (above). Weight 1.
