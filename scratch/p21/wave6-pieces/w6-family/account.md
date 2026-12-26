# claude/w6-family: both parts are done; pushed; what is left is the check and the landing

The page: docs/engineering/slices/port/owed/w6-family.md (it takes in w6-pieces, w6-text, w6-interpretation, w6-acquisition, which are gone). For the pull request's text also the three description.md in /tmp/claude-0/s/053059964164/scratchpad/p18/wave6-pieces/<w6-text, w6-interpretation, w6-acquisition>/. No branch is waited for. The old acquisition was not opened by either writer; an interrupted attempt before writer 1 can't be spoken for.

## Done
- Part 1 (a to c): app/plane and tools/world-acquisition start text, interpretation, acquisition in this order, `landing` and `kinds` to acquisition alone; forgetters, readings, rebuilds, slots; slice/find takes NothingReads from intake/text; found/reading's mends (699) in intake/acquisition; `cellsIn` answers a row or narrower range of an opened part (a fault, mended).
- (d) edge/words: a vocabulary each for `text`, `interpretation`, `acquisition` (codes/intake-*.ts), each code under its package; `Stalled`'s codes and those of a failed reading, a log's looks, the fields a refusal names, facts `row`, `column`, `document`, `latest`, `earliest`; `phone_in_text` and `street_address_in_text` hold for any thing; the items reading_ended and engine_worse; the act withdraw_stated_reading; 12 refusals and 3 acts reworded where the contract now says otherwise; the kinds of document, which three screens looked up and had no words for. ui/document and ui/find ask by the new names.
- ui/document: a cost of pages nobody knows (`RereadCost` null; it would have thrown), and two copies that read alike though the files differ.
- (e) slice/content `Changed` gone; slice/inquiry's case clears a text by altered bytes and mends them (its world gives `safety`); slice/restore's list has the three with their readings.
- (f) slice/find test/workers/pieces.cases.ts: a document released, read in steps, searched, cited, read again in place, limited, expunged, with no word left in any table; a copy put back in the midst of a first reading and of a reading again. The older case that told the index by inner files went.
- (g) the page; `askForReading` keeps the row of who asked under `newRequestId` before asking and takes it back if refused; both comments have their promise back; one case more.
- origin/main merged twice, last as of 709 (703, 704, 706 to 709). Its facts told from zero (`cite`, `place`) and this branch's (`page` and a place's other fields) are one list in edge/words `src/keys.ts`.

## Checks
`pnpm check` passed for edge/words, ui/document, ui/find, slice/find, content, inquiry, restore, intake/interpretation, intake/acquisition before the last merge of main; after it edge/words, ui/document and app/plane again, with `pnpm typecheck` whole (slice/find's first run lost one untouched case to the platform's storage timeout, the machine being loaded; that file alone, then the whole, passed). slice/operations and intake/text passed in part 1 and aren't changed here since. The rest that main's merge touches is ci's. Biome clean, key lists right. slice/following, contradiction and the other users are ci's.

## Contract changes
- intake/interpretation `askForReading`, `ReadingProposed`: comments alone (none must act).
- slice/find: an import. The pieces' own changes are in their descriptions.
- `canon merged --dry-run` raises eight notices, all meant, for claude/w6-after: slice/find 3, slice/content 2, slice/contradiction, slice/operations, ui/document 1 each. Nothing is unstated.

## Notices, to close by the pull request's number
- To close: every one the three descriptions list as met, with nr3kac6vw, nnht6tt7j, ndm92jdry, n3k6yxaec; ncpt13z1x (found/reading on acquisition); n5rcpsnxe (`PictureRead` on text: a try names its engine with no change; by reading, not run); nah9vxkje (kernel/work).
- Left for claude/fd-text: n4xkf0tr7, nvtq8jc54, nb5jyhfky; flaws nse0zh31b, nzqtje306 stay with their jobs.
- nfbztdag1: acquisition's part met; stays open (slice/content, inquiry, operations and others still have a copy).
- Notices on ui/document, ui/find, slice/restore, slice/content and slice/inquiry of other folds were seen and left: other jobs'.

## Technical decisions
1. Words' keys go by the package that has the code (`text.x`, no more `acquisition.x`). Tradeoff: keys move; no translation exists yet.
2. Codes that a contract carries as text (`Stalled`, fields, kinds of document) are listed by hand beside the words. Tradeoff: a new one fails nothing and is said by itself, or not at all, until it is added.
3. The field at fault in names, tables, parts and measurements is told as a code, not a value, so that it is said in the member's language; a place's own field stays a value, as in slice/content. Tradeoff: two forms of one fact.
4. A page told by a refusal is counted from one on the screen, as any page. Tradeoff: ops must go on counting from zero.
5. slice/restore's whole world binds the three packages' tables and starts none; a stand-in rebuild stands for `name_words`. Tradeoff: their putting back is shown in their own tests and slice/find's.
6. Where asking for a reading is cut short, a row may stand whose request nobody has; it answers for nothing and goes with its document.
7. The words of `reader:<kind>@<version>` (how a dated fact was drawn) wait for the first screen that shows it (the page, "Owes").
8. Part 1's: `registerWorkOrder` and `registerTranscriber` are filled by nobody yet; app/plane keeps `acquiring` where textStatesOf is used.

## Questions for Bob
None new. `q8vg3sxr5` (who is told that an engine's measurement is overdue) is raised already by w6-acquisition.
