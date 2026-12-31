# n8qqnrppr: the paper read blind. 31 December 2026. This page governs over paper.md
Read by the code at 95cca86afa; nothing run. **READY TO BUILD: step A, with what stands here. Step B is NOT ready: left, as a unit of its own.**
As the paper has it, A doesn't do what it says: it misses four packages that keep what was sent, all with a door for an AI, and its forms let words through in three places.

## 1. What must change in A
**1. Four more keepers of what was sent** (paper §2 names six). Each has an op for class `assistant`, and its free-word list counts the place as no word of the machine's:
- `intake/interpretation`: `src/proposals.ts:155` keeps `JSON.stringify(proposal)` whole, `placeGiven` only judging it (`proposed.ts:244, 325, 404, 425`); taken up, `src/stated.ts:228` keeps it again. Places: `names.*.place`, `data.*.part`, `.measures/.period/.standing.place`, `place` (cleaned, table), `parts.*.part` (list: `ops.ts:346`). The paper's "the reader's" is true only of what the package draws itself.
- `intake/withholding`: `flag_for_redaction` takes ANY JSON as an extent (`src/values.ts:92-93`, only `!== undefined`), kept raw (`redacting.ts:80`); `FLAG_FREE_WORDS` (`:124`) names only `reason`; `ui/document/src/keeping.ts:556` says its `ref`. No bound is asked at all. The widest door of all.
- `slice/citing`: a suggested account's `sent` is kept raw (`suggestions.ts:171`, `suggested.ts:268`) and answered raw by `openRun` (`:200`), `legs.*.rests.place` in it (`free-words.ts:38`: null). The leg itself is content's, and sound.
- `slice/plan-replies`: `src/proposals.ts:95` keeps `states` raw, `dates.*.basis.cites` in it; `sight.ts:51` judges a stand-in for the extent; `ui/matter/src/plan-dates.ts:53` says the `ref`.
Mend in each: before it is judged and kept, every place that `readExtent` reads is put back as `read.extent`. In withholding, one that it can't read is refused by `flagForRedaction` alone, as `arguments_malformed`; made-up `{part: "whole"}` and `{}` stand in confiding.cases.ts:397, redactor.ts:11, cutting.cases.ts:101, so the copy's own door (the redactor judges there, `found/redaction/src/places.ts:27`) isn't touched. First look whether a flag's case sends one.
`substrate/analysis-proposals` (`proposals.ts:134`) keeps `said` raw as well, but its whole `structure` counts as free words (`declare.ts:183`), and taking it up reads it (`datasets/src/said.ts:86`): nothing to mend.

**2. Interpretation compares by the whole JSON.** `isLeft` (`proposals.ts:351`) says by it whether what is taken up is the document's word or the member's own. So read BOTH sides (`sent.proposes` and the content) before `standsBehind`. Else an open proposal from before, whose `ref` isn't borne out, sent back in "own content" form, turns the document's words into the member's.

**3. The forms (`borneOut`) must be exact, else they let words in or take a true `ref` away:**
- **What is worked out must itself be borne out** (read twice, the same). So also `page N, region, part M`, which content writes (`slice/content/src/places.ts:57`).
- Add what `intake/text/src/places.ts:49-53` writes: for a range, `S` (a whole sheet), `S!3:9` (rows), `S!B:D` (columns), each only where the range is that. The paper's list would take these true names away.
- `S` is compared trimmed and as sent; a cell or range as sent.
- **An image's `image <first 12>` only where `part` is 64 hex digits.** Else twelve characters of free text are told. The same for `image <part>` whole, which content writes.
- **A doc-part's numbered form: a closed list of the readers' own words, never "a word and a number"** (`jane doe 12` would pass). Take them from the readers: `footnote N`, `endnote N`, `comment N`, `slide N`, `slide N shape M`, `¶N`, `table N`, with `(notes)`, `(comment N)`, `(picture)`, `(drawn text)`, `(drawing)`, ` run N`, ` #N`, `, part N`, ` deletion` (docx `nameOf` :1052 and SIDES `index.ts:247`, doc `index.ts:396-540`, pptx `side.ts`). `ref` equals the element or, in a deck, is it with `(notes)` or `(comment N)`.
- An envelope's: `envelope: <item>` (also with a space for the hyphen), with ` at <borne-out anchor>`; the readers' own `tracked change ¶N` with or without ` run M`, `comment N`, `slide N (notes)`, `slide N (comment M)`. `comment on Fees!B2` becomes `envelope: comment`.
- Real numbers may be told as they are: they stand in the fields.

**4. True names lost by A, said plainly** (decision 4 tells of one): a sheet's cell notes, headers and text boxes, an ODS page style's, a Word header or footer and a deck's master (their element is the part's name), all become `part`. PDF pages, pictures, plain texts, web pages, cells, tables, paragraphs and slides lose nothing. No form depends on the document's language: the readers write English for every document, and a sheet's own name in any script is compared and not judged. Audio and email have no kind of extent: they are cited by paragraph or whole.
**One small gain back:** where a doc-part's element ends in `!<cell in A1>`, the worked-out `ref` is that cell (`C4`), as content says a cell of a sheet it doesn't know (`places.ts:47`). Nothing free is told by it, and an honest reader still finds the note.

