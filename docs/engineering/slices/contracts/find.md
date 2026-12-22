# Contract of `slice/find`

Written 22 December 2026 (harvest map §6 items 200-202, 232, 243, 311, 313, 321, 327; survey C §1, §2.2, §3 to §5, §7; `SURVEY.md` for the package list). Contract only, type-checked; no test run. "Old" is the read-only repository. The intake contracts were read as this branch has them.

**In short.** A member types one query. It is answered in lanes, each with its own order: documents, passages, the team's own text, marked passages, subjects, and one for each dimension. Every answer says how far each lane was looked in and what was not read. Beside the search: a browse with no words, "find in this", and selections to act on. Nothing is recorded by any of them.

## What a member would meet

### Settled, with the source
1. All the words, else any of them, and the answer says so (`pbn3q9`, `k8nvg1`). Phrases, prefixes, proximity and grouping always work (`qvabwp`).
2. Lanes are never ranked together or added up (`h231mb`). Relevance is an order and never a figure (`ne30sk`), worked out over what the caller sees (`6ay3kf`).
3. A search in a project looks in its selection. The whole record is one step away, and the answer says the step was taken (`ejktdf`, `ec0aqr`). No search is logged (`x2ecqv`).
4. A passage answer counts how the text in scope stands, held documents apart (`emxbh9`, `0qey3p`), over what the rest of the query put in scope (`gvmfpz`), bounded and saying so (`13fwm1`).
5. What the caller may not see moves nothing (`8vc2p7`, `m3nb22`).
6. "Find in this" records nothing. "Nothing here" is said only when every document was read (`r36beb`, `bxj6ma`). It uses no AI, gives a table's column as one match, and shows who already recorded a match (old DEC-164, made under Bob's K1468 and K1627).
7. A watch is told only to its member; a flag for a second look to everyone who sees the item (`25nyjs`; Bob, S23, 14 October).
8. A selection is the system's, for 300 seconds from its last reading (`22rztf`; "The 300-second term stands", old `RETRIEVAL-SUBSTRATE.md`). An ended one reads as one that never was (`7k1ch7`).
9. A result carries the document's provenance, not an id alone (Bob, 25 July 2026, item 2; `yh42e8`). Address and issuing body are searched (item 1; `421g38`).

