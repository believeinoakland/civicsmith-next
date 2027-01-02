# paper.md of "anew" (`nfaek133w`), read blind. The paper as drawn is NOT to be built. READY TO BUILD: the smaller mend below
Read from the code of /home/user/sm-b24-anew (0595224928) and of "gone" as built (/home/user/sm-b24-gone, 85c7ca8886). Nothing was run or changed. Paths are under `packages/`. AD = `slice/action-dates`, PL = `slice/plans`. **This governs over paper.md; build from this alone.** Stand on the commit of "gone" (2c709b9d12), since the same lines change.

**The mend: the answer is asked once more, as the date is stated, and "it isn't there" is kept with the date: a column on `clock`, a field in the option's own JSON.** No table, no round, nothing in `KEPT`, nothing taken off. This is what `substrate/obligations` (`due_in_text`) and `substrate/time` (`day_in_text`) do: they ask as something is entered. Size: AD about 20 lines, PL about 8, cases about 90 (the paper: 130, 60 and 190).

## Build it so

**A. AD `src/tables.ts`, `CLOCK`.** In its `more`, beside `key`:
```ts
migrations: [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN day_missing INTEGER`] }],
```
Comment over it, one clause: "`day_missing` is 1 where the passage it cites was found, as the date was stated, not to give its day, and `NULL` for every other". `DEED` shows the form.

**B. AD `src/stands.ts:40`.** Take the asking out of `isUnfound`, so that stating asks the same thing:
```ts
/** Whether the passage that a basis cites gives its day, as its text is read now, whoever may see it; `null` where that
 *  can't be told, and for a basis that cites none. */
