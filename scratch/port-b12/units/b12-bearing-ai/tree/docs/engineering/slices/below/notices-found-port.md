# The open notices of the foundations and four fleet workers

22 December 2026, branch `claude/s-notices-found`. All 66 notices on 18 packages, 11 of them raised after the branch was cut and found when main was merged in, were read against contract and code: 58 change nothing here, 3 changed a citation's title, 5 changed behavior or a contract. None is left without a row. Item 343's work is done in `found/images`; `found/signatures` needs none. `found/formats`, `fleet/browser`, `keyholder`, `ai-tester` and `provider-programs` are other units'.

**What changed**
- `found/images` (item 343): the three dates `unnamed-source-time.md` names are gone from a cleaned copy. Its line "Word dates are removed" was wrong: Word's newer `w16du:dateUtc` stayed. Also gone: the names and times of document tasks, of a pivot table's last refresh; in a shared workbook, the time each user opened it and who changed a comment; and PowerPoint's `revisionInfo` and `changesInfos` parts. **Checked against Microsoft's published descriptions and files made to them, not a file from each program, and no copy was opened in Office.**
- `found/formats-pdf` (`8gthb9`): a range gives the links its pages make. Before, only a whole reading did, which a large PDF is refused.
- `found/jurisdictions` (`vh1bas`, item 350 (c)): a guide may carry `confirm_by`. Oakland's consent decree guide does.
- `fleet/ocr-worker`: a page past the end of a large PDF is told from the count in the refusal. Before, a first page that could not be cut made the answer `capture-too-large`.

**Contract changes, for the coordinator to raise**

| Item | Change | Users |
|---|---|---|
| `found/formats-pdf` `PdfRangeReading`, `PageRange` | `links`, required; a range also ends before the page that would pass 65,536 links, the files attached to the whole document counting as its first page's | `found/reading` (its test support is changed here); `intake/acquisition` through it, which should keep them |
| `found/images` `cleanDocument` | comment: which dates go, and that a required one is written as 1 January 1980 | none yet; `slice/case-preparation` when written |
| `found/runtime-limits` `BoundNames` for `pdf` | new row `range_links`, 65,536 | `found/formats-pdf`; the 8 other contracts that use `BoundKey` type-check unchanged |
| `found/reading` `PieceAnswer.structure`, `StructureStep` (new), `ReadingStep`, `ReadingAnswer`, `LocalStep`, `ReadingPiece.structure` (new), `StructureRead` (new), `FirstFacts` (`structure` and `structureRefused` gone) | a document's structure comes in pieces | none in a contract: `intake/acquisition` drives these and is not written yet |
| `found/redaction` `too_large` | comment: also a file holding more beside its text than can be held at once, which it always refused | none changes |
| `found/jurisdictions` `rereadDue` | comment: answers of a guide too | `substrate/time` (nothing to do); `slice/guides` shows the date (see Landing) |
| `slice/guides` `ProfileGuide` | `confirmBy` in each of `bases`, required, `null` where a profile names no date | none in code; the screen that shows a guide |

**Tests.** No old test was ported: the old code has none of this. Added 6: 3 in images (all failed before), 2 in formats-pdf, 1 in jurisdictions; 1 extended in ocr-worker (failed before). None dropped. Passing: images 122, formats-pdf 215, jurisdictions 232, ocr-worker 48, reading 132. The 60 type-checks of `formats-pdf`'s users pass. Packages with only a retitled citation were not run.

**Decisions**
1. A date the format requires becomes `1980-01-01T00:00:00`, as the copy's ZIP already has. *Tradeoff:* a false date, plainly so, against a file Office may call damaged.
2. A slide comment's `startDate` and `dueDate` stay: a member set them, and they don't say when anything was written. *Tradeoff:* a start date could be the day itself.
3. Files attached to a whole PDF come with its first page's range. *Tradeoff:* that range is slower where there are many.
4. Oakland's guide is to be confirmed by 22 March 2027, three months after it was read, since the court was to act "in the coming months". *Tradeoff:* an earlier rereading, against a stale statement.
5. The validator checks the date's form, not that a guide with a dated event has one, since it can't tell from free text; a test asks it of the shipped guides. *Tradeoff:* a profile from elsewhere could omit it.

