# Blind check of the contract of `intake/acquisition`

22 December 2026, on commit `4e32691`, against the canon, the contracts it depends on, `RULES.md` and the task. The package has no `src/` and no tests, so no behavior could be run and no refusal code has a test to judge: every finding is from reading the contract against its sources. One probe was run (`completenessOf`, V1). Every citation's title matches the canon. The builder's type check was not repeated. No old id, `TODO` or foreign SQL was found. 25 findings: 11 defects, 11 gaps, 3 standards.

`defect`: breaks a source, or cannot be kept. `gap`: missing or unstated. `standard`: a departure from the standards. Lines are of `packages/intake/acquisition/contract.ts` unless another file is named.

## Defects

### V1 (defect): a document with unread words is told as read whole
**Where:** 323-324, 345, 1831.
`read`/`whole` is promised as "nothing left out". The value is `found/reading`'s `Completeness`, whose counters leave out pages read in part ("A page read in part is in none of them: its marks and the words say so"). **Evidence:** the probe `completenessOf({written: 1, skipped: 0, owed: 0, failed: 0}, {more: false, refused: false})` answers `whole`, and none of its inputs carries legibility or undecoded characters. A scan with a quarter of its words unread, or a page with undecoded characters, is therefore `whole`, and the member is sent `read_whole`; `unreadOf` lists `page_in_part` for the same document. Say in the state that something was read in part, and do not send `read_whole` for it.
**Breaks:** `x48v7a`, `vv4y3c`, `8ghvb1`; the contract's own words.

### V2 (defect): interpreting a part of a document still being read cannot be done
**Where:** 858-859 against 1481-1483.
`interpretPart` promises that a part of a document still being read "is interpreted as its text lands". Names, dates and agenda files go to `entities.resolve`, `time.recordDatedFacts` and `ties.recordFileMemberships`, each of which takes a `CitedPassage`. A passage is judged from `citedFacts`, which refuses `ReadingUnderWay` until the first reading ends. Each such call is refused, and the kinds end `not_done`. Only `cells` could be kept. Hold the request until the first reading ends, and say so.
**Breaks:** the contract's own promise; `9h9mg8`.

### V3 (defect): the log of looks tells when a part was opened, cited or asked for
**Where:** 198-204 against 817-820 and 843-845.
`InterpretedPart` withholds every instant but a visible request's, so that nothing tells an opening or a hidden project's request. But each attempt to resolve a name is given to the log of looks under a `derivation`, at the time it is made. A look is seen by anyone who sees the documents it names. Names are resolved only when somebody opens, cites or asks, so the row says that this happened, in which document, for which reference, and when. That the row is the system's own hides who, not that. `Resolution` in `substrate/entities` also carries when it was made. "None says that a member, a run or a project asked" is not kept.
**Breaks:** `2x4bv8`, `dzsrsj`, `m3nb22`; the contract's own promise.

### V4 (defect): withheld dates are readable one package down
**Where:** 819-820, 879-882.
`dates` is listed only to a call that sees the request or finding they were drawn for. The dates go to `substrate/time`, whose `datedFactsFor` answers every dated fact of a document to any call that sees the document (`substrate/time/src/dated-facts.ts`, `datedFactsForRun`: `WHERE document = ?`, with no test of `requested_by`). An outsider who sees dated facts and no reason in `interpretedParts` knows that a finding or request they cannot see exists. This is sharper than the ambiguity between opening and hidden work, since opening never draws dates. The notes ask nothing of time for it.
**Breaks:** `2x4bv8`, `fycvfs`; the contract's own promise.

### V5 (defect): "that it was opened is not kept" is untrue
**Where:** 844; `CLAUDE.md` ("No answer says that a part was opened"); notes limit 16.
Opening a part leaves a row that `interpretedParts` answers to every reader of the document: a part interpreted, with no reason. The contract itself says such a row means an opening or hidden work, so it is a record that one of the two happened. In a team with no hidden project it is a record that somebody opened that part. Who is not kept, so `dzsrsj` may be met in its narrow sense; the promise is not. Narrow it to what holds, or bring the disclosure to Bob as limit 16 states it only in part.
**Breaks:** the contract's own promise; the purpose of `dzsrsj`.

### V6 (defect): a document waiting for its first piece can be stuck with nothing said
**Where:** 180, 291-301, 314-316, 338, 343.
Only `reading` carries `stalled`, and `reading` begins when the first piece lands. A document whose format step or first piece fails (the bucket is unavailable, the program is ended, the OCR worker is down for a picture file) stays `waiting`, whose only field is `since`. The same holds while no text index or reading listener is registered, when nothing is ever read. A member sees "waiting" with no cause and no next try.
**Breaks:** `gfggbf`, `ksyp4z`, `8ghvb1`.

