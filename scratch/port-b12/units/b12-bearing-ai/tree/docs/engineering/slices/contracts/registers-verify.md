# Contract of `slice/registers`: blind check

Judged against the canon and the contracts it rests on. No test was run: the package has none. Every citation title in `contract.ts` was compared with the canon and matches; the package has no open notice. No old id, `TODO` or foreign SQL was found in the contract.

## V1 (defect)

**Where:** `packages/slice/registers/contract.ts:942-952, 302, 744-745`

A search tells an outsider that a hidden project brought rows in, though the contract promises that this 'is told nowhere'. `Searched.by` lists the imports the caller may see and is empty where none is visible. Every row comes from an import, and a team import is visible to all, so rows held with an empty `by` (or a row that meets none of the listed filters, or `held` not null with no import listed) can only come from a project hidden from the reader. The contract's own gloss, 'nothing more can be said', does not remove the inference; note 25 concedes 'rows a hidden project brought in are found with no filter told'. Fix direction: say the same thing of every register whether or not hidden imports exist (for example, always that rows may have come in by other filters).

**Breaks:** 2x4bv8 ('anything that would let a member infer the project from a number or a gap'); fycvfs; m3nb22; the contract's promise at :744

## V2 (defect)

**Where:** `packages/slice/registers/contract.ts:298-302, 938, 950`

`goneSince` against `lastRead` discloses a hidden reading. `lastRead` is told only for a reading that brought a row in or that the call may see; `goneSince` is the instant of the whole reading that missed the row, with no such limit. If a hidden project's reading finds only that a row went, an outsider sees goneSince later than lastRead: somebody they cannot see read the register at that instant. `goneSince` needs the same rule or `lastRead` must count such a reading.

**Breaks:** 2x4bv8; m3nb22; the contract's own rule at :300 ('told to nobody else')

## V3 (defect)

**Where:** `packages/slice/registers/contract.ts:705-708, 743-745, 911-919`

The kept file exposes a hidden project's filter. A kept file holds just the rows one import wanted, and its document id and place are given to every reader of a row. Grouping rows by document (or reading the document) shows a set such as every contribution by one named person, which is the filter in all but words. The contract promises that the filter is told only to those who see the project and says nothing of this, nor what name or receipt text the document is given. Some of it follows from the evidence being shared, but the contract must limit it (for example, no filter or project in the document's name or receipt; files not told apart by import) or say plainly that it remains.

**Breaks:** 2x4bv8; fycvfs; contract header :8-9 and :744

## V4 (defect)

**Where:** `packages/slice/registers/contract.ts:1516-1522`

`listExported` promises more than it returns, and what it promises leaks. A limited file's 'place in the export states its register, filter, source and fingerprints', but the function returns a boolean alone and nothing else offered here gives slice/export those facts for a kept file (`extractOf` takes one row). And the filter would be written into the export with no sight applied, though it is a hidden project's to tell. Offer a reader of those facts by call context, and leave out the filter where the reader may not see the import.

**Breaks:** p454x5; fycvfs; 2x4bv8; xh1y8s (a contract states its promise)

## V5 (defect)

**Where:** `packages/slice/registers/contract.ts:284-291, 410-423, 551-553, 1516-1522`

The federal guard is escaped in two ways. (a) `RegisterStated` has no limit on use, so a member who names a federal (FEC) file at another address gets `useLimit: null`: its rows carry no notice and its files are exported. `register_listed` compares only the address already listed. A source's stated terms cannot be recorded for any named register. (b) `ImportFrom` a document leaves the whole file in the record and `listExported` answers `true` for 'any other' document, so the very donor list a limited import was made from is exported. Recognize the federal source by host or form, let a member state a limit, and answer `false` for a document a limited register was imported from.

