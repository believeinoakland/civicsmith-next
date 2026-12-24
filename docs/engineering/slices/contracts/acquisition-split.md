# Dividing `intake/acquisition`

A design, 24 December 2026, under harvest map §6 items 496 and 497. No code; nothing was run. Read: the contract on `claude/p10-acquire` at fbfee27d (173 KB, 2,796 lines), the reports of the three readings, the code where a fault's cause lay, the imports of every file, and the agenda reader of `found/recognisers`. "By reading" marks what no reading has probed.

## In short

1. **Two packages.** `intake/acquisition` keeps a document's text and what its kind's reader finds: about 135 KB. A new `intake/interpretation` holds what is drawn from a part because somebody opened, cited or asked for it, what a machine proposes and what members state: about 50 KB. It depends on acquisition, never the other way.
2. **Division alone would have prevented none of the 14 serious faults.** Five lay whole in what moves up, nine whole in what stays.
3. **Two facts account for seven of the 14:** where text is missing (four), and where an agenda's item begins (three). Neither has its right holder yet. The first belongs to the readers of files, which raise the notes, with one function here that answers for a place. The second belongs to the agenda's reader in `found/recognisers`, which knows it and doesn't say it.
4. **So the holders come first, and do most of the good; the division comes second.** What stays is still larger than the docket was when its third reading failed. That is said plainly below, with the choice it leaves.

## Which fact each serious fault turned on

First reading 8, second 3, third 3. "Stays" and "up" say on which side of the line it lay.

| Fault | Side | The fact it turned on | Who should hold it |
|---|---|---|---|
| 1: H2-1, a transcription cut off is told as finished | stays | none: the end's cause was at hand and not looked at | `standing/ended.ts`; only a reader or a test finds it |
| 1: H2-2, files after an unread page go to the item before | up | **where an item begins and ends**, and what is missing between | `found/recognisers`; acquisition for the gap |
| 1: H2-3, names past the reader's limit are told as none | up | **what text is missing**, here what the kind's reader wasn't given | acquisition, one function |
| 1: H2-4, a quote takes a telephone number into another package's rows | up | whether words may leave the document's text for a row | one function every reference passes, in the package that makes it |
| 1: H1-1, words from an OCR layer aren't told as a machine's | stays | who made the words: asked of the page's producers, told by the chain | acquisition, by the chain (`machineStepAt`) |
| 1: H1-2, a PDF read by pages loses who made its layer | stays | the same, but lost in a new way of reading and not asked twice | `found/formats-pdf`, which now states it (`pageSource`) |
| 1: H1-3, a page never opened is told as having no links | stays | **what text is missing**, here which pages nobody opened | acquisition, the same function |
| 1: H1-4, a copy put back keeps a reading that never ends | stays | none: a state that nothing leads out of | acquisition; a reader or a test |
| 2: H2-1, an item whose number stands twice takes a whole page | up | **where an item begins** | `found/recognisers` |
| 2: H1-1, words in a hidden picture aren't told as hidden | stays | whether the file hides a place | acquisition (`hiddenPlaces`, there since the mend) |
| 2: H1-2, a long tag is told as text missing | stays | **what text is missing**, guessed from the note's code | `found/formats`, which raises the note |
| 3: H2-1, a title that stands twice moves a file to the item before | up | **where an item begins** | `found/recognisers` |
| 3: H2-2, pages that were lost are told as different | stays | **what text is missing** | acquisition, the same function |
| 3: H1-1, a document is emptied when its reading fails anew | stays | whether text stands: asked of the new run, told by the document's row | acquisition, by the row alone |

**What holders would have done.** The four of missing text and the three of the agenda, almost surely. Four more (1: H2-4, 1: H1-1, 2: H1-1, 3: H1-1) probably, had someone listed before coding which facts the contract asks for in several places. Three (1: H2-1, 1: H1-2, 1: H1-4) by nothing but reading and tests. So 11 of 14 at best, 7 with confidence, and none by the line itself.

**Two things about the agenda.** Every reading found a serious fault in the one file `parts/agenda.ts`, after the last had been mended. Its cause isn't there. `meetingAgenda.parse` walks the agenda line by line. It passes the `Subject:` line, then the line that carries the number alone, so it knows where both stand. It gives only the place of the number, and on a page only the page. `agenda.ts` then looks for the words of both again through the text, where they may stand twice, run over lines, or be missing. About 150 of its lines are that search, and it can't be made certain, only cautious: today what stands between two places that have the same words is given to nobody.

