# w6-interpretation, after writer 2 (parts 1 and 2 whole)

## Built (packages/intake/interpretation; CLAUDE.md "How it is built" says which file holds what; head of src/state.ts: who answers each fact, the tables of states)
- Part 1: startInterpretation, registerAbove, kindsTold, judgeKind, readAsKind, landKind, followPicture, voidKind, kindReadersNewer; storage for every part (src/tables.ts). Nothing has merged, so a later part changes a first migration freely.
- Part 2: contentOf, contentRead, documentsNaming (src/saying.ts), compareCaptures (src/comparing.ts, meaning.ts, differing.ts).
- For later parts: forgetting.ts (writer 4 reads it over), the row kind PART (start.ts, by PART_REASON), seesPurpose, textStands (tells heldFor with items), unitsAt and WHOLE (state.ts), limitOf/lineOf/parser (values.ts).
- src/ops.ts: every op is declared there, by `look` and PARSE; add `act` and `propose` likewise. src/work.ts: `providedOf`, `consumersOf`. registerPurposeWords fills `state.purposeWords`; `state.above` is null until filled.
- src/positions.ts: positionAt(state, list, place), placeAfter(...): `place` is any text of one-byte characters, hidden in the position; `list` names the list with whatever its order rests on. Use it for every paged read. state.kept/keep/secret read and write KEPT.
- runReader (reading.ts) runs a kind's reader over a text without keeping anything. FileNotHad (kinds.ts): a file a reader needs could not be had now.
- Test world: test/workers/world.ts (`w.read(document, format, words, how)`, how: pages an engine read, missing, showing a picture; build; refused; `w.picture`), test/workers/pieces.ts. `{ text: false }` starts it without intake/text. test/shapes.test.ts stands: it takes in each op that admits the assistant by itself.

## Not run on the real intake/text: textsHeld, citedFacts, passageParts, captureAsked are still `later` on origin/claude/w6-text (merged at 3efc57295; beginBody, landPiece, bodyText, endBody, landPicture, voidText run)
- Every case of content.cases.ts, comparing.cases.ts and landing.cases.ts but "what stands above is registered once". All passed over a stand-in for those four but three: "what a member stated is found beside what was read" (content; needs stateReading, part 4: never run); "a picture read in one is no change" (comparing; passed while landPicture was stood in for too; the real one lands, but the stand-in can't see it); "a text cleared leaves nothing told" (landing; the stand-in isn't cleared).
- The stand-in: `python3 fake-on.py` beside this file puts it into the worktree, `bash fake-off.sh` takes it out (it checks out text's contract.ts and our world.ts, so commit world.ts first). Never commit it. It is not needed once text has the four: merge origin/claude/w6-text again before your part.

## For part 3
- PART_KIND, PART_REASON, DRAWN, AGENDA_LINK. A run writes only if the reading id of textsHeld is the one it began with. FOUND.cutAt: first place the reader wasn't given whole. Thing.stretches: opens/keyed/ends as {place, at in that unit's text}; TextGiven (given.ts) makes the same text again.
- documentsNaming's `resolved`: a row of DRAWN with document, `stated` (empty for the document's own), kind 'names' and `thing` the number of the thing; landKind sets `thing` null.
- referenceOf (looking.ts) is the reference of a name's look: use the same, so the frontier knows it.
- linksOf admits the scheduler. The world starts no entities, ties, time yet: add them (tools/world/src has the pattern; dimension and traverse beneath them).
## For part 4
- STATED*, PROPOSAL*, STATED_OWED; writeWords(tx, {document, entered, stated: id}, names), dropWords at withdrawStated; Contacts.refused(type, thing kind, words); rowsOf for long JSON.
- What part 2 reads of yours (src/stated.ts): STATED_TEXT holds the JSON of a `ReadingContent` ({of, names} as the member stated them, without `stands` and `still`); the number of a name there is its number in NAME_WORDS.things and DRAWN.thing; STATED.machine_function not null means it came of a machine's proposal. A stated id has no space in it and only one-byte characters. `wordsAt` gives a place's own words now, units joined by a line break and runs by nothing: judge `quote_not_there` and `still` by it.
- READING_WORK: the world binds work with [] today, give it [READING_WORK]. Walks of the tables of states, turbo.json division if over five minutes (the four files take 40 seconds now).
- INTERPRETATION_READINGS stands (made from TABLES). interpretationRebuild: NAME_WORDS alone is derived.

