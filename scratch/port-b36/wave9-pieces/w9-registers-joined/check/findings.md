# Blind check of claude/w9-registers-joined at a057e5f0a (own findings, written before the builder's account was read)

Probes: check/probe/workers (p1, p2), check/words.mts, check/json.mts.

V1 defect. packages/slice/register-list/src/reading.ts:85 (contract.ts:648; register-imports/src/reading.ts:300). The known fault is mended for delimited text with a heading row alone. An answer for one number with no rows is `[]` of a register in JSON, and an empty body where headings stand at an address of their own or are given: readStretch answers `no_rows`, openRegisterFile passes it on, and the reading is cut {source, no_rows}. Probe: row F-1 came in by JSON, then the source answers `[]`: last.cut = {why: source, code: no_rows}, notFound 0, the row still `stands`; so at every reading and every turn of a watched import, and planImport refuses such a number. Breaks RowStanding (last, no such row -> not_found), ImportReading ("each number's answer ... speaks for the rows of that number"), wwwc20.

V2 defect. packages/slice/registers/src/given.ts:39-72 (noteGiven, notePassAgain, displaceBy). A file its source gave again is never judged against the better ones (judgeLesser is called by markRows, hold and settleRun alone). Probe: final file held, a preliminary one read at the source says `none_given`; the source says unchanged; the file given again, now `last`, says `none_needed`, and the one before still `none_given`. The question for the reason goes though nobody gave one. Breaks WhyLesser and 9pvqmf.

V3 defect. packages/slice/registers/src/comparing.ts:128 with cells.ts toldBefore. The marks by an earlier key are worked out only through sets of columns noted before; where the file lacks a column of each such set takerOf is null and no mark by the old key is worked out, though every cell of that key is there. Probe: key Filing ID, columns with Note; F-1 removed; the profiles then say key Contributor + Filing ID and no Note, and the file has no Note: F-1 comes in again (added 1, passedOver 0). With Note left in the file it is passed over. Breaks RowRemovedAlready ("no reading ... brings the row in again"), d5kpaf.

V4 defect. packages/slice/register-imports/src/reading.ts:771-776 (headingsOf). A FileUnread met in the headings' file is thrown with no owner, so Stopped takes intake/fetch's, and plans.ts:329 tells it as that package's. source.ts FILES, made for it, is used nowhere. The member reads for `no_rows`: "One of the two versions has no rows that can be read." (refusal.no_rows of version comparison). Breaks SourceUnread, RefusalFact.owner.

V5 defect. packages/slice/register-imports/src/alerts.ts:173 with alerting.ts:145 and edge/words refusals.ts:2894. An alert service's unreadable answer is told as intake/fetch's code `source_unread`, which it doesn't have; and the sentence of source_unread, reworded here to "The register's site did not answer ...", next "capture the file yourself and use that document", is what connect_register_alerts says when CourtListener does not answer. No remedy or own sentence stands for that act.

V6 gap. packages/edge/words: `body_interrupted` (BodyInterrupted, passed on by intake/fetch) has words nowhere. It is told as `reason` by measureRegister and lookAtRegister (register-list/src/asked.ts:225), planImport (source.ts:246) and connectAlerts (alerting.ts:124): the member reads the bare code. Breaks 19f91f; the task's "each fact has its words".

V7 gap. packages/slice/register-imports/src/plans.ts:325-335 and source.ts:270-295. Of a refusal of fetch planImport tells the code alone: not until when a host is held (`Stopped.until` is dropped), nor why, nor the size and bound of a body too large; connectAlerts drops `until` too. register-list tells all of it for the same refusal. Breaks the head rule of the contract (what a package beneath told is passed on).

V8 standard. packages/edge/words/src/words/codes/slice-register-imports.ts:77 `set_going`: "Set going again" is written in the history also where an import is watched for the first time (setWatched on one begun as `kept`, as from a document).

# From the builder's account

A1 defect. packages/slice/register-imports/src/reading.ts:309-313, with register-list/src/reading.ts:85. The account keeps, as a tradeoff, that a part's whole file with the register's headings and no row is cut `headings_changed`. The member is then told "The headings of the file are not the ones this register had.", which is untrue: the headings are the same and the file is empty. ReadingCut says that code only where "the headings are others than the register's". It is the wrong reason that the known fault named, left standing for a part's file. That the file is refused is the contract's; the reason told isn't.

The account's other open point, an empty JSON answer, is V1.
