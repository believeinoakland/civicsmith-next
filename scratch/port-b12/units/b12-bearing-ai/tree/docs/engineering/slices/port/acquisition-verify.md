# Verifying `intake/acquisition`

A blind check of the package's code against its canon entries, its contract, its dependencies' contracts and the four standards groups. The builder's port report was not read. The package's own tests were not run; what is called a probe is a case of the checker's, run once in workerd over `test/workers/support.ts` (kept in the session's scratch folder, not here).

Severities: `defect`, behavior that breaks a contract promise or a canon entry; `gap`, something unsafe, unsaid or untested; `standard`, a departure from the coding, commenting or test standards.

## V1 (defect)

**Where:** `packages/intake/acquisition/src/compare.ts:217-236`

Two captures that are no web page are told as `unchanged`, `meaningful: false`, with a `same_substance` confirmation, whenever the text that was read is equal, although pages or parts of either were never read. Two different scans in a copy with no OCR worker both have no text, so they are confirmed the same.

**Evidence:** Probe p1: a scan of one page and another of two pages at one address, no OCR worker: verdict unchanged, confirmed same_substance (digest empty), why only_machinery, while `pages` lists page 1 as differing. The same for 'Same' + 1 scan against 'Same' + 2 scans.

**Breaks:** compareCaptures ('Where nothing is certain it reports the difference rather than say there is none'); 5etp4n; 6jpmbz; ksyp4z

## V2 (defect)

**Where:** `packages/intake/acquisition/src/compare.ts:73-83,218-220`

The texts compared are cut at 2 x 4 Mi characters with nothing said, and two that agree up to the cut are confirmed as the same substance.

**Evidence:** Probe p19: two texts of about 9 million characters whose last lines are 'The fee is 40.' and 'The fee is 90.' answer unchanged / same_substance.

**Breaks:** compareCaptures; 5etp4n; 6x5p7p; rvqh7x (nothing silently truncated)

## V3 (defect)

**Where:** `packages/intake/acquisition/src/drive.ts:463-502 and 659-689 (finishPages)`

Pages read again, or transcribed, never have the reader of the document's kind run over the text they gave: `workOut`/`writeContent` are called by `endWhole` alone. The kind, what it names, `kindsTold`, `documentsNaming` and the text's content hash stay those of the reading before.

**Evidence:** Probe p7: a scanned staff directory read with no OCR worker, then its page read at a member's request. The text is held and indexed, yet contentOf answers type null, why no_text, no items, and documentsNaming finds nothing by its names. The same file read with the worker there from the start is a staff_directory.

