# Piece 2, "The answer's words": the blind reading
2 January 2027. `arch-answers.md` governs over this page, this page over `paper.md`. What isn't named here stands as the paper has it. Read: ai-flow.md, the code of origin/claude/arch48-ai (d9c97763c9), then the paper. Nothing run, built or asked of an AI. File names without a folder are of `packages/found/ai-jobs/src`; examples are invented.

**READY TO BUILD with the changes of §§1 to 5.** One string may still change: the field's words (§6). Build it as drawn in `for-arch.md`, and set the pin last.

## 1. "Replaces", not "held before"
1. **No word of time.** Strike "held before" in the paper's rulings 1 and 2, §3 (its last row and the text under it), both contract texts of §6, the key `held-before`, and `held-before.test.ts` (now `replaced-shown.test.ts`). In `b7szx9` the fold says "another here replaces". The paper's *Not done* under ruling 2 (a day still to come) is settled by Arch's sentence and goes.
2. **Question 4 (no amount seen) isn't built.** No `seesNoAmount`.
3. **WEIGHS. "The sentence above" is true in one layout only.** The paper puts its label over every old line. It is then false or unclear in four ordinary cases:
   - two old lines beneath one (90,000, then 95,000, now 101,000): over the second, "the sentence above" is the first old one;
   - the answering line has "what comes next in its paper" printed beneath it (`with_next`);
   - the old line stands beneath one line and is replaced by another;
   - one entry names several lines, see 4.

   So there are three keys. Each old line has its own label:

| Key `screen.assistant.` | English | When |
|---|---|---|
| `replaces-this` | The AI says that the sentence above replaces this: | one replacing sentence, and the old line is the very next thing drawn under it |
| `sentence-replaces-this` | The AI says that sentence {number} replaces this: | one replacing sentence, anything else between. That sentence then shows its place (`spokenOf`) |
| `other-replaces-this` | The AI says that another sentence here replaces this: | several that may be the one; and always in `saidWithNext`, where nothing has a number or an "above" |

   Notes of the answering line ("gives this differently", "Read sentence 2 with this.") count as between.
4. **WEIGHS. The type must say which line replaces.** An amendment mostly takes two lines: "Section 4 is replaced with the following:" and "The fee is $101,000." An AI puts both in `lines`, often with a line on something else. The paper's flat `with` of `AnswerSearched` (one `at`, its `needs`, its `replaced`) then tells of *each* that it replaces the old one, which the AI didn't say. In place of `replaced` inside `with` there:
```ts
  /** Sentences that, as the AI says, another here replaces wholly: each at `at`, which stands in `needs` of the first of `by`. With one
   *  place in `by` that one replaces it, with several at least one of them does, and nobody knows which. It is the AI's word, says
   *  nothing of when, and is never shown without all of `by`. */
  readonly replaced?: readonly { readonly at: number; readonly by: readonly number[] }[];
```
   In `AnswerFromRecord`, `with[].replaced: readonly number[]` stays as the paper has it, since an entry keeps its `lines` together. Comment: "those of `needs` that, as the AI says, one of `lines` replaces wholly; it says nothing of when". `standing()` in `papers-own.ts` makes one `{at, by}` for each old line and entry; where an old line has two entries, both stay. This form also takes 4b's and 4c's "A stronger AI says ..." as one optional field on the entry; a list of numbers couldn't. The paper's "the type needs nothing for it" falls.
5. **"Read this with it:" behind an old line is unclear** ("it" is then the old price, and a condition on the new one is read as one on the old). Where an old line stands between, the label is a new key `read-with-number`: "Read this with sentence {number}:", with the answering line's place.