### V7 (defect): the state table lacks transitions that happen
**Where:** 291-301; `CLAUDE.md` ("The state table in the contract is the whole of what a document's text can be").
- `waiting` to `not_read`: a kind with no reader, an archive, a file that cannot be told or is encrypted is refused before any piece lands. Only `reading` has a row to `not_read`.
- `held`, released after being withdrawn in the middle of its first reading: it was neither "never read" nor "read before", so no row says whether it goes on, begins again or waits.
- a reading again that fails or is refused: no row says that `again` ends and the state stands.
**Breaks:** the package's own rule; `xjdx5a`, `h5ts2y` need the first row.

### V8 (defect): what is due is not ordered as the canon orders it
**Where:** 194-196, citing `pnt2q9` at 235.
The canon's order is an objective's open gap, then an aspiration in force, then the longest waiting. The contract's is what a member asked for, then the longest waiting. It cites the entry it departs from, and the notes do not mention it. Follow the entry, or raise the departure as a question.
**Breaks:** `pnt2q9`, through `d9hd76`, which the package implements.

### V9 (defect): the assistant can take far more than a few pages in one answer
**Where:** 960-964, 602-604; also 694-701, 738-741.
`ASSISTANT_READS` holds `readText` alone. `cellsIn` is admitted to the assistant with 20,000 cells an answer, `besideText` with 200 comments or tracked changes and their text, and `contentOf` with 200 things and their facts. Notes 24 states "five pages, or 200 paragraphs, an answer" as if it held everywhere. Put each read the assistant is admitted to under the limit.
**Breaks:** `g4r999`.

### V10 (defect): two captures of a file nobody can read are never told as changed
**Where:** 1444-1447, 1455-1463, 1022-1023.
`compareCaptures` needs both documents "read to their end" unless their bytes are the same, and refuses `text_not_read` otherwise. A drawing, or any kind with no reader, is refused whole for good, so different bytes at one watched address answer a refusal and never a difference. `found/recognisers`' `assessChange` takes the bytes of both and settles the byte layer without text. `ReadingUnderWay` is by its own comment "for the first time or again", so a comparison is also refused for the hours a scan is read again, while the reading held still stands. Compare on bytes where there is no text, and on the held reading while another is made.
**Breaks:** `5etp4n`, `gan5m1`, `f39rqx`, `h3c4k6`; the promise that the held reading answers meanwhile.

### V11 (defect): a citation's interpretation is lost if the call after its commit is
**Where:** 879-882, 885-889.
`interpretCited` is called by whoever cites, "after its commit". If the program is stopped between the commit and the call, or the call is refused because the document is held just then, nothing ever interprets the part. No feed, claim or due list finds it again, and the contract does not say that acquisition derives it from the record's edges. The second call "does nothing more", so a kind left `not_done` is not tried again either.
**Breaks:** `p5p0rd`, `6vd4ys`, `t6kyg6`; `ekk9ac` ("what a member opens or cites").

## Gaps

### V12 (gap): the release of a scan hold is not shown where the text is used
**Where:** 336-347, 445-452.
`FileUse` of `intake/file-safety` gives, for a file released by its holds' release, the releases, which "are to be shown wherever the file is used". `TextState` and `TextShown` drop them, so a screen, a search or the assistant showing the text of a file once found to hold a threat has nothing to show. `held` also drops `limit`, the limit reached or the kind the engine could not open. The notes mention neither.
**Breaks:** `f37tfh` (provisional), `h5ts2y`.

### V13 (gap): a reading that stops soon tells nobody
**Where:** 1839-1841.
An item is raised for a reading a member asked for, or a first one that took over ten minutes. A document refused after a minute (damaged, over a limit, encrypted), or a scan that ends with every page unread since the copy has no OCR worker, raises none. The member who brought it in finds out only by opening it. The canon promises a notice "when the reading finishes or stops". Notes 27 says "A document read at once says nothing", and not that a failure says nothing.
**Breaks:** `gfggbf`.

### V14 (gap): what becomes of interpreted parts and stated readings when a document is read again
**Where:** 817-829, 1041-1048, 1304-1327.
Only an undecided proposal is spoken of (1333-1334). A part's place, the names resolved from it, its dates and its agenda files, and a stated reading's quotes and places, all rest on the earlier reading. It is not said whether an interpreted part still reads `done`, is interpreted again, or is marked; nor what is answered for a stated name whose quote is no longer at its place. `ties` says its memberships are "derived again when either document is read again", and nothing here promises to do that.
**Breaks:** `h9qzv4`, `s4czbj`, `syd3dk` (no stale reference left behind); what `substrate/ties` relies on.

### V15 (gap): the reason for a reading again is taken and never answered
**Where:** 437, 549-553, 1047-1048.
"Who asked, when, why and under which engine is kept", but `ReadingHeld.asked` and `ReadingPast` give only who and when. A failed attempt has no chain, so its engine is not answered either.
**Breaks:** the contract's own promise; `s4czbj` for the engine.

