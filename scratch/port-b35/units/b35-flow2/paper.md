# Piece 2, "The answer's words": on paper
2 January 2027, a worker of Port B #35. Governed by `ai-flow.md` at origin/claude/arch48-flow2 (§§1 to 7, item 1433). Code read: origin/claude/arch48-ai (d9c97763c9; "A") and claude/sm-b35-s (43f1b0c2e1; "S"). Nothing built or run, no AI asked. Item 1426 has no page yet on any branch searched. Lines are A's. Examples are invented.

**In short.** (a) "This held before", as the AI's word, by one new list inside `with`. (b) "Two amounts stand here for this", by the program alone. (c) Beyond four lines beneath one, the rest folds. (d) Two headings by number, by the program over the lines that stand at the end, so 4b's joining doesn't touch the type. (e) A member who sees only part of what was read keeps what each line is: today they don't, and an old figure then reads as one that holds.
## 1. What 1426 becomes, between S and A
A holds eaebd1144; S and A merge without a conflict in text (`git merge-tree`; types not checked). S's own later changes there: `readings.ts` (a withdrawn edition), `conversation.ts` (the web line), and words of other screens. Neither touches piece 2.

| Package | In S | In A, which piece 2 goes on |
|---|---|---|
| found/ai-jobs | `VERSION` "4"; `apart?` | "6"; `apart` gone; new `parts`, `with`, `differBy`, `namedAtFirst`, `isOpenUntold`; new `named-lines.ts` (reads and mends the reply), `differ-by.ts` (proves two amounts or days) |
| slice/answer-check | `apart?` | `with?`, `first?`, `differBy?`, `isOpenUntold?`; `isCutByProgram?`; `placeOfLines` |
| ui/ai `searched.ts` | set-apart block last | `asRead` (order), `papersShown` (beneath, 8 then fold), `saidWithNext`, `differsFrom` |
| edge/words | "Set apart by the AI, as replaced or repeated ..." | that sentence gone; "Read this with it:", "Read sentence {number} with this.", the AI's word where unproved, "The AI found ..." |

**So between S and A a replaced line lost its only label.** In S it stood under "replaced or repeated"; in A it stands under "Read this with it:". (a) gives it back, for replaced lines alone.
## 2. Rulings (technical, for Bob to overturn)
1. **That a line was replaced is told as the AI's word: "The AI says that this held before:".** The page has "This held before" bare. No code can prove that one line replaces *all* of another, and the bare form is Civicsmith's word (ai-flow §6, second row). *Tradeoff:* four words more.
2. **The mark only ever weakens.** It falls, and "Read this with it:" stands, where the line also answers a part; where it or its group is in `differ` (the line is then in a part, so the same rule); where the line that replaces it is a question in its paper; where its paper's known day is later than that of every line said to replace it, each place counted. *Tradeoff:* a true mark is lost where a later paper repeats an old term. Falling isn't told and sends nothing back (`24z7dk`).
   *Not done:* dropping it where the new line names a day still to come. A deadline put off always does, and it is the commonest case. Rule 6 tells the AI that both answer then.