## 2. When the mark falls (ruling 2 of the paper)
Agreed: it only weakens, silently, to "Read this with it:". Exactly:
- **It answers, or stands in `differ`:** falls. Agreed.
- **WEIGHS. The same words in another contract.** `Sentences` joins lines by their words. "The term is one year." of contract 1204, replaced, and of contract 1377, standing, are one sentence with both papers beneath, so 1377's term would read as replaced. Rule: the words are marked only if *every* line number with these words that stands in `needs` is in `replaced`. Where the sentence comes from `before`, its copies are taken as they stood marked there.
- **Days.** Hold the *earliest* known day of the old line's papers against the *earliest* of each replacing line's papers. Falls where the old one's is later than every one of these. A paper without a day is passed over; with no day on either side the mark stands. ("Each place counted" in the paper would let a wrong way round through once a later report repeats the old term.) A meeting's day counts too. Read the day with `daysIn`: `RecordPaper.day` is in words.
- **WEIGHS. New: what only proposes replaces nothing.** "Staff recommends a fee of $101,000" or a "Draft Amendment No. 2" above a fee that stands would have it read as replaced. That is the worst thing this piece can say of a government. A line can't replace where it has, or all its papers' titles have, a word that begins with `draft`, `propos`, `recommend`, `request`, `consider`, `reject`, or the word `would` or `should`. It is taken out of those that may replace; with none left the mark falls. A true mark lost by it costs nothing. In `named-lines.ts` or beside it, 8 lines.
- **A question replaces nothing:** agreed, in `standing()`. It goes out of `by`; with none left no mark.

**Reading the field (§3 of the paper):** agreed, with this order. First take only what looks like a line's number (`P3.2`) out of `replaced`; words, `true` and "P1.3 by P2.5" are none. Only then put what is missing into `needs`. Else "none" goes back as `source_unknown`.

## 3. What is left when something is withheld or expunged (rulings 4 and 5)
Agreed, as Arch settled it: `with`, `first` and now `replaced` stay, of the sentences that are left.
1. **The old line goes when *any* of `by` is gone,** unless another entry for it is whole: with several nobody knows which was the one. It goes even where another line needs it as well.
2. **WEIGHS. A line that stood only beneath others becomes an answer once those are gone.** In `standing()` and `resultWithout`, a need whose lines all went is in no list, and the screen then draws it as one that answers: a heading, or "only if inspected". This holds in the plain case too, where our own check drops a line (`quote_not_read`). Same rule, both places: **what stood only beneath lines that are gone goes with them.** Lines of `first` and of a `next_shown` note keep their own rules. In `asShown` such lines are left out before places are given, and `isAll` is false.
3. **"Its part reads as open":** in the left-over form nothing says how far the lines answer, and `withheld` always has its constant reason, also where nothing more went. That is the constant sentence; add no other, since one that came only with a lost old line would tell of the hidden paper. Where our check did it, `answers` is `null` ("How far this answers ... wasn't settled").
4. **`expunging.ts:203`:** there every sentence still stands, since only a turn before went. Carry the three lists as they are, no line dropped.
5. **`asRead` and `bodyOf`:** both return early for the left-over form and hand on `{ differ: [], notes }` alone. Both must take `with`, `first` and `replaced`, or the fields never reach the screen. `saidWithNext` too.
6. The paper's reason for dropping `differ` is wrong (its sets have no numbers of papers), but dropping it stays: Arch was asked for no more, and both lines are in view.
7. Order in `resultWithout`: find the sentences still quoted; drop by 1 and 2 until nothing more goes; then give places, once, for sentences, notes and all lists. `next_shown` to a dropped line becomes `around`, as today.
8. What the reader's device keeps for 30 days isn't cut by any of this. That is so today and stays.

`SearchedLeft` = `{ withheld: true } & Pick<AnswerSearched, "notes" | "with" | "first" | "replaced">`.