export function givenIn(state: State, basis: C.ClockBasis): boolean | null {
  if (!("cites" in basis)) return null;
  const at = basis.basis === "rule" ? basis.anchor.at : basis.date;
  const date = typeof at === "string" ? ({ value: at, precision: "second", zone: "UTC" } as const) : at;
  return state.days?.(state.given.whole(), basis.cites, date) ?? null;
}
export function isUnfound(state: State, ctx: CallContext, basis: C.ClockBasis, was = false): boolean {
  if ("cites" in basis) {
    const given = givenIn(state, basis);
    // What the text says now goes first. What nobody can look up any more is held against nobody.
    return given === false || (given === null && (was || !bundleHeld(state.given.record, basis.cites.document)));
  }
  // by an event: as it is
```
Comment of `isUnfound`: add "`was`: whether the passage was found not to give it as the date was stated, which holds where it can't be told now."

**C. AD `src/write.ts`, `stateIn`,** in the row appended to `CLOCK`: `day_missing: givenIn(state, basis) === false ? 1 : null`. This is the one place where a row of `clock` is written, so all three ways in have it (`dates.ts:37`, `letters.ts:30`, `proposals.ts:448`). `settleIn` isn't touched: "met late" reads the same column through `unfound`.

**D. AD `src/held.ts`:** `HeldClock` gains `readonly dayMissing: boolean`, and `heldClock` gives `dayMissing: Number(row.day_missing) === 1` (`NULL` gives 0). **`src/eyes.ts:99`:** `unfound({ clock, basis, dayMissing })` passes it as the last argument. Every reader of AD goes through that line; none other changes.

**E. AD `contract.ts` and `src/bound.ts:16`.** `isDateUnfound` gains a last argument, `was?: boolean`, handed on. Its text gains, before "A passage is judged whether": "`was`: whether the package above keeps that the passage was found not to give it, which holds where that can't be told now." **No `dayInPassage`, no `"gone"` answer, no function as an argument.**
The rule at the head (`:39-43` of "gone"): "is asked at each read and kept nowhere." becomes "is asked at each read; and that a cited passage didn't give it as the date was stated is kept with the date." Its last sentence becomes: "Where that can't be told now of a paper still held, as while a scan holds the file, a date goes by what was kept; where nothing was, nothing changes."

**F. PL.** `src/rows.ts:149`, `DateHeld`: `readonly dayMissing?: true`, with the comment "`dayMissing`: the passage its basis cites was found, as that was written, not to give its day". `src/options.ts`, in `held` (`:194-206`), which then takes `eyes` from its `Door` too:
- `basis === null` (the form sends that for every date left as it is, `ui/matter/src/plan-dates.ts:46`): carry it, `...(was?.dayMissing === true && { dayMissing: true })`.
- a basis given: `...(citedBy(basis.basis) !== null && isDateUnfound(eyes.state.given.dates, eyes.ctx, basis.basis) && { dayMissing: true })`. `citedBy` is of `option-dates.ts`; it must be asked, since by an event `isDateUnfound` may be true too, and nothing is kept of that. `options.ts:13` imports from there already.

`src/option-dates.ts:32`, `isByUnfound`: takes `{ basis, dayMissing }` and passes `dayMissing === true`. Its three users stay as they are. No byte of PL's contract.

**G. Told elsewhere.** `AD/CLAUDE.md:54`: "nothing is kept of what a passage gave, since that was read out of the paper and goes with it" becomes "that a passage gave a day is kept nowhere, since that was read out of the paper and goes with it; that it didn't, as the date was stated, is the column `day_missing`, by which a date goes while a paper still held can't be read." The facts table at the head of `src/state.ts:14`: "…, by the text now, else by `day_missing` of `clock`". A page under docs/engineering/slices/port/owed/: `isDateUnfound` -> none. No words of a screen change: "they don't give it, as they were read" is true of it.

**H. Cases.** New small files, one each; write beside each assertion the line that gives its value.
- AD `day-anew`: (1) two dates of 24 December on one action, one of a paper that answers `false` as it is stated, one of a paper that answers `null`. Then **both answer `null` before the day comes**. After the day: the first `undetermined` with its mark, not in `passings`, no item; the second `overdue` and told (item 1386 as it is). Then the first paper answers `true`: after the next look of the clock the date is `overdue` and told. Work out that look from `lookAt` (`consumer.ts:123`) before you choose how long to pass. (2) One who may not see the paper: the whole `ClockShown` is the same under `false` and under the later `null`. (3) Met two days after its day, then `null`: `met`, not `met_late`.
- PL `day-anew`: written under `false`, then `null`, then past the day: the check `undetermined`, the reminder without a day. Written again with `basis: null`: the same. Written again with a day of its own under `null`: `holds`.
- **Old case made untrue:** AD `day-unfound.cases.ts:95-103` sets `null` after `false` and waits for "overdue". Make that first `gives.set(missing, null)` a `true`; all that follows holds, and its comment too. PL's `day-unfound` and both `day-gone` go from `null` to `false`, or to "gone", and stand.
- **Out:** the paper's cases 3, 6, 8 (the row) and 10.
- To run: AD and PL whole, by the last reader, with those of "gone".

## My own list from the code, made before the paper
**Ways from `false` to `null` while the paper is held** (`app/plane/src/in-text.ts`):
1. A scan's finding or warning, encryption or altered bytes: `passageParts` refuses, `isWhole` is false (`intake/text/src/gate.ts:53`). It comes unasked.
2. A picture is read, for a passage without a page, wherever it stands (`showsRead`, `:24-33`).
3. The whole is read anew, and less of it counts as read (`read` isn't `whole`), or the place is no longer in it.
4. A new release, or other words of the place's language: a matcher finds a doubtful date, or a word of time, where it found none (`:252-274`).

The paper has 1 to 3. **Its correction of the notice is right:** a page with the file's own words can't be given to a machine (`intake/acquisition/src/planning.ts:113`), so "read again by a machine" is narrower than the notice, and b24-gone/paper-read.md, say. Put that in pr.md.

**What each then says,** once the day is past: `READS` gives `possibly_overdue`, then `overdue`, or `met_late` for one met after it; the consumer writes `date_passed` for good; everybody on the action gets the item; the escalation's `passed` and the letters' date blanks take the day; a plan's check says "A date that this option hangs on has passed."; its reminder gets its day back; who may not see the paper suddenly reads a day. All of it goes through `isUnfound`, so one mend there serves all.

## 1. Size: what was weighed
| Tried | Verdict |
|---|---|
| (a) written only where the passing is told, or by the clock's daily look | **No, alone.** READS asks only once the first day is past. A weekly scan that comes before the day makes the first answer ever asked `null`, and everybody is told "overdue" of a day that the page had shown as not found |
| (b) `null` of a paper that has a reading counts as undetermined, nothing kept | **No.** It hushes every date of every paper under a scanner's false alarm, those whose day the paper plainly gave too. The member would read "they don't give it", which is then untrue. It hushes a lateness that the record shows |
| (c) the plan with no table of its own | **Yes**, and with no call to write one: the field is in the JSON that the option's writing makes anyway |
| The paper's two tables and two rounds | **No.** They buy only the gap named next, at a reading of every passage cited each day for ever, and that gap stays open in them as well, between two rounds |
| **Kept as it is stated** | **Chosen.** A write that happens anyway; asked always before anything can be told; the basis never changes, so the answer is of the right passage and day for good |

**The gap, for pr.md as a tradeoff.** "Overdue" can still be told of a day that the paper lacks where the text could not tell as the date was stated, a later reading told that the day isn't there, and after that it can't be told again. All three are needed, on top of a day wrongly entered. It is rare because a member chooses the passage from what a search of the text found (`ui/action/src/choosing.ts:382`), so the text was read by then. It can come about by a program that reads better and then a scan; a date stated in the minutes while a long document is still being read; or a date put on the action's clock by hand from a plan's option while the paper is held by a scan. In those the page may have said meanwhile that the day wasn't found. Accepted: closing it wants a daily round, or a feed of readings, and neither closes it wholly.
**The other side:** where a day was missing as stated, a later reading finds it, and then it can't be told, the date reads "undetermined" until it can. That is a hush, for as long as the hold lasts, and never untrue of an office. An item already told goes meanwhile and comes back, the same one.

## 2. The points that the paper leaves at its end
It doesn't number them; these are the five I find open (§4, §5, §11).
| Point | Decided |
|---|---|
| "Missing" that came and went between two rounds; follow `readingsAfter`? | No. The gap above, stated and accepted. No new dependency on `intake/text`, no notice |
| Tell the member that the finding is an older one? | No. "As they were read" says it |
| An event's day | Kept in `substrate/time` already. Untouched |
| Bytes that changed | The mark stays. It claims nothing of an office, and the next plain answer goes before it |
| Older rows | They read `NULL`, and go as today. Nobody has any; nothing is filled in afterwards |

## 3. Cost and what may go wrong
- **Reads:** one reading of the passage as a date is stated, inside the transaction; the answer to that act reads it again anyway. None more at a look, a wake or an arming. The paper's round: one for each open date each day.
- **A stop midway:** there is nothing to stop. The column is in the row of the date, in the same commit.
- **A race with a correction:** none. A date's basis never changes; a member corrects by stating another, which is asked for itself. An option's date given another basis is asked anew.
- **Restore and complete copy:** no new table, so no list of tables changes. The column travels with `clock`, the field with `option_version`; in a copy of before it is `NULL`.
- **Purge:** goes with the row, by the action or the plan.
- **Litigation hold:** nothing is ever removed by this, so the question falls away. The paper's round would have deleted rows without asking about a hold; weighed against it.
- **Expunging the cited paper:** "gone" answers from that moment, so the column changes nothing for anybody. It stays in the row. See 4.

## 4. Is it words of the paper?
No. The row has held the document, the place and the day all along, and the day is the member's. What is added says that this day is *not* there; no word can be had from it. So `d5kpaf` is kept, and `clock`, which is only added to, needn't be rewritten. (`substrate/obligations` empties its own on an expunging because it rewrites that row in any case.) State it in pr.md as a ruling, with its tradeoff: after an expunging the complete copy still tells that the day wasn't in it.
**Who learns of it** is who learns it today: it comes out only through `isUnfound`, and `dueSeen` (`stands.ts`) and `counted` (PL) give no day and no mark to who may not see the paper. Under a hold the day no longer appears to them, which it does today.

## 5. What goes out, as more than was asked
Both tables; AD's round and PL's; both places in `KEPT`; `dayInPassage` and its `"gone"`; the write in `settleIn`; the order of a round before `passing`; cases 3, 6, 8 (the row), 10.

## For pr.md
- Rulings: the mend, its gap and its hush (1); what is kept isn't words of the paper (4); what the text says now always goes first.
- Canon text for Arch: `s9p9w3`, last paragraph. "Of a date of an action or of a plan's option it isn't kept, but asked anew each time the date is read." becomes untrue. In its place: "**Of a date of an action or of a plan's option it is asked anew each time the date is read; that the passage didn't give the day as the date was stated is kept with it, and holds while the paper is held and it can't be told.**" Hold it against the canon as it then stands, since "gone" asks for a sentence right after it.
- "gone" says in its pr.md, ruling 3, "Nothing is kept of what a passage gave", and in ruling 4 that a day found missing can read "overdue" again. With this in, 3 stays true of a day that *was* given, and 4 becomes: only in the gap above. For whoever makes the joint description.
- **Meets unit 7** (`sm-b24-places`): it refuses in `stateIn` right after `judgeStating` and changes imports of `write.ts` and lines beside `bound.ts:16`; merge by hand, no conflict of sense. **Unit 3** (`sm-b24-leads`) has nothing in AD or PL yet; its mark on `OptionDate` is to ask `isByUnfound`, and then has this by itself.

## The paper's findings held against the code
Right: one place to mend in AD; `null` never overwrites in time and obligations, so no like hole there; the earlier text is gone from `intake/text`; no act by which a member corrects a text; a picture read anywhere counts. Not followed to the end, by the paper or by me: rectangles of a PDF page with pictures. Nothing here rests on it.