**5. What A does NOT close, to be written in the pull request and left on the notice (it stays open):**
- `element`, `name`, `part` are still in the JSON and on the case page.
- **`sheet`, and so `ref`, in a source cited and never captured:** `slice/content/src/passages.ts:35` judges it by no facts, so `<any words>!A1` is admitted and borne out. The same in a document whose workbook gave no list. The paper's case (1) "none of its words are in the answer" holds for `ref` as sent, not for this. To refuse a place there goes against g89895: Arch's to say, not the builder's.
- Rows kept already.
So the title and the description say "the form a person reads", never "a machine can't write in a place any more".

## 2. Seals, digests, keys, equalities: followed to the end
- **substrate/analysis (the drawer left it open): sound.** A cited figure's fingerprint is of the whole `ref` object with `cites` (`inputs.ts:323`), a threshold's too (`compute.ts:843`), and both go into `result_key` (`:860`). But the passage is read once, at the door (`inputs.ts:88`, `compute.ts:189`), before anything is taken of it. Held inputs are read as JSON and never through `readExtent` again (`inputsHeld` :526, `askedAgain` calculations.ts:325, `inputCauses` :1082, export :719). So no calculation goes stale and no stored `result_key` moves. **The builder keeps it so: no mending of a held input or threshold.** Money inputs' prints hold no passage (`inputs.ts:402-415`).
- Content addresses, find's keys, docket-signing's `passageKey` (`citations.ts:170`), interpretation's marks: by `canonicalExtent`, without `ref`. Unmoved.
- Signed and frozen editions, another team's file: checked, never rewritten (`document-shape.ts:243`). Agreed.
- By the whole JSON, new against new alike, new against an old odd row apart: obligations, bias, entities `keyOf` (`citing.ts:32`, one call only), time `events.ts:309, 324` and `event-found.ts:39`, withholding `placeOf` (`redacting.ts:40`). In time a second attestation may stand beside the old one: harmless, agreed. In the five raw keepers `null` fields and a rectangle's corner order change too, with the same effect.
- The four equalities in ui/subjects and ui/matter hold only because borne-out forms are kept as sent. Agreed.
- Refusing changes nowhere: a blank `ref` is refused as before; no new code, no new refusal but withholding's own existing one.

## 3. Step B: left, not built with A
Right in its idea (`slice/content`'s reader is the one place that every citing act asks), but not sound as drawn:
1. `unitsAt` answers what stands *around* a place too (`intake/text/src/passages.ts:74-83`), and `standsAt` takes a run of an element that has none: asked by "any unit", an invented run would pass.
2. `envelopeAt` skips items without text and leaves out core properties (`:178-192`): a true place would be answered `false` and refused.
3. A reading cut short, under way or without a list must answer `null`; the paper says so only of a source nothing was read of.
4. On `true` the paper would leave `undetermined` or say `inside`; it doesn't say which, and `within` has one level only.
5. It moves places cited before from undetermined to outside, and refuses an AI what is admitted today: "what an AI is told or answers" (Arch's limit in item 1313). So it asks Arch first.
Its reason goes on the notice, with these five.

## 4. The paper's decisions
1. Keep where borne out, else work out: **agreed**, with §1.3. 2. One function without facts, content's `refOf` stays: **agreed**. 3. Kept rows as they are: **agreed**; an old row that is read again through `readExtent` for an answer (contradiction `sight.ts:297`) may be told mended: fine. 4. Names lost: **agreed, but told in full and with the cell kept** (§1.4). 5. B on its own: **agreed**, and not in this landing (§3).
Not urgent, before a first real run for a team: **agreed**, and withholding's door is the first reason. Beyond the flaw: nothing in A. Items 1306 to 1313: A changes no code, no op's words for a model, no refusal of a shape an AI is told to send; an AI may read back another spelling of a place. Allowed. B isn't, yet.

## 5. Counts, checked by hand
time :686, calendar :744, money :766, people :725 (`page ${page}` with `page`), contracts :538 (`page N, top`): as the paper says, and so are money-sums :674 and organisations :752. **7 lines believable;** `page: page - 1` is the right mend, since the purge cases search the store for "page 7", and no case gives 0. No fake reader there looks at the page.
**Suites: 18, not 15:** the paper's, and withholding, citing, plan-replies (interpretation is among the 15 already, now as a changed package). To read before the run: `parts.cases.ts:310/333` (`a picture`), registers `evidence.cases.ts:123` (`all`), find's `whole` and `paragraph 1`. Code about 110 lines, not 60.

## 6. Cases (one small file each, no other)
found/passages `ref.test.ts`: the paper's (1) to (5), and (6) read twice, the same, for every kind; (7) `jane doe 12` as an element, and an image's `part` that is no digest, aren't told in `ref`; (8) `Fees`, `Fees!3:9`, `Fees!B:D` stay for their ranges, and are written anew for another. Each of the ten keepers: the invented `ref` isn't in the row (withholding also: what is no place is refused as a flag). Interpretation, one more: an old open proposal with an odd `ref`, sent back unchanged, still stands on the text.

## 7. Who builds what
One writer, after Port #40's landing is on main and taken in: found/passages, ties, entities, time, calendar, registers, withholding, interpretation, citing, plan-replies, the 7 test lines, and **action-dates (`src/basis.ts:38` and wherever it keeps `cites`), ours by Port's yes**; no other package of Port #40's. No contract's type changes; ties, entities, time, calendar say "kept as given" in src comments, to be put right.
`slice/looks`, with `slice/steps`: a flaw of its own, not built here. The notice's text: notice-looks.md beside this.
