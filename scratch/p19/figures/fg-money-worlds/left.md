WAITS TO LAND: claude/w8-question-family (pull request 788), still open when last looked. 787 is open, auto-merge off, head 9dd438d57, nothing further to push.
9dd438d57 (the mends of V1 to V3) was read again: no fault found. 787's description is up to date (blind check, mends, decisions 2 and 7, notices ndjebgje8 and nqykt2xjb added as left open). Key lists are in step; `merged --dry-run` raises nothing.
Once 788 is on main: merge origin/main in (788 and this branch both change edge/words/test/read.ts, six worlds, pnpm-lock.yaml, tools/world-docket/src/beneath.ts); take `scheduler` and `contribute` out of `startMoney` in the worlds of slice/citing and slice/question-reading; drop "Owed by others" from the unit's page and the "Held back" line from the description; run `canon package-keys --check --since origin/main` and `canon notices --below`; push.
Known faults: none. Questions for Bob: none.

--- earlier ---
Pull request 787 (claude/fg-money-worlds) is open; its description is the builder's account:
The last step of the split of `substrate/money` (`docs/engineering/slices/splits/money.md`, "When it is built", 5). What is owed: `docs/engineering/slices/port/owed/fg-money-worlds.md`.

## What it does

- **`substrate/contracts`**: `contractValue` and `debtService` take what a member chose for the answer (which state of a figure counts, which facts by themselves, over which period), or `null`. The answer gives the choice back; each side says what is left out and why, and one that waits says what for, every state shown and none leading.
- **`substrate/money-sums`**: its `contractMoneyReader` judges the choice and sums by it, by the same function as every other sum. A debt whose figure's states fall on different dates, which always waited, is due on the date of the state chosen.
- **`substrate/datasets`**: a money fact written from a table takes the row's standing, where a column of the role `standing` says it, or else the table's, with the source's words and passage, read afresh so that a correction holds at once. The date a member gave the table's source goes along, to order the states of a figure.
- **`substrate/money`**: `scheduler` and `contribute` are gone from `MoneyStart`, and all 19 worlds are brought into step. The world of `slice/export` starts `money-sums` too (that of `slice/contradiction` did already), and the list in the test of `slice/restore` names it. Money no longer depends on `kernel/scheduler` but in its tests.
- **`edge/words`**: its test lists whose words the two new types of codes have. No new word.

## How it was checked

After `main` was merged in: `pnpm check` passed on `substrate/contracts`, `datasets`, `money`, `money-sums`, `edge/words`, `slice/export` and `slice/restore`, and the whole repository type-checked. One new case in `substrate/contracts` (the choice) and one in `substrate/datasets` (the standing); in `money-sums` two cases that stood were extended. The tests of the other worlds' packages are left to `ci`. Nobody else has read the code.

## Contract changes, and who must act

- `substrate/contracts` `ContractMoneyReader`, `MoneySide`, `ContractMoney`, `DebtService`, `contractValue`, `debtService` -> none: the package that fills the reader is brought into step here, and no package calls the two reads yet. New: `MoneyChosen`, `MoneyChosenAsked`, `MoneyLeftOut`, `MoneyWaitsOn`.
- `substrate/money` `MoneyStart` -> none on `main`: every world is brought into step.
- Comments alone, promising more where they promise anything new: `contractMoneyReader`, `bindingResolver`, `writeMoneyFromTable`, `DebtServiceRow`, `registerMoneyReader`, `Contracts` -> none.

`canon merged --dry-run`: no notice.

## Technical decisions

As the text of an item of harvest map section 6 (a session, under Bob's delegation; readings, none of it Bob's words):

