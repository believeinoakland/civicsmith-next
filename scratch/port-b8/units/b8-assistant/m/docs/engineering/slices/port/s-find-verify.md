# `slice/find`: blind verification

23 December 2026, commit `dff2ec36` on `claude/s-find`. Judged against the canon, the contract and the task. The package's tests were not run; each probe was new and ran in workerd over the package's own test world. Paths are from `packages/slice/find`. The builder's report was opened after the code was read and before the probes, so the reading was not wholly blind: it states the choices behind V20 and V22, and what was not tested (V23).

13 defects, 11 gaps, 1 on the standards. V1 to V6 matter most.

Found sound, by reading: sight is applied to what the index has not taken in as to the rest; no look writes; the clock and randomness are passed in, and only the secret and the registrations outlive a request. No old ids, open-work marks or foreign SQL were found in the package. `canon stale --local` could not run here, so citation titles were not checked by it.

## V1 (defect) `src/projecting.ts:198`

One large note in a script other than Latin stops the whole index for good. The index writes each such letter as five characters, so a note the record takes (1 MiB at most) can pass the store's limit of 2,098,176 bytes a row. The write throws, `find-projection` throws at every firing, and nothing after it is taken in: no other note, no document's facts, no owed text. `findRebuild` throws too, so a copy holding such a note cannot finish being put back.

*Evidence.* Probe: a note of 480,000 characters of Cyrillic (432,000 letters), then a small one. The consumer threw, the index held 0 items, and `findRebuild(...).rebuild` threw `find: a statement was refused (statement_refused)`. Until it is mended every search reads the whole change feed from the last position.

*Breaks.* contract `find-projection` and `findRebuild`; p5p0rd; t6kyg6; 56px7a.

## V2 (defect) `src/lanes.ts:277`

A page skips a thing when the last thing given is gone. The position keeps that thing's id and how many were given; when the id is no longer found, as many are passed over as were given, though one fewer now stands before.

*Evidence.* Probe, six notes, the last changed first: page 1 gave 5, 4; 4 was removed; page 2 gave 2, 1, 0. Note 3 is on no page. The same in the passages lane when the last document given was closed to the caller: 1, 0, then 4, 2, never 3.

*Breaks.* t144kd (no row on two pages or on none); contract `search` (everything in scope can be read in turn).

## V3 (defect) `src/lanes.ts:277`

A page gives again what was given when the last thing given changed, since its new place in the order is taken as where the page ended. Any reordering between pages does the same, relevance included.

*Evidence.* Probe: page 1 gave 5, 4, 3; note 3 was revised and moved to the top; page 2 gave 5, 4, 2, 1, 0.

*Breaks.* t144kd; contract `Looked` (the next page takes the look up where it ended).

## V4 (defect) `src/find-in.ts:500`

"Find in this" says `nothing` of a kind that a document in scope holds. Its position is a number of documents, counted in a list made afresh for each page. When an earlier document closes to the caller or leaves the focus, the next one is passed over and named nowhere; one that joins before the place has an earlier one read twice and is itself never read.

*Evidence.* Probe: 52 documents, the 51st by id the only match. Page 1 looked in 50. The first was then limited away. Page 2: no match, `cameOut: nothing`, `notRead: []`, `inScope: 51`, `lookedIn: 51`. Asked from the start, the same find gives the match.

*Breaks.* r36beb ("Nothing here" only when every capture was read); contract `KindCameOut`, `FoundInThis`.

## V5 (defect) `src/find-in.ts:200`

A document read again between two pages has the rest of its text passed over in silence, and a kind then comes out as `nothing`. `batches` returns when `unitsHeld` refuses the old position (`reading_replaced`), and nothing is put in `notRead` or `unread`.

*Evidence.* Probe: a document of 450 paragraphs, with a phrase at 250 and 251 and `$5,000` at 300. Page 1 (limit 1) gave the first phrase; the document was read again; page 2 gave no match, `money: nothing`, `notRead: []`, no next page. The second phrase was lost too.

*Breaks.* r36beb; contract `KindCameOut`, `NotReadFor`; 8ghvb1.

## V6 (defect) `src/records-lane.ts:131`

A record is dropped as already given when it never was. An earlier way is tried again over every document the record cites, not over those in scope and narrowed to, over which that way was really asked.

*Evidence.* Probe: TOLL-1 cites C (grade C) and B; within the documents [B], `joint` finds TOLL-1 and TOLL-2, `grade:C` finds none, and `grade:C OR joint` finds TOLL-2 alone. `countMatches` answers 1, `whole`.

*Breaks.* contract `SearchAsk` (once, at the first part it meets), `Query`, `Looked` `whole`; h231mb.

## V7 (defect) `src/records-lane.ts:92`

The same between batches of a scope of more than 1,000 documents. `givenBefore` is asked of all a record cites, so one that cites an earlier document the search is not narrowed to counts as given then, and is on no page.