**A hole of the same kind remains (by reading).** Where an agenda repeats a file number it already has, that reader doesn't let go of the subject it read before it. The next item, if it has no `Subject:` line of its own, takes that subject. It must be mended with the change below, or the places would be wrong too.

## The two holders, before any division

**Where an item begins: `found/recognisers`.** An entity of the agenda's reader also states its `stretch`: `{ opens, keyed }`, two offsets in the text it was given. `opens` is where the label line of its own subject begins, `null` where it has none or where two subject lines stand since the item before. `keyed` is where the line of its number begins. Acquisition keeps each as unit and character beside the name, in no answer to members.

It must never state an `opens` that may be another item's; take a number inside a sentence for an item's line; or carry a subject past the item it was read for.

`agenda.ts` then loses its search for subjects and numbers (`onceIn` for a key, `somewhereIn`, `standsBetween`, the list of where else an item may stand). It keeps placing links and cutting at what nobody read. An item ends where the next one `opens`; where that is `null`, what stands between is neither's, as today.

**Whether text is missing: first the reader that raises the note.** Each note of `found/formats` and `found/formats-pdf` gets `textLost`, stated by the reader, which knows whether it is reading a web page and what it left out. Today acquisition guesses it from the code, by a list of eight, two exceptions and a second list for PDFs (`body.ts`): a new code is judged wrongly until someone remembers the list.

**Then one function in acquisition, for a place:**

```
coverageAt(acquiring, document, place) -> { read: "whole" | "in_part" | "not_read",
                                            given: "whole" | "in_part" | "none",
                                            gaps: "anywhere" | readonly { from, to }[] }
```

`read` is of the text, `given` of what the kind's reader got; `gaps` are in the document's order. Eight answers that now work this out each in its own way ask it: `TextComplete`, `ofPart`, `in_part`, `InterpretStands`, the pages and the "unchanged" of `compareCaptures`, `lookedFor`, `textReader`'s `null`, and what `passageText` says of an empty place.

It must never say `whole` of a place in a page that was never opened, lost, over a limit or partly legible; count a note that loses no text; or answer for one place from the document as a whole, but as `anywhere`.

`PassageText` carries its `read`. That also spares users a judgement: three of the pull request's "Must act" notices tell `slice/find`, `slice/content` and `slice/contradiction` to page through `unreadOf` before saying that a place holds no text. They would read one word instead.

## The packages

### `intake/acquisition`: what a document's text is, and what its kind's reader finds (about 135 KB)

It alone decides: whether a document may be read now; where its text stands and which reading is current; what is missing; who made the words and what the file hides; what kind it is and what it names; what changed between two captures; how faithful an engine is. It knows no part, no purpose, no finding, no proposal and no statement. It no longer needs `substrate/entities`, `substrate/time` or `kernel/work`.

### `intake/interpretation`: what is drawn because somebody asked, and what is said beside the text (about 50 KB)

It alone decides: which parts are interpreted, why, and who sees the reason; what was given to entities, ties and time, and what nothing gives any longer; what a proposal or a statement must meet and what it earns; which file belongs to which item. It judges nothing about the text: neither whether it is whole, nor in use, nor whose words they are.

Both live in the corpus, so one transaction serves both. The only reason for the line is size (SURVEY, reason 5); there is no cycle to break. Tiers: the new package stands above acquisition, capture, file safety and the substrate, and below `slice/find`, `slice/inquiry` and `slice/projects`, which use it.

### Where each section of today's contract goes

| Section | KB | Goes to |
|---|---:|---|
| opening and imports | 7.5 | written anew in each |
| binding | 16.3 | acquisition; its sentences on parts, names given and agendas go up |
| the choice | 3.0 | up, `AlwaysRead` with it |
| where a text stands; what was not read; reading the text; beside the text | 48.2 | acquisition |
| what a document says | 8.8 | acquisition, but `DocumentNaming` and `documentsNaming` (3.0): up |
| interpreting a part | 16.0 | up, `registerPurposeWords` and `PART_ASK_ID` with it |
| reading again; a page transcribed | 16.7 | acquisition |
| proposals and statements | 18.8 | up, with `READING_WORK` |
| two captures; what cites | 11.8 | acquisition |
| slots and feeds | 11.9 | acquisition, but the look's code `name_looked_up`: up |
| engines; what members are told | 14.2 | acquisition |

41 KB move. The new package adds about 9 of opening, binding and start; acquisition loses about 3 and gains about 5 for what crosses.

## Across the line

