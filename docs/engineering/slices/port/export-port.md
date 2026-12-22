# `slice/export`: the port

22 December 2026, branch `claude/s-export`. Every item of the contract is bound. The package type-checks, Biome is clean, and its 63 tests pass (20 in Node, 43 in workerd). One of them takes a real record (the kernel's record, entities, time, money, organisations) whole through the ops and verifies it with those packages' own readings.

## What was done

The layout is in the package's `CLAUDE.md`. In short: `take.ts`, `files.ts`, `manifest.ts` and `log.ts` do the taking, over working tables that go when an export ends; `page.ts` and `verify.ts` are pure and are all a receiver needs; `render*.ts` make the seven renderings. The old module was read for behaviour; no code was lifted, since its form, its sight and its log all changed.

## Tests

- **Kept, by behaviour (23 of the old 35):** the check (5), wholes held in parts (4), tables and pages (6), renderings (3) and their parts (2), the export's content, the log's bound, and the log's exemption from purge.
- **Dropped (12):** the route arms and field declarations (8, old process); sight by viewer (a rendering is the operator's alone); no place named in outward text (packages return codes); CPU and heap measured over 200,000 rows (`56px7a`: no test depends on load); a person fact citing a whole (organisations' concern).
- **Added:** removals and purges during an export, restarts, an upgrade that changes a table's class, sealing, ends, withheld parties and places, and every refusal and finding code. The checker is judged against a copy written by hand, not by the sender's code.
- `ids_exhausted` at a beginning throws: the contract has no code for it, and sixteen random characters do not run out.

## Contract changes

No signature changed. No other package's contract or code uses this one (grepped), so no user needs a notice.

| Item | Change | Reason |
|---|---|---|
| `EXPORT_READINGS` | **new** | Export declares tables whose rows travel (its log), so `readingsUnready` could never be empty without it, and a checker needs it. The composition root registers it with the rest |
| `ExportCounts` | comment: `pages` counts pages of rows and of markers | It was open, and both sides must count alike |
| `takeRendering` | comment: a record the standard has no form for is listed by its id; purchase words are never given | See decisions 6 and 7 |

## Notices

None was open on `r8305x`. No citation is stale. Nothing here waits on Bob's open questions: whether leads travel is their owner's export class.

## Decisions, with tradeoffs

1. **What has left is a tally beside the log, not in it.** The log is three append-only tables (begun, completed, first rendered in a format). A row there for every page would change the log's own pages as they are taken, and no page of it could be asked for again. *Cost:* the tally does not travel, so a copy's log tells of an unfinished export only that it began.
2. **An export's own completion is left out of its own pages,** since it is written after them. Otherwise the last page of that table could never be answered again after completion.
3. **A page asked again unchanged is not counted twice as having left; a changed one is counted whole.** The count can be too high, never too low.
4. **Working rows are cleared when an export begins or the package starts,** not at the moment one ends: export has no hold on the scheduler. Until then an ended export's digests and row keys stay in the head, and nothing answers them.
5. **A table whose class or key changed in an upgrade is taken again;** one whose rows no longer travel is forgotten, and its files told as removed at the next manifest asked for.
6. **Nothing is made into what it is not.** Only actual money paid or collected (or of no stated stage) is a FollowTheMoney payment, and only a contract's money is an open contracting release: the old code made both of every fact. A line that is no membership is not in Popolo. Each record left out is listed by id in the extension field (`notInStandard`). The fiscal data package holds every fact. *Cost:* the first two hold less than the old ones did.
7. **What was bought, in a document's words, is never rendered** (`purchase_in_words` in the extension field), since it may hold an address. A party known only by an identifier is withheld as `party_in_words`.
8. **Fields a standard requires and the record does not hold are left out** (an undated event's `time`, a contract's `awardID`), as `wj58gn` says. *Cost:* a strict validator may refuse the file. A day is given as a day, never as its midnight.
9. **A person's facts and an office's organisation are found by reading those lists through once for each part that holds people,** since the dimension lists them by their own ids only. *Cost:* time grows with parts times lines. A read by a set of entities in `substrate/organisations` would end it.
10. **`makeManifest` fingerprints in one call.** The hash runs at about 20 MB a second here, so about 1 s for 100,000 files and 10 s for a million (estimated from the hash alone). Splitting it needs a new answer in the contract.
11. **Positions carry a digest of the list they belong to.** It finds a wrong position; it is not a secret.
12. **A history is checked within its scope,** so the same item name in two scopes is two items.
13. **A file the manifest calls absent is a remark,** even where a listing states its parts.

## Limits the canon does not state

For the coordinator (`RULES.md` 4), beyond those in `export.md`: decisions 6 and 7. Only the holder of the root of trust meets them.

## Questions (technical, for the coordinator)

- **Which versions of the standards** (`wj58gn`)? FollowTheMoney was checked against its published 3.8.5 schemas. The sites of the other four could not be reached from here (`specs.frictionlessdata.io`, `www.ocel-standard.org`, `standard.open-contracting.org` are outside the session's network; Popolo's was not tried). The event log was compared with pm4py's reader and writer, and the fiscal data package with the profile in the `datapackage` npm package, which has the older `model` form. *Recommend* checking the three against their specifications before a team relies on them, the fiscal one first: it is labelled `1.0` as the old code had it, and may be an earlier draft's shape. Each is one constant in `render.ts` and one block in `render-others.ts`.

## Left to others

- **The composition root:** `nameExporter`, both file stores, every package's readings with `EXPORT_READINGS` among them, and its own test that `readingsUnready` is empty.
- **The `tool/` program that takes an export** (item 315): the order of its calls is that of `Holder` in `test/workers/support.ts`.

## Fixes

After the blind verification (`export-verify.md`), 22 December 2026: 12 fixed, none rejected. The package type-checks, Biome is clean and its tests pass. Each has a test that would have caught it, save V12, which is a type and comments.

| Id | Outcome | Why, and what was done |
|---|---|---|
| V1 | fixed | A file told as removed and named again is reset to be taken from its start. That bytes of it once left stays known, so a second removal is told again even where the holder had not destroyed them |
| V2 | fixed | `takeFile` reads the removals in the transaction that hands the bytes over, and answers only a file named by a page that stands: not replaced, of a table that lost no row since, still travelling under the class and key it was taken under. Otherwise `file_unnamed`, or `changed_since` once completed |
| V3 | fixed | A page entry's `unread` is held against what the checker's own reading could not read: `counts_differ`, at the page, `item` being `unread` |
| V4 | fixed in part, the rest stated | New finding `row_misplaced`: rows run in the order of the stated key, and an identical neighbour is a repeat. A row whose key moves while its table is taken is carried under two different keys, or not at all, and no copy can show it: `beginExport` now says so. Different rows under one key are let pass, since the store does not hold a mutable table's declared key unique |
| V5 | fixed, with a question | A title holding a digit (of any script) is withheld as `title_in_words`, in both renderings of people. One place: `titleOf` in `src/render-people.ts` |
| V6 | fixed | The part that lists the file again is found where parts are read, so `index` is that part's number |
| V7 | fixed | New finding `file_stray`, given only where every page and row was read |
| V8 | fixed | `exportProgress` lists each format rendered, `removed` once any row that travels is expunged or purged, until its first part is taken again. It does not say whether that row was rendered, so a rendering may be told to be destroyed needlessly, never the reverse |
| V9 | fixed | `exportProgress` lists as `uncarried` each table of which pages were taken and whose rows travel no longer |
| V10 | fixed | What a position holds is judged after its digest, in `takeRendering`, `exportLog` and `exportFiles`; one the dimension refuses is `position_unknown` too |
| V11 | fixed | The cases named are tested |
| V12 | fixed | `randomness` is gone from `ExportStart`; the long comments are wrapped |

### Contract changes

No other package's contract or code uses any of these (grepped over `packages/*/*/contract.ts` and `src/`), so none has a user to notify.

| Item | Change | Reason |
|---|---|---|
| `ExportStart` | `randomness` removed | V12 |
| `CheckCode` | `RowMisplaced`, `FileStray` added | V4, V7 |
| `RenderingWithheld` | `title_in_words` added | V5 |
| `exportProgress` | answers `uncarried` and `renderings` too | V9, V8 |
| `takeFile`, `FileUnnamed`, `exportFiles`, `beginExport`, `CountsDiffer`, `verifyExport`, `takeRendering` | comments only: the promises above | V1 to V5, V7, V8 |

One new working table, `rendered` (never exported, cleared as the others are).

### Question for the coordinator

**A line's title in a rendering** (V5; `wj58gn`, `vkn739`). A title is a document's own words. Withholding only those with a digit stops the usual address or phone number and keeps "Harbor Master" and "sister", which `7bexns` needs to say how people are related. It misses an address written without a digit ("Twelve Elm Row"), and loses harmless titles such as "Ward 3 councilmember". The alternative is to withhold every title. *Recommend* keeping the digit rule.