> **How a choice reaches a contract's money, and a table's standing its facts** (25 December 2026; for items 714 and 770). (1) `substrate/contracts` declares the shape of a choice and of what is left out or waited for, since it stands beneath `substrate/money-sums`, but judges nothing: the choice goes on as given, and the reader above refuses what it can't read, naming whose each code is. *Tradeoff:* the shape is written in both contracts; the compiler holds them together. (2) *Reading:* where the states of a debt's figure are due on different dates, a choice tells the date by the judge that tells the amount, and the figure is due once. (3) A side names no longer period that would serve; `contractChecks` does. *Tradeoff:* whoever shows a contract's value and wants to suggest one asks the checks. (4) A row's cell of the role `standing` goes with its fact whatever the binding maps, since the table's columns state it. *Tradeoff:* a member who doesn't want it read declares the column with no role. (5) *Reading:* where nobody has said how settled a table is, or it says so row by row, nothing is told to money, so the fact reads as not looked at, never as "the source says nothing". (6) The table's standing and its source's date are those said of the declaration whose passage the fact cites. *Tradeoff:* what was said of the same bytes captured elsewhere doesn't count.

## Left open

- No screen offers the choice yet (`claude/fg-money-shown`).
- `claude/w8-question-family`, not on `main`, has two new worlds (`slice/citing`, `slice/question-reading`) that give `startMoney` the two fields. They don't compile once that branch takes `main` in, until the two lines go.
- For the canon: one sentence of `nj9e72` is untrue with this landing, "A money fact taken from a table has no standing from that table yet."

**Questions for Bob:** none.

**Known faults:** none.

## Notices

**Met by this pull request:** `nmcvmvar9`, `nmr0mhkr9`, `nx9hg7m5v`, `npkdxnh9v`, `ne7k5n8wc` (`substrate/contracts`); `nh7jyn5sy` (`substrate/datasets`).

**Left open, on what this branch doesn't touch** (item 533). None names an item changed here (searched by name in all of them; their texts weren't each read whole):
- Of packages where only a test's world changed, on their own acts and waiting for their own jobs (`naz9bv97g`, that an export renders a fact's standing, and those of `substrate/analysis` on figures, `claude/fg-analysis`, among them): `slice/contradiction` `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n2atpcpzj`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`, `nwaqt42ed`, `necg8rna7`, `n5xvwpzyh`, `nrhpegsbs`; `slice/export` `n7gkjtvqd`, `naz9bv97g`; `slice/following` `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `n4xy4nd6h`, `nm7bt8c7x`, `ncayvgnvg`, `n728sn36y`, `n3kk52dev`; `slice/import` `npf3wx2xw`, `nwyam7e8z`, `nz2svs4qt`, `nmee9kmve`, `n202ymrgg`, `n2t864z4d`, `ndy6ma76z`; `slice/inquiry` `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `npgfr9p8z`, `np5jffa8d`, `naadn3r54`, `na4266p6x`, `nafkzvvdn`, `nwcd1neqz`, `njp3pch5p`, `nd8ap6bdj`; `slice/registers` `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `ne3tezdp4`, `n4df3fj3s`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `n29z840w1`, `nyc4xngpb`, `n3jgfs3k5`, `nnpdkxr3q`; `slice/review-copies` `nzp6r9we3`; `slice/steps` `nddaazns5`; `substrate/analysis` `n1tmjnj7r`, `n22qs9hxv`, `n2aj3pv7k`, `n3dra1fha`, `n55ydjba9`, `n6vd69n9m`, `n9499rgwc`, `nctrnjjx9`, `ned1hek6p`, `nkhd9k4wh`, `nsjfrhsxx`, `ntjh76kjx`, `nyxsj5w4z`, `n2wrjj1pq`, `nbfjwbfsj`, `nnzf6pbyj`, `nmbp3tgwf`, `nvabg0vgc`.
- Of packages that `edge/words` words or these use, none changed here: `slice/public-read` `nkj0kn8ec`; `tool/case-checker` `nht6agymd`; `intake/acquisition` `n49q578sx`; `slice/action` `nrc1mh7ag`, `nneeqyyyj`; `slice/case-facts` `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging` `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/determinations` `np71q4whx`; `slice/docket` `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/question-reading` `nxmts7eb0`; `slice/network` `nhznt452y`; `slice/publication` `nh4r66rgp`, `nn0bvdwv0`; `substrate/norms` `n9b2p9a74`; `substrate/time` `n4ekap81t`; `slice/projects` `njmekaycm`, `ndqwb1yt1`.

---
_Generated by [Claude Code](https://claude.ai/code)_
