# `w6-acquisition-contracts`: the contracts of the pieces of `intake/acquisition`, on paper

The papers are [`intake-text.ts`](../../../../../packages/intake/text/contract.ts), [`intake-interpretation.ts`](../../../../../packages/intake/interpretation/contract.ts) and [`intake-acquisition.ts`](../../../../../packages/intake/acquisition/contract.ts), made by script from the contract on `claude/p10-acquire` with what `main` changed since. No package has changed. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `intake-text.ts` | 87,741 | 89,819 | two |
| `intake-interpretation.ts` | 78,384 | 80,485 | two |
| `intake-acquisition.ts` | 66,248 | 67,689 | one |

What the contract of `intake/file-safety` gains first stood in a fourth, and stands in that contract now ([`w6-file-safety.md`](w6-file-safety.md)).

Each of the 206 items of the source stands in exactly one paper, 167 with their words unchanged but for the handle and the package an item is said to be of. Two moved down from where the drawing has them (`NothingReads`, `TextLookStands`, now `intake/text`'s, which both pieces above use), and `TextLookDetail` is divided (`KindLookDetail` is interpretation's). 53 items are new. The landing takes 20,300 bytes and not the drawing's 9,000, so `intake/text` stands under 200 bytes below the 90,000 past which a contract is cut again: whatever is added to it later is measured first.

What stands under "Met" holds on `main` once the code has landed.

## Met

On paper, for the units that write the code to make true:

- `intake/acquisition`: "`passageText` gives only the lines a reading places in a rectangle" (s-content): `passageText` of `intake/text`.
- `intake/acquisition`: "Tie the files of an agenda that is no PDF to its items" (p11-web-links, w1-readers): `InterpretKind` and `InterpretStands` of `intake/interpretation`.
- `intake/acquisition`, with `slice/assistant`: "A type for the cost in `transcription_cost`" (p11-ui-document): `TranscriptionQuote`: the AI, who receives the pictures, and an `Estimate` of `slice/ai-catalog`. The part of `ui/document` stays.
- `slice/content`, `intake/text`: "when a document was read again, for `slice/inquiry`": nothing new is needed of `intake/text`. `readingsOf` tells it of one document under the caller's sight, each reading with its instant and its chain; `readingsAfter` is the feed; and since when a piece rests on an earlier reading is a fact of `slice/content`, whose listener is told in the very transaction. The line for `slice/content` stays.
- `slice/following`, `following-build.md`, what `textStatesOf` says of a text that will never come: said there. `waiting` and `reading` always end by themselves, but where `stalled.next` is `null`; `not_read`, `register_rows`, `no_capture`, and `held` for `encrypted`, `unscannable` or `too_large`, are to be judged `not_readable`.
- `slice/following`, `slice/operations`: `compareCaptures` answers `undetermined`, never "unchanged", where text is missing on either side.
- `slice/registers`, `registers-build.md`, F6: `RegisterFiles` answers `true` from the commit that files the file, by its arrivals (`register_part` of `Arrived.came`), and is asked at every call.
- `intake/acquisition`, the flaw notice `nr3kac6vw`, and item 596: `Named` of `intake/interpretation`.
- [`rulings-596-598.md`](rulings-596-598.md), its lines on `intake/interpretation`: met, all four.
- Item 606: no comment here says that an edition goes with a document. A document destroyed goes here as one expunged.
- The flaw notice `nnht6tt7j`, that a refusal's details don't reach an op's caller: `CellsUnreadable` tells its reader's code, `table_malformed` of `ContentRefused` the cell, `MeasurementMalformed` the field, each as a fact (`RefusalFact`); `PlaceOutside` tells its bound as `outside`. `PlaceMalformed` tells nothing, since `found/passages` says no more of such a place than that it can't be read, and `PassageOver` is no op's refusal: a function answers it, with its detail.
- Item 556, the notice `ndm92jdry` (`j69h1r`): nothing here is a source's, and each package's declaration says so and what never leaves, in either kind of copy: what waits, what a machine proposed, and what a part was interpreted for.

## Owed by others

