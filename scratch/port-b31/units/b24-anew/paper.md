# "Anew" (`nfaek133w`): a day found missing stays missing until the paper says otherwise
Read from the code of claude/br-undo (/home/user/sm-b24-anew) with b24-gone/paper-read.md; nothing was run or changed. Paths are under `packages/`. AD = `slice/action-dates`, PL = `slice/plans`.
## 1. What is so now
- `isUnfound` (AD `src/stands.ts:39`) asks the slot at each read and keeps nothing. Only `false` counts. `false` needs a text read whole, by no machine (`app/plane/src/in-text.ts:36-61`, `:252`). Who goes by it: AD by `Eyes.unfound` (`src/eyes.ts:99`) alone; PL by `isDateUnfound` (`src/option-dates.ts:32`, used at `:66`, `checks.ts:31`, `items.ts:178`).
- `false` turns to `null`, each looked up:
  | Cause | Where |
  |---|---|
  | A scan takes the paper out of use | `passageParts` is refused (`intake/text/src/gate.ts:53`), so `isWhole` is false |
  | **A picture in the file is read, anywhere in it** | `showsRead` (`in-text.ts:24`): of a passage without a page, any picture read counts. Unread, one that stands elsewhere, or nobody knows where, didn't count (`missing.ts:405-409`) |
  | The whole is read again by later readers that mark more as undetermined | `RereadWhat` `whole` |
- **The notice's first cause is narrower than it says.** A page with the file's own words can't be given to a machine: `page_not_a_picture` (`intake/acquisition/src/planning.ts:113`, `intake/text/src/landing.ts:285`). A page that a machine had read was never `false`. What a member can ask for is the second row: "read the pictures". In a PDF an unread picture makes its page `null` already (`missing.ts:403`); I didn't follow rectangles of a page to the end.
## 2. Something smaller? No
| Tried | Why not |
|---|---|
| The earlier text in `intake/text` | Gone: `dropText` takes its units (`clearing.ts:39`). `PAGE_PAST` has who read a page, its count of characters and a digest, no words (`tables.ts:102`). Under a scan hold the text stands in the tables, but giving it breaks that package's rule, and altered bytes clear it |
| The held file read anew | By a reader, awaited; no read here may wait, and a file under a hold isn't to be opened |
| Counting only pictures that stand at the passage (`showsRead`) | Mends the second cause alone, and a picture whose place nobody knows would count as absent. The scan, which comes each week unasked, stays |
| A dated fact of `substrate/time` (`day_in_text`) | There only where somebody asked for that date |
| Keeping both answers | Needless: "there" and "can't be told" have the same effect |

**So one mark is kept: "the last plain answer was that the day isn't there". A row is there, or it isn't.**
## 3. The rule
In the branch of `"cites" in basis`, on top of "gone" (its `date` as it is):
```ts
const given = state.days?.(state.given.whole(), basis.cites, date) ?? null;
if (given !== null) return !given;              // what the paper says now goes first
return wasMissing() || !bundleHeld(state.given.record, basis.cites.document);   // gone's rule, kept
```
`wasMissing` is a function, asked only after `null`. So: a reading that finds the day takes effect at once, with no write, and the date reads "overdue" and is told; a hold or a worse reading changes nothing; a paper that is gone reads as "gone" has it, mark or none. By an event: untouched.
## 4. What is kept, and who writes it
**AD:** table `day_missing (clock PRIMARY KEY, action)`, `mutable`, `exported`, bundle `action`. A date's basis never changes, so its key names the passage and the day. No day, place or word is in it.
**PL:** table `day_missing (plan, passage, PRIMARY KEY (plan, passage))`, the same class, bundle `plan`; `passage` is `canonicalJson({cites, date})`. An option's date keeps its key while its basis may change (`options.ts:203`), so the key would be wrong. Written again with the same passage and day, it finds the mark (as `askDueInText`). One table in AD for both wouldn't do: a purge of a plan or an action must take its own, and a row keyed by a passage is nobody's.