### Decided by the session, with the tradeoff
10. **Documents and subjects are lanes too**, which `h231mb` does not list. A document is found by its name, address and issuing body, also when it is out of use; a person by name. *Against:* two more short lists to look through. The old design counted the same three routes apart (DEC-330 A15).
11. **A condition a lane's things cannot hold is asked of their document.** `sewer money.amount:>5000` finds passages with "sewer" in documents such a fact rests on. All such parts must hold of one document. *Against:* the passage and the fact may stand on different pages; "find in this" shows where.
12. **An `OR` between a money condition and a word is refused**, and so is excluding by one: a dimension is asked for all of its conditions together. The old code refused the same mix (R88). *Against:* the member runs two searches.
13. **The default focus is exactly the project's selection.** A project that has selected nothing finds nothing there, and the answer says that the selection is empty. *Against:* a new project's first search is empty until the member widens. `h0wn1x` keeps the width open, to be tried.
14. **In a focus, dimensions answer records that rest on a selected document.** *Against:* a fact stated without a document is found only in the whole record.
15. **What a member typed of an unreadable part is found by its words**, in the content lane. The index holds what programs read, so a page only a person could read would else never be found. *Against:* `slice/content` must search it.
16. **The team's writing counts as the "meaning" level**, documents' own facts as "documents". `y24kyr` has "record items" under documents, but a question about Y is not a document on Y. *Against:* the table needs a word.
17. **Every kind of text is searched**, comments, hidden slides and tracked deletions included, each hit saying which it is (`bqenb8`, `pzyr5w`). *Against:* more hits a member must read with care; `passage:says=document` leaves them out.
18. **Several captures of one address are each found.** `newer:none` leaves out those the source replaced. *Against:* a page watched daily can fill a page of hits.
19. **"Find in this" reads by the words of the team's own language**, and says which. A notice in another language would read "nothing" for money or requirements, so the answer names the language. *Against:* a member must notice it. No language of a document is recognized today.
20. **Searching everything takes several looks, never a background job.** Each answer is bounded, says so, and its next page goes on from there, so nothing need arrive later. This answers `e4pp29`. *Against:* a member pages through; a count past a bound stays "at least".
21. **A selection holds its things, not a rule.** The old one kept the query and could say only that something had moved. Now what changed or went is told thing by thing, what newly matches is counted, and nothing joins the set. *Against:* up to 10,000 rows for each, and the typed search is kept with it for its term, the one place a search is kept at all.
22. **Gone is one word** for removed and for no longer visible. The old answer told them apart. *Against:* a member can't tell why. Another member's selection reads as absent, where it had a refusal of its own.
23. **Passages and records can be held too**, not only documents and items, for "cite these together". For a record or a person the set can't tell whether it changed, and says that. *Against:* an act that must know has to check.
24. **"Everything" is refused where the look was cut**, as in a lane with more records than its owner goes through. *Against:* the member narrows first, but no act lands on a part called "all".
25. **Limits a member can meet:** 2,000 characters in a query; 200 hits a lane at once, 50 for the assistant; 200 documents named one by one; 1,000 documents carried from one lane to another; 1,000 documents in a tally; 100 values in a filter; 50 documents in one step of "find in this", and 200 characters in its phrase; 32 selections of 10,000 things, the one read longest ago giving way. *Against:* each can bite; all but the query's, the phrase's and the documents' named go on or say that they were cut.
26. **Any reader finds what a machine wrote or read**, labeled (`0xnnfv`), and a filter for it is not offered on passages, since the index is not told. *Against:* a member can't ask for scans alone, except by `content:how`.
27. **Browse puts documents, items and subjects in one list by date**, which is no ranking across lanes. *Against:* a subject's date is missing until entities tells it, and those come last.

### Truly Bob's
None new. **`qveq1w5bf`** (should `grade:>=B` mean "B and better"?) is in the viewer and touches this package only through `found/query`. The caps of `content:` are asked by a list and by `cap_under`, so his answer changes nothing here.

## Choices of structure, with tradeoffs

1. **One slot less: a slice's rows are declared to `kernel/dimension`.** A finding's legs need what a dimension's records need: fields, sight, order, counts. The survey's `registerArm` would be a second registry with a second judge. *Against:* the package's name says "dimension", and its entry needs a line.
2. **No slot to decorate a hit** (old `registerSearchDecoration`, `registerProjectionDecoration`). A screen asks the item's owner. *Against:* one more call for a page.
3. **`registerTeamText` gives text, never sight.** Find applies the record's sight of the item and nothing finer, so the owner leaves out what fewer may see. *Against:* a leak there is the owner's fault and shows here; each owner's blind check must look for it.
4. **Two ways into the index.** Documents' text in acquisition's own transaction (`88715r`); the team's text by projection (`pksm4g`), with a catch-up before each search. `unread` is true only for a change the caller may see, so a hidden project's work never sets it. *Against:* `88715r` reads as if both were in the write.
5. **A document's limits are written with its text**, read through the projector in the same transaction, so none is searchable before its limits are known. *Against:* one more read for each document.
6. **An item of the team's that is expunged** leaves the index at the next search or alarm, not in the same commit. *Against:* its words stand in a table for up to that long, answered to nobody.
7. **Facts judged for each caller are not indexed** (`grade`, `newer`, `source`, `text_state`): they are asked of the rows found, and such a look can be bounded. They are not sortable. *Against:* a member can't sort by grade.
8. **Marks of what is watched stay in `slice/following`**, and "since I last looked" is an instant the screen gives (`ui/feed` keeps it).
9. **A key for each match** (`MatchKey`) in place of the old saved query and its digest. A standing question asks `search` or `findInThis` again and compares. *Against:* its package keeps the keys it told.
10. **`readSelection` is a look that renews.** The term is no part of the record, and `22rztf` has reading renew. *Against:* `kernel/ops` says a look changes nothing.
11. **Dropped from the old code:** the projection plan and clear, `image`, `file`, `list` and `index` reads, the two forms of facet count, `contentaxis` (`textOf` answers it), the frontier (`slice/looks`), the count of hidden rows, action columns. The projects a member knows only by name are `kernel/authority`'s `directory`; the screen says they were not searched.