**Question, technical, `eesct0`:** an older result "joins once it has been scored again" at the newer gate version, but `measure` refuses a set of another version, and says `version_other`. *Recommend:* settle it with the next `GATE_VERSION`, which should say which older sets it still scores. Nothing is lost before then. No question for Bob.

**Seen:** stale citation titles in `found/id-spaces` (`s08k24`) and `found/readers-civic` (`x05tda`), corrected at the landing. `claude/new5` made the same retitling in `file-scanner`.

## Every notice

| Id | Package | | Why |
|---|---|---|---|
| nz7dv9fes | runtime-limits | (a) | The figures of `w55c14` are unchanged; a single compressed file is held to the same rows |
| nv0qhmwm9 | calc | (a) | `19f91f`: returns codes, prints no case |
| nhmnz3ckt | passages | (a) | `19f91f`, the same |
| nvp8ydrxd | signatures | (a) | Which token is second is recorded by `intake/fetch`; `timestampRequest` and `timestampInstant` serve both |
| nadv9mkjp | signatures | (a) | No second signed document, so `NS_AI_LIST` is still the only namespace |
| n5e3fkgp7 | text-chain | (a) | Which page goes to OCR is `found/reading`'s (`rules/tiers.ts`) |
| nmhjm36h8 | text-chain | (a) | A step's letter comes from the caller; no score is read |
| n2ee891k9 | text-chain | (a) | `19f91f` |
| nbsknnvft | formats-container | (a) | `readPartPieces` gives a part of any number of items in pieces |
| njqbyymfk | formats-container | (a) | Built: `PackedFormat`, `data-after-end`; a ZIP with a tail is `eocd-not-found` |
| ngfmb9pf6 | formats-container | (b) | Title, in two places; no reader of `.doc` or `.xls` is here |
| njb25z609 | formats-pdf | (c) | A range had no links |
| nk853p1ja | formats-pdf | (a) | No `.doc` or `.xls` here |
| n9y8yhvjy | query | (b) | Title, in five places; `sortable` is the caller's to state |
| n0mg5hw9f | jurisdictions | (c) | `confirm_by` was an unknown field on a guide |
| n71cvs5yf | images | (a) | Draws the page asked for; which are asked is the caller's |
| nd7720ef7 | images | (a) | The PDF worker's version is not seen here |
| n1vt8k8fr | images | (a) | Places no text |
| nnah0jrbw | readers-civic | (a) | Reads what was captured; watches nothing |
| n8t8pn5h8 | readers-civic | (a) | The rule for a reader is the same; only fleet workers' programs left the tier |
| n7xgfwam4 | ai-gate | (a) | `PASS_MARKS.gate.investigate` is already judged on the gate's own items |
| nk1cd5kr0 | ai-gate | (a) | `joinMeasures` already refuses two versions; see the question |
| ne6feef5y | ai-gate | (a) | `19f91f` |
| n3a9h4m0s | reading | (a) | `images-undetermined` is read by `picturesUnlisted` |
| nf7teayf3 | reading | (c) | It called `structure()`, refused where `structurePiece` gives everything; it now reads by pieces |
| ng4jz4gc3 | reading | (c) | The same change. A refusal of the text is given with its limit, as before |
| n5863m54q | reading | (a) | The new sentence is of registers' rows, which this does not read |
| ny2yhcdm1 | reading | (a) | A document over a part's limit is already refused with `over-limit`, its size and the limit |
| n6qqxsz0v | reading | (a) | The cursor is kept unread |
| nvxjgt6hd | reading | (a) | `regionsOf` takes `imagesListed` |
| ncgpyynz3 | redaction | (a) | `numbers` is not in `text`; a label's words are an attribute, which `hiddenOf` searches |
| nfs9vep22 | redaction | (a) | The package's own new entry says what the contract does |
| njgfz5d83 | redaction | (a) | Both changes: a copy is proved against the whole file held at once, so `structure()`, made for a caller that holds all of it, is the right one, and its refusal is `too_large`, as before; the contract now says so |
| n45t8zzms | redaction | (a) | The cursor is handed straight back |
| ntp7ej7wp | pdf-worker | (a) | Uses `withoutPictures` and the refusal's `pages` already |
| n4061s91y | pdf-worker | (a) | Gives text alone and never calls a document whole; `found/reading` marks the pictures |
| n4239zzab | pdf-worker | (a) | OpenDocument; it reads PDFs alone |
| neckd1nb7 | pdf-worker | (a) | Office envelope, the same |
| nq13r1qse | pdf-worker | (a) | Office parts, the same |
| n67t962jm | pdf-worker | (a) | Answers the range asked, and a large file a page at a time |
| n9bfc5jbd | pdf-worker | (a) | Counts no members |
| nq27906hx | pdf-worker | (a) | Its own line is unchanged |
| n56jv20pb | pdf-worker | (a) | `19f91f` |
| n3zpnhwms | pdf-worker | (a) | The new words are of the program host |
| ngc29kcxj | pdf-worker | (a) | The exception is the keyholder's; this has a binding alone |
| n2c909f2s | pdf-worker | (a) | No `.doc` or `.xls` here |
| ns01qkenp | ocr-worker | (c) | `factsOf` cut page 0 to learn the count |
| nrft4qf5w | ocr-worker | (a) | Its own line is unchanged |
| nv9x399gf | ocr-worker | (a) | Counts no members |
| n111dqpy4 | ocr-worker | (a) | The new words are of the program host |
| ngp31j02s | ocr-worker | (a) | The exception is the keyholder's; this has a binding alone |
| n18naqzy1 | file-scanner | (b) | Title of a citation; its own line is unchanged |
| nfza5k09p | file-scanner | (a) | Counts no members |
| n5bm6qw83 | file-scanner | (a) | The new words are of the program host |
| nn3fjrwt8 | file-scanner | (a) | The exception is the keyholder's; this has a binding alone |
| n05gcpkvz | sheet-worker | (a) | Counts no members |
| n3z83m3ms | sheet-worker | (a) | Its own line is unchanged |
| n3vj995d9 | sheet-worker | (a) | The new words are of the program host |
| nbvag7eg9 | sheet-worker | (a) | The exception is the keyholder's; this has a binding alone |
| nr541qfxk | runtime-limits | (a) | The new sentence names limits that have rows already; no figure moves |
| n7054vd8b | formats-container | (a) | A part over its limit is already refused with its size and the limit |
| nnnv8h89v | formats-pdf | (a) | Registers' rows, not PDFs |
| nj6ej7h64 | formats-pdf | (a) | The new limits are of office files |
| nsz5mke89 | pdf-worker | (a) | The same |
| nwyejb0vm | ocr-worker | (a) | The same |
| nk1zmnx9z | sheet-worker | (a) | Recomputes a workbook; how its reading is refused is `found/formats`' |