- `intake/file-safety`: **whether stored bytes are still those captured is its fact alone.** Its contract says so already (`file_altered`, "as the last to read it whole found"), it can withdraw a file in the commit that finds it, and all that cites the document learns of it by its feed; the held branch kept a second answer. **A job of its own, that lands before the code of this family, checked blind.** Measured with it, bound, the contract stands at 98,984 bytes of the 100,000: nothing more goes in without a cut. Read against the whole contract: no other item changes, `FileUse` neither. The items, and the daily look that the comment on `startFileSafety` gains, stand in its contract now ([`w6-file-safety.md`](w6-file-safety.md)). `judgeBytes` keeps no answer for a while: it is asked with the instant of the worker's word, and only a reading begun since then answers it, so that neither a file altered later nor one found sound again is told wrongly.
- `intake/captured-files`: how altered bytes are put back (`nzb7vvby1`, raised by this unit). Its contract, and the papers of capture's family, say only that a file whose parts did not make its digest as it was taken in (`FileArrived.sound`) is put again from the next arrival of the same bytes. Of one that was sound and altered since in storage they say nothing, and "the same bytes kept again are kept once", so that bringing the file again mends nothing and a member is told to tell an administrator. *Should stand:* one that `intake/file-safety` holds for `file_altered` is put again from the next arrival too; the package has that answer by `registerFileUse`. The code of this family doesn't wait for it.
- `found/reading`: a page of an unencrypted PDF that the PDF worker failed on is told as settled (`nc94tqyb9`, raised by this unit). Doesn't wait.
- `found/reading`: a letter for a transcribed page whose model is calibrated: `ReadPart` gives a model none (`ne0rqxjts`, raised by this unit). `recordCalibration` promises it (`t9nges`, `bfr9fv`), and it must land before `slice/assistant` fills `registerTranscriber`; until then no page is transcribed, so nothing is without its letter. The code of this family doesn't wait.
- `found/reading`: `TranscriberAnswer` names one model for all its pages, so a page another model answered for is dropped though it may have been paid for. `transcribePages` tells members so. A limit; doesn't wait.
- `found/readers-civic`: a roster's name keeps the comma that sets off its title, "Bo Birch," (`nwnserc6t`, raised by this unit, run on `main`). Doesn't wait.
- `found/formats`: which of several pictures stands where in an office file; until then every place is listed as unread till all have words (`unreadOf`). A limit; doesn't wait.
- `found/formats`: a range of a delimited file, or of one over `limit.table.bytes`, for its cells; `cellsIn` says that none can be read. A limit; doesn't wait.
- `found/formats`: of a damaged older Word file, which lists beside the text a table was for; `besideText` then says of each that it was not looked for. A limit; doesn't wait.
- `found/formats-pdf`: a link's words where its font states no widths or no `/ToUnicode`; such links are tied to no item, and the part says `links-unread`. A limit; doesn't wait.
- `found/runtime-limits`: a figure for the floor on an engine's confidence, once the canon has one.
- `slice/looks`: the words of a name looked up stay after their document is expunged: `njkw330j4` stands, and wave 4's landing of 403 mends it.
- `found/recognisers`, `found/readers-civic`, `found/jurisdictions`, `substrate/entities` (`nb0khfxcs`, `nkbysawzf`, `nkm9b30wj`, `nxztk9rnq`): this family rests on none of them, since a number that a reader of a kind hands over is left out in `intake/interpretation`.
- `kernel/ops`: `RefusalFact`, and `facts` of `RefusedWhy`, stand on the branch `claude/p16-refusal-facts`. They must be on `main` before the code of this family.

**Who takes the handles.** The field `acquiring` stays only where `textStatesOf`, `textOf` or an act of reading is called; `text: TextKeeping` and `interpreting: Interpreting` are the fields each start gets. Every import but that of the handle names the right package already.

