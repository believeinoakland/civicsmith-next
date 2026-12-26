Meets the lines of `docs/engineering/slices/port/owed/rulings-figures.md` on `found/calc` (harvest map §6 item 714). What is owed after it is in `docs/engineering/slices/port/owed/fg-calc.md`.

## What it does

- **`found/calc`**
  - The words of a figure's standing, its resolution, the way of combining and the state chosen: `FigureStanding`, `FigureResolution`, `Combining`, `StateChosen`, each with its closed list.
  - `statesCounted`: the one judgment of which state of a figure counts for a choice, or that a calculation waits for the member.
  - A new method version, `bio-calc/2`, beside `bio-calc/1`, which is kept and evaluated as it was. In it `group` combines rows over a day, week, month, quarter, year, fiscal year or a period named by its two days (`over`), by sum, last, first, average, highest or lowest. A row that crosses the edge of a period, or is of a coarser one, is never divided: it is left out and named (`leftOut`). Rows whose own periods overlap are never added (`sum_periods_overlap`). The rows' period is found by the column's `role`, not its name. No axis is lost between steps: figures joined from the right table keep their own period, kind and basis, and figures grouped without such a column are added only where their rows agree on it.
- **`substrate/analysis`**
  - A total it composes over a table whose column of periods isn't named `period` now refuses rows of different periods. So does a new calculation whose given recipe names `bio-calc/1`: where that version would miss the periods, it is worked out and kept in `bio-calc/2`. A calculation held is worked out again in its own version.
  - A table answered is kept with its digest, so accepting it is refused where a profile changed since (a fiscal year, a week's first day, a closure) makes it read otherwise. Before, only its count of rows was compared.
  - The settings kept with a calculation hold the day a week begins on and each body's fiscal year, where a step grouped over one.
- **`ui/subjects`**: the total and the share a member asks for in the form find the rows' periods the same way.
- **`substrate/patterns`** names the method version of its recipe. **`edge/words`** has the words of all this.

No screen offers combining over a period yet; that is `claude/fg-analysis`.

## How it was checked

- `pnpm check` passed for `found/calc`, `substrate/analysis`, `substrate/patterns` and `edge/words` as they were built. After main was merged in, without conflict, it passed again for `edge/words` and `substrate/analysis`, which both sides changed; then for `substrate/analysis` and `ui/subjects` after their last changes. The rest is `ci`'s.
- A second reader's findings are settled. The last, that the settings kept lacked the week's first day and the fiscal year, was mended at the landing, with a test.
- What was added after that reader ended was read against the whole contract by another, whose five findings are mended: sums of different periods by way of a grouping, a join or an older recipe; a table accepted under a changed profile; and a share of rows written in `bio-calc/2` without need. `pnpm check` then passed for `found/calc`, `substrate/analysis`, `ui/subjects` and, with main merged in, `edge/words`, whose list lacked `EvaluationSettings`.
- That years before 0 are read rightly was checked by a script, and no test shows it.
- `canon package-keys --check --since origin/main`: the five key lists are up to date.

## Contract changes and who must act

The merge raises five notices, by "Must act" in the unit's page:

- `slice/case-facts` (two): take every version of `methodVersions`; carry a field's `role`, the rows left out, the week's first day and the fiscal years.
- `slice/case-document`: name the versions held by `methodVersions`, and word the rows left out.
- `tool/case-checker`: list both versions, and tell of the later one in the specification.
- `substrate/analysis`: show the rows left out beside what is counted apart, compose over periods in `bio-calc/2`, and tell the assistant of the grammar.

Everything else in `found/calc` asks nothing of its users: `methodVersion` is still `bio-calc/1`, and only comments changed on `sumRule`, `evaluate`, `resultKey` and `checkRecipe`.

## Technical decisions, as the text of a harvest map §6 item

> **How figures are combined over a period, and which state of one counts.** 25 December 2026, a session, under Bob's delegation; it follows item 714. (1) `group` is widened in a new method version, `bio-calc/2`; the older is kept, and recipes stay in it unless they need the new one. *Tradeoff:* until the case packages take the new version, a case can't carry a calculation of it, and refuses it by name. (2) A row that crosses the edge of a period, or is coarser, stands in `leftOut` and not among the undetermined, since its period is known. (3) A row whose period can't be told makes every group it may lie in undetermined. *Tradeoff:* one blank can void every period of its group. (4) Last and first are of the periods that no other surely comes after or before; where several may be and differ, the answer is undetermined. (5) An average carries its count and states its rounding. (6) Only a sum and an average are held to one kind, phase, basis and currency; a highest or a lowest is refused across currencies alone. (7) A choice between states is held to only where their amounts differ. *Tradeoff:* the state shown may not be of the standing chosen. (8) "Latest" waits for the member where a state without a date says another amount. *Tradeoff:* a member is asked a little more often. (9) A fiscal year names its body, `*` for every body's. *Readings of the session:* all of it; none is in Bob's words.

Smaller ones: a row wholly outside a named period shows only in the row counts; an undetermined period, week or fiscal year and a tie share the code `time_undetermined`; two amounts are alike where they read alike, so "1.5 million" and 1,500,000 aren't; a join keeps the left table's period column as the rows' own, and the right table's figures are held to theirs; a grouping's figures are held to all the rows grouped, so a later sum of some of them may be refused though those agree (naming the period among the grouping's columns avoids it).

