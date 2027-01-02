# n8qqnrppr, step B: a name inside a place is one that the document has
Drawn 1 January 2027 from the code at 5fc909d359 (origin/main); nothing run. Paths are under `packages/`.

## 1. What it has to reach
1. Whoever newly names a place in a document that was read can't put words of their own into `element` or `name`: a name that the reading certainly doesn't have is refused, by the existing code for a place outside its document.
2. What isn't certain is admitted as today, and no place kept before is changed, lost, moved or read otherwise.

**Verdict: worth building, but smaller than it was drawn, and not urgent.** About 130 lines of code and 135 of tests, in one landing of two pieces. It is owed before the first real run in which an AI writes places itself. The five jobs of the new way point at sentences by number and the program sets the place (`ai-exchange-first-jobs.md` lines 19, 20, 53), so those don't need it; what stays in the old way does. It does NOT close the notice alone: see §8.
If only one thing is wanted now: piece 1. If none: the sentence of §4.1 is owed in any case.

## 2. What the code says today
- **`sheet` and `part` are held already** wherever the reading gave a list: `found/passages/src/bounds.ts:113-119, 166-173`. Free there are only readings without a list (§8).
- **`element` is never held** (`bounds.ts:205-209`): with a true `part`, any words pass as undetermined. A test proves it: `slice/content/test/workers/passages.cases.ts:506-510` takes the element "the mayor confessed".
- **`name`** is asked only to be there for a core property (`found/passages/src/extent.ts:293-299`), and may be stated for a comment or a change, where every reader writes `null`. No reader makes a place of a core property at all; only a request by hand, or a machine, does.
- **Where they come out:** the JSON; the published case, `slice/case-document/src/content.ts:646, 650` and `ui/published/src/rules.ts:148, 152-154`.
- **The notice says every citing act asks `slice/content`'s passage reader. That isn't so,** and it is a sixth reason against the old drawing. `slice/content`'s own acts judge by `held` (`src/making.ts:56`, `src/typing.ts:42`), and `intake/interpretation` asks `intake/text` (`src/asking.ts:29`). Some keepers ask nobody: `intake/withholding`'s flag, `slice/action-dates` and `slice/plan-replies` (a date's `cites`), `slice/steps` (a look).

## 3. The way: judge the words in a place, not whether the place stands
One new question in `intake/text`, `nameOutside(text, document, place)`. It answers an `ExtentOutside` (field `element` or `name`), or `null` for "nothing to say against it". It never says that a place stands. Asked only where a place **comes in**.

**For a `doc-part`,** with the element trimmed, in this order, `null` at the first that holds:
1. The element carries no words of anybody's:
   a. it is the part's own name (`PartPlaces.place`, `found/formats/src/units.ts:232`, names a piece without a name so); or
   b. it is one of the readers' numbered names. `found/passages` knows these already: `readExtent({ ...place, ref: place.element })` gives back that same `ref` only then, or where the element is the word "part" or ends in its own cell after a "!". The cell case can't equal the whole element, and "part" says nothing. So no new export.
2. What stands before ` #N` and `, part N` (digits alone, `/(?: #\d+)?(?:, part \d+)?$/u`) is a or b.
3. A unit has it: a look by `spot`, which is indexed (`intake/text/src/tables.ts`, `_by_spot`), for three names at most: the element; the element without that tail; and the latter with `, part 1`, for an element that the reading cut. Asked with the same `part`.
4. Something told beside the text stands there: one `EXISTS` over `BESIDE` (`$.place`, `$.from`, `$.at`) and one over `MISSED` (`$.at`), by `part` and `element`. So no place that Civicsmith itself shows is ever refused. It runs only on the way to a refusal.
5. The reading can't say: `readAt(state, body, place, false) !== "whole"` (`src/missing.ts:367`).
Otherwise: outside, `element`, the value as sent, `figure: null`.

**For an `envelope`,** `null` while the structure's end isn't held or the text isn't the one in use. Otherwise:
- a core property: its `name` must be one of `HIDDEN_FIELDS`, the closed list that `intake/withholding` has since step A (`src/values.ts:100`); else outside, `name`;
- any other item: a `name` that isn't `null` is outside.
Its item, its number `n` and its anchor are numbers and closed words. They are not judged.

**Every other kind:** `null`. No text, or none that may be told of: `null`.

### The five reasons, by name
1. **`unitsAt` answers what is around; an invented run would pass.** Neither `unitsAt` nor `standsAt` is used, but three exact looks. A run with an invented NUMBER still passes, on purpose: it has no words, and the bound stays undetermined. A run with words (`Fees note, part Jane Doe`) doesn't: the tail is digits alone, where `isRunOf` (`src/places.ts:82`) takes anything.
2. **`envelopeAt` skips wordless items and leaves out core properties.** It isn't asked. Whether an item stands is never answered, only whether its `name` can be a name. So a comment without words, a hidden slide's and a true core property pass.
3. **Cut short, under way, or without a list must be "not known".** All of it comes from one judge that exists: `readAt` gives `whole` for a place without words only where the text is held, its structure's end came and no lack may lie there (`lacksAt`, `isAt`). First reading, half-landed, refused, cleared, an unread part or a PDF without structure: `null`.
4. **What a found place answers.** Exactly what it answers today: `undetermined`, level `part_elements` or `envelope_items` (or an earlier level), `not_held`. "Inside" is never said, so `within` needs no second level, and no reader, page or kept row sees a new value for a true place.
5. **Places cited before, and an AI.** A kept place is never judged by this on its own account: `passageText` and `passageParts` are not changed, so a case, a finding or a publication that reads an old citation reads the same. Where a kept place is given ANEW (a record revised with the same passage), an invented name is then refused; a true one isn't. An AI is refused what was admitted, as `place_outside` or `passage_outside` with the field and its own value. Items 1327 and 1329 ended the hold, and the notice says so. Nothing new is told to it, and no op's words change.

### Why not the others
- **Ask whether the place stands** (the old drawing): needs a full list of elements and items, refuses empty ones against `fq1zhh`, and falls for reasons 1 to 4.
- **A list of elements in `DocumentFacts`:** every caller of `citedFacts` would carry thousands of names for a question that few ask.
- **Work the name out or blank it, as with `ref`:** `element` and `name` are in the canonical form, so addresses would move and a citation would point elsewhere.
- **Hold `name` in `readExtent` itself:** one line, and at every door; but a row kept with another name would be no extent at all any more and cover nothing.
- **Refuse a machine every free name:** it would refuse true ones, such as a sheet's note or header.
- **Hide such names where they are told:** ten tellers instead of four doors, and the words stay stored.

## 4. The contracts after
1. `found/passages`, `readExtent`: **a sentence, no type.** It says the form stays where "the extent's own fields bear it out". Since step A two numbers stand that no field holds (`src/ref.ts`, `FEW`, `COMMENT`, `SLIDE_COMMENT`). To add: "Two numbers may stand though no field holds them, of four digits at most: a comment's own, and the slide that a comment's part hangs on." Also "held to its document by `checkExtentBounds`, as far as that is known" gets "and a part's element and an item's name by `nameOutside` of `intake/text`". `checkExtentBounds` itself doesn't change.
2. `intake/text`, new, beside `citedFacts`:
   `nameOutside: (text: TextKeeping, document: Id<string>, place: Extent) => ExtentOutside | null`. Internal: no sight, like `citedFacts`. Its comment says that `null` is no word that the place stands. Keys `5fyehr`, `g89895`, `8ghvb1`.
3. `slice/content`, `passageReader`: types as they are; its comment gains "and a part's element or an item's name that its reading doesn't have is outside".
4. `intake/withholding`: `HIDDEN_FIELDS` exported as it is; new `registerPlaceJudge(withholding, (document, place: Extent) => boolean): void`, true for a place that certainly lies outside. Once only; a second throws, as `registerKeptTexts` of `intake/text` does, so there is no new code and `edge/words` isn't touched. `flagForRedaction`'s comment: a place outside the document is refused, `arguments_malformed`, as what is no place is.
5. No code, level, field of an answer, op, table or column is new.

## 5. What changes, by file and line
**Piece 1: the question, and who asks it**
- `intake/text/src/names.ts` (new, about 50 lines); `contract.ts` after :871 (about 14).
- `slice/content/src/places.ts:123` `held`: takes a third argument, the answer of `nameOutside` (or `null`), and refuses `place_outside` by it after the bounds. `making.ts:56` and `typing.ts:42` give it. Through `placeOf` also `made-from.ts:28` (`placeInDocument`, which `slice/renditions` asks). `making.ts:307` (an account's own words) gives `null`; `surviving.ts:74, 89` give `null`, since they look for an old piece in another document.
- `slice/content/src/passages.ts:33`: bounds first; where they are `ok`, `nameOutside`. A register's rows aren't asked. `:26, :31, :35` stay.
- `intake/interpretation/src/asking.ts:28-31` `outsideOf`: where the place isn't outside, `nameOutside`. That serves `placeGiven` at `proposed.ts:244, 325, 370, 404, 425`, `proposals.ts:82`, `cells.ts:175`, `asking.ts:76, 90`. The text was seen to stand before each.
- Served with no line of their own, by `readPassage`: analysis `citations.ts:40`, calendar `citing.ts:62`, contracts :57, datasets :45, money :38, money-sums :31, norms `cited.ts:49`, obligations :37, office-acts `citing.ts:49`, organisations :33, people :33, ties `citing.ts:64`, time `citing.ts:65`, entities by `app/plane/src/compose.ts:1197`, bias `judge.ts:52`, registers `settling.ts:136`, register-imports `settled.ts:141`.

**Piece 2: the flag, which asks nobody**
- `intake/withholding/src/state.ts:121` one slot; `src/start.ts` the registration; `src/redacting.ts` in `flagRun`, inside the transaction and after `seen` and `heldFrom`: a flagged extent that the judge calls outside refuses the call.
- `intake/text/src/start.ts:18` fills it beside its forgetter: `outsideOf(state, body, place) !== null || nameOutside(...) !== null`, and `false` where no text stands. Filled by `intake/text` because it stands above `intake/withholding`, which can't ask it.
- So a flag's page, paragraph, cell and sheet are held to the document too, where the reading knows them: step A's pull request left those open. `redactDocument` doesn't change: of a copy made here the redactor judges each place, and a member's own copy is theirs.

## 6. Kept rows and citations from before
- **No row is written, moved or removed.** No canonical form, address, digest or result key changes.
- **A kept citation points where it did.** Its words, standing and page are read by code that this doesn't touch.
- **Three places where an old invented name is now told of,** each as "outside" where it was undetermined:
  a. A record sent again with the same passage is refused, `passage_outside`, field `element`. The member cites the part anew.
  b. `newer.holds` (`kernel/passages/src/passages.ts:82-92`, shown by norms `norms.ts:235`): a newer document that lacks the element answers `false` where it was `null`. That is truer, for honest citations as well.
  c. A bias set that is judged again (`slice/bias/src/judge.ts:52`) names the citation as a finding.
- **A new build of a reader that names an element otherwise:** the old name is no longer found, so a true old place could be refused when sent again. The numbered names are never looked up, so only a sheet's notes, headers, boxes and charts and an ODS page style can meet it. The refusal names the field; nothing silent happens.
- No team's copy is installed, so a, b and c are of rows in tests and trials.

## 7. Who learns what
- Nobody is asked before sight: the record applies it before the passage reader, `slice/content` and interpretation hold the document first, and the flag is judged after `seenOf`. Whoever may not see the document gets `document_unknown` as before.
- **Whoever sees a document but not its words** (a text kept inside the team) can learn by guessing whether a part has an element of a name, as today with a sheet's. It is a name, never words. Accepted.
- The refusal gives back only what its sender sent. It says nothing of why a reading can't tell, since that is no refusal.

## 8. What stays open, and who must say
1. **Where nothing was read there is nothing to hold a name to:** a source cited and never captured, a reading refused, a text read in part, or a reading without a list of parts or sheets. There `element`, `name`, `part` and `sheet` stay free, by `g89895`. This is the larger rest, and the notice stays open for it. **For Arch, not Bob** (one rule of ours against one flaw; no intent of his):
   a. leave it, and close the notice saying so;
   b. where nothing of a document was read, take a place of numbers alone ("page 14") and refuse one that carries a name. About 15 lines here, and a fold of `g89895`. *Tradeoff:* a member who knows "Fees!C4" of a workbook that nobody captured cites it whole, or captures it;
   c. only for a machine. It needs the caller's class in `PassageReader`, which has none by design.
   **Recommended: b,** for a source with no reading at all; a text read in part stays as it is.
2. **A date's `cites`** (`slice/action-dates/src/basis.ts:38`, `slice/plan-replies/src/proposals.ts:82`): only the document is seen, no bound of any kind is asked. `action-dates` is Port #43's. Mend, as a notice on its `judgeClockBasis`: `judgeBasis` asks `placeInDocument` of `slice/content`, which both packages depend on already. Then plan-replies is served when an option is adopted; what it only proposes needs the same.
3. **A look on a step** (`slice/steps/src/finds.ts:82`): held to no bound. To go onto the same notice's text, no mend now: first it has to be read who may be told of it beyond those who see the step.
4. A true name can itself be odd words: it is then the document's, as it should be.

## 9. Limits and sizes
- At most three looks by an index and one reading of the lacks for a doc-part; the two `EXISTS` and the lacks only on the way to a refusal (order 3, 4, 5). Nothing for pages, paragraphs, cells or slides, which are nearly all citations.
- No new bound on length: `PLACE_CHARS_MAX` of `slice/content` and the calls' own sizes stand.
- `intake/text/contract.ts` has 1550 lines and gains about 16; withholding's 1316 and about 14; content's 1503 and 1; passages' 635 and 3. Each CLAUDE.md that lists the contract's functions (`intake/text` line 33, withholding's) gains one name.

## 10. Old cases made untrue
Searched: every test that holds a `doc-part`, an `envelope` or a core property.
- `slice/content/test/workers/passages.cases.ts:506-510`: the one that turns. "the mayor confessed" in `word/document.xml` of a letter read whole is now `place_outside`, field `element`. It becomes the case for the refusal; that `refOf` tells no element is shown with `word/document.xml` as the element.
- Hold, read by eye: `intake/text/test/workers/passages.cases.ts:312-332, 414, 449-476` (they ask `passageText`, unchanged); `slice/content/test/workers/searching.cases.ts:305` (a register's file, outside by its parts); `slice/case-document/test/edition.test.ts:246-252` (words of a place, no document); `slice/looks` `leads.cases.ts:221`, `record.cases.ts:157`; `ui/subjects/test/one-place.test.ts`; `intake/withholding/test` (no judge is registered there, so nothing is asked).
- To read before the run: cases above `intake/text` that flag an extent, `app/plane/test/outside.test.ts:70` first.

## 11. New cases (small files of their own, first)
`intake/text/test/workers/names.cases.ts`, on one landed office text:
1. an element that no unit has, in a part read whole, is outside, `element`, as sent;
2. one that a unit has passes; so does its run that isn't there by number, and one that the reading cut, named whole;
3. `<true name>, part Jane Doe` and `<true name> #Jane` are outside;
4. `footnote 99` and the part's own name pass;
5. an element without a unit that a link or an unread note stands at passes;
6. while first read, cut short, or with a lack in that part: the element of case 1 passes;
7. an envelope: a comment named "Jane" is outside, `name`; a comment with `null`, and one that the file doesn't have, pass; a core property `creator` passes and "Jane Doe lives" is outside; in a PDF without structure all pass.
`slice/content`, in the changed case: refused by `cite` and by `readPassage` with the same field; a true element answers `undetermined`, `part_elements`, by `readPassage`.
`intake/interpretation`, one: a proposal whose place has an invented element is refused, `place_outside`, and no row is kept.
`intake/withholding/test/workers/placed.cases.ts`: with a judge that says outside, the flag is refused and nothing kept, and for a document not seen the answer is `document_unknown` and the judge isn't asked; with none registered it is as today; a second registration throws.

## 12. Who must act (the page under `port/owed/`)
- `readExtent`, `passageReader`, `placeInDocument`, `flagForRedaction` -> none: types and codes as they were; the pages send places that a reading gave.
- `nameOutside`, `registerPlaceJudge`, `HIDDEN_FIELDS` -> none: new; asked in this landing by all who need them.
- `slice/action-dates` -> Port #43, by the notice of §8.2.

## 13. Decisions, as rulings
1. **The words in a place are judged, not whether the place stands.** *Tradeoff:* `footnote 99` of a letter with three notes is still taken, and told as not checked.
2. **Refused only where the reading is sure; else as today.** *Tradeoff:* with one unread picture that nobody can place, a free name passes in that document.
3. **Judged where a place comes in, never where a kept one is read.** *Tradeoff:* an invented name from before goes on being told where it stands.
4. **A found name stays "undetermined".** *Tradeoff:* a page goes on saying of a true footnote that it couldn't be checked, though for some we now could.
5. **A property of the file is named by the formats' own names alone.** *Tradeoff:* a property of an office file's own making can't be cited as one; it can still be covered (`at: metadata`), and the reading never told it anyway.
6. **Members and machines alike.** A member's name is as free as a machine's, and a page sends only names that the reading gave. *Tradeoff:* whoever writes a request by hand has to spell an element as it was read.
7. **A flag outside its document is refused whole,** by the code it has for what is no place. *Tradeoff:* a run with one bad place among twenty sends the other nineteen again, and the code doesn't say which was bad.

## 14. Size
| | Code and contract | Tests |
|---|---|---|
| Piece 1 | 64 text, 18 content, 6 interpretation, 3 passages: about 90 | about 100 |
| Piece 2 | 14 contract, 20 withholding, 6 text: about 40 | about 35 |
Together about 265 lines, one landing, one writer. Piece 2 rests on piece 1 and can be left off without harm to it.
Suites once, after the reader: `intake/text`, `slice/content`, `intake/interpretation`, `intake/withholding`; `found/passages` changes by a comment. Of the seventeen served through `readPassage` none: their code isn't changed and no case of theirs has such a place.

# Arch #41's answer to §8.1, 1 January 2027, 02:00 UTC: (a). GOVERNS.
Names stay free where nothing of the document was read; no fold of g89895. Once step B for documents that were read is on main, n8qqnrppr is closed, saying in it: no AI names a place today, the five jobs point by number; if an AI is ever to name one itself, a name in a document of which nothing was read is refused there, in that job's own proofs, and not in the general act. One line to Arch with the landing.
