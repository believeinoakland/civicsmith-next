# Names of packages/ui/ai/src/adjusted.ts (on claude/sm-b36-picks); its comments are the full text
- `LineAt`, `MemberPick`: as in paper.md §3.
- `PickedFrom = { lines: LineAt[] } & Pick<AnswerSearched, answers|notAnswered|isOpenUntold|parts|with|replaced|first|differ|twoAmounts|heads|counted>`
- `pickedFrom(named: readonly AnswerSentence[], searched: AnswerSearched): PickedFrom`. `named` = `namedAlone(sentences, notes)`; places in `searched` must go by the same order (raw with raw, or both after `asRead`).
- `picked(picks, pick)`, `unpicked(picks, pick)`: `readonly MemberPick[]`. leave_out and put_in of one line replace each other; same and differ of the same lines too; any `only` replaces any other. The way back is always `unpicked(picks, thePick)`.
- `adjusted(from, picks): Adjusted`:
  - `lines[]: { stands: "as_it_came"|"left_out"|"gone"|"put_in"; byMember: boolean; goneWith: number|null }`. `goneWith`: the left-out line in whose fold a `gone` one stands. `left_out` with `byMember: false` = by `only`.
  - `answers: "all"|"some"|"none"|"untold"|"nothing_left"|null` ("none": it came so; not "You left out every sentence").
  - `open: { asked, byMember }[]`, `answered: (string|null)[]`
  - `saidOfDiffer: ("same"|null)[]`; `saidOfTwo: ("same"|"differ"|"gone"|null)[]` ("gone": one of the two amounts has no line left: no dot, no sentence)
  - `isCounted: boolean`

For builder B
1. A pick "same"/"differ" names ALL lines of the group of `differ`, or of both lists of the pair (`two.flat()`), in any order. Fewer do nothing.
2. `put_in` works only on a line in `first`.
3. A replaced line goes with ANY line of its `by` that is left out (the contract: never shown without all of `by`), not with the last one; and a line that goes along takes along what was only to be read with it. `goneWith` is always a line that was left out itself.
4. Without a pick show what came, never `adjusted(from, [])`.
5. `asRead` must map `parts[].lines`, `twoAmounts`, `heads[].at`, `replaced`, `counted.at` by `now` too, or the picks fall on wrong lines. searched.ts is piece 2's: look what it maps when it is merged.
6. In an older answer without `parts`, `open` comes from `notAnswered` and `isOpenUntold`, and `answered` does nothing.