- `slice/find`: `text` and `interpreting`; `acquiring` stays, for `textStatesOf`. `NothingReads` comes from `intake/text`. `registerTextIndex`, `unitsHeld`, `unitsNamed`, `passageText` take `text`; `contentRead`, `kindsTold` take `interpreting`.
- `slice/content`: `text`, for `citedFacts`, `passageParts`, `registerReadingListener`; `acquiring` stays, for `textStatesOf`.
- `slice/contradiction`, `slice/operations`, `slice/following`: `text` and `interpreting` in place of `acquiring`: `passageText` and `kindsTold`; `readingsAfter` and `kindsTold`; `readingsAfter`. `compareCaptures` is asked by `call`.
- `slice/inquiry`: `text`, for `citedFacts`, `readingsAfter`, and `interpreting`, for `interpretCited`, in place of `acquiring`.
- `slice/case-preparation`, a contract alone: its start names `Acquiring`; which handle it needs is seen when it is written.
- `slice/registers`, `slice/projects`, `slice/assistant`, `ui/document`, `ui/find`, `ui/subjects`: no handle, and no import changes. `slice/assistant`'s transcriber answers `TranscriptionQuote`; it has a contract alone.
- `app/plane`: `startText`, `startInterpretation`, `startAcquisition`, in this order, after file safety and the log of looks; `landing` and `kinds` go to `startAcquisition` and to nobody else. `ocr` of `startText` is whether the copy has that worker. `work`, bound with `READING_WORK`, and `view` go to interpretation; `items` stays. The three packages in `forgetters`, `INTERPRETATION_PACKAGE`, `ACQUISITION_PACKAGE`, `TEXT_PACKAGE` in this order; three declarations and three readings; the rebuilds of text, interpretation and acquisition, in this order. `registerTextReader`, `registerRegisterFiles` and `captureAsked` take `text`; `registerPurposeWords` takes `interpreting`.
- `edge/words`: the acts and refusals of the first two under their own packages; the code `under_way` of `Stalled`; the words of `TranscriptionQuote`; and `refusal.fact.row` and `refusal.fact.column`, what the two new facts of a refusal are called. No act is new. The words of `phone_in_text` and `street_address_in_text` must hold for any thing, a cell and a cleaned text, not for a person's name alone.
- `ui/document`: what a transcription costs, from `quote`.
- `slice/restore`: its test's list of what is kept gets the new packages' declarations and readings.
- `tools/template`: its README names `acquiringOf`'s new home.
- **Whose tests' worlds must start all three:** `slice/find`, `content`, `following`, `operations`, `inquiry`, `registers`, `contradiction`; `slice/docket`, `import`, `case-drafts`, `steps`, `standing`; `slice/restore`, once file safety is started there; and `tools/world`. None can wait: `AcquisitionStart` changes, and `bindWorkPackage` refuses a kind of work that another package receives.

**What the new promises ask of users** (the "Must act" lines of `p10-acquire.md`, by the new names), and when:

- `slice/find`: `contentRead` of `intake/interpretation` refuses `text_waiting` until the first reading ended, and `text_not_read` for a register's file: not yet known, never nothing found. **On the day:** seen to in the third job below, which can come first, since `main`'s contract has both codes.
- `slice/find`: where pages are read again in place, `current` names a new reading of which most units are held already (`TextIndex` of `intake/text`): they must stay found. **On the day:** the same job.
- `slice/content`: `ReadingChanged` of `intake/text` may name one reading before and now, with another chain and pages: it must go by the chain and the pages, not by the id. **On the day:** the second job.
- `slice/content`: `now` of `ReadingChanged` is `null` where a text was cleared: it marks what was cited from it then, and the next reading comes with no `before`. **On the day:** the second job.
- `slice/following`, `slice/operations`, `slice/inquiry`: `readingsAfter` tells of a text cleared, as of one refused whole (`reading` is `null`). Nothing.
- `slice/content`, `slice/find`, `slice/contradiction`: read `PassageText.read`: that a place holds no text is said only of one `whole` without `parts`; of `not_read`, that it was not read; of `in_part`, that more may be missing. After the landing, since the field isn't on `main`; until then they say what they say today.
- `slice/find`, `slice/content`: don't say that words show because `hidden` is `false`. After.
- `slice/find`: the fact `leftOut` may stand in any thing named, `phone` alone in an agenda, minutes or a report, and a key may be `null`. After; nothing breaks meanwhile.
- `slice/find`, `slice/content`: a document once `read` may go `held` and then `waiting`, read from its start: ask `textStatesOf` at each use, as both do by contract. Nothing.
- `slice/operations`: take `undetermined` of `compareCaptures` as not settled, never as a confirmation, and don't flag what cites the document at every look for it. After. `slice/following` keeps it as it is written anew in wave 8.
- `slice/inquiry`: hand its citations over again after a copy is put back (`interpretCited`), or dates still owed then are never drawn. In wave 8, with its new contract.

**For the coordinator, the plan of the splits:**

- `splits/ORDER.md`, the row of wave 6: 1 + 3 + 6, one job in `intake/file-safety` and five for users; under "Contract first", with the landing, "`judgeBytes` of `intake/file-safety`". "What each wave makes stale": after `acquisition`, those named above. "The likeliest to be compacted": contracts of `text` 90, `interpretation` 80, `acquisition` 68.
- `splits/README.md`, the row of acquisition: `text` 88 (90 bound), `interpretation` 78 (80), `acquisition` 66 (68).
- `splits/acquisition.md`, at its head: "The contracts are in `contracts/`. That bytes were altered is `intake/file-safety`'s to say, and not `text`'s; the one slot also answers the order of work; `NothingReads` and `TextLookStands` stand in `text`: see [`w6-acquisition-contracts.md`](../port/owed/w6-acquisition-contracts.md)."

## Owes

For whoever writes the code. Each piece is written from its paper alone.