| Written | How |
|---|---|
| As a date is stated | in `stateIn`, after the row of `CLOCK` (`write.ts:162`), in the same commit: all three ways in (`dates.ts:37`, `letters.ts:30`, `proposals.ts:448`). PL: in `putOption` (`options.ts:212`), after the version |
| As one is settled as met | in `settleIn`: "met late" rests on it too (`stands.ts` `READS`) |
| Once a day | AD's consumer, a round over the open dates with a passage, of actions that go on. PL's own round (`consumer.ts:202`), of every plan not closed with an option that cites a passage (`roundFrom`, `:180`, takes these in) |

- Each write: `false` puts the row, `true` takes it off, `null` leaves it; `null` of a paper that is gone takes it off. It writes only what differs.
- **AD's round:** at most 50 dates a firing (`BATCH`), by `clock`; the place (`days from`) and the end (`days asked`) stand in `KEPT`, as PL's do. Marks and place go in one commit, so one stopped midway goes on from there, and asked twice writes nothing twice. It runs before `passing`, so that nothing is told of a date whose mark is a minute late. `due` is now while a round is under way or none ever ended; else a day after the last end; `null` with no such date. `due` and `wake` ask only SQL, never a passage, since every arming asks them.
- **Order with a new reading or correction:** none matters. A read asks the paper first. A mark out of date (paper: "there", row still held) is looked at only after `null`. If "there" comes and goes between two rounds, the older "missing" governs until asked again: silence, and no false lateness. I found no act by which a member corrects a text. A file that gives way to a copy: the cited one is asked as today.
- **What stays open:** a date stated before its paper was read, where "missing" came and went between two rounds. To close it, follow `readingsAfter` (a new dependency on `intake/text`). Not drawn: a place is cited from a text that was read, so the answer is nearly always there at stating.
- **Cost:** one reading of a passage a day for each open date that cites one; an act asks what its own answer asks anyway. Cheaper, if that weighs: keep the reading's id and ask only after another. Also a new dependency.
## 5. Older rows, migration
Two new tables, each at step 1; no `ALTER`, no data moved. An older date reads as today until the first round, due at the first firing after the release: that is the backfill, 50 a firing. One that had already turned to "can't be told" before then gets no mark and stays "overdue": nothing tells any more that it was once missing. The same of dates settled before, and of those of ended actions.
## 6. What takes it away, copies, sight
- **Expunging the paper:** AD and PL aren't called then. "Gone" answers the same at once, and the round takes the row off within a day. The row names a date, not the paper; that the paper "lacked the day" is all it says. Time and obligations take theirs in the act (`time/src/expunged.ts:171`, `obligations/src/expunged.ts:283`).
- **Purge:** by the bundle, with its action or plan. **Removal by name** (`expungeFromAction`, and PL's) takes words alone; the date stays, so its mark does.
- **Complete copy and restore:** it travels; made again from a worse text it would be lost. `ACTION_DATES_READINGS` and `PLANS_READINGS` take it in by themselves (`SAYS_NOTHING`). The places in `KEPT` don't travel, so a copy put back asks all once.
- **Hidden papers:** the mark reaches a call only through `isUnfound`, as the fresh answer does, so `dueSeen` and `counted` give no day to who may not see the paper. Today the day *appears* to them as a scan holds it; that ends. `datesResting`: the date itself is counted there already.
## 7. Contract texts (on top of "gone")
- AD `:39`, rule at the head. Was: "is asked at each read and kept nowhere." Becomes: "is asked at each read. **Of the passage, that it was last found not to give the day is kept, and goes for as long as the paper is held and it can't be told, as while a scan holds the file or a later reading tells less; a reading that gives the day ends it at once.**" And "Where that can't be told of a paper still held, **and never was**, nothing changes."
- AD `isDateUnfound` gains a last argument, `was?: () => boolean`: "`was`, whether the package above keeps that it was last found missing, asked only where it can't be told now." New: `dayInPassage: (dates, basis) => boolean | null | "gone"`: "whether the passage that a basis cites gives its day, as `DayGiven` answers, for a package above that keeps it; `gone` where the record holds the paper no more, and `null` too of a basis that cites none."
- AD consumer (`:338`): "It asks once a day of each open date whether its passage gives the day, and keeps that it doesn't." "Ever more seldom" stays true of the looks for what passed. About 700 bytes; 84,168 now.
- PL: **no byte.** Nothing in its contract says that the day is kept nowhere, and `date_passed` (`:1096`) stays true. 99,544 with "gone".
- `AD/CLAUDE.md` (the paragraph of the day): "nothing is kept of what a passage gave" becomes "that a passage gave a day is kept nowhere; that it didn't, in `day_missing`, without the day or the words". Facts tables of both `state.ts`, and the table at the head of PL's `consumer.ts`, a row each. No words on a screen change. C of "gone" ("they don't give it, as they were read") stays true.
## 8. Cases
- **1.** AD: `false` at stating, then `null` (held), past the day: `undetermined`, marked, no item, no `date_passed`, in the file as today. The row was written with no consumer run between.
- **2.** Then `true`: `overdue` at once, told once. Then `null`: `overdue` still, after a round. **3.** `null` at stating, `false` for one round, then `null`: `undetermined`.
- **4.** Never anything but `null`: `overdue` (item 1386 as it is). **5.** Met after its day, `false` as it was settled, then `null`: `met`, never `met_late`.
- **6.** More than 50 dates, the work stopped after the first 50: the next firing goes on; with no date citing a passage no wake is asked for.
- **7.** Who may not see the paper: the whole `ClockShown` the same before and under the hold. **8.** Gone after a mark: as "gone" has it, and after a round no row. Purge of the action: no row.
- **9.** PL: check `undetermined` and the reminder without its day under `null`; the option written again with the same passage keeps it, with another day it doesn't; a copy put back reads the same.
- **10.** `app/plane`, with the true reader: a document without pages, passage without the day, a picture elsewhere then read: `false`, then `null`.
**Becomes untrue:** AD `day-unfound.cases.ts`, first case, "Read anew, the text may give it, or take it away again": `null` after `false` no longer tells. It becomes `null`: not told; `true`: told; `false`: not; `true`: the same item. PL's old cases go from `null` to `false` only, and stand. I looked for suites that list tables by name only in part; `slice/export` and `slice/restore` are to be looked at as it is built.
## 9. Where it meets the others
- **gone** (same lines of `stands.ts`, `option-dates.ts`, the rule at the head): build on its commit; `isByUnfound` gains `rows`, which its `counted` has.
- **Unit 7** (`sm-b24-places`): `stateIn` refuses a place outside the paper before the row is written, mine writes after it; `bound.ts` and the contract touch nearby lines only.
- **Unit 3** (`sm-b24-leads`): nothing in PL yet. The mark on `OptionDate` needs some of PL's 456 bytes left; this takes none.
## 10. The same hole elsewhere? No
| Where | Finding |
|---|---|
| `substrate/time/src/dated-facts.ts:304` | `null` never overwrites; read at `handle.ts:146`, `team-time.ts:57` from the kept row |
| `substrate/obligations/src/behind.ts:162-165` | `null` keeps the version before, for the same day and place; reads go by the row (`occurrences.ts:812`, `held.ts:135`) |
| `substrate/calendar/src/observed.ts:123`, `:429`, `progressions.ts:409`, `lateness.ts:110` | By the event, so as time; none asks a passage |
Both keep an answer that is asked only as something is entered. The other way round (never told at first, found missing later) they don't see; that is another matter, and no notice was raised.
## 11. Left out, and why
Any word to the member that the finding is an older one: the sentence says "as they were read". An event's day: kept in time. Bytes that changed: the mark stays, though it was read from bytes that may have been others; it claims nothing of an office, and the next plain answer ends it.
**Size:** AD some 130 lines, PL some 60, cases some 190.
