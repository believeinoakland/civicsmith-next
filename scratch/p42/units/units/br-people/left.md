# br-people: left
The paper (docs/engineering/slices/contracts/case-people-answers.md, claude/br-people) is written and read twice; its §12 says what the second reading changed. Read in claude/br-6b2 at 9e3eac9ef; nothing was run.
- Bob is asked one thing: `qy8bfg5vf`, on 6mfsp9 (a private person's name beside the row in which it is covered). It is written as option 1. Another answer touches part 3a alone: one refusal (§5, "A name beside its covered row") and its words. Look for the answer before 3a begins.
- The flaw "a private party named with nothing cited" is the second report in notice nv0t7k1dz (slice/case-judging, checkCaseDocument): the store joined it to one that stood on that item. Part 4 mends that half only; don't close the notice by it.
- Order: 1, 2a, 2b, 3a, then 3b and 4 one after the other. 2a may go beside 1. No case published, and no review link to an outsider, before 3a.

## Part 1's writer starts here
1. Wait until 6b-2 is on main. Branch from origin/main; merge claude/br-people in (it is the paper alone). `pnpm install --frozen-lockfile`.
2. Read the paper §1, §2, §4 up to "What the program finds and covers", §7, §8, §9 (row 1 and the bytes), §10 line 1. Leave §5 and §6 alone: nothing of rows, review copies, tables or titles is in part 1.
3. `slice/case-facts/contract.ts`: shorten the comments of HomeDetail, Travels and Material by some 1,200 bytes first; then "listed_person" (HomeDetail, and wherever src/ lists its values). Say "document" in the comment, not "row".
4. `slice/renditions`: ToCover takes the kind by its type; a mark of it goes through `makeCover`/`standingAt` as one covered by hand. No finding.
5. `slice/case-evidence`: src/tables.ts (LOOK gains `lists`, null in what stands; look at how the package's other added columns are declared), src/said.ts (Look, and `lookOf` null where lists is null: coverMark then moves by itself), src/declare.ts (parser: `lists`, and "listed_person" in `placed`), src/look.ts (checkRun: `list_uncovered` before a copy is made; shownBy tells `lists` in `checked`, and gives an old look's marks back though it doesn't count), contract.ts (ListsSaid in its short form, ListUncovered, checkHomeDetails, HomeDetailsShown).
6. `slice/case-document` src/document-shape.ts and src/words.ts; comments in case-judging and case-check-forms; the checker's specification; edge/words (§7, but the second half of `home_detail_told`, which is 3a's); ui/case src/case-home.ts: DETAILS, and two saving acts in place of the one.
7. The four tests of §10, line 1. Then `pnpm check` of these folders, and somebody else reads look.ts, said.ts and the refusal.
Closes 13 notices, by row 1 of §9. nv1kw2js3 stays open till 3a.