3. **A replaced line stands first beneath the line that replaces it,** before headings and conditions, even where an earlier line needs it too; that one says "Read sentence 2 with this." So it is never in the fold of ruling 6 behind other lines.
4. **Nobody is shown a replaced line without what replaces it.** Where the last line that replaces it goes (our check, a limited paper, an expunged one), the old one goes with it, under the `withheld` that is told anyway. *Tradeoff:* a member loses a line that they may see; its paper is open to them all the same. To say "replaced by something you can't see" would tell of the hidden paper (`8vc2p7`).
5. **Whoever may see less than the run read keeps `with` and `first` among the lines left.** Today both go (`without.ts:131`, `expunging.ts:203`): an old figure, and one "named at first", then stand as plain answers. Both only speak of lines that the member sees. *Tradeoff:* the contract's "the notes alone" changes. `heads`, `twoAmounts`, `differ` still go: a number may come from a hidden paper's title.
6. **Four lines beneath one, then a fold with their number.** Lines told by place ("Read sentence 2 with this.") aren't counted.
7. **"Two amounts stand here for this" only where it is exactly two, each alone in its line.** See §4. *Tradeoff:* three amounts, rows of tables, and a line with two amounts get nothing. A dot at every list of prices would teach members not to look.
8. **Two headings say where a number stands, not what the lines are about.** See §5.
9. **Days are not counted between a day that only a replaced line has and another.** Today an old deadline counts. Else `counted` stays as it is. *Tradeoff:* fewer counts.
10. **A second reply that names the new line and is silent on the old one keeps the old one beneath it, marked,** as it keeps a heading (`takenAlong`). Else it falls to "Named at first", without a word that it was replaced.
## 3. Mend 6: what the AI is asked and how it is read
**One field changes:** `FIELDS[1]`, `"with"`, at `from-record.ts:57`. Exact words in `for-arch.md`. `VERSION` "6" to "7", pin in `from-record.test.ts` ("the words, the form and the rules ...").
- **Old form:** `{"lines": [...], "needs": [...]}`. **New:** a third list, `"replaced"`, of numbers out of `needs`.
- **A message under way when this lands** is of version 6, so `found/ai-exchange` begins it anew and its late reply isn't taken (`exchange.ts`, `kept.sent !== message.id`).
- **A first answer kept by A** has no `replaced`: `ofNow` (`exchange.ts:119`) fills what is missing, for S's form and A's.

| The reply has | Read as |
|---|---|
| no `"replaced"`, `null`, `""`, `true`, `false`, a word such as "none" | none replaced; not sent back |
| a number that isn't in `"needs"` of its entry | put into `needs` too, and marked: else the line would be lost |
| an entry with `"replaced"` and no `"needs"` | the same; today such an entry is dropped (`named-lines.ts:61`) |
| a number that no line has | as such a number in `needs` today: `source_unknown`, sent back once. No check is loosened, none is new |
| a paper's own number ("P3") | left out, as in `needs` |
| a line that also answers, or differs | it answers; no mark (ruling 2) |
| old and new the wrong way round | caught only where both papers' days are known; **else the line that holds reads "The AI says that this held before:"** |