### V16 (gap): the cost of a transcription does not say all that would refuse it
**Where:** 1148-1172 against 1184-1210.
`transcriptionCost` answers the cost "or why it would be refused", but its type lacks `ReadingUnderWay`, which `transcribePages` gives. `rereadCost` has it. A member is shown a cost, confirms the full dialog, and is then refused.
**Breaks:** the op's own promise.

### V17 (gap): the assistant's proposals are mostly put off without Bob's word
**Where:** 1226-1240, citing `0z3x76` at 1271; `acquisition.md` T6.
`0z3x76` names a proposed reading, a proposed table structure once an engine is measured, cleaned text as a further derivation, and a proposed passage. `ReadingProposal` carries names alone, and the notes do not say who holds the others. `ekk9ac`'s parts proposed by the assistant are left out on the ground that they "wait for the multi-AI assistant", which is now being contracted (item 313). T6 lists that as technical, though what is put off is Bob's to say. Cover them, name the package that does, or put the question to Bob.
**Breaks:** `0z3x76`, `ekk9ac`, `RULES.md` 1.

### V18 (gap): nothing asks for the work `READING_WORK` describes
**Where:** 1236-1240.
A request of a kind is made only through the hold of the package that owns it (`askForWork`: "one of the asking package's own" kinds). No op or function here asks for one, so no request of the kind can ever exist. The notes say that `slice/assistant` "hands work of the kind", which it cannot begin. Offer the act that asks, or drop `ReadingWork`.
**Breaks:** `kernel/work`'s contract; what the assistant needs.

### V19 (gap): what a member puts in a proposal's `function` and `version` is unsaid
**Where:** 1226-1234, 1265-1268, 1320-1324.
`proposeReading` admits a member's session, but both fields are required texts, taken from the caller. A member's own proposal must then name a program that did not read it, or something invented. The contract says that a member's is not labeled a machine's; it does not say that the label comes from the caller's class and never from these fields. Make them `null` for a member, and say where the label comes from.
**Breaks:** `0xnnfv`, `y8tgfr`.

### V20 (gap): what is read from machine-read text is not labeled as such
**Where:** 723-729, 747-757, 762-767.
The names and facts of `contentOf`, and the hits of `documentsNaming`, may come from an OCR engine's or a model's text. Neither `Named` nor `DocumentNaming` says so, though `UnitShown`, `PassageText` and `ReadingHeld` do. A name misread from a scan is listed as one the publisher wrote. `documentsNaming` also does not say when a listed or missing document was read only in part.
**Breaks:** `0xnnfv` ("wherever it is shown").

### V21 (gap): the reason a part was interpreted is both withheld whole and told by halves
**Where:** 803-804 and 813 against 817-819.
`InterpretedFor` tells who asked and when, with "each half" of the purpose "told only to a call that sees it". `InterpretedPart` says that a part interpreted for a question or project the call may not see gives no reason. For a request made for a hidden question in a visible project, or for a hidden one alone, the first answers the member, the instant and an emptied purpose, and the second answers nothing. An implementer following the first tells an outsider who asked and when. Say that a reason is given only to a call that sees all the request was for, as `PART_ASK_ID` does.
**Breaks:** `2x4bv8`; one of the two promises.

### V22 (gap): a measurement made before a signal answers it
**Where:** 1728-1729, 1714-1721.
A calibration may be dated any time after the live one, and recording it "answers the engine's signals". One measured in March and recorded in May clears a signal of April that the engine had changed, though it measured the engine before the change. Only a measurement dated after a signal should answer it.
**Breaks:** `80avd5`, `cpp0gx`.

## Standards

### V23 (standard): codes that reach a member are declared nowhere
**Where:** 198-207, 316, 489, 501, 507, 801.
The reader of what could be read better must answer "a code of the owner's" for each of three causes; each look carries a detail code and, for a bound, a code "as the package that looks declares it". None is declared here. `Stalled.code`, `UnreadItem`'s `refusal` and `code`, and `InterpretStands.why` are plain `string`, not a union or `ForeignCode`. A map typed over the contract's codes cannot find them, so one with no words compiles.
**Breaks:** `19f91f`; `slice/looks`' `LookBound`, `LookDetail` and `RepairReader`.

### V24 (standard): a place outside the document is refused without the figure
**Where:** 606-608, and every op that refuses `PlaceUnknown`.
`PlaceUnknown` cites `5fyehr`, which asks for a refusal "by name, with the figure in the refusal". It covers both a place that cannot be read and one that names nothing, and promises no detail. `PassageOutside` carries `found/passages`' finding; the ops do not.
**Breaks:** `5fyehr`.

### V25 (standard): one state, two codes
**Where:** 509-511 against 1037, 1459-1460, 1491.
`TextNotRead` is defined to cover a document that "was never captured". `compareCaptures` and `citedFacts` declare it beside `NothingCaptured`, which is that same state, so which is given is unsaid. `text_not_read` also joins a document that waits with one refused for good, which a caller must handle differently.
**Breaks:** `xh1y8s` (each code's meaning is its own declaration's).
