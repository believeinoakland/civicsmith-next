# Contract of `intake/acquisition`

Written 22 December 2026 (harvest map §6 items 309-313; survey B §1, §2.1, §3-§5, §7). Contract only, type-checked; no test run. "Old" is the read-only repository.

*Integrated the same day: `integration-contracts-intake.md` says what was made for it in `intake/capture`, and holds its technical questions. `FOR-BOB-intake.md` sorts its limits and Q1 and Q2.*

*Brought to harvest map §6 items 322 to 329 by `claude/s-b6-intake` (`../below/b6-intake-port.md`): a picture nobody read makes a reading partial (choice 16); a search finds the names members stated or accepted (limit 21); a request to read again names several documents (limit 3); a date is seen by whoever sees the document (limit 17; T8); `declineReading` in `kernel/work`'s shape. Q1 is decided as written; T1 to T8 are folded.*

*Brought on 22 December 2026 to what operations and find ask, to pictures beside text and to item 351 (f) by `claude/s-intake-next` (`intake-next.md`): `kindsTold`, `unitsHeld`, `better` and `overLimit`, `picturesOf` and `again: "pictures"`. The last sentence of choice 16 no longer holds: a member may ask for those pictures.*

**In short.** A document is read whole, by itself, once it is released for use: what it is, all its text, and what the reader of its kind finds in it. A part is *interpreted* (typed cells, names tied to the people and bodies the team knows, dates, an agenda's files) only when a member opens it, cites it or asks. It is read again only when a member asks. A reading that fails never takes away the one held.

## Refusals and limits a member would meet that the canon does not state

For the coordinator to bring to Bob. Those marked * are the likeliest to surprise.

**While a document is read**
1. * A passage cannot be cited until the document's first reading has ended, though it can be searched and read as it lands. A scan of thousands of pages takes hours, and none of its passages can be cited meanwhile (Q1).
2. * A step that fails is tried three times within an hour. The page or part is then stated as unread, and is read later only if a member asks. So after a long outage of the OCR worker, scans captured during it wait for a member to ask.
3. * Where a copy has no OCR worker, or gains one later, scans already read stay unread until a member asks. One request names at most 200 documents, with the cost of each and of all, and one reason, which the readers of each see. If any changed since the cost was shown, none is begun. The list of texts that could be read better shows them.
4. A search says how far a document still being read was searched.
5. The same file held as two documents is read twice, and one may be ready before the other.

**Reading again**
6. Reading again needs the contribute capability, a reason, and that the member was shown what it takes. If the document changed in between, the cost is shown again.
7. The reason is read by whoever sees the document. Reading again is refused with no OCR worker where only that worker could read; where nothing is unread; for a page that is no picture; and while the document is being read.
8. * Nothing is read again by itself when Civicsmith's readers improve. A document read by an older version is listed as one that could be read better.
9. A whole reading made again is not shown until it is complete. If it fails, the old one stays and the attempt is listed with why. Pages read again replace the old ones one by one.
10. * Parts already interpreted are interpreted once more from the new reading. What a member stated of the document stays as it was, each quotation marked where its words are no longer there. Passages already cited are then marked as resting on an earlier reading, which `h9qzv4` states. The member is told before asking.
11. The text of an earlier reading is not kept: only who read it, how, and whether it was the same. A passage cited from it still shows its text, which `slice/content` keeps.

**A page transcribed by an AI**
12. It is offered only for a page that is a picture nothing has read, so where there is an OCR worker, that goes first. It needs contribute, a reason, an account to pay, and the cost shown.
13. * The page's picture leaves the team for the AI's provider, and cannot be taken back. Whether an AI may see the document is asked when the member asks and again when it is sent.
14. The text is labeled as an AI's, with its grade undetermined. The reason is read by whoever sees the document.

**Interpreting**
15. Asking for a part to be interpreted needs contribute. Opening one does not. Names, dates and an agenda's files wait until the document's first reading has ended, since none can be tied to a passage before; typed cells do not wait.
16. * A part a member has only opened shows as interpreted, with no reason. So does one interpreted for a question or a project the reader cannot see. So whoever sees the document learns that somebody opened, cited or asked for that part, and, from the log of looks, when its names were matched. Nobody is told which of the three it was, who did it, or for what. In a team with no hidden project it therefore says that somebody opened the part. `2qbz34` asks for what is interpreted to be shown, and `9h9mg8` tells a document somebody opened for a name from one nobody has.
17. Dates are drawn from a part only when it is cited or asked for, not when it is only opened. They are shown to whoever sees the document, so a date tells that somebody cited that part or asked for it; what it was drawn for is told only to who may see that.
18. Typed cells are answered only for a part somebody opened, cited or asked for; otherwise the assistant reads the rows as text. One answer to a member holds 20,000 cells.
19. Parts proposed from a question's own words are found by those words alone, without AI, and are not saved. The assistant's own proposals of parts, 50 at a time, are held until a member decides, and shown only to who sees the question or project.

**Readings a member or a machine adds**
20. A name added to a document must be quoted from it, letter for letter; an identifier must be in the quotation; 200 names at a time. A grade offered with it is refused. A table proposed has at most 2,000 cells, and is refused until the program that proposes it was measured; a cleaned text has at most 20,000 characters.
21. * What the assistant proposed, and what a member stated, stay in lists of their own. A search of what documents name finds what a member stated or accepted, labeled as theirs, until they withdraw it; what nobody has decided, or was set aside, it does not (`hptb16`).
22. A proposal says that a machine made it, and never which run or for whom.
22a. A proposal set aside is so for good, with a reason or none (`b386fv`).
23. Only the member who stated a reading withdraws it. Names already matched from it stay, and can be disputed.

**The assistant.** 24. It gets, in one answer, five pages or 200 paragraphs of text, 2,000 cells, or 50 of any other list about one document, and never more than 30,000 characters of what the document says. It cannot interpret, read again, transcribe or accept.

**How faithful an engine is.** 25. Any member who holds contribute may record a measurement (provisional, `8arjxb`). A measurement must name the decision it was made for. One dated before the live one is refused, and one made before a signal does not answer the signal. 26. An engine found worse raises one task, naming the documents the member may see, addressed to nobody.

**Told when done.** 27. A member is told when a reading they asked for ends, and the member who brought a document in when its first reading took more than ten minutes or, however soon, stopped short: refused, or left with pages a later reading may read, as every scan is where there is no OCR worker. A document read at once and to its end says nothing. A first reading of a page partly legible, or with pictures beside its text, says so on the document and sends nothing.

**Two versions of one address.** 28. Where Civicsmith has no reader for them, a difference is told from the bytes alone, as one nobody could read. A version still being read for the first time cannot be compared until that ends.

**Every list:** 200 items a page; a reason, 2,000 characters.

## Choices, with tradeoffs

1. **A whole reading again waits beside the held one and takes its place in one step.** `syd3dk` puts the new one in the old one's place with its first batch, so a failure would empty the document and search would lose it for minutes (`ksyp4z`). *Against:* two texts stored for a while. A first reading, and pages read again, land as `syd3dk` says (T1).
2. **The index is `slice/find`'s, filled through a slot** with three functions in the batch's transaction. `current` alone decides which reading a search answers; `null` takes a withdrawn document out at once, without deleting its text, so a release puts it back without a new reading. *Against:* find keeps units no search answers.
3. **Nothing is read until both the index and the content listener are filled**, so no text is stored unindexed and no citation goes stale in silence.
4. **Everything is kept by document**, as file safety does. *Against:* the same bytes read twice. Sharing would show by its speed that another document holds them.
5. **No automatic retry after a reading has ended.** `3j1kf7` forbids a silent sweep, and `r1hpby` says "a later request". *Against:* limit 2.
6. **Interpreting is done in the background, never in the member's call**, so the log's looks are the system's own and show no member or project.
7. **Typed cells are never stored.** They are read from the file each time; what is kept is that the part was interpreted. At about 147 bytes a cell, a large sheet would take gigabytes.
8. **A machine's proposal never names its run**, even to who may see it: otherwise a missing name would itself say "a hidden project". The assistant's own account of the run shows it.
9. **A comparison of two captures is worked out on asking and kept nowhere.** Monitoring records what was observed.
10. **Calibration stays inside**, as `ptkff5` says. Drift never touches a chain, and the documents affected are worked out as they are read.
11. **`citedFacts` applies no sight**: the record's passage reader is given no caller, having judged sight itself. `passageText` takes the caller.
12. **Dropped from the old code:** the repairs and migrations of old readings, the byte figures of answers, the verified quote that kept the capture's own grade (`ex1kd2`: never A), listeners in module order, and the test-instance label.
13. **How text is stored is not said**, since `jaejh5` (bodies outside the database) is provisional and `02qtem` open.

14. **What a member asked for has a consumer of its own**, so that a backlog of first readings does not hold it up, and each consumer keeps `pnt2q9`'s order through a slot, as `slice/bias` does. *Against:* one more consumer to wake.
15. **A citation's part is handed over until it is answered**, as `slice/looks` takes a look from another scope. A slot by which acquisition would read findings was the other way; it would need the record's edges to name passages, which they do not.
16. **`whole` means all text.** A page partly legible or partly undecoded makes a document `partial`. So does a picture nobody read, beside a page's own text too (`x48v7a`); the state says whether pictures are all that is missing, so a report with photographs does not read as one that lost pages. *Against:* nearly every such report is read "in part", and nothing here can read those pictures: the OCR worker is asked for pages that are pictures only.
17. **One kind of proposal and one accepting act** for names, tables, cleaned text and parts to interpret, rather than four.
18. **A failed or asked reading's reason is shown to every reader of the document**, as `s4czbj`'s record of who asked is.

## What other packages must offer or change

**Blocks the implementation**
- **`found/reading`**, **`found/formats`**, **`found/formats-pdf`**: count a picture nobody read as unread also where it stands beside text, with its page or place, so that `completenessOf` answers `partial` and `unreadOf` can list every one (`x48v7a`). **Done** (`claude/s-b6-found`). A page whose pictures could not be listed carries the mark `images-undetermined`; `unreadOf` tells it by `page_in_part.picturesUndetermined`.
- **`intake/capture`** (done at integration: `registerDocumentForgetter`): one forgetter for each package that keeps something of a document, all in the transaction that removes it, each given the ground and the member. The composition root names the packages, and nothing is removed until each has registered.
- **`substrate/time`**: `recordDatedFacts` wants a bundle with an edge to the document. A member's request to interpret a part is a row (`PART_ASK_ID`), with none. It must accept such an id, as `f49wsh` says "cites or requests". Until then dates asked for read `not_done` with time's code; those of a citation work.
- **`substrate/time`** again: `datedFactsFor` answers every dated fact of a document to whoever sees the document. It must answer the fact to every such call (`f49wsh`), and what it was drawn for only to one that sees that. **Done** (`claude/s-b6-sub`), as `DatedFact.drawnFor`.
- **`slice/find`** fills `registerTextIndex`; **`slice/content`** fills `registerReadingListener`.

**Smaller**
- **`intake/capture`** (done at integration): `arrivalsOf` is for acquisition too; the item of limit 27 needs who brought a document in.
- **`substrate/ties`**: the feed of its derivations that `looks.md` asks for, so that acquisition can hand them to the log with `carryLook`. No contract offers it yet, so nothing here promises it.
- **`found/reading`**: `OcrWorkerAnswer` drops the OCR worker's `digestChecked`, which `PageShown` states. Acquisition can keep it from the worker's own answer; no change needed.
- **`substrate/entities`**, **`time`**, **`ties`**: none lets the package that reads documents say that a name, a date or a membership is no longer in the text after a reading again. **Done** (`markReferencesStale`, `markDatedFactsStale`, `markFileMembershipsStale`); `InterpretedPart` says that they are told.
- **`found/runtime-limits`**: rows for the assistant's pages and units, and the ten minutes of limit 27, if it is to hold every figure.
- **`kernel/store`**: a second reading of a large document needs a transaction that only switches; nothing new asked.

**What the packages above do**
- `slice/find`: fills the index; words what a hit is with `unitsNamed`; shows `textStatesOf` beside a tally, with the releases it carries.
- `slice/content`: answers the record's passage reader from `citedFacts`; keeps the text of what is cited; a document whose text was refused is cited only whole.
- `slice/inquiry` and whoever else records a citation: keeps each citation as owed in its own commit, and calls `interpretCited` until it is answered. It also fills `registerPurposeWords`, with `slice/projects`; whoever keeps objectives and aspirations fills `registerWorkOrder`.
- `slice/operations`, `slice/following`: `compareCaptures` and `DocumentProfile.kind.watching`; register rows from `contentOf`.
- `slice/assistant`: the transcriber, judging keep-away at both calls. It answers by `proposeReading` the work a member asked for with `askForReading` and handed to it, or a run the member started. Passages it proposes go to `slice/content` (`0hxwea`), connections to the packages that hold them.
- The root: the text reader to `substrate/ties`; `liveCalibration`'s scores as the sheet engine's `agreement`; the view of the active profiles; `PART` and `CAL` to the store.

**Not here.** The digests of a page and its fidelity (capture's); how often an address is checked (operations'); a member's own observation, which has no capture (content's). The canon links those groups to this package through `ewcafk` (T4).