**By whose word, then.** *An old figure can still read as one that holds:* where the AI lets both answer without a mark, leaves the new line out, or finds no page of it. Nothing tells, but that the new line says itself that it changes (rule 6 asks for that). *A standing figure can read as replaced:* by the AI's word alone, said to be so, with both lines in view. No such word is ever Civicsmith's own.
## 4. Mend 5: two amounts, no mark (program only)
In a part's answering lines (under one heading, where there are two), all of: each line with an amount has exactly one, and `amountsOf` reads it whole; no line is a table's row; these amounts are exactly two (`areTwo`, so none is the other rounded or "in thousands"); the unit is the same (`per`); `areOfOne`; of the names of any two lines one's are within the other's; no two of the lines stand in one group of `differ`. Unlike `twoBy`, "paid" beside "approved" doesn't stop it: that is what it is for, and why it says less. Under each such line: "Two amounts stand here for this. The other is in sentence 3." That both are for one thing asked is the AI's sorting into parts; the sentence claims no clash. The dot and its menu are piece 3's; until then the sentence stands alone.
## 5. Two headings (program only)
**When, all of:** neither the question nor the one before it has such a number (`numbersOfMatters`); answering lines stand under two or three numbers of one form (`formOf`: C-1204 and C-1377, never C-1204 and a resolution 51-14); one part has lines of at least two of them; no line of one is in `with` or `differ` beside a line of another (an amended contract with a new number). A line's own number goes before its titles', as in `alsoBeside`. Lines with none or several stand last under a heading of their own. Four numbers or more: no headings.
**Over the lines at the end.** All of §4 and §5, `differBy` and `counted` go into one pure function, `reckoned`, which `resultOf` calls last; 4b calls it over the joined lines, and 3 after a pick. Lines that 4b folds are in no part, so they stand under no heading. The eight shown before the fold are four for each of two headings, two for each of three. **Open, waits for 4b:** whether the mark of §3 says "One of the two AIs says ..." where only one gave it. The type needs nothing for it here.
## 6. Contract text in full
`found/ai-jobs` (`AnswerFromRecord`; `with` changes, two fields are new):
```ts
  /** ... (as it is, then:) `replaced`: those of `needs` that, as the AI says, a line of `lines` changed wholly, so that they held before.
   *  None of them answers a part, and none is of a paper whose known day is later than those of all these lines. It is the AI's word. */
  readonly with: readonly {
    readonly lines: readonly number[];
    readonly needs: readonly number[];
    readonly replaced: readonly number[];
  }[];
  /** Sentences that answer one part and give two amounts of money between them, one each, for the same unit, where the AI doesn't say
   *  that they differ. It says that there are two, and never that they clash: both may be right. */
  readonly twoAmounts: readonly (readonly [readonly number[], readonly number[]])[];
  /** Where sentences that answer one part stand under two or three numbers of contracts or cases, and the question names none: for each
   *  number those that have it, or else whose papers' titles do. Empty otherwise. One that has none of them, or several, is in none. */
  readonly heads: readonly { readonly number: string; readonly lines: readonly number[] }[];
```
`slice/answer-check` (`AnswerSearched`; all optional, for answers kept before; then the left-over form in `RunResult`):
```ts
  /** `replaced`: those of `needs` that the AI says held before and that the sentence at `at` changed wholly. Whoever shows one says so,
   *  as the AI's word, and never shows it without a sentence that replaced it. */
  readonly with?: readonly { readonly at: number; readonly needs: readonly number[]; readonly replaced?: readonly number[] }[];
  /** Two lists of places for each: the sentences that give the one amount, and those that give the other, for one part. No clash is said. */
  readonly twoAmounts?: readonly (readonly [readonly number[], readonly number[]])[];
  /** The numbers of contracts or cases under which the sentences stand apart, each with its places. Where there are any there are two. */
  readonly heads?: readonly { readonly number: string; readonly at: readonly number[] }[];
  /** What is left for whoever may see no more all that the run read: of the sentences left, at their places among these, the notes, which
   *  is to be read with which, and which were named at first alone. A sentence said to be replaced goes with the last that replaced it. */
  export type SearchedLeft = { readonly withheld: true } & Pick<AnswerSearched, "notes" | "with" | "first">;
```
`SearchedLeft` has no codes of its own; `edge/words/test/unmet-types.ts` is looked at for it. No contract of `slice/assistant`, `ui/ai` or `edge/words` changes; no op, no table, no migration.
## 7. Functions and lines (code without tests, guesses)
| File | What | Lines |
|---|---|---|
| found/ai-jobs `named-lines.ts` | `SaidWith.replaced?`, kept only where given, so that an old form isn't told as respelled; `withRead`; `putInPlace` puts it into `needs` | 15 |
| `from-record.ts` | field, `VERSION`, `byWords`, `takenAlong`, the union of two replies; the mark falls by ruling 2; end of `resultOf` moves out; `isMore` in `mend` counts `needs` too | 35 |
| new `reckoned.ts` | `differBy` called, `twoAmounts`, `heads`, `counted` with ruling 9 | 110 |
| `differ-by.ts`, `matter-numbers.ts` | `givenOf`, `areTwo`, `formOf` exported | 5 |
| slice/answer-check `without.ts:105-131` | `with`, `first` carried by `placeOf`; replaced lines go first, then the places are counted | 25 |
| **slice/assistant** `papers-own.ts` (`asShown`, `standing`; new `heading`, `twofold`), `exchange.ts:119,561`, `expunging.ts:203` | ruling 4; the new fields by their shown places; a head or an amount that lost its lines goes, and all heads where one is left | 45 |
| ui/ai `searched.ts` (`asRead`, `papersShown`, `saidWithNext`), `conversation.ts:625-632` | one helper says what stands beneath which for both the order and the drawing; the mark, two folds, headings; the left-over form too | 75 |
| edge/words `assistant-screens.ts` | §8 | 12 |