## What other packages must offer or change

**Blocks part of the code**

| Package | Change | For |
|---|---|---|
| `intake/capture` | a read of up to 200 documents at once, as `heldDocument` answers; the facts of a document without sight, and a feed of those that change with no write to its bundle | `documents`; the documents lane |
| `intake/acquisition` | a document's current units without sight, a batch at a time; what it was recognized as and its format, for up to 200 documents | making the index again, as after a restore; `document_kind`, `format` |
| `slice/content` | `contentWhere` takes words, matched against what members typed, with the words around the match; the text of an observation as `TeamText` | 15; observations |
| `found/recognisers` | matchers of amounts, dates and periods, and sentences that require, with the words of a language | `findInThis` |
| `found/jurisdictions` | the words for requiring ("shall", "must") in each language's shared list, which has currency signs, scales, months and units of time | the same |

**Smaller**

- `kernel/dimension`: its comments and `m3hdz1` say that a slice may declare rows to a search, with no relationship kind.
- `substrate/entities`: when an entity was registered (27). A read by parsed words would spare a scan.
- `intake/acquisition`: `UnitIndexed` says whether a machine read the unit (26); the language of a text, once one is recognized (19).
- `slice/bias`, `slice/operations`, `slice/publication`, `slice/guides`: say which of their bundles have text a search may find, as `TeamText`. Until then none of theirs is found.
- `kernel/ops`: a line on a look that renews a lease.
- `edge/words`: the codes here.

**What the packages above do**

- `slice/projects`: fills `registerFocus`; declares its projects, objectives and reports as team texts.
- `slice/following`: fills `registerMarks`; the watch only for its member.
- `slice/inquiry`, `slice/steps`, `slice/case-drafts`, `slice/action` and the others that hold text: `registerTeamText` for each bundle type. Inquiry also declares its legs to `kernel/dimension`.
- Whoever keeps standing questions: asks again under the member's own sight. The scheduler's class is not admitted, since it sees every project; how a call is made for a member who is away is that package's to settle with `kernel/credentials`.
- `slice/case-preparation`: what a case says was searched is read from the log (`slice/looks`), not from here, since a member's searches are not kept.
- The root: opens a projector for find on every scope with team text; names `slice/find` in `CaptureStart.forgetters`; registers the team texts of the packages below; starts find after every dimension.

## Technical questions

- **T1. `h231mb` names its lanes.** *Recommend, and written:* add documents and subjects (10), and a slice's own rows (structure 1).
- **T2. `e4pp29`.** *Recommend, and written:* close it: no search answers later at level 1; each look is bounded and taken up (20). A background form is then a new op if level 3 needs it (`c48g7v`).
- **T3. `88715r` against `pksm4g`.** *Recommend:* say in `88715r` that documents' text is changed in the write, and the team's text before the next search answers.
- **T4. `y24kyr`'s table.** *Recommend:* the team's own text under meaning (16).
- **T5. `emxbh9`'s states.** *Recommend:* add "being read, searched so far", and "a source cited and not captured", which have no place in its list.
- **T6. `58xw4m`.** *Recommend:* say that a held selection may hold things whose change can't be told, and says so.
- **T7. `r36beb` is provisional** and "nothing designs them further". *Recommend:* settle it on this contract.
- **T8. Links.** `gvtv4t` implements `y00stt` and `fvnxka` whole; their states and repairs are acquisition's and looks'. *Recommend:* leave them, and link `kqqm58`, `1y40v2` and `421g38` here.

## Provisional

`kqqm58`, `r36beb`, `ne30sk`, `6ay3kf`, `pksm4g`, `4nrjbb`, `kgdkx4`, `w62e6h`, `pzyr5w`, `f37tfh` are provisional in the canon and followed. `h0wn1x` is open and followed as in 13.
