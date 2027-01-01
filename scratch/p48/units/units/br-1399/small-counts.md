# A small number of people by race or the like, from an ordinary calculation

For item 1399, by Arch #44's word of 1 January. By reading alone on claude/br-joint-1396-c (ce97eafe07); nothing run. Paths are under `packages/`.

## 1. Does it hold?

**Not as page.md had it; in two other places, yes; and a third needs Arch's word.**

| Way | Holds? | By which line |
|---|---|---|
| Case or review copy, list not public, and whoever looked said that it lists private persons | **No** | The case is refused: `private_list_told` faults every calculation whose inputs name such a list (slice/case-judging src/checks.ts:1002, 1039-1041), and a fault stops preparing and signing (slice/case-preparation src/preparing.ts:57, 66-67; src/signing.ts:82, 102). `6mfsp9` asks it: "Nothing is worked out from it for the case: no figure". A review copy gives no calculation at all then, nor where nobody has looked yet (slice/case-checks src/copied.ts:196-198, 262) |
| **Case or copy, list not public, and whoever looked said "no" to that question** | **Yes, weight 2** | Nothing holds the answer against the calculation. The list travels with its rows, and a count by "Race" goes out as it is: slice/case-checks src/calculations.ts:75-76 refuses tables of acts alone, :126 states the result. The member may even call the race material to the case, naming this very calculation: that only ends the question to the owner (src/person-facts.ts:160-165) |
| **Letter or filing, any list** | **Yes, weight 2** | A letter that cites a finding resting on the calculation has "4" borne out (slice/filing-facts src/evidence.ts:150-152; src/worked-out.ts:66-74, which holds back tables of acts alone). Nobody is asked whether the list was public or lists private persons: neither filing-facts nor filings asks `wasPublic` or reads a heading |
| **Case, list that was public** | **Yes by the words of `rh116q`; Arch decides** (part 4) | The same lines of case-checks. No exception for a public list stands in `rh116q` |

**What is then shown** of a case by the second or fourth way, all from one stated result: the result, a whole table where it groups (slice/case-document src/evidence.ts:97-109); under "The calculations" each step with the rows it took and gave, so that a selection alone tells the 4 (src/content.ts:1959, 2055-2091); each input's file, which the checker computes again. Signed, printed and published copies are that one text.

**The units of item 954** refuse only what lies over a frozen table of what an office did, or events that somebody picked (`acts_table`; `ToldBy.ofActs`). They don't ask whether an ordinary recipe compares groups, and substrate/like-cases says so itself: "Of a declared table nothing marks a column of people, so one that a member's own recipe reads isn't told here" (contract.ts:449-450).

**Two blind spots** in the one thing that does look at headings (`factsIn`, slice/case-checks src/person-facts.ts:139-149), so no owner is even asked:
- A column of a list joined on the right is called `b.Race` in the recipe (found/calc src/evaluate.ts:1352), and the heading "Race" is looked for.
- A calculation that takes in another's result has only figures as inputs, so the inner one's "Race" isn't seen.

## 2. The mend drawn (recommended for 1399): no number is judged

**A figure that goes by a column of race or the like, over a list that isn't known to have been public, leaves with no case, and bears out no sentence of a letter, however large it is.**

*Why not "only where it comes to one to nine":* a case may take no figure at all from such a list already (`6mfsp9`). And nothing has to be reckoned of sums from which the small one follows: not 60 in all and 56 white, nor the rows that a step took and gave. *Tradeoff:* a letter can't rest on "40 of 120" from a list that was never public either; its writer may keep the sentence, saying why.

**The one judge, of what stands already:**

| Question | Answered by | What is added |
|---|---|---|
| Which columns it goes by | `readBy`, `readIn`, `sourcesOf`, `toldBy` (substrate/like-cases src/what-it-tells.ts), which follow a column through joins, groups and calculations taken in | They drop every table that isn't one of acts (`tableOf` is null). `ToldBy` gets `declared`: each column read of a declared table, by table and name; of a workbook, those under the ranges its cells are tied to. Its comment (contract.ts:449-450) is turned |
| Whether such a column tells of people | `personHeading` of found/jurisdictions: "fact" or "both" | Nothing. It is a guess from words, so in a case a member's word goes before it, as below |
| Whether the list was public | In a case `covers.publicBy` of the stated document (slice/case-evidence; the record's word or a member's "where anybody can get it"). In a letter `wasPublic` of slice/renditions, the record alone, since nobody is asked there | filing-facts is given the handle on renditions. All papers behind the calculation count: one that wasn't public is enough, and one that can't be told counts as not public |
| A sum from which the small one follows | Doesn't arise | |

**In a case:** refused where the column is read **and** a member called the fact material naming this calculation, or the calculation takes in one so named. Where nobody called it material, the owner's question stands as today (`person_facts_said`), and their word that nothing there tells such a fact about anybody lets "Race" of an election's contests through. So a wrong guess from a heading refuses nothing for good. *Tradeoff:* an owner who presses without reading lets it through, as item 1180 (8) has it.

**In a letter** there is no such question: the figure bears out nothing, so the sentence is pointed out with the reason below, and the member rewrites it or says why it stays (`v0sc9r`). Approval isn't refused.

**Files** (lines are estimates, 230 in all, cases included):

