# w6-interpretation, after writer 1 (part 1 whole)

## Built (packages/intake/interpretation; CLAUDE.md "How it is built" says which file holds what; head of src/state.ts: who answers each fact, the tables of states)
- startInterpretation, registerAbove, kindsTold, judgeKind, readAsKind, landKind, followPicture, voidKind, kindReadersNewer. Storage for every part (src/tables.ts). Nothing has merged, so a later part changes a first migration freely.
- Written already for later parts: forgetting.ts (the forgetter, all tables, registered; writer 4 reads it over), the row kind PART (start.ts, by PART_REASON), seesPurpose and textStands (state.ts: DocumentUnknown | DocumentNotInUse, with heldFor | NoText), limitOf/lineOf/parser (values.ts).
- src/work.ts: `consumersOf`, `providedOf`: put your consumers and `provide(state, op, parse, run)` there. registerPurposeWords fills `state.purposeWords`; `state.above` is null until filled.
- Test world: test/workers/world.ts (real packages beneath, stand-in for acquisition: `w.read(document, format, words)` lands a text; `w.inTransaction`). `{ text: false }` starts it without intake/text.

## Not run: startText and all of intake/text are `later` on origin/claude/w6-text (merged, was still the base)
- test/workers/landing.cases.ts, cases 1 to 5 (all but "what stands above is registered once"). They type-check. `w.read` crafts the ReadingPiece and FinishedReading by hand (cast): bring it into step once text runs; text's own world may be copied. The SQL of found/names/followPicture/voidKind, the budget, roster and agenda readings were tried by a scratch case, since removed.
- Merge origin/claude/w6-text again before your part.

## For part 2
- foundHeld, factsHeld, thingsHeld(state, document, from) in found.ts. FOUND.type is the reader's kind (null: none; why no_reader). `leftOut` is in the facts already. Write there the cases of what is left out (vkn739, item 596): agenda keeps streets, directory and roster don't; a key that holds one is null.
- documentsNaming: NAME_WORDS, `find` = findsWord/findsKey, newest by `entered` (when the document entered the record), one row a document, word and `stated`; intersect numbersIn(row). `resolved`: DRAWN.thing not null, kind 'names'. READER's machine words: Named.machineRead is kept.
- compareCaptures: kindsFor(about) gives a ContentRegistry; civic kinds' `assess` needs the whole reading their `parse` made (READ), so read both anew (as reading.ts does); FOUND.version says which reader found what is held (readersDiffer).
## For part 3
- PART_KIND, PART_REASON, DRAWN, AGENDA_LINK. A run writes only if the reading id of textsHeld is the one it began with. FOUND.cutAt: first place the reader wasn't given whole. Thing.stretches: opens/keyed/ends as {place, at in that unit's text}; TextGiven (given.ts) makes the same text again.
- referenceOf (looking.ts) is the reference of a name's look: use the same, so the frontier knows it.
- linksOf admits the scheduler. The world starts no entities, ties, time yet: add them (tools/world/src has the pattern; dimension and traverse beneath them).
## For part 4
- STATED*, PROPOSAL*, STATED_OWED; writeWords(tx, {document, entered, stated: id}, names); Contacts.refused(type, thing kind, words); rowsOf for long JSON. READING_WORK: the world binds work with [] today, give it [READING_WORK]. test/shapes.test.ts is owed (assistant ops), walks of the tables of states, turbo.json division if over five minutes.
- INTERPRETATION_READINGS stands (made from TABLES). interpretationRebuild: NAME_WORDS alone is derived.

## Contract changes: none in interpretation (bindings alone). intake/review `linksOf`: scheduler admitted (declare.ts, comment); Must act: none. docs/.../owed/w6-interpretation.md is the page; add to it.
## Notices: the 19 on intake/interpretation (fold c774ah494 and before) ask nothing of the code: nf9yehsb4 n286kmfyc n2dsxymen n3ec45zjm n3y8gyrc7 n7ew9xpbm n7j5zk36k n9xgr4svz n9z39cw1c na3v7dy9v ncg7yh7c5 ncrrwb9n9 nj190f7e7 nmqdxgxfq np3hc0qhv npjxhbwzj nt8deptd8 nx6bshbqg nyk9znq5d: `canon notices-done ... --by <pull request>`. Met: n3k6yxaec, nr3kac6vw's part here.

## Technical decisions, each with its tradeoff
1. Civic kinds are content types here, keys staff_roster, org_chart, legislative_records, financial_report, budget_book, budget_table, courtlistener_docket, cpuc_proceeding, ecourt_roa. Roster, chart and table things have no key (null): their sources give none.
2. A web page's calendar and registers are read from its markup (read again from the file, 8 MiB at most, else ofPart), not its words; their things have no places. File not to be had: readAsKind throws and is tried again.
3. A budget's cells are read from the file at the reading (limit.table.bytes, else reader_failed): the text's lines don't say their row.
4. A kind only the fallback matched is type null, why no_type_recognised, so no_reader. Such a document counts as judged by older readers as soon as any recognizer's version changed.
5. A legislative system's long capture is told by its address and first character where only its beginning is given to judge.
6. machineRead of a thing in a mixed document is true too where one of its words isn't found verbatim in the publisher's own text near it: over-labels a derived fact (a date rewritten), never the other way.
7. Names are listed by when the document entered the record, which a reading again doesn't change.
8. Numbers (JSON) in facts are not judged as telephone numbers, texts and names of parts are.
9. The look of a kind's reader: present or partial names the document; none found in part, or no reading, is indeterminate with its code.
10. ViewReader gives the view without the facts withheld by conflict; readers-civic gets none, which changes only a reason nothing here tells.

## Questions for Bob: none. Words for the family: the names of the kinds above (page, "Owes"); codes nobody meets: registration_refused, above_registered.
## By accident: `canon uses found/readers-civic` named files and functions of main's acquisition (src/civic-types.ts), and one grep showed eight lines of found/runtime-limits' contract; nothing of either was opened. One listing of file names under /home/user/w6-text.
