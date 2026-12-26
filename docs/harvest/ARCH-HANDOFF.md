# The discussion session: handoff

As of 26 December 2026, 03:25 UTC, by **Arch #13** (`session_01RAN5ek2GnpHxFtSSoXw2iB`), which took over from Arch #12, for whoever comes after it. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); what runs in the port and what is queued, in [`HANDOFF.md`](HANDOFF.md).

**The porting session is Port #20, `session_01RAN5emhh9YZu8pKScEPNya`, depth 14,** started by Bob, since about 01:24 UTC on 26 December. Port #19 has ended, and no branch is anybody else's. Newest on `main`: 830 to 833 (items [833](rulings/833.md) to [835](rulings/835.md)).

**Bob may move to another account at any moment.** At 01:30 UTC he told Port #20 to run as much as it can here, since a fresh one is ready; at 02:14 UTC, to add no more workflows until those running are done or nearly done. So **no new run is started for now;** what runs is finished. Port #20's own list says what is ready, held and next: `scratch/p20/runs/todo-p20.md` on `claude/p20-scratch`.

**The order of work, as Arch #13 told it to Port #19, whom Port #20 follows, at about 22:00 UTC on 25 December.** It is the session's technical order (rule 10 of Bob's saved rules), not his words: the waves first; flaws that block no wave come behind them, unless one can lose or expose something.

## To do first

1. Tell Port #20 that you have taken over from Arch #13, and nothing more.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Every answer of his up to 21:03:26 UTC on 25 December, his last, is recorded (items 753 to 774, and 799), folded and marked applied, but `qr37stc50` (item [772](rulings/772.md)), which is applied with a later fold ("Folds"). `q8bgcn5hw` and `q0vwmc08p`, of 23 and 24 December, are recorded (436, 491) and only not marked. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md). One question is open: "With Bob".
3. **Next free item: 836.** You give the numbers out. The decisions of every porting pull request merged up to 725, and of 735, 739, 740, 742, 748, 749, 751 to 753, 755 to 759, 761, 762, 764 to 769, 771, 772, 775, 777 to 785, 787 to 791, 794, 796 to 801, 803 to 809, 811, 816 to 828, and 830 to 833, are numbered, and none is left out (581, 607, 610, 618, 642, 655, 691, 693, 694, 709, 711, 712, 717, 720, 721, 724, 792, 793, 795, 802, 810, 812 to 815 and 829 hold none of their own).
4. Number each porting pull request merged after 833: 834 (`slice/understanding`) was open, its `ci` running, at 03:25 UTC.
5. Fold for the port when it asks. The docket comes first, and its two folds have an order ("Folds").

## Where the port stands

**Every contract is on `main`, on paper or in code, and folded,** but two of the docket's three. What is left of the 14 waves (528, 529; [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md)) and of the six packages beside them is code. The registers' contracts are written anew (715, item [730](rulings/730.md)), and Bob has agreed to their cut. Read on `main` at 9c1f704d3; "on a branch" is what GitHub shows, not that it is sound.

| Wave | Code on `main` | Code not there yet |
|---|---|---|
| 1 to 8 | all; wave 7 ended with `slice/content` and `renditions` (737), `slice/operations` (741), and what followed them (746, 747); wave 8 with `slice/inquiry`'s family (788, item [812](rulings/812.md)) and `slice/following`'s three (808, items [822](rulings/822.md) to [825](rulings/825.md)) | |
| 9 | `found/register-files`; `slice/case-drafts` and `review-copies` (707); `slice/contradiction` and `contradiction-acts` (809, item [826](rulings/826.md)); `slice/import`'s four (811, 820, 827; items [827](rulings/827.md) and [830](rulings/830.md)), all under 90,000 bytes | the registers' three, all written and waiting to be landed together, held by Bob's word of 02:14 UTC: `claude/w9-register-list`, `w9-registers`, `w9-register-imports`. One known fault is mended first: a number without rows is told as changed headings (the page of the last, "Owed by others") |
| 10 | the start of `slice/docket-inbox` (`txae3x`), the users | the docket's three: `slice/docket` and `docket-inbox` ready on `claude/w10-docket` and `-inbox`, `docket-signing` written, in its blind check, on `-signing`. They land as one, with the contracts and what comes out for court orders |
| 11 | what it needs beneath (660); the three contracts (816, item [828](rulings/828.md)) | `slice/reevaluation`, ready on `claude/w11-reevaluation`, lands after the docket, and after `njjmwtr9r`, `nwkk2zgnv` and `nhz76abt1` are mended; `understanding`, landing as 834; `aspirations` |
| 12 | the three contracts, and their users in step (818, 821) | `slice/project-stances`, being written; `project-journal`, `projects` |
| 13 | the marks beneath the family (798, item [815](rulings/815.md)), and the three contracts (822) | `slice/case-evidence`, being written; `case-checks`, `case-preparation` |
| 14 | the contracts of `slice/determinations` and `success-records` (824) and of the four of `slice/action`'s family (826, 828) | `slice/determinations`, being written; then `success-records`, `action`, `action-keeping`, `litigation-holds`, `action-dates` |
| beside them | what `slice/steps` and `guides` owe (651); `kernel/record-forms` (748); `intake/safe-views` (771) and `intake/file-tools` (782); `substrate/money` in two, with the rule on figures (778), its screens (790) and what a choice and a table's standing need (787); the choice for a calculation, on its screen and in a case's form (799, 800, items [816](rulings/816.md) and [817](rulings/817.md)); `substrate/obligation-forms` (780); `slice/answer-check` (831) and `run-kinds` (832); no telephone number or street address in a declared table (830, 833) | `slice/case-signing`; `escalation`; `filings` with `counsel-packets`; `plans` with `plan-replies`; `assistant`, before which `slice/answer-check` gets a blind reading; `run-web` |