**Breaks:** contentOf; kindsTold (`What it says changes ... as a reading of it ends`); startAcquisition (the digest is stated `as its reading ends`; every run of the kind's reader looked at); dr9exe; syd3dk (nothing of an earlier reading left behind)

## V4 (defect)

**Where:** `packages/intake/acquisition/src/drive.ts:74-80,133-162; src/landing.ts:426-455,483-490`

Where the ladder's saved state cannot be read (an earlier form of it, as after an upgrade in mid-reading), the reading begins again under the same id without clearing what had landed. Every unit of a document without pages lands twice, and the links and the things beside the text of any document twice.

**Evidence:** Probe p5d: a text cut short after 8,313 of 12,000 units and its state made unreadable ends `read`, `whole`, with 20,313 unit rows of 12,000 distinct texts. Probe p5b: a PDF's one link is listed twice. `found/reading`'s readState says such a refusal means that the reading begins again.

**Breaks:** startAcquisition ('a piece landed twice being one'); p5p0rd; t4242x; syd3dk

## V5 (defect)

**Where:** `packages/intake/acquisition/src/reads.ts:632-643`

The assistant's five-page limit counts only units that carry a page number, and a picture's words carry none. So after the fifth page the answer runs on with the pictures' words of all later pages, and `next` is set after the last of them: the text of those pages is skipped and never offered.

**Evidence:** Probe p3: nine pages, each with a picture that was read. The first answer holds pages 0-4 and the picture words of pages 5-8; the second is empty with `next` null. The text of pages 5-8 is never given.

**Breaks:** readText ('An answer that ends early says where to read on'); ASSISTANT_READS; g4r999; x48v7a

## V6 (defect)

**Where:** `packages/intake/acquisition/src/pictures.ts:121-130; src/work.ts:49-79; src/consumers.ts:129-145`

A request for pictures or pages is let go after each one with its `since` unchanged, and `claimNext` takes the longest waiting first, so the same request is taken up again until it is finished. The comment 'behind the pictures and pages of others' is not what happens.

**Evidence:** Probe p2: ann asks for three pictures of a report, then bo for one of another document. The engine is asked for ann's three and only then for bo's.

**Breaks:** startAcquisition ('one picture or page is read at a time, so that a report full of pictures holds up no other request')

## V7 (defect)

**Where:** `packages/intake/acquisition/src/drive.ts:555-563; src/finish.ts:150-211; src/parts.ts:286-314`

The step that ends a reading is outside the three tries. A run ended while it works out the content (a whole workbook inflated in hidden.ts:91-98, up to 4 Mi characters given to a kind's reader) is claimed again every fifteen minutes for good; `tries` is counted and never consulted once nextStep answers 'nothing'. PART.tries is never raised nor read either, so a part whose interpreting ends the program does the same. After a day such work also goes ahead of everything else (work.ts:56).

**Evidence:** Probe p13: an end that fails each time was tried 40 times in 40 firings, and the document stayed `reading` with `stalled` null. The probe made it fail by a throw in the listener's transaction; a run the platform ended leaves the same claim and goes the same way.

**Breaks:** startAcquisition ('tried at most STEP_TRIES times within an hour ... and is then stated; a program the platform ended counts as a try'); the state table ('its reader fails for good after a piece landed: read'); p5p0rd; ksyp4z

## V8 (defect)

**Where:** `packages/intake/acquisition/src/proposing.ts:342-349`

Names a member states, or takes up from a proposal, are always kept with `machineRead: false`, also where the words quoted were read by an engine or a model from a picture.

**Evidence:** Probe p12: a name quoted from an OCR'd page is answered by documentsNaming with machineRead false.

**Breaks:** DocumentNaming ('what it names, with whether a machine read that from a picture'); 0xnnfv

## V9 (defect)

**Where:** `packages/intake/acquisition/src/recognise.ts:229-236`

A word-processing document that has any unit not placed at a paragraph (a header, a footer, a footnote, a text box) is given to its kind's reader as one flat text, with those units after all paragraphs, so every name loses its place. A member who opens the paragraph that names someone then resolves nothing.

**Evidence:** Probe p14: the same directory of five people has one place for each name without a page header, and none with one; opening the paragraph finds 1 name without and 0 with.

**Breaks:** Named ('every place it was read at, none where the container gives none'); 9h9mg8; ekk9ac; mjz0md

## V10 (defect)

**Where:** `packages/intake/acquisition/src/recognise.ts:258-265; src/parts.ts:385-389`

The place of a name read from a sheet is dropped: `textGiven` hands the readers each cell's place and `placeOf` keeps only PDF pages and paragraphs. So opening or citing a range of a workbook or a delimited file never resolves the names in it; only the whole document does.

**Evidence:** Probe p24: the budget fixture of edges.cases.ts gives 13 lines, each with places []; opening the sheet's own range answers names found 0.

**Breaks:** Named; 9h9mg8; f49wsh; the test 'each line read at its own cells' (edges.cases.ts) states it and asserts nothing of a place

## V11 (defect)

**Where:** `packages/intake/acquisition/src/reads.ts:572-592`

readText from the place of a word-processing table, or of one cell of it, answers an empty page with `next` null, as if the document held nothing there. The place is one besideText gives; passageText does give its text. `startAt` compares places alone and never the unit's `cell` (it selects `anchor`, which it does not use).

**Evidence:** Probe p4: a docx with a table of four cells: readText from the table's place gives 0 items, from cell A2 0 items; passageText at the table gives 4 parts.

**Breaks:** readText ('at a place in it'); 0pfc1w

## V12 (defect)

**Where:** `packages/intake/acquisition/src/log.ts:305-315; src/better.ts:12-14`

The repair reader given to the log of looks asks only whether the call sees the document, never whether it is in use, though better.ts says that whoever asks has done so. A document held by its safety check is still answered as `pages_now_readable` and the like.

**Evidence:** By reading: homesOf filters by `sees` alone and `repairs` calls `better` at once; heldChannel.page beside it does ask inUse, and textShown leaves `better` empty for a held document.

**Breaks:** The contract's head ('each item asks intake/file-safety anew at each call'); TextShown ('none ... for one that is out of use'); 0qey3p

## V13 (defect)

**Where:** `packages/intake/acquisition/src/items.ts:138-158`

The item that a reading ended goes on saying how much of the document was read, and whether it shows pictures nobody read, while the document is held out of use: endedItem asks `sees` and not `inUse`, as worseItem beside it does.

**Evidence:** Probe p8: a document read in part and then held by a weekly scan: textOf says `held`; the member's item still says read_in_part with its values.

**Breaks:** TextState (`held`: 'No other field of any answer then says anything of its text'); the contract's head; 0qey3p

## V14 (defect)

**Where:** `packages/intake/acquisition/src/proposing.ts:459-475; src/stated-rows.ts:25-34`

withdrawStated answers the whole stated reading of a document that is out of use: its quotes, and `still`, which is worked out from the held document's text at that moment.

**Evidence:** Probe p22: the document is `held`; the answer has the quote 'Ada Marsh' and still: true.

**Breaks:** The contract's head ('A document held out of use gives no text and nothing drawn from it'); 81qzj2. The op's codes have no document_not_in_use, so the remedy may be to leave the withdrawal possible and `still` null

## V15 (defect)

**Where:** `packages/intake/acquisition/src/parts.ts:318-333,467-503`

A second reason to draw a part's dates that comes while the part is being interpreted is lost. askPart sets `dates` back to waiting, but settle keeps the run's own state for every kind the run knew and adds only kinds it did not, then sets `due` to null. The dates are never given to substrate/time with the new request or finding, and the part reads `done`.

**Evidence:** By reading: the reasons are selected at 487, then recordDatedFacts is awaited; keepAsk or interpretCited landing in that await leaves claim and due alone (117), and 324-326 writes the old `done` over the new `waiting`. The comment 'A kind asked for anew while this ran waits still' is not what the code does. The same loses the retry of a kind that is not_done.

**Breaks:** interpretCited ('Once answered, the interpreting is owed here'); InterpretedPart (each date is given 'with every request and finding it was drawn for'); f49wsh; 6vd4ys

## V16 (defect)

**Where:** `packages/intake/acquisition/src/compare.ts:140-148`

The comparison is not told that a member fetched the pages in their own browser: `memberCapture`, which reading passes (recognise.ts:66), is missing from the ChangeContext. The registers of proceedings that are recognized only with it are of no known kind here, so a row that left one is told as an unrecognized change by bytes.

**Evidence:** By reading: assessChange spreads this context into `classify` and the type's reader; civic-types.ts:173 reads memberCapture === true; civic.test.ts shows the court's register does not match without it.

**Breaks:** compareCaptures; h3c4k6; 6ktk56; cjsybp

## V17 (defect)

**Where:** `packages/intake/acquisition/src/log.ts:189-201`

captureAsked answers as `entered` when acquisition first took the document into use, and null while the document waits for its safety check or never left it, not when the record first held the capture.

**Evidence:** Probe p16: a document held since 09:30 answers entered null; read an hour later it answers 10:30. heldDocuments gives `entered`, which compare.ts uses.

**Breaks:** captureAsked ('when the record first held it so far as the call may see'); t3e882

## V18 (defect)

**Where:** `packages/intake/acquisition/src/proposing.ts:92; src/cited.ts:160-169; src/stated-rows.ts:32`

A quote is looked for only in the first 1 Mi characters of the place it names, so words of the document that stand further on, at a place such as the whole document, are refused as not there; and a stated reading's `still` would be told false for the same cause.

**Evidence:** Probe p23: a text of 1.2 million characters ending 'Ada Marsh spoke.', the place being the document: quote_not_there.

**Breaks:** NamesRefused.quote_not_there ('The words given are not the document's own at the place named'); StatedReading.still; 8ghvb1

## V19 (defect)

**Where:** `packages/intake/acquisition/src/recognise.ts:155-156,213; 237`

Cells past 200,000 are left out of what a kind's reader is given, and nothing says so: `ofPart` and `cut` stay false. A reader that reads by cells then gives a list that looks complete, and a comparison may tell entries as gone.

**Evidence:** By reading: `cells < CELLS_GIVEN` only skips; `cut` is set for characters alone. A workbook may hold about a million rows.

**Breaks:** contentOf's `ofPart`; KindTold `in_part`; TextLookBound text_given_in_part; 6x5p7p

## V20 (gap)

**Where:** `packages/intake/acquisition/src/drive.ts:323-331; src/cells.ts:51; src/compare.ts:199-213`

Files are read into memory whole, with no bound of this package's: a PDF of up to 100 MB to transcribe one page; a workbook of up to 50 MB at every page of cellsIn; and two web pages at once, each up to 100 MB, in a member's own call to compareCaptures, which would end the object every member shares. hidden.ts holds itself to 20 MiB for this reason and none of these does.

**Evidence:** By reading; `readForUse` with offset 0 and the document's whole length. pwc60v is cited in hidden.ts:68.

**Breaks:** pwc60v (a Worker has 128 MB); 63h1kb (a file within its kind's limit is read)

## V21 (gap)

**Where:** `packages/intake/acquisition/src/drive.ts:86-98; src/cited.ts:260-273`

All the text of a reading is selected into one array: heldFor for every whole reading made again and every page asked for again (up to 5,000 pages), only to count units and words; isAcrossRuns for every value textReader does not find in a document of long elements.

**Evidence:** By reading: `state.rows` materializes `SELECT page, text` and `SELECT ord, sub, place, text` with no LIMIT, where the package's other walks take 200 to 1,000 rows at a time.

**Breaks:** pwc60v; the package's own way of walking units (ownUnits)

## V22 (gap)

**Where:** `packages/intake/acquisition/src/parts.ts:505-525; src/agenda.ts:102-109`

A file of an agenda that comes into the record after the agenda was interpreted is never placed under its item, nor one that was out of use then: agenda_files is `done` for good, and neither opening nor asking again tries it. The comment at 514 says one held out of use 'is asked for again then', which nothing does. heldAt also takes the latest document at an address even where it is out of use, and passes over an earlier one that is in use.

**Evidence:** Probe p20: the paper is captured after the agenda's part was asked for; openPart and interpretPart again leave found 0.

**Breaks:** InterpretKind agenda_files; ypddrk; t6kyg6 (outstanding conditions re-derived at the next run)

## V23 (gap)

**Where:** `packages/intake/acquisition/src/calibrating.ts:164-185`

An engine whose measuring is turned on at a version nobody has measured is not owed a measurement for up to thirty days: the due date is taken from the engine's live calibration whatever version that is of.

**Evidence:** Probe p21: version 1 measured on 20 December, measureEngine for version 2: owedSince null, nextDue 19 January, while liveCalibration of version 2 is null.

**Breaks:** CalibratedEngine ('at once for one never measured'); cpp0gx; 23q1dy

## V24 (gap)

**Where:** `packages/intake/acquisition/src/recognise.ts:171-176`

Where the storage fails for a moment as a web page or a data file is given to its kind's reader, the reader is silently run on the units' plain text instead of the markup it reads by, and the kind that gives is kept for good; the failure is neither tried again nor said.

**Evidence:** By reading: `whole.ok ? ... : null` falls through to the units for every refusal, files_unavailable among them.

**Breaks:** startAcquisition (a step whose failure may pass is tried again, then stated); ksyp4z

## V25 (gap)

**Where:** `packages/intake/acquisition/test/workers/leaving.cases.ts ('a copy put back finds names again and reads from its start what was not read to its end')`

The second half of the title is not tested: the case has no reading cut short, so rebuild's clearing of a landing reading, and the new first reading it owes, are run by nothing.

**Evidence:** The case only deletes the term table and searches again.

**Breaks:** acquisitionRebuild; 2nzkzj; c5whws

## V26 (gap)

**Where:** `packages/intake/acquisition/test/workers/edges.cases.ts ('each line read at its own cells')`

The title says more than is asserted: no place is looked at, and there is none (V10).

**Evidence:** Asserts type, why, a count of 13 and that each amount is not null.

**Breaks:** c5whws

## V27 (gap)

**Where:** `packages/intake/acquisition/test`

Refusals and answers of the contract that no test names: cells_unreadable, files_unavailable (cellsIn, compareCaptures), picture_not_readable, route_absent, purpose_words_registered, nothing_captured and the state no_capture, words_lacking, place_gone, ground_incomplete, and the bounds document_over_limit and text_given_in_part. Nor does any case test that one request does not hold up another (V6), a state that cannot be read (V4), or a document held out of use through the log's repairs and the members' items (V12, V13).

**Evidence:** Each code counted in test/: none found in quotes.

**Breaks:** sb2bzx (2nzkzj: a test proves a promise its package's contract makes); gjgwft

## V28 (standard)

**Where:** `packages/intake/acquisition/src/state.ts:101-103`

armSoon starts a promise that is neither awaited nor handed to waitUntil, and swallows its failure. interpretCited cannot await it, being synchronous by its contract; the platform may drop the call when the response ends, and the part then waits for some other alarm.

**Evidence:** this.arm().catch(() => undefined), called by parts.ts:190.

**Breaks:** kr2j97 ('Every promise is awaited or handed to waitUntil')

## V29 (standard)

**Where:** `packages/intake/acquisition/src/work.ts:27,147-154,181; src/rows.ts:143`

Code nothing uses: dueAt, pagesRead, and the re-exports of RereadWhat and Sha256Hex. The list of what costs no text is also written twice, in landing.ts:558 and reads.ts:295; should they part, `complete` and `unreadOf` disagree.

**Evidence:** grep over src/ finds only the declarations; the two sets are the same four codes.

**Breaks:** TextComplete ('judged from what unreadOf lists and from nothing else'); 253mer

## Held to be right

Pages asked for again where the engine gives some and not others keep the text of the others, with their lines (probed). A rectangle of a page an engine read gives the whole page's text: the engine's rectangles are in the picture's own space, so the reading places nothing in user space, and the contract's fallback applies (probed). No old id, open-work mark or foreign SQL was found in `src/`, `test/` or `contract.ts`; `biome check` on the folder is clean.
