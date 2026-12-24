# Known faults on main (believeinoakland/civicsmith-next, origin/main at 2a170e6b, 24 December 2026)

**Yes. Packages were merged with faults that a checker or a builder had already written down.** Nearly every finding was mended before its merge, but nothing in the process stops a merge while one is open. No flaw notice is open for any of them. Nothing is installed, so no member or reader has met one.

Nothing was run or changed for this report: code was read. "Checked" means the code was read and shows the fault; none was reproduced.

## 1. How a package lands
- **The rules on `main`** (rulesets 30067943 and 30072227): a pull request, the check `ci` green, no force-push or deletion. No approval is asked (0), no review thread need be resolved, and a branch need not be up to date.
- **`ci`** runs type checks, tests, lint, and checks of built files and key lists. It reads no finding, no `OWED.md` and no notice.
- **`units.js`, 21 to 23 December:** build, blind check, fix, land. The unit stops only if a worker returned nothing. The script goes from "fix" to "land" whatever the fixer says of each finding.
- **`units.js` now:** the same, with two additions: a unit fails if part of its check never ran, and the lander must run `canon notices --below`, which holds a merge while a *notice* is open on the package or on what it uses (item 440). The script doesn't check that the lander did, and `ci` doesn't either. A finding is not a notice, so an open finding passes. Since item 440 a small fix, a tool or notices get no blind check.
- **What a fixer may do:** the prompt, then and now, gives two choices: fix it, or reject it with a reason from the canon or contract. Deferring isn't offered, yet 39 findings were left, handed on or raised as questions, and landed. The prompt also has the fixer keep the unit's page of what is owed true, which is where such things go. No step turns one into a flaw notice.

## 2. The findings
Read by script from 231 check records and the "Fixes" tables beside them, so counts may be off by a few. They include checks of contracts and tools, not only packages with code.

| | Count |
|---|---|
| Findings | 3,737 |
| Mended | 3,532 |
| Rejected with a reason | 80 |
| Mended in part | 66 |
| Left, handed on or raised as a question | 39 |
| No fixes table beside the record (`level4-completion`, `substrate-changes`) | 20 |

By the checkers' own marks, of the 105 in the two middle rows, about 17 were "defect", the rest "gap" or "standard". Units landed since the evening of 23 December have no such record; their pull requests (348, 350, 351, 354, 358, 359) tell of 42 more findings, three of them mended in part.

**The 105, and how each stands on main today.** 8 stand, 13 are closed since, 25 had the remainder rejected with a reason, 1 is unsettled, and **58 were not checked against main**.