**The complete copy** ([712](rulings/712.md), [`tc-contracts.md`](../engineering/slices/port/owed/tc-contracts.md)): what lies beneath (705), the warning after one was put back (703), `slice/export` (713, item [729](rulings/729.md)) and `slice/restore` (722, item [744](rulings/744.md)) and the key by which sources' secrets are known (732, items [736](rulings/736.md) and [737](rulings/737.md)) are on `main`, as is what is kept of a removed source link (753, item [783](rulings/783.md)); so are the words that may name a giver (item [753](rulings/753.md)), `tool/team-copy` (767, item [794](rulings/794.md)) and the screens (772, item [798](rulings/798.md)). All its units are in.

**What is held:**

- The class `complete_copy_only`, for words that may name a giver, is held no longer. Bob has it locked (item [753](rulings/753.md)); the papers are on `main` (735, item [767](rulings/767.md)), and so are all four units. The first has built who gave a document (751, item [781](rulings/781.md)), the second a stranger's note (755, item [784](rulings/784.md)), the third an account's words and those that show a document genuine (761, item [788](rulings/788.md)). The fourth says so in the copy (764, item [791](rulings/791.md)).
- **No longer held, since he agreed to the cuts** (item [770](rulings/770.md)): `kernel/record`, built (748, item [779](rulings/779.md)); `substrate/money`, whose two contracts are on `main` with the rule on figures (756, 758, item [785](rulings/785.md)) and folded, and whose code is in, in two packages (778, item [802](rulings/802.md)), as are its worlds and screens (787, item [811](rulings/811.md); 790, item [810](rulings/810.md)), and `substrate/money` has only some 1,500 bytes left under 90,000; calculations are in too (799, 800); and all code of the registers: `slice/register-list`, `slice/registers` and `slice/register-imports`. `substrate/obligations` is cut, and `nrh3zb8ea` mended with it (780, item [803](rulings/803.md)). The registers' contracts are written ([`fg-registers-papers.md`](../engineering/slices/port/owed/fg-registers-papers.md)); the types they need of `found/calc` (728) and `found/civil-time` (714) are there. What others owe by items [713](rulings/713.md) to [715](rulings/715.md), and in what order: [`rulings-figures.md`](../engineering/slices/port/owed/rulings-figures.md).
- What is taken out by his answer of 25 December on follows ([716](rulings/716.md)): the acts, on paper alone but for a register's import, that remove a whole follow, watch, request or sweep: [`rulings-716-718.md`](../engineering/slices/port/owed/rulings-716-718.md). `slice/following`'s family is written so (item [823](rulings/823.md)).
- What is taken out for his five answers on court orders ([727](rulings/727.md), [731](rulings/731.md), [734](rulings/734.md)): the papers are changed and the canon in part (`a74mwp`). The code goes in one unit with `wave10-pieces-2`, and before a first case is signed: [`court-orders.md`](../engineering/slices/port/owed/court-orders.md). One document that is unlawful to possess may still be destroyed in a published case, as built (item [772](rulings/772.md)). **The porting session must have that page, and the prompts of waves 9 to 13 must not call `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` or `qd8st048v` open.**