**Breaks:** p454x5; qcvbre ('A source's limits on use are kept'); Bob, K4403 (3)

## V6 (defect)

**Where:** `packages/slice/registers/contract.ts:284-291, 1032-1037, 1488-1505; 1010-1025 (citeRow)`

The law's notice is lost once a row is read as content. The contract says the limit's words go with every row wherever it is shown, but `RowPlaces.cells` gives slice/content cells with no `useLimit`, and `citeRow` answers `PieceNamed` alone. A federal row cited in an inquiry or shown in a reading is therefore shown without the notice; slice/content has no field or hook for it (no 'useLimit' or like item in its contract), and the notes ask content only for the RowExtract in a case. Return the limit with `cells` (or a reader by document) and name the change needed in content.

**Breaks:** p454x5 ('carries the notice the law requires'); the contract's promise at UseLimit

## V7 (defect)

**Where:** `packages/slice/registers/contract.ts:254-260, 487-490`

A person cannot be found by full name in registers that split names over columns. `ColumnRole` marks each column a name by itself and `names` asks that all the words stand in one name, with no way to say that several columns make one name. The state campaign finance file holds the contributor in CTRIB_NAML, CTRIB_NAMF, CTRIB_NAMT and CTRIB_NAMS, and the state license files hold 'Organization/Last Name, First Name, Middle Name, Suffix' (old build/plan/measures-T52-DEC406.md:27, :43). A search or import filter for 'Jane Roe' matches no row there and answers none. A role needs which name a column is part of, and which part.

**Breaks:** 3gq50j ('The member searches it by person, organization, amount and date'); wwwc20 (a misleading 'no')

## V8 (defect)

**Where:** `packages/slice/registers/contract.ts:433-437, 705-708`

A promise no implementation can keep: a column 'most of whose cells' read as an address or telephone number is left out, judged 'as rows arrive', while the columns left out are dropped 'and only then is anything stored'. 'Most' is known only at the end of the file, and a multi-gigabyte file is stored in pieces long before; a column blank or harmless for the first million rows is already kept when the answer turns, and the store is accretive. Also a column 40% of whose cells are home addresses is kept by the rule. State a rule that can be judged cell by cell or stretch by stretch (blank the cell; from then on leave the column out; what becomes of files already kept).

**Breaks:** vkn739; s6ssw6/nnapet; the contract's own promise

## V9 (defect)

**Where:** `packages/slice/registers/contract.ts:199-201, 1106-1131`

Material expunged by the document comes back. `removeRow` keeps a digest so no later reading restores the row, but when a kept file is expunged through capture's `expungeDocument` the forgetter only removes its rows; nothing bars the next weekly reading, or any import, from finding them absent and storing them again as 'added'. slice/operations and slice/following close the address for this (`AddressClosed`); this contract has neither that code nor an equivalent.

**Breaks:** 2tmbhk; 9vk4q9; d5kpaf; the practice of operations' AddressClosed (packages/slice/operations/contract.ts:255-268)

## V10 (defect)

**Where:** `packages/slice/registers/contract.ts:1099-1131`

`removeRow` leaves the row in the team's own source document and does not say so. For an import from a document, that document 'keeps whatever it holds', so after a court order the removed row still stands there, readable and searchable. The comment says only that 'the source's own file is not reached', and `RowRemoved` lists only the copies made. The member is told the row is removed when the record still holds it. Answer the documents that still hold it (as capture's `DocumentExpunged.stillHeld` does). Nor is it said how the hold's placer and the administrators are told of a removal for unlawful material under a hold (capture offers `expungedUnderHold`; nothing here).

**Breaks:** 9vk4q9; d5kpaf; 5qbxm3

## V11 (defect)

**Where:** `packages/slice/registers/contract.ts:700-703, 928-938`

A row that no longer meets the filter is called gone from the register. A reading counts as `gone` what the last whole reading by the same filter had and this one lacks, and `goneSince` then says it 'was gone from the register'. A contribution amended from 1,000 to 500 leaves a filter of 1,000 and over, but still stands in the register; the member is told it is gone. For a source read whole the key can tell these apart, for one served by a query it cannot. The type needs 'no longer meets the filter' and an undetermined answer.

**Breaks:** 8ghvb1; wwwc20; 0tsxa5

## V12 (gap)

**Where:** `packages/slice/registers/contract.ts:405-410, 886-887, 1106-1112`

How a row is recognized is not stated where the key fails. (a) A register may have no key ('none where nothing does'): then `changed`, `gone`, 'the same for every version' and 'the row's key as a digest' have no meaning, and an identical second row cannot be told from the first. (b) A key a member stated may stand on two rows of one file (an original and its amendment): nothing says whether both are kept, one is taken as the other's change, or the reading is cut. An implementation may lose a row or report false changes. State both, with a count or cut for repeated keys.

**Breaks:** 8ghvb1; nnapet; 3gq50j

## V13 (defect)

**Where:** `packages/slice/registers/contract.ts:665-681, 551-553`

The source of a row from a member's document cannot be stated truly. `SourceFile.address` is a required string and `served` says when its source served it, 'as its source served it'. A file a member was given or uploaded has no such address, and the date is the day it was handed in. The extract in a published case would then have to invent both. Make origin a union: served from an address, or given by a member as a document, with the document's fingerprint and date.

**Breaks:** razm7v ('with that file's fingerprint and date'); r449qm, whose registers always come this way

## V14 (defect)

**Where:** `packages/slice/registers/contract.ts:186-196, 588-606, 629-661`

A count that fails or stalls has no answer. `planImport` with `count` reads the whole register in the background, which may take hours, but `ImportPlan` says only `counting: boolean`. Where the source fails, the file changes, the headings differ, the member leaves or fetching stops, the plan is either 'counting' for ever, so `importRegister` refuses with `plan_counting`, or shows partial figures as counted. It cannot be stopped (`stopReading` takes an import), no item says it ended, and no consumer names it: `register-imports` 'goes on with the readings under way'. Add how the count ended, a stop, and its place in the consumer and its cost.

**Breaks:** 8ghvb1; p5p0rd; t6kyg6; aqe6nw; 3gq50j ('sees what the import would add')

## V15 (gap)

**Where:** `packages/slice/registers/contract.ts:485-509, 561-578, 1138-1140`

The bar on unattended searches for a person is weaker than following's. An import is unwatched only where `names` is filled. `identifiers` in a filter has no rule that an entry hold a digit (`FilterMalformed` lists none), although `identifierSubject` and following refuse one without. A register a member named, whose person column they said holds an identifier, an organization or an entry kind, is then read weekly for 'Jane Roe' with nobody's act. Following also checks the names the registry holds for people (`AsksByName`). Apply both checks to every text field of a filter before it is watched.

**Breaks:** 008bcy; wy6nt9

## V16 (gap)

**Where:** `packages/slice/registers/contract.ts:254-260, 921-924, 1072-1095`

Numbers carry no register's own space. A column says only `filer`, `license`, `docket`, `registration` or `other`; the registry holds an identifier by space (`substrate/entities` addIdentifier requires `space`). So (a) for a register a member named nothing states the space, and `matchRow` can only answer `name_alone`; (b) `searchRegisters` over several registers with {is: 'filer', value} joins unrelated filers of the federal, state and city registers who share a number. Say where the space comes from, let a member state it, and say that an identifier is compared within its space.

**Breaks:** 3r1jr9; the promise that 'every row with that number then matches them'

## V17 (gap)

**Where:** `packages/slice/registers/contract.ts:370-384, 410-423, 889-898`

What a member may name is narrower than the canon and the notes do not say so. `RegisterForm` takes delimited text or one list of JSON rows: no spreadsheet (XLSX, XLS, ODS), though `found/formats` reads them (SheetFormat, packages/found/formats/contract.ts:43), no text encoding, no pages of an answer, one file only (no parts). A day's order cannot be stated, so '03/04/2025' or the federal file's MMDDYYYY is `undetermined` by the rule that nothing is guessed, and every search or filter by day fails there. None of this is among the choices in registers.md.

**Breaks:** 3gq50j ('a member may name a register they know that is not on the list'; search by date)

## V18 (gap)

**Where:** `packages/slice/registers/contract.ts:396-405`

A register behind an account or a fee cannot be looked at before it is named. `lookAtRegister` takes an address only; for a gated register the member gives a document, but no op reads a document's form and headings, so they must type the form and up to 500 headings by hand, and learn of a mistake only as `not_that_register`. Let it take a document the record holds.

**Breaks:** 3gq50j; r449qm

## V19 (gap)

**Where:** `packages/slice/registers/contract.ts:307-326, 460-464, 823-832`

Nothing says what becomes of rows and imports when the profiles change. Rows held are protected from a member's correction (`register_in_use`), but a listed register's file, columns, key or name may change with a release, and it may leave the list when the team changes its profiles. Then rows keyed the old way meet the new key, a cited row's extract shows the new name and address, and a register no longer listed has rows that name an unknown id. `readImportAgain` excludes `RegisterUnknown`, so it cannot answer that case at all.

**Breaks:** razm7v; nnapet; 8ghvb1

## V20 (gap)

**Where:** `packages/slice/registers/contract.ts:461-485, 685-698`

A named register may be corrected under a running import. The bar is 'rows of it are held'. While an import is reading and has kept nothing yet, or its filter matched no row, no rows are held, so another member may change the file, form, key and columns beneath it; its filter may then ask a column no longer kept. Refusing instead would disclose a hidden project's import. The contract must say which: for example the reading keeps the statement it began with, and later readings are cut with a reason (`ReadingCut` has none that fits).

**Breaks:** 3gq50j ('The filter is kept with the import'); yw3b6b; c4p7nt

## V21 (gap)

**Where:** `packages/slice/registers/contract.ts:767-783`

Beginning an import that stands is left open. Where it stands it 'is read again', but there is no answer for a reading already under way (`readImportAgain` has `ReadingUnderWay`; this op does not), and it is not said whether an import a member had stopped watching (`member_chose`) is watched again, though the comment says whatever a project brings in is watched wherever it can be. Either answer surprises somebody; state both.

**Breaks:** c4p7nt; c7fqcp; xh1y8s

## V22 (gap)

**Where:** `packages/slice/registers/contract.ts:113-121, 196, 561-578, 1474-1477`

An import that ended on its last day has no true state. The bundle is `watched` or `kept`, upkeep 'ends what has reached its last day', and `NotWatched` has no `ended`, so a kept one must say `member_chose`, which is false. If it stays `watched` with the turn `ended`, `InterestSource.standing` goes on returning it. Add `ended` to `NotWatched` or say that it stays watched and is left out of `standing`.

**Breaks:** 7mrdfh; mz962p; wwwc20

## V23 (defect)

**Where:** `packages/slice/registers/contract.ts:92, 960-961, 1305-1309, 1335, 1390-1399; 958-961`

'What was searched for is written nowhere' does not hold for the assisted search. `askForRegisters` hands the member's own words to kernel/work as a request, `proposeForRegisters` holds a filter that may name a person, and an accepted or declined proposal is kept, since the record keeps how it was taken up. The comment on `acceptForRegisters` says a search is 'written nowhere', and REGISTERS_PACKAGE says 'No table keeps what a member searched for'. State what is held, for how long and seen by whom, or make a search leave nothing.

**Breaks:** x2ecqv; b386fv; the contract's own promise

## V24 (defect)

**Where:** `packages/slice/registers/contract.ts:1556-1559`

The item about a failing alert service tells of alerts its reader may not see. A service is asked only for alerts that stand. The member who connected it is told when it 'has not answered for two days' or refuses the key; if they see no alert, the item can only mean that a hidden project has one. Tell only a member who sees an alert affected, or test the key on a schedule that does not depend on alerts.

**Breaks:** m3nb22 ('creating or changing a hidden project leaves an outsider's answers unchanged'); 2x4bv8; REGISTERS_ITEMS' own rule that each is seen only by who may see what it is about

## V25 (gap)

**Where:** `packages/slice/registers/contract.ts:699-733, 1459-1477; notes 'What other packages must offer or change'`

A changed or gone row flags nothing that cites it. Following sets the source's status on the document so that what cites the version is flagged (FollowWrote, packages/slice/following/contract.ts:740-755). Here a watched reading only tells the importing project counts; an inquiry in another project that cites the old version learns nothing, and `RowExtract` does not say that the row has since changed or gone. Neither the contract nor the notes mention it.

**Breaks:** j2vacr

## V26 (gap)

**Where:** `packages/slice/registers/contract.ts:551-553, 612-614`

A document may be limited after its rows were taken. The limit is judged only when the import is planned or begun. 72kdx3 lets a member limit material later only while nothing outside the named projects rests on it; rows the whole team holds do rest on it, but no reader is offered for capture to ask, so the limit would be granted with the content still open to everyone in the rows. Offer the reader and name it among what capture must take.

**Breaks:** 72kdx3

## V27 (gap)

**Where:** `packages/slice/registers/contract.ts:165-172, 685-698, 1466-1467; notes, choices 4 and 7`

Reading a large file 'one stretch at a time' supposes the source serves ranges. The old research records the city's own campaign finance CSV ignoring the Range header (measures-T52-DEC406.md:12). A source that does so, and whose file or time exceeds one invocation, can never be finished, and neither the contract nor the notes say so; `ReadingCut` has only a fetch code for it, met after each fresh start. State the case, its reason code, and that the plan tells it beforehand.

**Breaks:** p5p0rd; 5mwm51; 3gq50j ('storage is built to hold these large sets')

## V28 (gap)

**Where:** `packages/slice/registers/contract.ts:330, 966-981, 1008-1018, 1488-1502`

Answers have no bound in bytes. A page is up to 200 rows of up to 500 cells, each cell as the source wrote it with no length limit, and `readingRows` doubles that with `before`; `RowPlaces.cells` returns 1,000 rows whole. A register with memo text can pass what one answer or the memory of a Worker holds. No limit on a cell or a row is stated, nor that a page may end early by size.

**Breaks:** kr2j97 and the platform limits; the task's 'larger than memory'

## V29 (gap)

**Where:** `packages/slice/registers/contract.ts:87-91`

The export loses facts that rows alone carry. Rows are 'made again from the files kept', but a row's id, `goneSince` and which reading found it gone stand in no file, and nothing says they travel. After a move a row gone from its register would stand again, and ids held elsewhere (proposals, matches, removals) name nothing.

**Breaks:** nnapet; 0tsxa5

## V30 (standard)

**Where:** `packages/slice/registers/contract.ts:230-232, 1382, 1416-1421`

The comment on `AssistedWaits` says it answers 'anyone at the acts under "the assisted part"', but `declineForRegisters` does not list it, nor does the read `openRegisterProposals`. Correct the comment or the types.

**Breaks:** xh1y8s

## V31 (standard)

**Where:** `docs/engineering/slices/contracts/registers.md:15, 11-41`

The sorted list is wrong or silent in places. Item 3 calls it settled by 3gq50j that the assistant can't read rows; that entry puts off only plain-word questions, proposed matches and proposed watches, so refusing every read is the session's choice and needs its tradeoff. Not listed at all: forms accepted for a named register (V17), registers without a key (V12), what a search tells of rows brought in out of sight (V1 is there only as a tradeoff, not as a breach).

**Breaks:** the task (sort what the canon does not state into settled, decided, Bob's); 3gq50j

