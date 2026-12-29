# Building `slice/registers` anew

24 December 2026, material for dividing the package and for its builders (harvest map §6 items 482, 497, 528; `BUILDERS.md`, rules 11 to 13). The contract is over 100 KB, so the package is divided, and what this page says for keeping it whole no longer holds; the split is still to be drawn. Nothing was run, and the earlier code was not opened. `slice/looks` is read on `claude/p11-looks` (pull request 403), `intake/capture` on `claude/p10-capture`. V1 to V26 are the findings in `../port/s-registers-verify.md`.

## In short

1. **One package.** Alerts are the one clean line, and too small to be worth it.
2. **Twelve facts get one holder each, and seven things a table.** Of 20 defects in the old code, some 12 were a fact worked out twice or a state with no way back.
3. **Nine points of the contract are settled before code** (part 5, A).

## 1. Facts with one holder

Everything else asks the function named. Names are proposals.

| # | Fact | Asked by | The one function, and its form | Must never |
|---|---|---|---|---|
| F1 | May this call see an import, plan or alert, and act on it | every look and act on them, `Searched.by`, the readers for provenance and looks, the items | `seen(ctx, id)`: the thing or `null`; `mayAct(ctx, thing)`: or `not_joined`. A plan is its maker's alone | tell hidden from absent, in a refusal, count, order, date or position |
| F2 | When was a register last read, as this call may know it | `RegisterHeld`, `Searched`, every `Figure.at`, a plan's `minutes` | `lastRead(ctx, register)`: the latest reading that changed what is held, or that the call may see; figures and pace come from the same readings | let any date or pace move by a reading or count the call can't see (V13) |
| F3 | Which row is this | matching, a plan's sample, removal, search, a new key | `known(row, held) -> held row, or new`: by key within the part; by its cells where there is no key or the key repeats; cells are compared before the key. A plan uses this very function | be worked out apart for a plan (V11, V12); take one row for another's change (V9, V10) |
| F4 | Which held rows does this file speak for | `gone`, `not_found`, the counts, "read whole" | `covers(import, file, row)`: an answer for one number speaks for that number's rows alone | say anything of a row the file wasn't asked for (V3) |
| F5 | How does a row stand | `RowStanding`, `rowsMovedAfter`, `extractOf`, `held.rows`, its files' source status | `stand(tx, row, finding)`: table T3; writes the mark, the feed and `recordSourceStatus` together | write one without the others; say `gone` where a line of the file was unread (V8) |
| F6 | Is this a kept file; which row lies at this place | `RowPlaces`, `extractOf`, `citeRow`, `rowsNamed`, search, the forgetter | `keptFile(document)` and `at(document, place)`. A file just filed and not yet written here is known by capture's `Arrived.came`, `register_part` | answer "none" between capture's commit and ours: acquisition would then read the file into the record's text (`s6ssw6`) |
| F7 | May this row be read now | every read of cells | `inUse(document)`, asked of the record at each use, never kept | give a cell, a match or a count of matches from a file out of use, though an index has it (`81qzj2`) |
| F8 | May this row or register come in | arrival, matching, filing, a plan's figures | `barred(register, digest)`, asked again in the commit that files | let a row back by another import, a new key or a reading already under way |
| F9 | Which limit on use holds | six items, `limitOn` among them | `limitOf(register)` by the profiles now (hosts and headings), else the member's; `limitOn(document)` over every register whose rows are in it or came from it, the profiles' first | answer `null` where any of them has one (V23); go by the name given |
| F10 | What is this file and where did it come from | `SourceFile` everywhere, the receipt, T1's order of files | `sourceOf(file)`: for a document, which arrival (`ArrivalId`; the first that was fetched, else the first). Its address is read from capture at each telling, not copied | tell an address capture has cut back or expunged; state what isn't known |
| F11 | Is this asked by a person's name | `NotWatched`, the plan, before each watched reading | `asksByName(filter, register)` | be kept from an earlier judgment |
| F12 | Whose act is it, and why doesn't it run | `Behind`, `ImportReading.as`, turns, alerts, `standingBehind`, `STANDING_PAUSED` | `running(thing)`. **Two members, never one:** who stands behind the watch, and who began the reading. `takeOverStanding` takes whichever is paused, both if both | present one as the other; list one import twice |