## 4. Two amounts
As drawn it is both too silent and too loud. Against §4 of the paper:
- **WEIGHS. Only where the question is about money.** "When was it signed?", answered by two lines that happen to give prices, would read "Two amounts stand here for this". Condition: `ABOUT_MONEY` (`also-beside.ts`, exported to its neighbours) finds something in the part's `asked`, or in the question where that is `null`.
- **WEIGHS. The rule on names silences nearly everything.** `givenOf` takes every word with a capital, the first of a sentence too: "Payment of $4,100 was made." and "Council approved $4,300." each have a name that the other lacks. Leave each sentence's first word out of the names here, and only here; `twoBy` stays as it is, since it proves something.
- **Two years are no two amounts for one thing.** Silent where each line has a bare year (1900 to 2199, also behind "FY") and they differ. Full dates don't silence it: an approval and a later change are just what it is for.
- **A line whose amount can't be read whole silences the part only if it has an amount at all:** `amountsOf` gives `null` for "about an hour" too. Test first for `$`, `€`, `£`, `¥` or `dollars`, or something in `moneyAt`.
- Percentages, ranges ("$50,000 to $75,000", "$50,000-75,000"), rows of tables, a month beside a year, three amounts: nothing is said. Agreed.
- An amount only beneath another line, as a replaced one, never counts. A pair that two parts share is told once.
- **The words:** "Two amounts stand here for this. The other is in sentence {number}. They may be for two things." The last sentence is added: a price and its deposit, or two contracts without numbers, will be found too, and without it the office seems to have given two figures for one thing. (For Arch: his sentence with one behind it.)

## 5. Two headings
Agreed by number only. They can be wrongly made by ordinary papers, and then one contract reads as two. Besides the paper's conditions, all of:
- **WEIGHS. The same kind of number.** "Resolution 2051-14" (the vote) and "Contract 2051-22" (the contract it approved) have one form, and `numbersOfMatters` throws the word away. Each number must stand somewhere in these lines or their titles behind "contract" or "agreement", or both behind one same other word of `MATTER`. A number known only by "No." has no kind: no headings. `matter-numbers.ts` needs a second function that gives the word too; `numbersOfMatters` stays.
- **Two amendments of one contract** ("1204-1" and "1204-2"): none where the numbers are equal before their last "-", "." or "/" and what stands there has three digits or more and isn't a year alone (1900 to 2199).
- **A tie in words:** none where one answering or beneath line, or a title, has both numbers and a word beginning with `amend`, `renew`, `replac`, `supersed`, `exten`, `former`, `renumber` or `successor`.
- The former question's number counts as the question's. Agreed.

Wrongly left out (persons, letters such as 1204-A and 1204-B, no numbers): lines stand mixed as today, each with its paper's title. Nothing untrue is said.

**Drawing.** `asRead` orders by heading first and numbers after. **WEIGHS: each heading has its own fold** (`more-sentences-<name>-<n>`). One fold for all would put lines of both contracts under no heading, which is two contracts as one. Shown before the fold: four under each of two, two under each of three, two under the last ("none of these numbers"). An old line and its replacing line never stand under two headings: a tie in `with` leaves no headings at all.

## 6. The field, held against made-up papers
Read as a hurried AI would. It mostly holds, and the last sentence helps. Where it can be misread:

| Paper says | Likely reply | What then |
|---|---|---|
| 2051: "The fee is $90,000." 2052, a new contract: "The fee is $101,000." | marked | **The field is weaker than rule 6.** It asks only whether the line "was changed", not whether the new one *says* that it changes it. An estimate beside a final cost goes the same way. Nothing in the program catches it |
| "Section 4 is replaced with the following:" / "The fee is $101,000." | both in `lines`, marked; or, by the letter, not, since neither line does both | by rule 6 read strictly the old fee answers. §1.4 above makes the first harmless |
| "$90,000, paid monthly", then "The fee is raised to $101,000" | sometimes marked though "paid monthly" stands | told as the AI's word, both in view |
| a recommendation or draft | sometimes marked | §2, falls |
| a later report repeats the old fee | marked | §2, falls by its day |
| the change was itself taken back | both answer, by rule 6 | right |
| "This notice replaces all earlier ones." | seldom marked: it doesn't say what holds | told as the AI's word |
| a heading and an old line in one entry | the heading isn't marked | right |