## Fixes

The blind check's eight findings (`notices-found-verify.md`): **eight fixed, none rejected.** Each has a test that asks for it, except V7 (rows) and V8 (a row, in the limits' own table test).

| Id | | Why |
|---|---|---|
| V1 | fixed | The `time` of a reaction and of an older task history is written as 1 January 1980. Both attributes stand in the Open XML SDK's published schema data |
| V2 | fixed | A reaction's `dateUtc` goes, and its `userId`, `userName` and `userProvider` are emptied. The names were checked in a published copy of the schema and in files that carry Word's reactions; the first is optional, the others required. Microsoft's own page is blocked here |
| V3 | fixed | `userId` and `providerId` of `p15:presenceInfo` are emptied |
| V4 | fixed | `meta:date-string` is emptied, and so are a commenter's initials under `loext:sender-initials`, which LibreOffice's source writes for OpenDocument before 1.3: the same leak, found while checking |
| V5 | fixed | A range yields within annotations, a link's glyphs, a name tree and each 256 KB hashed; a file is hashed once a range, however many links name it, and a tree of destinations is read once a range, not once a link |
| V6 | fixed | Attached files count as links of the first page, so its range ends sooner. That page alone still gives all of its own, as a page of more links does; the contract says so |
| V7 | fixed | Main merged in, and every notice open now has a row. `nfk5b9snv` is no longer listed as open; `UnreadCode`'s change is of a comment, and `links-unread` still counts for no text |
| V8 | fixed | `limit.pdf.range_links`, a row of its own |