## What is left open

- The case packages (`claude/fg-calc-case`), and the choices and suggestions a member sees (`claude/fg-analysis`).
- As on `main` today: a total of rows in a column named `period` stays in `bio-calc/1`, which adds two amounts of one approximate month (`2024-06~`). `claude/fg-analysis` moves such totals to `bio-calc/2` once the case packages hold it.
- For the canon: new words for `0fw818` and `xkehs3`, and a sentence of `nj9e72` now untrue of `found/calc`. They are in the unit's page.
- Questions for Bob: none.

**Known faults:** none.

## Notices

None is closed here. `found/calc`, `substrate/patterns`, `edge/words` and `ui/subjects` have none open. Those that `canon notices --below` names:

- `substrate/analysis`, all of item 714: the member's choice, its suggestion and its showing are met by `claude/fg-analysis`, which this branch gives the means: n1tmjnj7r, n22qs9hxv, n2aj3pv7k, n3dra1fha, n55ydjba9, n6vd69n9m, n9499rgwc, nctrnjjx9, ned1hek6p, nkhd9k4wh, nsjfrhsxx, ntjh76kjx, nyxsj5w4z.
- `substrate/money`, the same rule in its own sums, which the units on money write anew: nzc6x7mf5, n14t40wmy, n1t7s6dg0, n30564cdd, nge3j8k0e, nk8rfxazz.
- The rest are on packages this branch only uses or whose words `edge/words` holds. Each is about that package's own code, which this branch doesn't touch (of `slice/contradiction`, n0fcppb25, nc85fdcgd and nqn2wz9ev are item 714's, and are met when its papers become code):
  - `kernel/provenance`: nzc2vycb5
  - `slice/public-read`: nkj0kn8ec
  - `tool/case-checker`: nq2hqr0zk
  - `intake/gathering`: nrwahawp8
  - `intake/inbox`: nq3e5jb3r
  - `intake/source-parts`: n01nen2cc
  - `intake/sources`: n06ezktzn
  - `slice/action`: nrc1mh7ag, nneeqyyyj
  - `slice/case-document`: nacsc5zn1, npm2gc6pc
  - `slice/content`: nnvqx8dy3
  - `slice/contradiction`: n0febwv3y, np4yqcjs2, n8r6sp0a0, n0fcppb25, nc85fdcgd, nqn2wz9ev
  - `slice/determinations`: np71q4whx
  - `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep
  - `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, n5vtqatjy, n04wdshqh
  - `slice/following`: n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x, ncayvgnvg
  - `slice/import`: nwyam7e8z
  - `slice/inquiry`: nwzbapbnm, nwn652cc4, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, np5jffa8d
  - `slice/network`: nhznt452y
  - `slice/operations`: npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt
  - `slice/registers`: n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv, nkd028mj3, ns51gq5c6
  - `slice/projects`: njmekaycm, ndqwb1yt1

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
