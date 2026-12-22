# The open notices of the foundations and four fleet workers

22 December 2026, branch `claude/s-notices-found`. All 55 open notices on 18 packages were read against contract and code: 49 change nothing here, 3 changed a citation's title, 3 changed behavior or a contract. None is left open. Item 343's work is done in `found/images`; `found/signatures` needs none. `found/formats`, `fleet/browser`, `keyholder`, `ai-tester` and `provider-programs` are other units'.

**What changed**
- `found/images` (item 343): the three dates `unnamed-source-time.md` names are gone from a cleaned copy. Its line "Word dates are removed" was wrong: Word's newer `w16du:dateUtc` stayed. Also gone: the names and times of document tasks, of a pivot table's last refresh; in a shared workbook, the time each user opened it and who changed a comment; and PowerPoint's `revisionInfo` and `changesInfos` parts. **Checked against Microsoft's published descriptions and files made to them, not a file from each program, and no copy was opened in Office.**
- `found/formats-pdf` (`8gthb9`): a range gives the links its pages make. Before, only a whole reading did, which a large PDF is refused.
- `found/jurisdictions` (`vh1bas`, item 350 (c)): a guide may carry `confirm_by`. Oakland's consent decree guide does.
- `fleet/ocr-worker`: a page past the end of a large PDF is told from the count in the refusal. Before, a first page that could not be cut made the answer `capture-too-large`.

**Contract changes, for the coordinator to raise**

| Item | Change | Users |
|---|---|---|
| `found/formats-pdf` `PdfRangeReading`, `PageRange` | `links`, required; a range also ends before the page that would pass 65,536 links | `found/reading` (its test support is changed here); `intake/acquisition` through it, which should keep them |
| `found/images` `cleanDocument` | comment: which dates go, and that a required one is written as 1 January 1980 | none yet; `slice/case-preparation` when written |
| `found/jurisdictions` `rereadDue` | comment: answers of a guide too | `substrate/time` (nothing to do); `slice/guides` should show the date, which stands in each of `bases` |

**Tests.** No old test was ported: the old code has none of this. Added 6: 3 in images (all failed before), 2 in formats-pdf, 1 in jurisdictions; 1 extended in ocr-worker (failed before). None dropped. Passing: images 122, formats-pdf 215, jurisdictions 232, ocr-worker 48, reading 132. The 60 type-checks of `formats-pdf`'s users pass. Packages with only a retitled citation were not run.

**Decisions**
1. A date the format requires becomes `1980-01-01T00:00:00`, as the copy's ZIP already has. *Tradeoff:* a false date, plainly so, against a file Office may call damaged.
2. A slide comment's `startDate` and `dueDate` stay: a member set them, and they don't say when anything was written. *Tradeoff:* a start date could be the day itself.
3. Files attached to a whole PDF come with its first page's range. *Tradeoff:* that range is slower where there are many.
4. Oakland's guide is to be confirmed by 22 March 2027, three months after it was read, since the court was to act "in the coming months". *Tradeoff:* an earlier rereading, against a stale statement.
5. The validator checks the date's form, not that a guide with a dated event has one, since it can't tell from free text; a test asks it of the shipped guides. *Tradeoff:* a profile from elsewhere could omit it.

**Question, technical, `eesct0`:** an older result "joins once it has been scored again" at the newer gate version, but `measure` refuses a set of another version, and says `version_other`. *Recommend:* settle it with the next `GATE_VERSION`, which should say which older sets it still scores. Nothing is lost before then. No question for Bob.

**Seen, not changed:** stale citation titles in `found/id-spaces` (`s08k24`) and `found/readers-civic` (`x05tda`), for their next change. `claude/new5` makes the same retitling in `file-scanner`.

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
| n6qqxsz0v | reading | (a) | The cursor is kept unread |
| nvxjgt6hd | reading | (a) | `regionsOf` takes `imagesListed` |
| ncgpyynz3 | redaction | (a) | `numbers` is not in `text`; a label's words are an attribute, which `hiddenOf` searches |
| nfs9vep22 | redaction | (a) | The package's own new entry says what the contract does |
| njgfz5d83 | redaction | (a) | What is over a limit is refused `too_large`, as before |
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