| Where | Outline | Must never |
|---|---|---|
| acquisition | `textNow(acquiring, ctx, document) -> { document, reading, ended, format, charset, releases }`, or why not. Waits for nothing; asked again in every transaction that lands anything | answer for a document held, altered, a register's or unseen; be kept |
| acquisition | `placeAt(acquiring, text, place)`: the place judged against the document | answer other than the ops here do for the same place |
| acquisition | `piecesAt(acquiring, text, place)`: the units there in order, each with its place, order, character offsets, envelope or not, and whether a machine read it | give a picture's words at any place but its own |
| acquisition | `coverageAt`, above | as above |
| acquisition | `wordsStand(acquiring, text, place, words[])`: whether these words stand there, letter for letter | say no where the text can't be judged now: that is a refusal |
| acquisition | `namesAt(acquiring, text, place, after)`: what the reading names there, with its reader's `why` and each item's `stretch` | hand out a telephone number or a street it left out |
| acquisition | `chainOver(acquiring, text, place)`: the chain and cap there | give the document's for a picture |
| acquisition | `namesFound(acquiring, ctx, asked, after, limit)` for `documentsNaming`, and `namesHeldAfter` for the frontier of names | stop short because of what the call may not see |
| acquisition | slot `registerInterpreter(acquiring, told)`: `told(tx, document, what)`, joined to the transaction | see below |
| interpretation | nothing is asked upward but by that slot | |

**The slot is the one call upward,** and it's what lets the code stand almost as it is. Today acquisition's sections call five functions of `parts/`, and wake its rows. `what` is one of: `read` with the pages (or `null` for all), `picture` with its place, `given_up` (altered bytes), `register`, `usable` (in use again, or a first reading ended). `startInterpretation` fills it itself, so that nobody can forget it.

It must never read, judge or wait: it marks rows as owed and no more, since a throw undoes a reading's landing, as it does now. Acquisition must call it in the same commit as the change, from one place for each `what`, and the same whether or not anything rests on the document. An empty slot changes nothing in reading.

The new package reads files itself through `intake/file-safety`, for cells and links, and asks `textNow` again before it lands. It registers its own forgetter with capture, its own channel of names with the log of looks, its own row kind and its own rebuild.

## What each user must change

| User | Change |
|---|---|
| `slice/find` | `cellsIn` and `CellShown` from the new package; in tests `openPart` and one more start |
| `slice/inquiry` | `interpretCited` and `PurposeWordsReader` from the new package; one handle more in its start |
| `slice/projects` | `PurposeWordsReader` from the new package (a type) |
| `slice/content`, `slice/contradiction`, `slice/find` | read `read` in a passage's answer instead of paging through `unreadOf` |
| `slice/following`, `slice/operations`, `slice/registers`, `slice/assistant`, `slice/case-preparation` | nothing in their code |
| the test worlds of 12 slices, and `tools/world` | take `READING_WORK` and `work` out of acquisition's start; the six that register purpose words start the new package or drop the line |
| `app/plane` | start one package more; its declaration, readings and rebuild in `own.ts`; its name in capture's `forgetters`; `registerPurposeWords` on its handle; `READING_WORK` bound to it |
| `edge/words` | the codes of parts, names, proposals and statements move to a file of their own; no word changes |
| `found/recognisers`, `found/formats`, `found/formats-pdf` | the two statements above |
| the canon | a package entry beside `ptkff5`, whose text is then divided; `ybn987` says "a family of five packages"; the key lists of both |

The codes, ops and answers keep their names and forms, so an op's caller changes an import alone.

## What is carried, what is written anew

By the port's account, nobody who wrote it was compacted.

| From `src/` | To | How |
|---|---|---|
| `reading/`, `standing/`, `showing/`, `kinds/`, `calibrating/`, and `body`, `bytes`, `documents`, `endings`, `landing`, `pictures`, `places`, `requests`, `units` | acquisition | stay as they are, but: five calls become the slot; `textLost` is read and not judged; eight places ask `coverageAt` |
| `parts/`, `proposing/`, `ops-parts`, `ops-proposing` (about 3,600 lines) | up | carried; each import of `standing`, `names`, `places`, `units`, `body` becomes a call across |
| `parts/agenda` | up | the finding of items written anew; links, giving and settling carried |
| `parts/file` | both | `reading/pdf` and `reading/hidden` use it too: copied, about 100 lines |
| `names` | both | the words of what members stated go up; the rest stays |
| `queue`, `state`, `ops`, `pages`, `positions`, `values`, `regions` | both | copied and cut down: about 1,000 lines held twice |
| `tables`, `declare`, `start`, `consumers`, `package` | both | divided by hand |
| tests `parts`, `proposing` | up | nearly all of `parts` has its files read by the real ladder already; what plants rows by hand is rewritten over real files |
| `across` | both | divided by hand |
| the others | acquisition | stay |