**What the canon words as not built** still holds as worded: `8fe7av`; `wp95fe`, narrowed (`chy90v1sh`, item [827](rulings/827.md)): no screen shows what was removed from an imported edition, and an owner can't lift a refusal yet; `71d1gb` (the docket's); `1a76ee`, narrowed again (`c9mz2g75g`, item [825](rulings/825.md)): no screen shows a followed portal's list yet, and the inbox and the registers take no reason; it goes with that screen and those two; `0vxfpt`, reworded, which can go once the registers' family has landed; `nj9e72`, narrowed to the standing and the linked states of facts outside money (items [816](rulings/816.md) and [817](rulings/817.md), `c4ad0cms2`); `8tgk19`, which goes with `slice/litigation-holds`; `pwvwan`, with `slice/escalation`; `thntxt`, with `slice/assistant`. `a74mwp` says that what carries out a court's order is still to come out.

## Folds

**For the port:** it says when a family's contracts or code want one. One worker folds a family, by the words in its page under `port/owed/`, one fold a family, before its first piece lands; the keys follow what the papers cite. The models are `fold-529-*`. Folds of one wave go fastest by one worker for several families, each in its own pull request.

**Nothing else that the port has asked for waits,** but what is listed below. File safety's three (`5e6awq`, `9td2dh`), `kernel/record-forms` (`2aj85f`), `substrate/money-sums` (`h4cjzp`) and `substrate/obligation-forms` (`2c0b51`) are folded.

**Reasons that begin with a web address** (item [790](rulings/790.md)): `pv4be6` holds for every reason that nothing can cut later. The thirteen packages of the substrate that owed it all do it on `main` (items [801](rulings/801.md) to [803](rulings/803.md), and [807](rulings/807.md)); `declineReading` of `intake/interpretation` does since 783. The other packages above the substrate that keep reasons haven't been gone through.

**To apply one:** read the entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` for each package whose list it makes out of date; rename the file without `-WAITS`; name the change in its item; `canon applied <question> <change> --as architect`.

All that wait are in `docs/canon-index/population/rulings/`:

- **The docket's two, right before `wave10-pieces-6` lands, when Port asks, in this order:** docket-2, then court orders. `slice/docket-signing`'s entry, which the first brings, must be in the canon before that merge, or `canon merged` can't read who must act.
- **First, for the docket's code** (wave 10): `fold-529-w10-docket-2-pieces-WAITS.json`. Never sooner. Read against the entries and the bound contracts on 26 December. It names the packages' own contracts as sources (`txae3x`'s too), retires `71d1gb`, and narrows `wp95fe`: the owner's act goes, the screen stays. `slice/docket-signing` gets a new key, since a fold can't bring `7j5xwa` back.
- **Second, for the code on court orders:** `fold-734-court-orders-code-WAITS.json`, not tried, but read against the entries on 26 December: its texts are theirs but for the orders. It leaves the words of `4wkpe7` to the first. It retires six rules and rewords eight entries (`4k6wt1` is done, item [827](rulings/827.md)), `693q64` and `7jqj2r` by his answer to `qr37stc50`, which is marked applied with it (and has what item [761](rulings/761.md) added to `7jqj2r` and `0ww3af`); it raises notices on many packages that owe nothing, which are closed at once.

Then `canon package-keys` for the packages they name.

## With Bob

**One question is open in the viewer (1),** as `canon questions` said at 03:16 UTC on 26 December: [`q0nrfxk5y`](https://civicsmith-canon.believeinoakland.workers.dev/#question:q0nrfxk5y), on `cg7pwa`: may the assistant be given a reading guide written in a language its check can't read? Recommended: no, and members use it as ever. It holds no work: until he answers such a guide passes, and none is given before `slice/assistant` has its code. With his answer `slice/guides`' check may have to say "I can't read this". A new question is raised there first, and gets its place here by subject.

**To tell him, or to mend, not settled** (item [833](rulings/833.md)): since 830 a telephone number joined by a dash or a point to more digits, as "555-0100.12" with a footnote's figure, is no longer found, so it isn't covered in a draft or a published copy either; and a workbook's sheet names are held as written. `vkn739` has no such exception.

**No cut waits for his eye.** *Not drawn:* `intake/capture`, `slice/find` and `slice/contradiction` (90,808 bytes) have no room for an addition, nor has the paper of `slice/determinations` (89,940 bytes); `intake/interpretation` stands at 93,261 bytes. Each drawing goes to him first (528).

**Beside the questions:**

- **Approved, waiting for his word to start:** measuring the folding once, on some 40 rulings (527).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
- **The port state page** is the private artifact "Civicsmith port state", slug `80684570-1eb9-48b5-8d60-240d733b95a1`, last updated on 26 December, 02:46 UTC (version 1798253317-0f36). Each time he says "update port state", a worker updates that same artifact, by the rules and commands in [`port-state-notes.md`](port-state-notes.md). Its source is the live page: read it with `read_artifact` and edit that.