- **No further cut.** Calibration (11,000 bytes, 27 KB of source) could stand lowest and end the slot, but `recordCalibration` answers how many documents rest on a worse one, which only the top piece knows: one slot would go and another come, and the landing would change six packages, one over the five of item 489. Proposals and stated readings (19,000 and 48) would halve no fact but make `documentsNaming` ask two packages. No paper passes 90,000.
- `intake/text`: depends on `found/formats`, `passages`, `reading`, `text-chain`; `intake/capture` (`arrivalsOf`, `documentFacts`), `intake/withholding`, `intake/file-safety` (`useOf`, `useReader`, `soundSince`); `slice/looks` (types); `substrate/ties` (a type); `kernel/authority`, `grammar`, `ops`, `record`, `store`. No consumer, no items, no work. Its two tables of states stand at the head of the landing: one test walks each.
- `intake/text`, what is missing is one function over what landed, asked with a place or with none; `unreadOf`, `TextComplete`, `TextHeld`, `PassageText.read`, `lookedFor`, `textReader` and `PageStands` all read it.
- `intake/interpretation`: depends besides on `found/jurisdictions`, `recognisers`, `readers-civic`, `runtime-limits`; `intake/review` (`heldDocuments`, `linksOf` through `call`), `intake/text`; `slice/looks`; `substrate/entities`, `ties`, `time`; `kernel/scheduler`, `work`. Consumers `part-asked`, for what somebody waits for, and `part-again`, for what waits again by itself. What was found is kept with the reading it was found in, by which it is seen that it was found before a text was cleared.
- `intake/interpretation`, telephone numbers and streets are left out in one place, as what a reader found is landed, before the words that names are found by are made; which kinds of document keep streets is one list there, and what is proposed or stated of a document is refused by the same function (`NamesRefused`).
- `intake/acquisition`: depends besides on `fleet/pdf-worker`, `ocr-worker`; `found/formats-container`, `formats-pdf`, `images`; both pieces below; `slice/ai-catalog` (types); `kernel/notice`, `scheduler`. Consumers `text-reading`, `text-asked`, `text-calibration`. Which calibration a reading rests on it writes from the chain as each lands.
- **`AcquisitionStart`, field by field.** `store`, `ops`, `record`, `clock`, `randomness`: each its own. `capturing`, `safety`: the three. `withholding`: the three, for the forgetters. `reviewing`: interpretation, acquisition. `looks`: interpretation, acquisition. `pdf`, `ocr`, `build`, `items`, `position`: acquisition, which gives `build` as it begins a reading; text is told only whether there is an OCR worker. `scheduler`, `contribute`: interpretation, acquisition. `work`, `view`: interpretation. `interpreting` goes to neither: all that acquisition uses of interpretation takes the hold `kinds`. No type points upward: what interpretation asks of acquisition is `AboveInterpretation`, registered by `startAcquisition`.
- The consumer `text-asked` is two, `part-asked` and `text-asked`; and what `text-reading` did of parts that wait again is `part-again`'s, out of the way of what somebody waits for. Between a part and a reading again that wait together no order holds, and none is needed: a part done from the earlier reading waits again as the later one lands, and what a run found in a reading since replaced isn't written.
- *Parts for the writers,* one after another, by the papers' sections. `intake/text`: the landing with its tables and the start (about 90 KB of source); what was not read, where the text stands (70); reading, beside, cites, the slots (60). `intake/interpretation`: kinds, what a document says, the landing (90); parts (110, with the comparison after it if there is room); proposals and stated readings, the comparison (100). `intake/acquisition`: the start, the work and the steps of a reading (110); the large PDFs, pictures and transcription (90); states, requests, calibration, items (95). These are guesses from the drawing's totals.
- *Halves for the checks.* `intake/text`: the landing and the slots (32,000), and the rest (55,000). `intake/interpretation`: up to and with interpreting a part, and the landing (48,000), and proposals, stated readings and the comparison (24,000). Each checker has the whole paper.
- Tests: what the held branch's readers found (ORDER.md) is for the checkers alone. The first two pieces are tested on text landed by `intake/text`'s own promises.

**In what order, and in how many pull requests:**