**Written anew:** the functions across, the slot, the finding of an agenda's items, the statements in three `found` packages.

**Order of work.** Each step's contract change is read against its whole contract before code (rules 13 and 15).
1. `found/recognisers`, `found/formats`, `found/formats-pdf`: the two statements. Each only adds a field.
2. Acquisition as it is, undivided: `coverageAt`, the agenda's items, and the list of rule 16 for the other facts, checked against the code. Its tests come first: for each asker of `coverageAt`, a document with a page never opened, one lost, one cut at the reader's limit, and a note that loses no text; for the agenda, a number and a title each standing twice, before and after an unread page.
3. The line: carry the new package out, then the wiring, words and test worlds by one worker.
4. Fresh readers: the new package whole by one, acquisition in halves by two (rule 14).

Steps 1 and 2 are worth doing whatever is decided about 3.

## Turned down, and why

- **Only the holders, without dividing.** This does more for less, and the coordinator may put it to the discussion session. It spares a contract, about 1,000 lines held twice, the test worlds of 12 slices, a canon round and the risk of a slot inside the reading's last commit. Its price: 173 KB stay one contract, a reader's half stays at 87 KB instead of 68, and 15,900 lines of code stay in one package, twice the largest that SURVEY.md counted. Item 496 has decided to divide, and I would too, but for one reason only: the part that goes up held five of the 14 faults in a quarter of the contract, and one fresh reader can then hold all of it.
- **Engines and their calibrations as a third package, below** (10 KB, 590 lines). It is the cleanest line of all: only `liveCalibration` and "which was since found worse" would cross. But no reading found a serious fault there, it would cost about 5 KB of new contract, and 12 test worlds would have to start it. It is the next cut if acquisition's fresh reading fails.
- **Kinds going up, with what a document names** (14 KB, 2,050 lines). It would divide the code nearly in two and take the text apart from what it says. But the kind is judged with the first piece and read inside the ending of a reading, in one commit. Moving it means either a slot that waits and lands batches in the midst of that ending, or a new state, "read, but not yet told what it says", in every answer. That ending had a serious fault in the third reading.
- **Showing apart from reading.** Every answer rests on the same tables and the same judgements; the line would run through all of them.
- **The new package following `readingsAfter` in place of a slot.** Between the reading's commit and its next run it would show as done what was drawn from text since replaced. The slot keeps today's behavior.
- **The agenda's items searched for in the new package, with more care.** It has been tried three times.
- **The helpers held twice as a package of their own.** It would be a contract for machinery that the template's rule 3 wants copied. Should a third package copy the queue, it belongs in the template.

## Uncertain

- **Acquisition stays above 100 KB**, larger than the docket's 125 at its third reading. If its next reading finds a serious fault, the cuts above are the ones left, engines first. I can't show that 68 KB a half is small enough: the docket's halves were smaller and failed.
- Whether every note's reader can say `textLost` by itself. `links-unread` and `tag-over-limit` mean text missing only in some documents, and their readers know which; I judged that from the contract, not from their code.
- Whether offsets in a page hold between the text the agenda's reader was given and the page's units. They are made of the same units (`ownText`), so they should (by reading).
- How agendas stand whose reader finds no `Subject:` label. `opens` is then `null`, and the files between two numbers are nobody's, as now.
- The sizes are sums of today's sections and an estimate for what is new.
- Whether the interpreter's rows should still be ordered by what a document serves. Nothing registers that order yet; if it does, one read more crosses the line.

## What a member would see: listed, not decided

1. **More of an agenda's files tied to their items,** where a title or number stands twice; and in fewer agendas `links-unread`.
2. **"Not read" beside a passage or in a search, at the place itself,** where today some answers show an empty place.
3. **A request to interpret a part no longer waits in the same queue as pictures and transcriptions.** Each queue does up to 20 pieces a run, so one no longer holds up the other.
4. **Some agendas' items would lose a subject that was another's,** once the hole above is mended; as agendas are read again.
5. Nothing else: the same acts, answers, codes and words. The pull request's own question to Bob, on streets in agendas (`qp33h3kqn`), is untouched by this.