Held **beneath**: use (`kernel/record`), arrivals (`intake/capture`), holds (`kernel/store`'s `askHold`), a number's normal form (`substrate/entities`), towns and telephone numbers in a text (`found/jurisdictions`), the pause (`slice/operations`), turns (`slice/following`).

**Who is told:** one function for each kind of item gives its readers, by the contract's words, and nothing else does.

**What a copy put back knows:** imports, readings, alerts, named registers, each row's id, places, standing and versions, and every bar. Not: plans, counts, the alert key (alerts then say `not_connected`), a member's browser (`browser_unread`), what was set aside, any index. Whatever keeps a "never again" is therefore exported.

## 2. Tables

Each is data, with one function `move(state, event) -> state, counts, what is written with it, or "doesn't fit"`, through which every write goes.

**T1. A reading, or a plan's count** (a count ends after `matching` and has tables of its own, never exported). `doing` is told from it.

| State | Moved on by | To |
|---|---|---|
| todo (`waiting`) | its turn comes; the source is asked | arriving |
| arriving (`reading`) | a stretch was set aside, more to come | arriving, with the offset, digest snapshot and parser's place written last |
| | the last stretch | aside |
| | the source holds us off, or our pace does | arriving, with when to ask again; no failure counted |
| | the source fails | arriving, one failure more; at the bound, cut (`source`) |
| | the file has changed (its validators differ) | cut (`file_changed`) |
| aside (`waiting`) | no other reading matches this part | matching |
| | rows of the part were meanwhile read from a later file | todo, anew |
| matching (`reading`) | all compared | filing; for a count, done |
| filing (`reading`) | each kept file filed, then written here | the next one; then verdict |
| verdict (`awaiting_verdict`) | released | taking (`taking_rows`) |
| | found unsafe | cut (`held_from_use`) |
| taking | the index is written | done, or the next file's todo |

From every state but done and cut:
- **stopped, headings or register changed, import expunged, source document gone, limited or out of use:** cut. The set-aside pieces are let go in the same commit, and no later write of an old run fits (V16, V17).
- **paused** (a watched one only), **member gone, browser unread:** the state stays and says why, until the cause ends. It is no failure.
- **before filing, a copy put back, or a row or kept file of the register removed:** the file begins anew at todo and its pieces go, since they may hold what was removed.

A cut never stops a file already filed: its rows still come in by T2.

*Counted, and put back:* failures in a row go to 0 with any byte that comes. Bytes, rows, `undetermined`, `emptied` and `passedOver` are kept by file and go to 0 when that file begins anew (V20). *Told once, with the end:* `IMPORT_ENDED` for a member's; for a watched one `InterestRead`, answered alike when following asks again. *No way out of:* done, cut. *Must have one:* a claim, which expires by itself.

**T2. A kept file.** `intended` (named, before capture is asked) -> `filed` (document known) -> `indexed` -> `gone`; and `filed` or `indexed` -> `given_way` (to a copy) with the copy `filed`. Out of use isn't a state: it is asked (F7). An expunged file passes through `barring`: its rows are unreadable at once, but their bars are written from the digests in pieces, since a forgetter waits for nothing and rows are many. Until then no reading of the register matches. Capture may answer `already_held`: ours when `intended` stands, and otherwise the file is told apart by blank lines and filed again (V1, V2).

*Proposed:* the digests that matching needs are listed as the file is filed, from rows in hand; only the search index waits for the verdict. So a file that stays held blocks no later reading. A copy put back lists them again from released files.

**T3. How a row stands.** `stands`, `gone`, `not_found`, `not_read`, removed.

| Finding | Leads to | Told |
|---|---|---|
| read as it was | `stands`; from another state, "came back" | only where it moved |
| read otherwise, by its key | `stands`, one version more | changed |
| a whole file, all of it read, with no row of its key | `gone` | gone |
| not in a file that can't tell (an answer to a query; known by its cells; a line unread) | `not_found` | not found |
| a source document or kept file of it expunged, or a new key doesn't tell it | `not_read` | not read; it takes no later version |
| removed, or its last document expunged | removed, for good | removed |

`since` stays while the state does. Every move sets each of the row's files `modified`.

**T4. Removing a row.** None -> `removing` (bar written, with the first file's giving way, in capture's `also`) -> each file in turn -> `removed`. `giveWayToCopy` commits file by file and only in a member's own call, so a stop leaves `removing`: the row is told to nobody, and no consumer can finish. Asking again goes on (part 5, A4). The hold's answer is read in this package's forgetter, which capture hands it whole; `giveWayToCopy` itself says only "covered or could not be asked", which can't fill `in_place` or `unknown` (V18). One act, one line in the feed.

**T5. An import's watching.** `kept` with why (`NotWatched`), `watched`. On by a member alone; off by a member, its last day, the register no longer listed, a name found in the filter. A member's off and a passed day are remembered, so that bringing it in again doesn't put it on. Expunged: no way out.

**T6. An alert.** `standing` <-> `stopped` or ended; asked for again it stands again, the caller behind it, as a follow does. Its first answer, and the first after it stands again or its number was unread for long, sets where it counts from and tells nothing. Paused, key refused, not connected are asked, not states. `most` counts the standing.

**T7. An alert service.** Off, connected, key refused (by one refusal; ended by a new key), unreachable (since when; put back by any answer; told after two days).

## 3. One spelling

| What | Its one form |
|---|---|
| An address | asked of the source: `intake/fetch`'s `readPublicAddress`. Compared (`register_listed`, an answer for one number): `found/html-capture`'s `normalizeAddress`, in either scheme, as looks and following compare |
| A host of a limit | lower case, no closing dot; the address given and every address a redirect led to. Whether a subdomain counts, the profile says |
| A heading | without a byte-order mark, outer blanks or quotes; compared without case, shown as written |
| A filter | words folded (case, accents), lists sorted without repeats, amounts as numbers. By this form two imports are one. All parts named is not `null`: a new part would tell them apart |
| A number | in a filter: as the register writes it, outer blanks off. Against the registry: its space's normal form, asked by the space. Leading zeros count |
| A docket's number at the alert service | digits without leading zeros |
| A row's cells, for its digest | as the source wrote them after contacts are taken out, without what was worked out here (A6) |
| A register | its profile key or `NREG` id. A named one that the profiles list later stays its own |

## 4. Where two acts meet

| Meeting | What must come of it |
|---|---|
| `register-imports` and following's `read`, on one watched reading | one claim, one `advance`; the loser yields and answers `going_on` |
| a member's asking and the weekly turn; the same plan begun twice, or two alike | one reading, one import; the second answers `stood` or `going_on` |
| two imports read one part | one matches at a time; the other says `waiting` and never for what (B2); its older file begins anew |
| any stop, correction, expunging or removal while a run holds a stretch | the run's write doesn't fit; what it set aside goes |
| a correction as the first file is being filed | decided in our commit after filing: if the file is ours, the register is in use and the correction is refused; else the reading is cut |
| a source document limited as a reading of it begins | `registersResting` counts the reading or the count from its first commit; the reading asks again in each |
| a member's own redacted copy of a kept file, then the original expunged | the rows wait until the copy is in use, then only those whose cells it lacks are barred; how the copy is found is a question for capture |
| a removal while a hold is placed midway | files done stay done; the act answers the refusal and stays `removing` |
| an import expunged while a look of it is still to be recorded | looks takes it without the address |

## 5. What the contract contradicts

### A. To settle before code

**A1. Looks (pull request 403).** `expungeRegisterWords` says of an import: "the import itself, with its filter, its history and its turns, which no answer then tells of". Looks says of `forgetLookWords`: "`slice/registers` calls it as an import is expunged". *Add:* "With it goes what the log of looks took from it: the addresses asked, which may hold a number the filter asked for (`slice/looks`' `forgetLookWords`)." It is called once, with the import's id, inside `askHold` of the import and in the act's one transaction; the id reaches the looks under `register` and under `follow`. Its three refusals are this act's already, and any undoes the whole act. For a *register's* words nothing is called.

For this to hold, **every look is recorded under an import's id.** But a plan asks the source before there is an import, and nobody could name its looks later. *Add* to `planImport`, `measureRegister` and `lookAtRegister`: "What it asks is the member's own reading and is in no log of looks" (`x2ecqv`). Only the readings of imports are logged. A count is fetched under the kind `register` by the plan's id, which fetch asks and nothing keeps.

*Left open, `intake/fetch`'s:* its attempts keep each address asked, without member or act, and no expunging reaches them; `cutAddress` would, but takes it from everybody who asks there. The contract says so, or fetch offers a way.

**A2. An expunging of words under a hold is told to nobody.** `5qbxm3` has the hold's placer and the administrators told; `rowsRemovedUnderHold` holds "the rows removed by `removeRow`" alone; looks says it leaves telling to "the package whose act it is". Operations and following each have such a feed. *Add* `registerWordsExpungedUnderHold`, of the same form.

**A3. An older file turns the rows back.** (Overruled by item [713](../../../harvest/rulings/713.md): it is not refused but takes its place by its own date; [`rulings-figures.md`](../port/owed/rulings-figures.md).) `RegisterRow.latest` goes by when a row was read, and `importRegister` takes any document. A file of 2024 brought in today would make old amounts "latest", mark newer rows gone and flag citations. *Add* to `ImportRefused` `older_file`: "The document was served, or given to the team, before the file that held rows of that part were last read from." Of one given the true date isn't known, which the screen says. T1 has the same rule for readings that cross.

**A4. A removal stopped midway can't be gone on with.** `row_removed`: "The row was removed, and a mark stands in its place". *Add* to `removeRow`: "Where it was stopped before every file had given way, the row is told to nobody and asking again finishes it, on the ground then given; only then does it answer `row_removed`."

**A5. A "none" that leaves out rows out of use.** `searchRegisters` answers "the rows held that meet it", and `wwwc20` says a no "always says which kind". Rows waiting for a verdict, held from use, or not yet indexed after a copy was put back are passed over in silence. *Add* to `Searched` `unsearched: boolean`: "some rows held of it are out of use now, or not ready, and were not searched".

**A6. What is worked out here is told as the register's change.** `readingRows`: "A difference is what the register did". The old code left neighborhood and district out of a row's digest and kept town and postal code (V7), so a better profile still changes rows. *Decide:* each version keeps by which view its addresses were read; rows read by another view are compared without anything worked out, and what is now known is filled in as no change. This also pays the debt in `OWED.md`. *Add* to `Cell`: "`read` may tell more of an address than `written`, where a later reading of the same row could". *Cost:* a change of address read together with a change of profile isn't seen.

**A7. The mark of a removed row can be found by trying.** `RowRemovedAlready` keeps "what the row was known by, as a digest alone"; a row known by its cells is a name, an amount and a day. `d5kpaf`: "never the content"; `razm7v` has the same worry about an answer. The bar must also survive a copy put back. *Say instead:* "as a digest keyed by a random number of the register's, which no answer, item or log gives, and which leaves in an export for administrators alone". It still lets an administrator try.

**A8. The address of a source document that was cut back or expunged.** `FileOrigin.address` is a `string`, kept with each version. Capture cuts addresses back and expunges documents whose rows stay (`2tmbhk`). *Change* to `string | null`, "`null` once the document it was read from was expunged; as capture tells it now". `slice/case-document`'s `RegisterFile.origin.address` isn't nullable: such a row can't be prepared until that changes too.

**A9. The filter shows in an address.** `ImportReading`: a kept file's name and receipt tell "never the filter", and provenance promises the same. But an answer for one number is served at an address that holds it, and receipt and `SourceFile` state that address to everybody, after the import is expunged too. *Say:* "never the filter; though the address of an answer for one number holds that number, as its rows do".

### B. Words to put right, holding nothing up

1. `RowStanding`, `not_found`: add "or some line of the file could not be read" (item 426 (d)).
2. `ImportReading.doing`: "`waiting` never says for what": else a hidden project's reading of the same part shows (`m3nb22`).
3. `ReadingCut` `source`: add "or the document it is read from was removed, limited or put out of use; `code` is then the record's or capture's". There is no other word for it.
4. `correctRegister`: "goes by what was said when it began, and is cut": only the second stands.
5. `rowsTakenFrom` is used by nobody: capture takes `registersResting`. Take it out, also at `startRegisters` and in `CLAUDE.md`.
6. `RowMatch`: `entityByIdentifier` asks a date, and none is named. Say: the row's day where it has one, else the day it was read; undetermined matches nobody.
7. `STANDING_PAUSED`, "to nobody yet": add, as operations has it, "any member who may take it over sees it" (`zk9t2b`).
8. `underHold` of `removeRow` and of the words: "covered it, or could not be asked".
9. `askForAlert`: a stopped or ended alert stands again as now asked.
10. The canon's authorities for a look (`7senfn`) lack "the bringing in of a public register", which looks has. For the coordinator.

### C. Possibly Bob's

A3 (a member is refused an older file), A5 (a new line under a search) and A7 (what is kept of a removed row). Each has a recommendation and can go on under item 494.

### D. Known faults, and what makes each impossible

- **The log keeps the address after an import is expunged** (`faults-on-main.md` 3): A1, and a test over looks itself.
- **One comma too many and a blank last cell: cells one column off** (the same, 4). Whether lines end in a comma is a fact of the *file*, told once from its headings and first stretch and kept with it. A line that differs is `undetermined`, never shifted; where the stretch doesn't tell, so is every line with a cell too many.
- **Lost, doubled or mistaken rows** (V1, V2, V9 to V12): T2, F3. **False "not found" or "gone"** (V3, V8, V21): F4, T3; a number of no space is asked at each space's address, else the whole file is read. **Told to who shouldn't know** (V13, V14): F2, F1. **Readings that go on after their end** (V16, V17, V20): T1. V7: A6. V18, V23: T4, F9.
- **Reading a file** (V4 to V6, V19): a record is what the parser says, not what isn't blank; encoding is judged by byte, never by stretch; one function cleans every cell, given the row's own town, state and code; one bad file stops no other.
- **An expunged import's filter left behind** (V15): it takes its plans, counts, pieces and items by one list of tables, which a test compares with those declared.

For `slice/publication` and `slice/case-preparation`: the document a kept file's rows came from is capture's `Arrived.from`. They need it where that document is under an order or its giver withdrew (`t5w5rx`, `jp8djv`).

## 6. How it is divided

| | Section | Source, about |
|---|---|---|
| 0 | **Shared:** tables, F1 to F12 as signatures, T1 to T7 as data with `move`, ids, one-spelling functions, `filter` and `cells` | 60 KB |
| 1 | **Reading a file:** opened at an offset, unpacked, decoded, parted, contacts taken out. Pure, in plain Node | 80 KB |
| 2 | **Registers:** listed, named, described, limits, measured, looked at | 45 KB |
| 3 | **A reading:** T1 to T3, matching, filing, index, consumers, rebuild | 110 KB |
| 4 | **Members' acts:** plan, count, import, watching, taking over, following's side | 60 KB |
| 5 | **Rows:** search, versions, a reading's rows, cite, extract, match, slots for others | 55 KB |
| 6 | **What goes for good:** T4, words, forgetter, bars, hold feeds, resting | 35 KB |
| 7 | **Alerts:** T6, T7; and the assisted part, refused in one place | 40 KB |
| 8 | **Joining:** items, `edge/words`, `app/plane`, `CLAUDE.md` | 20 KB |

Order: A settled and read against the whole contract by somebody who didn't write it; 0; 1, 2 and 7 at once; 3; 4, 5 and 6; 8. Section 3 held most of the old faults. **In all about 500 KB of source,** by the ratio of the packages beside it (3.5 to 4.4 times the contract), and perhaps 350 KB of tests. An estimate; nothing was measured.

**To research early:** filing under an intent and finding it again after a stop, and how a forgetter learns of a member's own redacted copy (capture); the look and the fetch of a watched import (following, looks); expunging a live bundle, its history and its looks in one transaction (record, store); names of people as the scheduler may ask them (entities).

**Two packages?** `slice/register-alerts` would be a clean line: 7 KB of contract, no row, no reading, its own tables. *Cost:* some 8 KB of second opening, start and pause item, and `takeOverStanding` and `setStandingEnd` twice. Not recommended; any other line cuts through F3 to F8. If a builder is compacted all the same, take the alerts out first, then section 1 as a foundation.

## 7. Tests worth writing first

1. **T1 walked** in plain Node, every state with every event: an answer to each, a way out of all but done and cut, a line that puts each count back. **T3 walked** likewise, and once through the ops, with feed and source status.
2. **A reading cut at every write** ends with the same rows, counts and files as one never cut.
3. **Two worlds, one with a hidden project's import, reading and alert:** every answer and refusal is equal, but for the evidence itself (F1, F2).
4. **One pair of rows by every way in** (two imports, a sample, a count, a new key), with a key, without, repeated, the amendment alone: F3 answers alike. Two numbers, two files (F4).
5. **A row removed** from one file and from three, stopped after the first, during its next reading, then read by another import and in a copy put back: its words stand nowhere, and it doesn't return.
6. **An import by one number, watched, read twice, expunged** over the real looks: the number is in no look, plan, count, reading or item, though in the rows it brought in (A9), and the looks stay; on the confidential ground under a hold nothing has changed, here or there.
7. **A document out of use after its index was made:** no read gives a cell, and the search says it left something out.
8. **Another view of the profiles over the same bytes:** no row changed, the neighborhood filled in.
9. **Lines with a comma too many or too few,** where lines end in commas and where they don't.
10. **An older document after a newer reading;** two readings of one part that cross.