**About 320 and 230 of tests.** ai-flow §7 says 300 and leaves `slice/assistant` out: without it no field reaches a screen. 1, 4a, 4b and 4c open it in the same landing, so it is still opened once.
## 8. Words, each held against what it says
| Key `screen.assistant.` | English | When; whose word; what it says of a government; firmer than known? |
|---|---|---|
| `held-before` | The AI says that this held before: | above a replaced line; the AI's; that a term, price or decision of the office was replaced; no |
| `read-with` (is there) | Read this with it: | above the other lines beneath; nobody's claim; nothing |
| `more-with` | More to read with this: {count} | fold beyond four; the program's count; nothing |
| `two-amounts` | Two amounts stand here for this. The other is in sentence {number}. | §4; the program's count, "for this" by the AI's sorting; that two amounts stand in its papers, not that one is wrong |
| `under-number` | {number} stands in these sentences or in their papers' titles: | heading; the program's; nothing on whose contract it is |
| `under-none` | These stand under none of these numbers, or under more than one: | last heading; the program's; nothing |

Told to an AI as said before (`saidWithNext`), `held-before` and the headings stand before their lines too: else the next answer rests on the old figure. "Not read on ..." is piece 1's whole: field, words, place. Nothing of it is drawn here.
## 9. Cases
*New, one small file in each package:*
- **found/ai-jobs `replaced.test.ts`:** each row of §3's table; the mark falls on a later day and stands on an unknown one; ruling 10; no count from an old deadline. **`two-amounts.test.ts`:** $4,100 paid beside $4,300 approved; not for three, a rounded pair, a month beside a year, a row, two contracts, a pair in `differ`. **`heads.test.ts`:** two contracts; not where the question or the one before names one, in two forms, or tied by `with`; a line with no number is in none.
- **slice/answer-check `replaced-left.test.ts`:** both left, mark and places stand; the new one gone, the old one goes, and nothing tells of it; what was left is cut once more.
- **slice/assistant, in `standing-to.test.ts`:** a line held back takes the one that it replaced along; a question replaces nothing. One worker case: an expunged turn leaves `with`.
- **ui/ai `held-before.test.ts`:** the order, the label, the fold at five, the headings with four each; the left-over form; `saidWithNext`.

*Old cases that change (search again before the first run):* `named-parts.test.ts` (whole-result equality: three fields; `with` has `replaced: []`), the pin in `from-record.test.ts`, every `deepEqual` on `with` in found/ai-jobs; `standing-to.test.ts:31-49`; `exchange.cases.ts:120,161`, `second-look.cases.ts:61`, `several-papers.cases.ts:56`; `notes-left`, `searched`, `several-papers` of answer-check, only where their results have `with` or `first`.
**Suites due, once, by the last reader:** found/ai-jobs, slice/answer-check, slice/assistant, ui/ai, edge/words. Types over whoever uses the two contracts.
## 10. Where it meets the other pieces: each type is opened once
| Type | This piece | The others add, in the same opening |
|---|---|---|
| `AnswerFromRecord` | `with.replaced`, `twoAmounts`, `heads` | 4b: who named a line, where the two clash. 3: none; `adjusted` ends in `reckoned` |
| `AnswerSearched` | the same, by places | 1: papers hardly read. 4a and 4b: why no stronger AI, who picked. 4c: who changes whom |
| `SearchedLeft` | new | 1: nothing (a paper not read is asked for by its id). 4b: who picked a line left, if at all |
| The field told to the AI | `"with"` | none: 4b asks in "the very words that the cheap model is asked by", so it has this field too, with one version and one pin |
- **Order:** the contracts of all pieces are written first in one commit, then 2, then 1, 3, 4. Nothing of 2 waits for 4b but the line in §5.
- **4b's table and ruling 2 agree:** a line that the cheap one marks as replaced and the stronger one names as answering answers, and the mark falls. Where the two AIs' clash is told of a pair, `twoAmounts` is silent on it.
- **Fold:** `b7szx9`: "One that the AI says another here replaced stands beneath that one and is told so, as the AI's word"; two amounts; headings. Owed by it: none.