| File | What | Lines |
|---|---|---|
| substrate/like-cases contract.ts:432-464, src/what-it-tells.ts | `declared` in `ToldBy`; `sourcesOf` and `toldBy` keep declared tables | 35 |
| slice/case-checks src/person-facts.ts:139-166 | `factsIn` goes by `declared`, which closes both blind spots; `goesByPeople(making, id)` for the next row | 20 |
| slice/case-checks src/calculations.ts:75-77 | after `acts_table`: `wantedStated(making, id, "people_list")` | 12 |
| slice/case-check-forms contract.ts:378-388 | `why: … \| "people_list"`, and its sentence | 4 |
| slice/filing-facts contract.ts:581, 218-250; src/worked-out.ts:66-74; src/evidence.ts:150, 336-338 | the figure's texts held back; the fault `people_list` told beside what is in nothing cited; `renditions` at the start | 40 |
| app/plane, and the test worlds that start filing-facts | the handle | 8 |
| edge/words src/words/codes/slice-case-checks.ts:134, slice-filings.ts:92 | the words | 6 |
| Cases | below | 105 |

**Suites due:** those of the packages above, and each package that takes `ToldBy` or `whatItTells` (slice/determinations, ui/subjects). case-checks, filing-facts and edge/words are open in 1399 already; **like-cases, case-check-forms and app/plane would be new.** I haven't asked the build cache.

**The words:**
- *Case:* "because it goes by people's race, sex, age or the like in a list that isn't known to have been public, and no figure from such a list may be published. Say where anybody can get the list, rest the finding on a list that was public, or count without that column."
- *Letter:* "A figure it rests on goes by people's race, sex, age or the like in a list that isn't known to have been public, so it shows nothing here. Use a list that was public, or leave the figure out."

"Give a wider group" isn't among the ways: from such a list a case may give none. If part 3 is built too, it joins the letter's words.

**Cases** (each in a small file of its own, run first by `pnpm -w once`):
1. slice/case-checks `people-list.cases.ts`: a count by Race over a list that a member brought, called material: wanted as `people_list`, with no file of it; the same served publicly, or with a member's "where anybody can get it": stated. Through a join (`b.Race`) and through a calculation taken in: the owner is asked, then refused once called material. "Race" that nobody called material and of which the owner said that it tells nothing: stated.
2. slice/filing-facts `people-list.test.ts`: the same count bears out no sentence and tells `people_list`; over a public list it does.
3. substrate/like-cases, its workers' cases: `declared` by join, group and calculation taken in, and under a workbook's range.

**Older cases it turns:**
- slice/case-checks test/workers/beneath.cases.ts:47-76 ("… waits until the case says that this is material"): its list is brought by a member, so once called material it is refused. It gets `isServed` (the fifth argument of `sheet`). Its last line would pass all the same and show nothing, so it must also hold that nothing is wanted.
- None other by my search for a column of race, sex or age in the cases of `slice`, `ui` and `tool`. after.cases.ts:234 and :275 count over a list with `lists: true`, without reading the column, and stay. beneath.cases.ts:197 has "age", which its recipe doesn't read.
- Whoever compares a whole `ToldBy` with deepEqual: ui/subjects test/subjects.test.ts:4510, 4599, and like-cases' own.

**Not reached by it, and said so:**
- A number that a member types into a sentence, or a workbook tied to no table (`unbound`). No program reads a fact about people in a sentence; the owners are asked to read (`ew2jnz`).
- A list sent as an exhibit with a letter. I didn't follow that way.
- A calculation that a determination rests on, told in the determination's own words. I read that the act's note and quoted passage are told, and not the figure (filing-facts src/points.ts:95-102); in a case I didn't follow it.

## 3. If Arch wants numbers judged as well

The judge exists and is called by nobody: `groupsOutside` and `besideEarlier` of slice/use-counts. Each row of the list is an act; its value is what the recipe tells apart of the column (the group, or "meets it" and "doesn't"); the person is the row, or the column that says who; the number is what else the recipe tells apart. The figure goes where every value is told by itself, with none joined. Two calculations of one case over one list: the second is held beside the first by `besideEarlier`, which catches 60 less 56.

*Cost:* some 250 lines more, in use-counts (which would need found/calc), case-checks and filing-facts. *Tradeoff:* it also refuses a true "40 Black applicants, 12 refused" where only three white ones were refused, since it judges the whole table. **I recommend it with unit 6 (landing Y), not now.**

## 4. For Arch

1. **A small number from a list that was public: may it stand?** You wrote "or a list that was public" as a way on. `rh116q` has no such exception, and item 1207 (reading 3) keeps the case's own words bound by item 973 even then. So the two differ. *Recommended:* it may stand, since anybody can count it in the list that travels with the case (1207 says as much), and `rh116q` gets that sentence by a fold. *Tradeoff:* the case says out loud "4 Black applicants", which a reader would else have to count. *If not:* part 3 has to be built for cases too, and part 2 doesn't close the flaw there.
2. **In a letter: pointed out, or refused?** *Recommended:* pointed out, as a figure over acts is today. *Tradeoff:* a member can send it all the same, with their reason kept.

## Arch's word (1 January, 15:23 UTC); it governs over what is drawn above
(a) "Yes: a small number from a list that was public may stand in a case; give me the fold row for rh116q. That the fact has to be material (1180) holds beside it as everywhere."
(b) In a LETTER it STOPS, as in a case: "Bob's 1405 speaks of addresses, phone numbers and email addresses alone. For race, ethnicity and the like his item 973 holds, and its words reach a letter: 'any references outside of the team (like in a publication) is anonymized and/or aggregated as figures.' A count under ten from a list that wasn't public isn't anonymous. So a letter is stopped by it as a case is, with the way on: a wider group, or a list that was public. A lawyer's packet carries its documents whole, as today; its own words go by the letter's rule."