## Provisional

- **`57ccjg`**: a file no scanner can clear reads `held`, for good, and nothing here reads it. If Bob lets members clear one, nothing changes here.
- **`8arjxb`**: contribute, for the three acts on calibrations.
- **`3j1kf7`, `s4czbj`, `ex1kd2`, `hptb16`, `322252`, `1q6wfe`, `ka4v3v`**: provisional entries the contract follows.
- **`f37tfh`**: the releases shown beside a text.
- **Who takes over a paused sweep, `qbvmsv`, `2rav70`**: not touched.

## Questions

**For Bob**
- **Q1. May a member cite a passage of a document that is still being read?** *Options:* (a) not until its first reading ends; (b) yes, and the citation is marked as resting on an earlier reading when the reading ends, for every such passage. *Recommend, and written:* (a). The address of a passage is made from how the whole document was read, so (b) would mark every early citation stale. *Cost:* hours, for a long scan.
- **Q2. May any member who can see material limited to named projects send its pages to an AI to be transcribed?** It is file safety's Q1 for another company. *Recommend:* Bob's answer to that one, for both. *Now:* any who holds contribute and may see it, unless it is kept from AI.

**Technical**
- **T1. `syd3dk` against `ksyp4z` and `bjba2f` for a reading made again.** *Recommend, and written:* choice 1; fold a sentence into `syd3dk`.
- **T2. May a finished reading's failed pages be tried again by themselves?** *Recommend:* no (choice 5); say in `1f6hez` that a later read is asked for.
- **T3. `2qbz34` states "for which investigation" on the document page; `2x4bv8` withholds it.** *Recommend, and written:* told only to who may see it; a line in `2qbz34`.
- **T4. `ptkff5` implements `ewcafk` whole**, but `f40kxj`'s digests and `bva6ac` are capture's, and `3ws79s`, `fbs21p`, `79x0sj` and `j323sj` are operations'. *Recommend:* link the groups that are acquisition's one by one.
- **T5. The rung of reading again, transcribing and interpreting is in no entry.** *Recommend, and written:* reasoned, reasoned (with an effect outside) and reversible; opening has none, as machinery.
- **T6. `ekk9ac`'s proposals by the assistant** "wait for the multi-AI assistant", which is being contracted now (§6 item 313), so they are written, with `0z3x76`'s tables and cleaned text. When each is built is Bob's to say. The proposals without AI (`proposedParts`) are "built in the beta if they test well": *recommend* that the test be on `proposedParts` as written.
- **T7. `hgsrwd` (Workflows, a larger machine).** Nothing in the contract names what carries a reading or which program answers for a page beyond the two workers. A container's client would be one more field of `AcquisitionStart`.
- **T8. Who sees a date drawn for a hidden finding?** `2x4bv8` keeps what a hidden project produces in the shared record; but a date is drawn only for a citation or a request (`f49wsh`), so its presence tells of one. *Recommend:* only who sees what it was drawn for; anyone else asks for the part and has it drawn again. **Decided otherwise** (`f49wsh`, item 325): whoever sees the document sees the date, and what it was drawn for only who may see that. `substrate/time` does so (above).