**`found/reading` in pieces.** The first piece of a document carries the first of its structure; where there is more, a step `structure` reads it on after the text, each piece landed with no units. The facts come with the last. A refusal there costs the rest of the structure and no text, and is stated in its place. The stored state has a new form, so a reading in progress begins again.

**For `intake/acquisition`, when written:** answer the step `structure`, and store `ReadingPiece.structure` from every piece, not `first.structure`.

**Decisions**
1. The rest of a structure is read after the text, not before. *Tradeoff:* in a document of over 4,096 such items its facts are known later, against text searchable sooner.
2. `found/redaction` keeps `structure()`. *Tradeoff:* a file of very many changes can't be redacted, against a copy that can't be proved.
3. In LibreOffice's and Office's files the forms are those published; no file saved by either was opened here.

**Tests.** Added 8: 2 in images, 2 in formats-pdf, 3 in reading, 1 row in runtime-limits' table. In `found/reading`, six tests that read the old shape now read the piece's `structure`; what they assert is unchanged. Passing: images 124, formats-pdf 217, reading 135, runtime-limits 25. All 73 type-checks of what uses `found/runtime-limits` pass.

## Landing

Main merged in with no conflict, and no package was changed by both sides, so none of the tests above was run again. The whole tree type-checks. Of the 66 notices in the table, 62 were still open and are closed with this pull request; four (`n18naqzy1`, `nbsknnvft`, `nfza5k09p`, `njqbyymfk`) had been closed already. None is left.

**Changed at the landing,** since the report asks it of another package and `vh1bas` settles it: `slice/guides` gives, beside the basis of each profile that gives a guide, the date that profile says to confirm it by. Before, it dropped the date, so nobody would have seen that Oakland's consent decree guide is to be confirmed by 22 March 2027. Two of its cases were extended; its 101 tests pass. The six stale citations in `found/readers-civic` and the two in `found/id-spaces` have their entries' present titles; comments only, so their tests were not run.

**Left open:**
- `intake/acquisition`, when written: answer the step `structure`, store `ReadingPiece.structure` from every piece, and keep a range's `links`.
- `slice/case-preparation`, when written: `cleanDocument` writes a date the format requires as 1 January 1980.
- `eesct0`, technical, for the coordinator: the question above.
- No file saved by Office or LibreOffice was opened, before or after cleaning.

No question is Bob's, so there is no `FOR-BOB-notices-found.md`.

## For harvest map §6

**The open notices of the foundations and four fleet workers** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243, in the order of item 354; `../engineering/slices/below/notices-found-port.md`). (a) *A date that an office format requires is written in a cleaned copy as 1 January 1980* (item 343; `tk2hrm`, `k8jkfx`). *Tradeoff:* a false date, plainly so, against a file Office may call damaged. (b) *The start and due dates a member set on a slide comment's task stay in a cleaned copy.* *Tradeoff:* a start date could be the day itself. (c) *The files attached to a whole PDF come with the range that reads its first page, and count toward the 65,536 links at which a range ends* (`8gthb9`). *Tradeoff:* that range is slower where there are many. (d) *What a document holds beside its text is read in pieces, after the text where one piece doesn't hold it all.* *Tradeoff:* in a document of over 4,096 such items its facts are known later, against text searchable sooner. (e) *A redacted copy is still proved with everything the file holds in hand at once.* *Tradeoff:* a file of very many changes can't be redacted, against a copy that can't be proved. (f) *Oakland's consent decree guide is to be confirmed by 22 March 2027,* three months after it was read, and a guide's answer shows that date with each profile's basis (`vh1bas`). *Tradeoff:* an earlier rereading, against a stale statement. (g) *The validator checks the form of that date, not that a guide with a dated event has one,* which it can't tell from free text; a test asks it of the shipped guides. *Tradeoff:* a profile from elsewhere could omit it. No canon change.