| Finding | Mark | Then | What the fixer said | Today |
|---|---|---|---|---|
| foundations/port/court-citations V7 | gap | deferred | V7 left to the coordinator, no code change: canon `4yvjhf` says reporter and court data; the merged contract offers only reporter data (decision 2). Either the canon entry narrows or courts come back as an additive contract item w | Not checked against main |
| foundations/port/formats-pdf V19 | gap | part | V19 fixed in part: an inline image's `/W`, `/H` and `/F` (full filter names) are read. Rejected in part: `PaintedImage` width 0 for an undeclared edge stays, since no image has an edge of 0; the contract now says so, and the type  | Remainder rejected with a reason; not a known fault |
| foundations/port/formats-pdf V23 | standard | part | V23 fixed in part: tests call the contract's items through `test/support/contract.ts`, typed by the contract's own parameters (which found 13 calls the compiler had not checked; the deliberately malformed ones go through `hostile` | Not checked against main |
| foundations/port/formats V21 | standard | part | V21 / Fixed in part / `PackageRefused.detail`, `PartRefused.detail` and `MacroUnread.code` are typed unions of the container's codes; `over-inline-bound` stays a `part-unreadable` detail, since every part read here is first held t | Not checked against main |
| foundations/port/images V7 | gap | part | V7 fixed in part: a gzip inside a gzip is refused `image-not-cleanable` (`compressed-image-nested`; a gzip may hold itself). Rejected in part: inflated bytes of no known image kind are kept, as a part of no known kind is kept unwr | Remainder rejected with a reason; not a known fault |
| foundations/port/readers-civic V19 | gap | deferred | V19 / rejected here, raised / Moving the structural English words (units, months, scale, captions, register page words, street words) into the jurisdiction profile needs new vocabulary keys in `found/jurisdictions`: an architectur | Not checked against main |
| foundations/port/readers-civic V23 | standard | part | V23 / fixed in part / Under harvest map §6 item 180 (American spelling), `NamedOrganisation` is `NamedOrganization` and the `organisation` fields of `BodyName`, `StaffRosterReading`, `OrgChartReading` and Legistar body and event f | Not checked against main |
| foundations/port/readers-docx V10 | defect | deferred | V10 / not fixed here / Real; `src/office/parts.ts` is the spine's (below). | Closed: the listing is kept while the file is open |
| foundations/port/readers-docx V14 | gap | deferred | V14 / not fixed here / Real; `test/open.test.ts` is the spine's (below). | Not checked against main |
| foundations/port/readers-docx V17 | gap | deferred | V17 / not fixed here / Real; needs a new `UnreadCode`, the spine's contract (question 1 above). | Closed: symbols-unread states it |
| foundations/port/readers-machine V13 | gap | part | V13 / fixed in part / `PdfWorkerAnswer` has `undetermined`; the machine marks it on every page whose text is the worker's, and `null` as a mark that counts none. Left for unit R: see below. | Not checked against main |
| foundations/port/readers-odf V16 | gap | deferred | V16 open: no `UnitKind` or `UnreadCode` fits, and Word and decks share it (question 1 above). | Closed: a drawing's description is read |
| foundations/port/readers-odf V22 | standard | deferred | V22 open, for a fold: question 2 above. | Not checked against main |
| foundations/port/readers-pptx V1 | defect | part | V1 / fixed / Any tag over the limit in the main part, or words where the list holds only entries, makes the order unread. | Not checked against main |
| foundations/port/readers-pptx V10 | gap | part | V10 / in part / A picture beside nothing but a field (slide number, date) is `picture-unread`. Alternative text is left as it was: question 3. | Not checked against main |
| foundations/port/readers-rows V10 | defect | part | V10, fixed in part. Rows are held to `limit.office.decoded_chars` only in the text they give beyond their own markup's length, so a sheet that states its own text is never refused for it: the 450,000-row file reads in a 128 MB hea | Not checked against main |
| foundations/port/readers-rows V12 | gap | part | V12, fixed in part. A workbook none of whose sheets can be read is refused by what lost its first. Rejected: another `usedRange` for an unread sheet. `SheetFacts` has one null for a fact not held, and the structure's `unread` name | Remainder rejected with a reason; not a known fault |
| foundations/port/readers-rules V2 | defect | part | V2 / fixed in part / A page won or adopted carries one `unmapped-code` mark counting its own U+FFFD and NUL. Rejected: the adopted empty page's reason. `PageRecord.unread` is where the contract states why a page has no text, and u | Remainder rejected with a reason; not a known fault |
| foundations/port/readers-spine V23 | standard | deferred | V23 not changed; question 2. | Not checked against main |
| foundations/port/recognisers V8 | gap | part | V8 fixed in part. `intactCount` uses a set, so judging is linear in the meetings (test: eight times the meetings, at most 24 times the time). No count limit on a calendar's meetings: the reading is linear in the text, and a cap wo | Not checked against main |
| foundations/port/recognisers V9 | gap | part | V9 fixed in part. Tests now name every `ChangeWhy`, every built-in type's `*_unread`/`*_unchanged`, `report_changes_and_recommendation`, `substance_changed_undescribed`, `no_series_line`, `no_series_or_labels`, `no_block`, `nothin | Not checked against main |
| foundations/port/recognisers V10 | gap | deferred | V10 rejected for now, raised. It is real against `kgbb6h`, but moving the document words (Agenda, Minutes, Roll Call, Subject:/From:, SECTION) needs new vocabulary keys in `found/jurisdictions`' profiles, which is outside this pac | Not checked against main |
| foundations/port/recognisers V11 | standard | part | V11 fixed in part. `classifyLimits` is bound from `src/content/registry.ts`'s `CLASSIFY_LIMITS`, built from the constants the code reads. The length is not changed: `pg6v0z` makes `contract.ts` the one export, and it is the whole  | Not checked against main |
| foundations/port/recognisers V14 | standard | part | V14 fixed in part. `FW18`/`FW20` and the case ids are `PUBLISHED`/`DIRECTORIES` and `published:`/`directories:`; the fixture files and notes carry no old ids, process, paths or dates; test headers drop the port history; `test/orac | Not checked against main |
| foundations/port/vocab V7 | gap | part | V7 partly fixed. A profile's `language_words` entry the shared list or the profile already holds is refused (`duplicate_word`), and `languageWords` holds each word once across profiles. Rejected: `register_words` sign-in, error, s | Remainder rejected with a reason; not a known fault |
| foundations/port/vocab V8 | gap | part | V8 partly fixed. The test profile's agenda, minutes, report, calendar, law, policy, directory and financial words are now its own and differ from the first's in every entry (restored check in `shape-and-combine.test.ts`; its comme | Remainder rejected with a reason; not a known fault |
| foundations/port/xls V4 | defect | part | V4 fixed: `readWorkbook` and `readCells` refuse a directory known in part (`part-malformed`, `directory`), since what is missing may be the later form of the workbook, or its code. | Not checked against main |
| kernel/port/credentials V1 | defect | part | V1, fixed in part. A deactivated member's open reset link is now withdrawn for good the first time credentials finds the member inactive (`Credentials.stillActive`, from `resetPassword` and `withdrawResetLink`). It stays withdrawn | Not checked against main |
| kernel/port/credentials V2 | defect | part | V2, fixed in part. The resolver no longer renews a deactivated member's session. It ends all of that member's sessions and revokes the AI credentials minted for them, then resolves this once so that sight still refuses `sight_memb | Not checked against main |
| kernel/port/ops V2 | gap | part | V2 fixed in part. An item-wise answer must be a list of `{ item, outcome }` (else a defect, thrown), and each item's refusal is cut to its code, as a whole refusal is. Rejected: tying the items to the set given, since ops never se | Remainder rejected with a reason; not a known fault |
| kernel/port/ops V4 | gap | part | V4 fixed in part. Added a workerd case with the owner bound in the corpus scope, reached by the door and by a dependent's `call`, writing through its own corpus handle. Rejected keeping the scope in the hold: ops binds no store, a | Remainder rejected with a reason; not a known fault |
| kernel/port/ops V7 | gap | part | V7 fixed in part. An authored op declared without its weight is a defect and throws (15d877), rather than being published with none. Rejected for unknown classes and application modes: declarations are typed code in contracts, nev | Remainder rejected with a reason; not a known fault |
| kernel/port/provenance V2 | defect | part | V2 fixed in part: `published_capture_stated` declares `readsAcross: ["corpus"]`; that the read goes through provenance's handle rather than the record is V4's question. | Not checked against main |
| kernel/port/record V4 | defect | part | V4 partly fixed, rest open: team-wide citers (any team-wide scope) refuse retirement, tested; citers in project scopes cannot be read without a cross-scope read model (p832q6, pksm4g), so the limit is stated in the contract and ra | STANDS: contract still says a citation in another project is not seen (fault 7) |
| kernel/port/record V5 | defect | part | V5 partly fixed, rest open: dependents seen in another scope are no longer dropped silently but named in `Deleted.unreached`; project-scope dependents are the same open question `qfw8h7f2x`. | STANDS in part, with V4 |
| slices/below/access V2 | gap | deferred | V2, not changed. True, and the row asks for the shared count, so it is a decision, not a defect of the code. Q1 above now states the true cost: without end, not ten minutes. | Stands, now by rule: canon f1tz9m says so |
| slices/below/access V5 | gap | deferred | V5, not changed. True, but the ops, their columns and their tests belong to seven other packages (`substrate/{money,time,ties,organisations,obligations,analysis,norms}`), outside this task's. What each owes is under "What receiver | Closed in part: norms, money and ties have the act; the other four not checked |
| slices/below/b5-kernel V7 | gap | deferred | V7, left for a decision: see the questions below. Neither contract's words were changed. | Not checked against main |
| slices/below/b5-sub V3 | gap | part | V3, fixed in part. A field that ended was still counted, so a document of ordinary fields (page numbers, references) was refused for things it no longer held, and a field link counted double. In DOCX and DOC, fields that keep noth | Not checked against main |
| slices/below/b6-kernel V5 | gap | deferred | V5, left to the coordinator. Real, older than this change, and stated in the norms contract as a limit. See Questions. | Closed: norm ids are opaque now |
| slices/below/b6-sub V9 | gap | deferred | V9, not edited: see "For others" below. | Not checked against main |
| slices/below/b8-found V16 | gap | part | V16 / fixed in part / All the task's forms are read, but parts in words ("five and a half million dollars", "half a million"): the contract says so. | Not checked against main |
| slices/below/b8-kernel V3 | gap | deferred | V3, real, not fixed here. The four functions are in the sealed secrets, which another worker holds: listed below. `CallContext` no longer promises more than is enforced: it says that a package which keeps, changes or destroys some | Closed: credentials refuses a call for a member away |
| slices/below/b8-kernel V5 | gap | deferred | V5, real, not fixed here. Checked by reading; `kernel/provenance` is held by others: listed below. | Closed: provenance asks for a session |
| slices/below/below-store V9 | gap | deferred | V9, not fixed here. It is real, but `organisations`' contract, `src/declare.ts` and test are outside this task, which may change only its table declarations; `never` stands there. What it must change: say that lines and person fac | Not settled by this reading: contract says exported; tables not re-read |
| slices/below/below2-find V12 | gap | deferred | V12 not changed, for the coordinator: `t144kd` against `sortable` (question 4). The test that shows the refusal no longer cites `t144kd`. | Not checked against main |
| slices/below/below2-money-org V12 | gap | deferred | V12 not fixed here: the record's passage reader gives no figure, level or reason, and `kernel/ops` drops `heldFor`. The contracts now say what is missing. The citations stay, since a change to those entries changes this code. | Not checked against main |
| slices/below/below2-money-org V16 | standard | deferred | V16 not fixed here: the file belongs in `kernel/dimension` or `found/query`, which this work may not change; no package here is a home for it. | Not checked against main |
| slices/below/below2-projects V2 | defect | deferred | V2 / Not changed / The tension is real, but `zk9t2b` is Bob's later ruling (22 December, item 310) and the code gives it the least it needs: one flag, no id, project or count. See the question below | STANDS by Bob's later ruling, item 310 |
| slices/below/below2-record V7 | gap | part | V7 / fixed in part / The scope's tombstones are read only for a bundle that a version is gone from. The parts lists are read through once, whatever number of digests. Neither was measured. | Not checked against main |
| slices/contracts/basis-case-document V24 | gap | part | V24 / fixed in part / The case's names now serve any sentence, cited or not. An opinion is still held to its figures, dates and quotations: the check is final for facts (`x4f8n3`), and one stated inside an opinion is still a fact | Not checked against main |
| slices/contracts/basis-case-document V28 | gap | part | V28 / fixed in part / The header no longer claims to store it. No writer or field was added: a falsifier belongs to a conclusion, whose owner names the field, and the type is already a front-matter value | Not checked against main |
| slices/contracts/browser-tool V10 | defect | part | V10 / fixed in part / `before` shows the limit, and `largestOf` holds pictures and tables to 50 MiB. Rejected for archives: a tab does not show one, the browser downloads it, so the saved file is its only way in (`63h1kb` is kept  | Remainder rejected with a reason; not a known fault |
| slices/contracts/case-checker V14 | gap | part | V14 fixed: `key_not_published` moved from a signature's fault to what is missing, so "in part", provisional until past keys are listed. No fault at all would let a forged case read "Recreated" to a reader who gave the keys. | Not checked against main |
| slices/contracts/case-drafts V20 | gap | part | V20 fixed in part. A reader is told `readings_full` and not which bound. That one holder can fill the count for every project is real and can't be mended here: `intake/sources` counts, and must count by what the owner of a kind na | Closed: counts are by link and by draft |
| slices/contracts/contract-action V35 | gap | deferred | V35 real, not fixed: it needs a fold of `sevvc7`, which this task may not make; the change is written in `determinations.md`, T1. | Not checked against main |
| slices/contracts/fetch V24 | gap | part | V24 fixed in part: headers that tell of a browser, cookie or host are refused, and an answer can become no capture. Rejected: declaring at startup only, since a team connects its own unlisted AI by an address given while running ( | Remainder rejected with a reason; not a known fault |
| slices/contracts/guides V8 | gap | part | V8 / fixed in part / The act now cites `t27grc` and `kd939c`, and limit 5 is marked provisional pending question 2. Rejected: a "provisional" mark in the contract's comment, since `253mer` keeps open work out of comments. | Remainder rejected with a reason; not a known fault |
| slices/contracts/inquiry V22 | gap | part | V22 / fixed, in part / each `LegCondition` says what the leg counts for; conditions stand beside a strength and a conclusion. Not on a list: it shows no strength, and each row would read every leg | Not checked against main |
| slices/contracts/inquiry V27 | gap | deferred | V27 / worded, open / no member has asked it yet, and the header says so; the sentence to fold is in `inquiry.md`, T2 | Not checked against main |
| slices/contracts/inquiry V32 | gap | part | V32 / fixed, in part / feed values `subjects` and `version_expunged`; a reason may be given for tying, and is not required, since the act is reversible and moves no conclusion | Not checked against main |
| slices/contracts/network V17 | gap | part | V17 / in part / `openingSpecification` lets a stranger check with ordinary tools now. Whether the open checker reads openings too needs a new package and canon entry: question 3, for Bob, with its cost. *Test:* a check written fro | Not checked against main |
| slices/contracts/publication V14 | gap | part | V14 / fixed in part / `signedAt` has a lower bound and both facts are named as the caller's word; `delivered` is not taken from the call, since a resumed run is not the session that delivered | Not checked against main |
| slices/contracts/registers V1 | defect | part | V1 fixed. `Searched.others` says the same of every register, and no list is said to be complete. In part it cannot be removed: `2x4bv8` keeps the evidence in the shared record, so that rows are held shows. The promise now claims o | Not checked against main |
| slices/port/ai-list V19 | standard | part | V19 / fixed in part / `MEANS` and `Told` are typed over the standings and triggers. The words stay here: the words package does not exist yet, and moving them is its change. | Not checked against main |
| slices/port/basis V10 | gap | part | V10 / fixed in part / A second version under one name has its origin judged. Its legs and grounding cannot be: rows join a version by name, so they are the first one's, as `BasisPlace` now says | Not checked against main |
| slices/port/case-document V23 | gap | part | V23 / fixed in part / `writeFinding` takes the format. Rejected for `caseFilePath`, `MANIFEST_PATH` and `partDigest`: none states a format, so none is wrong with one format, and a manifest is found before its format is known. A fo | Remainder rejected with a reason; not a known fault |
| slices/port/case-format V15 | gap | part | V15, fixed in part. `deletedBy` states the entry's day and its ground, and a sentence may rest on both. The court's name is not stated: it is in the entry's reason, which a court order can withhold, so a sentence that names the co | Not checked against main |
| slices/port/ci-once V8 | gap | part | V8 / in part / The false comment is gone, and ci.yml and the README say what is open. The hole stays: item 194 records that branches needn't be up to date, and Bob's rule is that nothing runs after a merge. | STANDS by decision (item 194): main can break when two green pull requests meet |
| slices/port/e-plane V17 | standard | part | V17 / in part / *Fixed:* why there is no kit is now said (`contracts/plane.md`, 17). *Rejected:* making the root smaller. `outside.ts` and `door.ts` hold the adapting of one contract to another and HTTP, which are nobody else's; t | Remainder rejected with a reason; not a known fault |
| slices/port/e-ui V40 | standard | part | V40 / fixed in part / the contract no longer cites the rule it departs from, and says that it does. The rule itself is the canon's to change; see the questions | Not checked against main |
| slices/port/e-words V14 | gap | part | V14 / in part / Every pair of act and code was gone through (notes, 5) and 23 more recommendations written where the general one didn't fit. Where one thing is to be done after any of the acts, its sentence stays held once. Whethe | Not checked against main |
| slices/port/export V4 | gap | part | V4 / fixed in part, the rest stated / New finding `row_misplaced`: rows run in the order of the stated key, and an identical neighbour is a repeat. A row whose key moves while its table is taken is carried under two different keys | STANDS: stated in the contract (fault 8) |
| slices/port/guides V13 | gap | deferred | V13 / not here / The contract says it openly, and `found/jurisdictions` still has no field for it: question 1 above. | Not checked against main |
| slices/port/keyholder V18 | standard | deferred | V18 not changed: `e5y0g4` is the canon's to settle (question 1 above). The code cites it only on the main program's door and on the test that the public address answers none of its requests, and both hold. | Not checked against main |
| slices/port/network V8 | gap | deferred | V8 / not changed / the code follows the contract; see the question below | Not checked against main |
| slices/port/network V9 | gap | deferred | V9 / owed / real, but `intake/fetch` binds no `timestampMade`, so no test can reach it; one starting with fetch itself is due when it is built | Closed on its cause: fetch binds timestampMade; no test looked for |
| slices/port/publication V9 | gap | deferred | V9 / not fixed: a question / the contract says "stays there" and the canon can be read otherwise; see below | Closed: an order now reaches the next edition's "previous" |
| slices/port/publication V12 | gap | deferred | V12 / not fixed: a question / the number of calls is a setting of the deployment, and resuming would need sizes kept between runs, as the caller's word or in the published scope before publication, both of which the contract rules | Closed: limit set to 50,000 |
| slices/port/s-agent V16 | gap | part | V16 / in part / What binds in `SAID` is now a rule of `RULES` (`answer_form`), quoted, and a test checks it. Not changed: `SAID` stays of the worker's build. The contract has the adapters describe tools and forms in words, and `St | Not checked against main |
| slices/port/s-ai-accounts2 V4 | gap | part | V4 / in part / Fixed: a plan with a door, connected by a key at the gateway, serves only an AI whose adapter is one of the door's forms (`needs_newer_release` otherwise). Rejected: writing requests and reading answers is `fleet/ag | Remainder rejected with a reason; not a known fault |
| slices/port/s-find V15 | gap | part | V15 / in part / Tables are read ahead one at a time within the page's bound, only where a document has any, and a resumed page replays nothing. Rejected for the registry's names: they are read for each page, since nothing read fro | Remainder rejected with a reason; not a known fault |
| slices/port/s-keyholder-programs V6 | gap | deferred | V6 / Open / Real, and not yet to be done here: `claude/s-ai-accounts2` (`1a13ecd6`) is still not on `main`. See "Still to do" | Not checked against main |
| slices/port/s-runs-standing V5 | defect | deferred | V5, real, left to the coordinator. The retention after a run ends is new to the canon, touches DEC-61, and by item 208 is Bob's. The contract follows the canon as it stands. The question is below. | Not checked against main |
| slices/port/s-runs-standing V9 | gap | deferred | V9, real, left to the coordinator. The contract is right (`vm8xj2`, and the member is told first); the entry left the exception out. Text below, with V5. | Not checked against main |
| slices/port/s-search V9 | gap | deferred | V9, not fixed: Bob's, `q7sc8b04e` (below). | Closed: Bob answered C (item 394) |
| slices/port/s-standing V11 | gap | deferred | V11 / rejected / Owed by `slice/content`: this contract promises removal of documents alone, and nothing tells this package that an observation was expunged. What is left is an id, shown to nobody | STANDS (OWED.md) |
| slices/port/s-starter-templates V11 | gap | deferred | V11 / not fixed / Real, but no fact may take a date nobody read it on (`wenq8a`). The sites of both organizations and of the eight legal aid entries tried are refused by this network (list below); the other entries were not tried. | STANDS, marked as not re-read (OWED.md) |
| substrate/follow-ups/l4-followups V5 | gap | part | V5, fixed in part. Every candidate is now only placed in time (its seen attestations and when, for the exact order); full views are built for the limit's first only. Rejected for the rest: the contract bounds the answer, not the s | Remainder rejected with a reason; not a known fault |
| substrate/follow-ups/l4fix-obligations V2 | defect | part | V2 partly fixed, the rest a question. The consumer now records, per obligation, that its events read was cut or refused (table `events_unread`, cleared by a whole read), and `occurrencesOf` states it as `{ source: "transitions", w | Not checked against main |
| substrate/follow-ups/l4fix-obligations V5 | gap | part | V5 fixed in part. Added: `obligorBinding` under a court's source, and on the read's date (an imposition by a statute in force from 2027: undetermined in 2026, binds in 2027); the when sight (V1); the cut's statement (V2). Rejected | Remainder rejected with a reason; not a known fault |
| substrate/follow-ups/notices V2 | defect | part | V2 / fixed in part / the register, receipts and determinations record the document's restriction (`restricted_to`, migration step 2); every read (`homeOf`, `receiptsOf`, `receiptsAt`, `awaitingDetermination`, `weightOf`'s authorit | Not checked against main |
| substrate/port/analysis V19 | gap | part | V19 fixed in part. Totals that do not cross-foot are linted (a grand total of row or column totals whose cached value is not the exact sum of the totals running the other way). Case added. Rejected: `number_as_text`, since `found/ | Remainder rejected with a reason; not a known fault |
| substrate/port/analysis V22 | gap | part | V22 fixed in part. Added: `workbook_over`, the `CALC` row-kind resolver through `heldAndVisible`, the target's benchmark and undetermined readings, a norm out of force (yb0qf8) and one whose text is not held (wsgf7m), V1 and V3. R | Remainder rejected with a reason; not a known fault |
| substrate/port/contracts V4 | gap | deferred | V4 rejected in code; question raised (`Q2q3xj4vz` on `w836t9`). `0cqtb8` makes a key undetermined where the profile cannot supply a part, and a contract's terms are held only as an instrument with a key (`1feb1y`), so no key can b | Not checked against main |
| substrate/port/entities V9 | gap | part | V9 fixed in part. Cases added: sight on `relationsOf`, `readEntity`, `entityOf`, a declared hop's citation and `strongestByDocument`; the traversal read's malformed cursor; `withdrawIdentifier`'s and `entityByIdentifier`'s `argume | Remainder rejected with a reason; not a known fault |
| substrate/port/entities V11 | gap | part | V11 fixed in part. The traversal read counts each asked set before reading it (declared relations by one count; resolutions by one count per document) and reads rows only for a node within the hub bound. Rejected in part: a hub's  | Remainder rejected with a reason; not a known fault |
| substrate/port/law V8 | standard | part | V8 fixed in part: the validator's codes are declared (`ForceNotLaws`, `LawForceRefusal`). Rejected in part: a force's detail answered `detail_refused` (with `layerCode` `detail_not_taken`) against a norm's `detail_not_taken` is no | Remainder rejected with a reason; not a known fault |
| substrate/port/money-followups V5 | gap | deferred | V5, rejected as a code fix; question raised. Money cannot know which profile is the team's own: `kernel/instance` names chosen profiles, not the team's own jurisdiction, and `MoneyStart` is given only the combined view. Refusing w | Not checked against main |
| substrate/port/norms V15 | gap | part | V15 fixed in part: cases added for V1-V12, `projects_unreadable` (a world with no project reader), a registration naming a kind, role or own kind twice (now refused `registration_malformed`), and a registration changed by its laye | Remainder rejected with a reason; not a known fault |
| substrate/port/organisations V11 | gap | part | V11 fixed in part. The page position is the last line's id, sorted by (start, id), so a line recorded between pages moves no other. The whole read is kept: one indexed read of one person's lines, which any order by validity needs. | Not checked against main |
| substrate/port/organisations V14 | gap | deferred | V14 rejected (question raised to the coordinator). `etn4a5` names "the same authority as release and redaction"; redaction is "a member's act" (`jxjkb9`) and the canon names no narrower authority for team-wide rows, which organisa | Not checked against main |
| substrate/port/policies V2 | defect | part | V2, fixed in part: `discretionOf` leaves out a criterion in a document the viewer may not see, as the core leaves out such passages; the core's own `readNorm` still answers the force's detail as held, and the force validator canno | Closed: item 298 |
| substrate/port/ties V10 | gap | part | V10 fixed in part. New cases: the overlaps hub branch and a walk's refusal carried as its own code (`kind_unregistered`); the consumer's batch of 100 entities a firing; `registration_refused` from the record's check (`check_taken` | Remainder rejected with a reason; not a known fault |
| substrate/port/time V16 | gap | deferred | V16 question raised. `qyhf3r87j` on c6qy4p asks whether K921 Q7's horizons (183 days, year end, due from 1 November) belong in the canon; the code keeps the first two meanwhile. | Not checked against main |
## 3. What is owed (`OWED.md`; `owed/` holds only its README)
**Mended since:** 2, 5, 6, 8, 11, 12, 15, 19 and 24, and 7 and 22 in part, by pull request 370; 16, 20, 25 and 26 by 383; 9 by 387. 21 and 23 were none.

198 rows. 5 only sum up others. The rest, sorted by my reading:

| | Count |
|---|---|
| (a) Faults in merged code | 24 |
| (b) Not built yet, nothing wrong with what is there | 104 |
| (c) Improvements, records, trials, canon wording, things only Bob can do | 65 |

Two more faults stand only in contracts, so (a) is **26**. The line between (a) and (c) is a judgment in perhaps six rows.

### Someone sees what they shouldn't (3)
1. **`slice/docket`.** A home address in an order, a disclosure or an outcome the team adds is asked about nowhere, so it can be published. Only responses and statements are asked (`src/filing.ts`, `barsOf`). Breaks `vkn739`. *Checked.*
2. **`slice/case-drafts`.** Material can be limited to some projects although another project's kept draft version cites it, because only the present draft is read (`src/resting.ts`). The limit should be refused (`72kdx3`). `OWED.md` says it can already happen. *Checked.*
3. **`slice/looks`, `slice/registers`.** After a register's import is expunged, the log of looks keeps the address asked for, with the number in it. *Checked only this far: registers has no call that cuts it back.*

### Something wrong recorded, or lost (5)
4. **`slice/registers`.** A line with one comma too many and a blank last cell is taken as good, and its cells after the comma are recorded one column off (`src/arriving.ts`, `#cellsOf`). *Checked.*
5. **`substrate/time`.** If the team changes its time zone, followed events with a local date are told as moved, and what cites them is flagged (`src/import.ts`: the zone is part of the comparison). *Checked.*
6. **`substrate/time`.** When a source changes the place of an event, the old place stays on record (`src/import.ts`: `where` is written only for a new event). *Checked.*
7. **`kernel/record`** (in no list; its contract says it). Something can be retired while another project's work still cites it: "a citation held in another project's scope is not yet seen". Breaks `gse9ge`. It is flagged afterward. *Checked in the contract.*
8. **`slice/export`** (in no list; its contract says it). A row whose key changes during an export may be left out or carried twice, "and no copy can tell". *Checked in the contract.*

### A feature that fails (6)
9. **`slice/ai-accounts`, `fleet/agent`.** A team's own AI with a pasted key: every call is refused `credential_refused`, since no door is handed on (`choose.ts` `doorOf`; `send.ts` `byGateway`). *Checked.*
10. **`dist/ai-list`, data.** AIs whose provider refuses the field `store`, as Mistral's form would: calls refused. *Not checked.*
11. **`app/plane`.** `/give` is served with `Cross-Origin-Opener-Policy: same-origin`, so no copy from the browser tool can arrive (`src/program.ts`, `PAGE_GUARDS`). *Checked.*
12. **`slice/looks`, `slice/steps`, `substrate/entities`.** A look that names a person or organization is hidden from every member, and a step refuses one, since entities register no kind of row with the record. *Checked.*
13. **`intake/acquisition`.** A register behind a fee isn't read as one when Civicsmith fetched it signed in at a member's act (`src/recognise.ts`, `isMembersOwn`). *Checked.*
14. **`slice/inquiry`.** A question opened on a conflict that went with an expunged document can't be concluded, only set aside. *Not checked.*

### A wrong statement (6)
15. **Up to 131 of 265 acts** marked "reasoned" take no reason, so a member would be told they are asked why and not be asked. The figure is a text search with five read; some acts count their own words as the reason, so it is likely too high.
16. **`fleet/browser`.** A signed-in body that is too large is told as "broken off". *Checked: the contract has no other word for it.*
17. **`intake/capture`.** An archive nobody asked about reads as lapsed. *Not checked.*
18. **`intake/capture`, `slice/operations`.** A source that went back to an earlier text may go untold. *Not checked.*
19. **`slice/network`.** Weeks of work leave out steps, though steps are built. *Not checked.*
20. **`found/ai-gate`.** AIs are tested with other words than members' runs use. *Not checked.*

### Minor (6), none checked but 21
21. `kernel/authority`: a member's sign-ins at sources go at the next wake, not at once as they are deactivated.
22. `kernel/store`: a published file whose entry was refused can't be removed.
23. `slice/standing`: the id of an expunged observation stays; shown to nobody.
24. `kernel/authority`: the reason given for deactivating a project can't be expunged.
25. `found/formats`: a workbook of 140,000 links ran out of memory once in `ci`.
26. `fleet/*`: five programs' settings aren't stated in their contracts (`q4ey8r`).

**One row of `OWED.md` is not a fault:** `passageText` giving a whole page for a rectangle. Its contract says it does so where no line is placed, and none ever is.

**Not in these counts:** `OWED.md` says that earlier reports hold tables of owed work it doesn't gather (seven named reports). They were not gone through.

## 4. Notices
Open: 12 (9 requirement, 3 contract). Open of kind flaw: **0**. Eleven flaw notices were ever raised, all closed. None of the 26 stands as a notice: 24 are in `OWED.md` alone, 2 in contracts alone. The canon tool can raise a flaw (`canon notice <package> <subject> <file> --kind flaw`), and an open one would hold later units under item 440.

## 5. Where the process let them through
1. A fixer could leave a finding, and the script landed the unit regardless.
2. What was left became a line in a document, not a notice, and only notices hold a merge.
3. `OWED.md` puts faults beside unbuilt features, most marked as blocking "nothing", so a fault doesn't stand out.
4. The notice gate is an instruction to a worker; neither `ci` nor the ruleset enforces it.

## Not on main
Ten packages have contracts and no working code there: understanding, projects, determinations, case-preparation, action, case-signing, assistant, escalation, plans, filings (which has only its phrasings). `OWED.md` says that the first five are written on branches and checked, but neither mended nor merged.