*Evidence.* Probe: a focus of 1,001 documents, the first set aside, narrowed to `awaiting_review`. TOLL-both cites the first and the last: the focus gives TOLL-last alone over all its pages, and the whole record gives both.

*Breaks.* contract `Looked` (its pages go on to the documents not carried over), `Only`.

## V8 (defect) `src/tally.ts:94`

A search can throw where an owner cannot answer. The tally asks owners itself, outside `orUnreadable`. Where the query has two owners' conditions and no passage held the words, the passages lane never asked the second, and the tally does.

*Evidence.* Probe: `absent tolls.amount:>5 content:cited=yes`, the reader of what is cited not registered: the op threw `find: the lane content could not be read (cited_unreadable)`. With a word the document holds, the lane answers `unreadable` as it should. `countMatches` takes the same path.

*Breaks.* contract `NotSearched` (`unreadable`: the other lanes stand); 8ghvb1; 19f91f.

## V9 (defect) `src/content-lane.ts:55`

A piece whose cap is undetermined is left out of a search by cap, unmarked and uncounted. `contentWhere` gives only caps that are the letter, and find never asks it for the undetermined ones; `undetermined` is always empty in this lane and for documents found through content (`src/facts.ts:370`).

*Evidence.* Probe: a marked paragraph whose cap reads `undetermined` (`unmeasured_step`). `content:cap=B` and `content:cap_under=A` find nothing and mark nothing. The contract names `content:cap` as its example of such a mark.

*Breaks.* zxxqde; 8ghvb1; contract `Query`, `Hit`.

## V10 (defect) `src/sought.ts:66`

Of two contrary parts about `cited` the last alone counts. `contentWhere` is given the last, and `pieceMeets` answers true for `cited`, so the first is dropped unsaid.

*Evidence.* Probe, one piece nothing cites: `content:cited=yes content:cited=no` finds it, and finds its document; the other way round finds nothing.

*Breaks.* contract `Query` (what stands side by side must all hold); pbn3q9.

## V11 (defect) `src/checking.ts:109`

The operator's check names a dimension's type as undeclared when the dimension answers no search. `answering` holds only the packages with a `find`; `notAnswering` holds the others and is not asked.

*Evidence.* By reading, not run: a bundle of a type in the `recordTypes` of an entry with `find: null` passes both tests and is given `type_undeclared`, though `vocabulary` names its owner in `notSearched`.

