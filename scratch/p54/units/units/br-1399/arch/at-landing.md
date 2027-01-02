# Item 1399 at its landing: the steps in order
Drafted against b804f79e6a. Nothing was run, folded, raised or closed.

**Before its ci**
1. **Nothing is folded before it. No title changes,** so `package-keys` isn't run.
2. Decide what stands under "For you to decide"; of these only 2 is code, and cheapest now: the suites of edge/words and ui/action are due anyway.
3. Correct the description under "Differences", where you agree. It names `n39etd8ha` nowhere, and lists `nvmz6sak3` as closed.
4. SUMMARY.md, place 4 of summary.txt: one sentence on the branch is untrue.
5. Port: the one list, once. If anything of the code changes after b804f79e6a, hold the folds against that change alone.

**After the merge, one call at a time**
6. Look whether an entry below changed since 1 January 2027, 22:00 UTC (`show <key> --full`, "last change"). If so, run mk1399.py again on the new text (in this folder; `now/` has the texts that it started from); it stops where a place isn't found once.
7. Fold: fold-owners.json (`ar00xf`, `5zc3q9`, `8p0q9n`, `8vc2p7`), fold-letter.json (`7tkt9r`, `v0sc9r`, `33kt9c`, `wh5t51`, `0c0fxw`, `vfprv3`, `xr88q9`, `t5sg25`), fold-counts.json (`rh116q`, `6mfsp9`, `ew2jnz`), fold-joined.json (`wg1gr8`, `w6sevv`).
8. **Owes:** nobody, for all 17. What the description lists as owed has a notice each, and isn't named again: slice/docket-signing `nm1svmrq5`; slice/success-records `nak7qjn3r`; slice/filing-facts `n39etd8ha`; slice/determinations `n2r9zd00w`; substrate/time `nd1payden`; slice/filings `ng6mjddhk`; slice/counsel-packets `nrg1m2dr1`. Without a notice: a quotation copied into a template stays (slice/filing-templates), and no way leads from a case's refusal to where a member says where anybody can get the list (ui/case); `xr88q9` and `6mfsp9` say the first as it is and name the second. Name them in `owes` if you want them built. No `implements` link is added or taken away.
9. Re-run the population maps that name these keys, if any does.
10. `notices-done <first line of close.txt> --by <PR>`. Not `nvmz6sak3`. Raise what you take of open.md, "Raised by nobody yet".
11. The record, one pull request: 1399.md with PR, DATE, N and IDS; index.txt; summary.txt. 1394.md isn't reworded: 1399.md revises its reading 1 by standing there. ARCH-HANDOFF.md, "Runs", says "five or more with 1399": the description counts seven before the list.
12. Questions for Bob: none that the sessions can't settle. To tell him in chat: readings 2, 9, 10, 13 (Arch #45 told him of 9 and of small counts in a letter).

# For you to decide
1. **A short typed quotation in a letter already sent.** As built, one of under 16 letters goes from its place in the team's copy. `1kgn89`, Bob's item 1105 ("As recommended"), has a short passage go "only where Civicsmith filled it in". Its reason is that so few letters may stand elsewhere for another reason; of a quotation the place is known, so I read it as no breach, and 1399.md says "in a sent letter too". But what goes can't be brought back. The other way: typed quotations of under 16 letters stay in a sent letter.
2. "Edition {now} is newer" (difference 3). Should: "It was first cited at edition {was}. Edition {now} says the same, and is the newest that stands." One line of edge/words.
3. A small number over a hidden count (difference 2): said in `rh116q` and reading 13 as built. A To-do for the owners who see the count would close it; a notice, not this landing.
4. `nvmz6sak3`: open, or closed with its rest raised anew.

# Differences between the description and the code (packages/, b804f79e6a), the weightiest first
Each is worded by the code in the folds and in 1399.md.
1. **Point 2, "the same before and after"**: untrue of a cure by the office's own document, a harm put right and a success. An owner from whom something of it is hidden reads nothing before the removal, and "undetermined" after it. slice/success-records src/over.ts, `outcomesOver` (`isKept`, `OPEN`) and its table, rows 4 and 5. `ar00xf` allowed the like already ("reads that it is over, and not why").
2. **Point 14, "an approver from whom a part of it is hidden reads that it can't be checked for them"**: only where a page tells them already that something is withheld. Else the number passes and nobody is told. slice/filing-facts src/evidence.ts, `calculation(…, isTold)`, `UNTOLD`, `beneathDetermination`, `beneathLeg` ("occurrence"); contract.ts, rule "a small number of people".
3. **Point 13, "the newest that says the same"**: the newest that STANDS, which may be older than the one given, once that was withdrawn. The page then says "is newer". slice/filing-facts src/rests.ts, `citedNow`; edge/words action-screens.ts:953.
4. **Point 2, "never silent"**: silent while the outcome still reads as stated, while another paper that showed a harm or a success is left, and where no owner could see it. slice/norm-answers src/for-above.ts, `fellByGone`; slice/success-records src/over.ts, `harmEnded`, `isShownNoMore`.
5. **Point 11**: nothing tells the writer that their approval counts no more; the To-do goes (slice/filings src/standing.ts `isApprovalGood`, src/items.ts). And no search finds any words between quotation marks in a letter, whatever they were taken from (src/held.ts `wordsSearched`, src/bundle.ts:89): the description says only that search "follows".
6. **Point 7**: only of a letter in English (slice/filings src/approving.ts, `lacking`). "Nobody is asked twice" holds of one member; another says their own (src/stays.ts, `staysAsked`).
7. **Point 5, "whoever takes something back"**: of rules alone, not of a cure, a harm or a success; and not before a document is removed for good or a link to a cure is ended. `rulesPublished` is asked by ui/matter and ui/subjects alone.
8. **Point 14, "a list that was public"**: in a letter by what Civicsmith itself finds alone, no member's word (slice/filing-facts src/small-counts.ts, `wasPublic`); in a case by a member's word too. And "a workbook is refused also over a public list": since its own file isn't public; one whose papers are all public passes.
9. **Point 15, "from a list not known to have been public"**: asked of the documents named, not whether all are (slice/case-checks src/people-list.ts, `isOfPeopleList`). Only once the fact is called material; where an owner says that the column tells no such fact the figure stands, small or not.
10. **Point 1, "whether the team stands by that no more or can't tell"**: so the To-do. The docket's page leads in both with "stands by no longer" (edge/words codes/slice-case-checks.ts:35; slice/case-checks src/late.ts, `outcomeLate`, one code).
11. **Point 9, "the file isn't offered"**: by the page; the op still answers with the file, marked `moved` (slice/filings src/outgoing.ts, `fileShown`; ui/action src/text-approve.ts).
12. **Points 1 and 2, "within a day"**: nothing read here says a day. An act in slice/norm-answers is noted at once, a change beneath at its consumer's next firing. 1399.md says "not at once".
13. **The table, `8ghvb1`**: a guarded principle; no fold.