0. *`intake/file-safety`,* alone: `judgeBytes`, `BytesJudged`, `soundSince`, and the daily look.
1. *The names' starts.* `intake/text` and `intake/interpretation`, while they still pass their items on, get `TEXT_PACKAGE`, `INTERPRETATION_PACKAGE` with their readings, which name no table yet, and a `startText` and `startInterpretation` that are given acquisition's handle and answer it. A new package `tools/world-acquisition` holds one starter of all three for the tests' worlds. It can't stand in `tools/world`, which rests on `slice/content`, `contradiction` and `inquiry`, whose tests need it: Turborepo refuses the circle. It rests on `tools/world-capture` and what the family itself rests on. With `app/plane` and `tools/world`: five.
2. *Users.* `slice/content`, `contradiction`, `inquiry`, with their worlds, `tools/world` and `app/plane`.
3. *Users.* `slice/find`, `following`, `operations`, with their worlds, the world of `slice/registers`, and `app/plane`.
4. *Worlds alone.* `slice/docket`, `import`, `case-drafts`, `steps`, `standing`.
5. **The landing,** one pull request, since the old package goes whole and none of its items can be passed on from below: `intake/text`, `intake/interpretation`, `intake/acquisition`, `app/plane`, `edge/words`, with the starter in `tools/world-acquisition` and the list in `slice/restore`'s test; and in `slice/find`, where `contract.ts` and `src/tally.ts` import `NothingReads`, which moves to `intake/text` that day. 405's one test of `slice/content` goes with job 2 where it holds on `main`, and else with this.
6. *After it,* one job: what is marked "after" above, in `slice/find`, `content`, `contradiction`, `operations`, and the cost in `ui/document`.

ORDER.md's one job for users, after the family, isn't enough: the handles are one type under three names on `main`, and part on the day.

## For the canon

By the architecture role, once this has merged and before a piece lands.

- `ptkff5`, title: "`intake/acquisition`: the reading of captured documents". Body: "Reads a captured document once it is released for use: it runs the reading ladder of `found/reading` over this program's readers and the workers, and lands what was read in `intake/text` and what the reader of the document's kind found in `intake/interpretation`, together. It keeps what waits, how far a reading has come and what members asked to have read again or transcribed, and tells them how it ended. It records how faithful each engine was measured to be, so that a conversion or transcription step carries a letter only with a calibration behind it, and which readings rest on a measurement since found worse."
- `1cfzcf`, body: "What was read of a document: its current reading and its past ones; its units, pages, lines and pictures; what was not read, which is judged here alone; and whether a reading is still coming in or has ended. The reading is done by `intake/acquisition`, which alone lands it, by a hold given to no other package. The text index is `slice/find`'s: this package hands it each batch of units inside the batch's own transaction, and tells `slice/content` in the same way that a reading changed." Its last sentence goes.
- `ecaq8q`, body: "What the reader of a document's kind found in its text, and the words by which names are found; which parts were interpreted, and for whom; what is proposed from them; the readings that members state; and the comparison of two captures. That not all content is interpreted is stated in its contract as a choice. The text itself is held by `intake/text`. What only `intake/acquisition` knows, it asks through one slot." Its last sentence goes.
- `ybn987`: holds as it is; the notices `nkjmwtz1a`, `nf9yehsb4` and `nes5dysmw` ask only for its words, which each piece's `CLAUDE.md` takes with the code. `cn8n77`: holds; its `see` link goes to `intake/text`, which fills the index.
- `r90enf`, after its last sentence, and `vvz646` likewise: "Until a floor is measured there is none: what an engine read above the legibility limit is kept, shown and labeled." (item 392 (b)). What is below a floor, once there is one, is dropped by `found/reading` before anything lands.
- The keys that the three implement alike, divided by which paper cites an entry under each:
  - `intake/text`: `1cfzcf`, `ybn987`, `0r6ytc`, `c25vbg`, `e4cfh9`, `da01nk`, `mt8r1v`, `pgnakq`, `qer7m9`, `6y61z2`, `5mwm51`; and for the profile it keeps `edrfst` and `cjsybp`.
  - `intake/interpretation`: `ecaq8q`, `ybn987`, `1q6wfe`, `602wa6`, `edrfst`, `cjsybp`, `ex1kd2`, `hptb16`, `dwprqp`, `m1s26h`, `npj4vz`, `mt8r1v`, `qer7m9`, `6y61z2`, `5mwm51`, `d9hd76`; and of groups that are the others' the entries it cites alone: `6x5p7p`, `s4czbj`, `62xrte`, `syd3dk`, `y8tgfr`, and five of `c25vbg`.
  - `intake/acquisition`: `ptkff5`, `ybn987`, `t9nges`, `d9hd76`, `5mwm51`, `e4cfh9`, `pgnakq`, `qer7m9`; and alone `6x5p7p`, `ve4433`, `syd3dk`, `dr9exe`, `vxxwb2`, and five of `c25vbg`.

## Must act

- `intake/acquisition` * -> none: no contract on `main` changes; the papers are documents.