*Breaks.* contract `IndexFault` (neither as a team text nor as a dimension's).

## V12 (defect) `src/checking.ts:48`

The operator's check calls an index sound that finds nothing. It compares `item` and `document` with the record and a unit's words with acquisition, but never `item_words` or `document_words`, which searches ask, nor a unit's kind, envelope, hidden or machine marks.

*Evidence.* Probe: `item_words` and `document_words` emptied, and every unit turned into a hidden footnote of the envelope. The check gave no fault over all its pages; the note and the document were found by none of their words.

*Breaks.* contract `IndexFault` `differs` (its words, facts, limits or current reading); 88715r.

## V13 (defect) `src/positions.ts:48`

The next page of a browse by name is refused after a long name. The position holds the name it stopped at, and `opened` refuses any text over 40,000 characters, which about 20,000 bytes of name reach.

*Evidence.* Probe: three notes with titles of 25,000 letters, `order: name`, limit 1. The answer's own `next`, 50,144 characters long, is refused `position_malformed`.

*Breaks.* contract `browse`, `PositionMalformed` (a position this read did not make); t144kd.

## V14 (gap) `src/facts.ts:310`

A query with an owner's condition costs without bound. The owner's records are read to their end to say which documents to look in, with no bound but 1,000 distinct documents, again at every look and again for the tally.

*Evidence.* Probe: 10,000 records resting on one document; one page of one passage asked the owner 150 times, 200 records each, and said `whole`.

*Breaks.* 13fwm1; contract `Cut` `own_bound`; aqe6nw.

## V15 (gap) `src/find-in.ts:137`

"Find in this" reads a large document whole for each page, outside its own bound. For money or dates `#columnsHeld` goes through every unit before the first match is taken, whether or not it has a table, and a resumed page goes through all the batches before its place again (:540). `LOOK_CHARS` counts neither.

*Evidence.* By reading: a page may do this for 50 documents, and paging through one long volume costs the square of its length. The registry's every name is also loaded for each page (`src/people.ts:19`).

*Breaks.* contract `FIND_DOCUMENTS_MAX`; 13fwm1; kr2j97.

## V16 (gap) `src/text-index.ts:124`

Bringing one document's text up is a single step of a run, however long the document, and an interrupted one begins again from its first unit. A volume too long for one firing never ends, and keeps its place at the head of the queue.

*Evidence.* By reading: `bringText` loops to the document's end and keeps no place; `RUN_STEPS` allows 60 documents a run, and `findRebuild` uses the same run as one part.

*Breaks.* contract `find-projection` (a run cut short goes on where it stood), `findRebuild` (a part at each call); p5p0rd.

## V17 (gap) `src/fresh.ts:46`

How much a search reads and binds of what the index has not taken in has no bound. Every change since each place's position is read at every call, and the ids of all of them go into one bound text, which the store refuses past 2,098,176 bytes. A search then throws.

*Evidence.* By reading: `stale` is unbounded and `withinValueLimit` guards each statement. At about 30 bytes an id some 70,000 changed documents or items reach it, as in a large copy just put back. V1 makes the backlog permanent.

*Breaks.* contract `AskRead.unread` (what is not read is said); 56px7a.

## V18 (gap) `src/fresh.ts:65`

What a member just wrote can be missing from their answer after a burst elsewhere. The comment says the last to change is read first; the order is by place, the last project first and team-wide scopes last, so an older burst in a project uses the bound up. Over several pages of a feed an item changed again also keeps its older place.

*Evidence.* Probe: 1,001 notes in a project, a minute later one shared note. Its author's search finds nothing, with `unread: true`.

*Breaks.* contract `search` (a member finds what they just wrote).

## V19 (gap) `src/search.ts:72`

A wider reading that has too many ways is not run, and the answer does not say so. It reads `joined: all`, `allFoundNone: null`, which the contract keeps for an ask that has no wider reading or forbids it.

*Evidence.* Probe: 65 parts `name:n0` to `name:n64`, a document named `n0.txt`. With `join: null`: no hit, no warning, `whole`. With `join: any`: `query_too_large`.

*Breaks.* k8nvg1; contract `SearchAsk.join`, `AskRead`; 3qjs2b.

## V20 (gap) `src/facts.ts:344`

Two conditions on one dimension must be met by one record, which the contract does not say. It says that one document must meet all such parts, and a document on which two records rest meets both.

*Evidence.* Probe: a document cited by a toll of 9 and a waiver of 900. `rose tolls.amount:<50` finds it, `rose tolls.kind:waiver` finds it, and both together find nothing, `whole`. Either the code or the words of `Query` must give way.

*Breaks.* contract `Query`; 9tr6f2.

## V21 (gap) `src/lanes.ts:183`

`type` is published as sortable for every dimension's lane and is not sorted on there: only names beginning with the lane's own are taken. The answer says `own`, with no warning.

*Evidence.* By reading: `src/vocabulary.ts:189` lists it sortable, `of` every dimension; `orderFor` tests `field.startsWith(`${lane}.`)`, and `FindAsk.order` takes only an owner's field. Tested for documents alone.

*Breaks.* t144kd (every field listed as sortable can be sorted on); 5besgf.

## V22 (gap) `src/standing-asks.ts:36`

`findStanding` answers another thing than `findInThis`: the row of a match in a sheet is always `null`, also where its cells can be read, and nothing says so.

*Evidence.* By reading: `findInThis` runs `foundWithRows`, `findStanding` runs `foundIn`, which leaves `row: null`.

*Breaks.* contract `findStanding` (what `searchStanding` is to `search`), `FoundHere.row`.

## V23 (gap) `test/workers/passages.cases.ts:249`

Promises no case shows. No page is read while the record changes, but for one more note (V2 to V5 lived there). Never exercised: `content:cap` and a mark of it; `readBetter`; `nothingReads`; the whys `over_limit`, `damaged`, `encrypted`, `no-reader`, `no_text`; `language_unheld`; two owners' conditions with one unreadable; a team's text of real length in another script; the check of the two word tables.

*Evidence.* Search of `test/` for each word, and the cases read. The builder's report names a record of real size as not tried, and none of these.

*Breaks.* 2nzkzj; gjgwft.

## V24 (gap) `src/text-index.ts:111`

A search reaches the index by a way that is not the gate, and no check would notice. `countHeld`, which the tally and `text_state` ask through `isShort`, counts a document's units with `state.row` and no sight in the statement. Only documents the call was found to see are asked about, so nothing was seen to leak; the rule is on the statement. The one case on it shows that `gated` throws without a gate, not that nothing goes round it.

*Evidence.* By reading: `src/facts.ts:130` calls `isShort`, which calls `countHeld`. `test/workers/sight.cases.ts:249` tries `gated` alone.

*Breaks.* 2s3313; 2bgt64 (a check asserts no search reaches it another way); contract `startFind` (there is no other way to the index).

## V25 (standard) `contract.ts:119`

Small departures. Doc comments run past the line width or break mid-sentence (:118-120, :462, :744). A comment states what the code does not do (`src/fresh.ts:65`, V18). `TextStateWord` (`src/vocabulary.ts:88`) and `rowOf` (`src/projecting.ts:356`) are exported and used nowhere.

*Evidence.* Lines measured; names searched for over `src`, `test` and the contract.

*Breaks.* xh1y8s; 253mer; vg78jc.