**For Arch's search for faults, in place of its middle:** `"replaced": a list of those numbers in "needs" whose line another line in "lines" says that it changes or corrects, and gives itself, or with the line after it, what holds in place of all of it, [] if there are none. In doubt, leave the number out of "replaced"`. It brings back "says that it changes". The builder doesn't take it unless Arch says so.

## 7. The rest of the paper
- **Ruling 3, an old line first:** agreed; it is never in the fold. Ruling 6: the four are counted without old lines.
- **Ruling 9, no count:** agreed, worded so: `counted` is `null` where a marked line gives a day that no answering line gives. It holds too where the old term still runs: a count less, none wrong.
- **Ruling 10:** agreed. Where the second reply makes the old one answer, or puts it beneath something itself, the second reply governs.
- **Answers kept before this:** `ofNow` fills each missing field by itself (`replaced: []` in each entry of `with`, `twoAmounts: []`, `heads: []`), since A's form has `parts` and not these. On the device, an older answer shows "Read this with it:", no amounts and no headings. Nothing untrue.
- **`saidWithNext`:** the old line stands right behind its own label, and each heading before its lines. `quotesOf` gives the exchange lines without labels: there the AI reads them in their pages, so nothing changes.
- **`reckoned`, on device and server alike:** its rules are pure and go by no language or clock, so they give the same there. **But the device hasn't what they take.** `AnswerSearched` keeps neither `parts` nor the papers' titles, its sentences may have the next line joined on, and `ui/ai` doesn't depend on `found/ai-jobs`. So the paper's "3: none" in §10 is wrong: piece 3 adds the parts and, for each shown sentence, the title it was read under, and calls it with `namedAlone`. Titles looked up anew on the device may have changed or be hidden, and would give other headings. Not built now. `reckoned` takes only what can be kept: the question, sentences with text and titles, `parts`, `with`, `differ`.
- **4b's table** needs, per line and per entry, which AI said it. With §1.4 that is an added optional field and no other form. Its table has no row for "one AI marks a line as replaced, the other only as needed": for 4b's page; safest, the mark stands and says which AI.
- **Smaller and as true:** nothing else can go. The dot is rightly left to piece 3.

**Questions of `for-arch.md`:** 1, 2, 3, 5 agreed as Arch answered; 4 out. Recommendation for 3: both halves, with §3.2 above, or the same fault stays for headings and conditions.

## 8. For the builder
- **Lines:** about 380 of code and 240 of tests, for the paper's 320 and 230.
- **Cases besides the paper's §9** (each in the file it names): two old lines under one; an entry with two `lines` gives `by` of two; equal words in two contracts; a recommendation and a draft's title; earliest days, both ways round; a heading whose line went; one of `by` gone; "When was it signed?" with two prices; "Payment ..." beside "Council ..."; two years; a resolution beside a contract of one form; 1204-1 beside 1204-2; a fold under each heading; the left-over form through `asRead` and `bodyOf`.
- **Old cases that change:** as the paper lists; `standing-to.test.ts` also gets `replaced: []` from `standing()` in each `deepEqual` of its whole result.
- **Order:** contracts, `named-lines.ts`, `from-record.ts` with `reckoned.ts`, `papers-own.ts` and `exchange.ts`, `without.ts` and `expunging.ts`, words, screens. The pin last, once Arch has settled the field's words.

## 9. What stays weak
1. An old figure the AI lets answer, or whose change was on no page read, still reads as one that holds. Nothing here sees it.
2. A wrong mark between two papers without days, in which neither proposes, is told as the AI's word. Both lines are in view.
3. An old table's heading ("in thousands") named in the same entry stands as read with the new line. Its paper is told beneath it. Sorting headings to the old line by their page would take true conditions along, so it isn't done.