## Contract changes: none in interpretation (bindings alone). intake/review `linksOf`: scheduler admitted; Must act: none. docs/.../owed/w6-interpretation.md is the page; add to it.
## Notices: the 19 on intake/interpretation (fold c774ah494 and before) ask nothing of the code: nf9yehsb4 n286kmfyc n2dsxymen n3ec45zjm n3y8gyrc7 n7ew9xpbm n7j5zk36k n9xgr4svz n9z39cw1c na3v7dy9v ncg7yh7c5 ncrrwb9n9 nj190f7e7 nmqdxgxfq np3hc0qhv npjxhbwzj nt8deptd8 nx6bshbqg nyk9znq5d: `canon notices-done ... --by <pull request>`. Met: n3k6yxaec, nr3kac6vw's part here.

## Technical decisions, each with its tradeoff (1 to 10 of part 1)
1. Civic kinds are content types here, keys staff_roster, org_chart, legislative_records, financial_report, budget_book, budget_table, courtlistener_docket, cpuc_proceeding, ecourt_roa. Roster, chart and table things have no key: their sources give none.
2. A web page's calendar and registers are read from its markup (8 MiB at most, else ofPart), not its words; their things have no places. File not to be had: tried again.
3. A budget's cells are read from the file (limit.table.bytes, else reader_failed). 4. A kind only the fallback matched is type null, no_reader; judged by older readers as soon as any recognizer's version changed.
5. A legislative system's long capture is told by its address and first character where only its beginning is given to judge. 6. machineRead over-labels a derived fact, never the other way.
7. Names are listed by when the document entered the record. 8. Numbers (JSON) in facts are not judged as telephone numbers. 9. A kind's reader's look: none found in part, or no reading, is indeterminate with its code. 10. ViewReader gives no facts withheld by conflict.
11. A position holds for the reading it was given in: after another landing it is refused (`position_malformed`) and the list is begun again, rather than things passed over or given twice unsaid.
12. documentsNaming stops short only after 2,000 documents the call sees that hold all the words in no one name; those it may not see are never counted, and cost time alone.
13. compareCaptures reads both anew by this program's reader, so it costs two readings where the bytes don't settle it, and tells changes in what was left out, without its words (one `item_changed` where the kind's reader leaves them out itself).
14. readersDiffer goes by the build of the program too, as `found/reading` tells producers: said after each release even where no reader changed.
15. `machineRead` stands on every change where a machine read any of either's own text, since an absence rests on all of it: over-labels.
16. A document judged of one kind before and another after is told as changed, undescribed (`type_undecided`). Two of the same words but no kind are `unchanged`, confirmed `same_substance`; two with no words at all are never alike.
17. A `routine` answer where a page's own text is missing in either is `undetermined` as an `unchanged` one is; a picture unread alone leaves `routine` standing.
18. A captured file that the storage has lost is `files_unavailable`, since the op has no other code.

## Gap in a contract, nothing blocked: `ChangeWhy` of found/recognisers has no code for "the words are the same, the bytes aren't": such an answer carries `type_assessed` with `typeWhy` null, and `confirmed` says it (page, "Owes").
## Questions for Bob: none. Words for the family: page, "Owes"; codes nobody meets: registration_refused, above_registered.
## By accident (writer 1): `canon uses found/readers-civic` named files of main's acquisition; eight lines of found/runtime-limits' contract; file names under /home/user/w6-text. (Writer 2): one grep showed a single citation line each of the branch's new contracts of intake/text and intake/acquisition; nothing old was opened.
