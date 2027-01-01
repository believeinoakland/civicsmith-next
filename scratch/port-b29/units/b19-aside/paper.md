# b19-aside: Power, Money trail and Standard show what was set aside, and take it up (paper, by the code at 3905f7837)
Notices nm5w1896p, nekfe2qxh, n88p1v700; canon b386fv. S = packages/ui/subjects/src. Form followed: `asideHere`, S/calculation-proposed.ts (b18-aside).
In short: Power needs ui/subjects alone. Standard needs an address for a project's proposals. Money needs one filter in substrate/money.
Nothing was run. Read by search and not whole: `proposalsTold` of kernel/work (taken by its contract), the shell's `row`/`act`, the rulings 1229 and 1249.

## 1. The operations
| page | read | set aside asked by | narrowed to the page's thing | pages | takes one up |
|---|---|---|---|---|---|
| Power | `openOfficeActsProposals`, substrate/office-acts/contract.ts:703 | `aside: true` | `of` = the power's id (exists; works with `aside`, src/proposals.ts `openRun`) | `after` = id, `limit` ≤ 200 | `acceptOfficeActsProposal` :721 |
| Money | `openMoneyProposals`, substrate/money/contract.ts:1715 | `aside: true` | **nothing**: `request` and `about` (projects, questions) only | the same | `acceptMoneyProposal` :1732 |
| Standard | `proposals`, substrate/norm-binding/contract.ts:1267 | `state: "set_aside"` (those adopted since included) | `project`, id or `null` for none, as the page's open list; or `about` in its place | the same | `acceptNormsProposal` :1189 |

- `readSet` (money :1555), which the trail draws from, gives in `proposed` only open inclusions (src/sets.ts `setView`: `aside_by IS NULL`).
- **Smallest change beneath, money:** `openMoneyProposals: Op<ProposalsAsked & { readonly of?: string | null }, …>`, `of` = a trail: only inclusions proposed for it. Same form as office-acts (`parseOpen`, its src/declare.ts:213). `parseProposalsAsked` refuses an unknown field, so money needs that parser too, and `AND (of IS NULL OR money_set = of)` in the SQL of `openMoneyProposalsRun` (the column exists). An id of no trail finds nothing.
  substrate/money isn't Port's by worker.md, and joint 40 doesn't change it. Cost: 64 package.json name it, so ci runs those once; best landed with another change low in the tiers.
- *Fallback with nothing beneath:* the page asks 200 of the whole team's and keeps this trail's. Past 200, a trail shows an empty list that says "There may be more than these."
- Office-acts and norm-binding: no change needed.

## 2. What is told, and to whom
- **Power.** Listed only where the call sees the act, the document as read, its words and the run's project (`tellingTo`, `isThere`). Another member's reason, and an AI's `why`, are cut by `proposalsTold`; the page then says "No explanation is shown."
- **Money.** `toldTo`: the figure, the trail and the run's project must be seen. The reason is cut in the same way. `of` tells nothing new: a trail is answered to every caller, and what is hidden is filtered row by row.
- **Standard.** `proposalsSeen`: every rule, passage and event named, and the project in full. The reason is cut in the same way.
  *Special:* where the caller may not see what it was adopted as, `taken` is `null` and the row looks not taken up; the act is then refused `proposal_adopted`. The contract says so ("answers it as open"). The page adds nothing beside it.
- So none of the three pages tells of a proposal, reason or document that its read doesn't already tell that caller. The project's list tells the same rows today.
- **Acts, one set aside:** all three accept it (`isUntaken`; `uptake === null`; "set aside or not"), judged again by the same sight, else `proposal_unknown`, and at most once.
  - Power: as proposed or edited; the act and the part can't be changed (`arguments_malformed`).
  - Money: the op takes edits, the page offers as proposed alone, with the member's own reason. **`act_standing` where the figure is in the trail already.** One put in by hand after it was set aside stays listed: `decidedSince` is applied to the open ones only.
  - Standard: as proposed, always with a reason, and with a `declaration` where something is left open (`leavesOpen`, S/standard-forms.ts:628).

## 3. The pages, today and after
### Power (S/power-proposed.ts, power-page.ts, power.ts)
- **Today:** asks the open ones by `of`; section "What is proposed" (`screen.power.proposed`) above the acts. One decided stays in place for its receipt (`memory.decided`). The section isn't drawn where nothing is open.
- **After:** a second read `proposedAside`, ten at a time; `memory.turnedAside`; `setAside("proposed", …)` at the foot of that section. Row: act, part, words, whose, passage and why (`whole`), "Proposed on", member or mark. Acts: "Take it up as proposed" and "Change it first", with the form.
- Points where a copy of Calculation goes wrong:
  1. `memory.decided` is a list, and `howOf` takes the first. One set aside and then taken up here would stay "aside". `decidedAs` must replace the entry of that id.
  2. As `isDecided` of Calculation: one set aside here, once it comes from the list, can still be taken up.
  3. Ids that the aside list has leave the place above; turning either list clears `decided`.
  4. The section is drawn where open ones, decided ones or set-aside ones exist, or either read failed. `proposed-says` ("None of this counts until a member takes it up.") is true of both, so no "none" text is needed where only set-aside ones exist.
  5. `power.ts` draws it before `state(uses)`: a failed read of the acts doesn't hide it. Keep that.
### Money trail (S/money.ts, money-page.ts, money-figures.ts)
- **Today:** `inTheTrail` draws "Include with a reason" and "Set aside" in the figure's row. One set aside leaves the table as the trail is read again, receipt included, and is seen nowhere on the page.
- **After:** where the address is a trail (`isTrail`), a read `proposedAside` with `of`, ten at a time, each with its figure (`askListedFact`); fold beneath the table (`figuresOn`), before the links. Row: the amount linked to `moneyAt`, its source, the reason proposed (`explained`), when (`screen.power.proposed-on`, existing), and `acceptMoneyProposal` labeled `screen.money.include`.
- Where the latest act on the figure is `include`, no act is drawn; the row says that act and its reason, as the trail's column does (`codeWord("money", act)`). *Else a button that is always refused.* One left out by hand can still be taken up.
- A figure not read: `unread(…)` in place of the amount; the act stays, as the proposal itself was told.
- One just set aside stands in the fold as soon as it is read again; one taken up says "Taken up since by …" and its figure enters the table. No memory of those decided: the row was lost before too.
- **Proposed facts** (`fact`) belong to no trail. No page of ui/subjects shows an open one or sets one aside, so none is built.
### Standard (S/standard.ts `proposedOn`, `askProposals`, standard-page.ts)
- The page of ONE rule shows no proposals. They stand on `/app/standard`, by the menu "Made for" (`memory.project`, first "No project").
- **After:** `askProposals(project, turned, state)`, asked a second time with `set_aside`, ten at a time; `memory.turnedAside`, emptied when the menu changes; the fold beneath the open ones, outside their `state(…)`. Row: `proposalSaid`, `explained(why)`, who proposed it; the same act or opening press as an open one; the form beneath (`takingUp`, `takingUpOpen`, with `more` of ITS read).
- To take care of:
  1. Take the drawing of acts and form out into one function for both lists. `memory.proposal` is one id for both, so one form stands open.
  2. Set aside while its form is open: today `memory.proposal` stays, "Enter a rule" stays hidden and no form is shown. `then` must empty it (`sent(memory, "declare")`).
  3. The early `return null` must count the set-aside ones, and a failed read of them.
  4. "It is no rule of your team's until a member adopts it." is untrue of one taken up since: leave it out there.
  5. Turning the aside pages closes the open form, as the open pager does.
- It never asks why (`reason: "none"`, sends `null`), so for those set aside here the row says "No explanation is shown." See 7.7.
### All three
- Unread aside list: `state(read, …)` as `rest`; the open ones stay. Waiting: nothing drawn. More than ten: "There may be more than these.", no count, `pager`.
- In both reads for a moment: drawn once, among those set aside.
- **New words: none.** From the shell `screen.shell.aside*`, from the page its own labels.
- `screen.power.aside-help` and the three acts' words (edge/words acts.ts:1319, :1353, :1388) become true as they stand.

## 4. The project's list (packages/ui/projects/src/aside-kinds.ts)
- `offices`: the row knows `act`. `"power" in act` → `/app/power/<act.power>`. An act on an occurrence of a duty → `null`: no page shows those. The list then says "One without a link can't be taken up on any page yet." (existing).
- `figures`: `"inclusion" in one` → `from("money", by.project, one.inclusion.set)`, the trail's own page (`AT.money` takes `:within`). `"fact"` → `null`.
- `rules`: a force, relation, adoption or imposition knows its rule, but does NOT stand on that rule's page. The link goes to the list, and the list opens at "No project": plain `/app/standard` would land where the row isn't seen. So `/app/standard/<project>` opens it with that project chosen, as `/app/money/<project>` does.
  - Then `subject` is a project: `asks`, `named` and `draw` of standard.ts test `subject === null` and must also test `isProject` (now in money-page.ts:209; move to parts.ts). `memory.project` becomes `string | null`, `null` = not chosen here, so the address counts.
  - `norm` with `project: null` → `/app/standard`; all else → with `by.project`. Remaining gap: a force, relation, adoption or imposition from a run over a question is held for no project and `HeldProposal` doesn't say so. The member then has to choose "No project". Exact only with a new field in norm-binding (35 packages name it).
- Rows taken up since get no link already (aside.ts:93).

## 5. Contracts and declarations
- ui/subjects/contract.ts (102 lines, 8,833 bytes), comments alone: `power` ("take up, change or set aside what is proposed": add those set aside); `moneyTrail` (what a trail shows); `standard` ("lists every rule held and those proposed": add set aside, and the address of a project).
- substrate/money/contract.ts (1,764 lines, 99,967 bytes): the type and comment of `openMoneyProposals`. ui/projects/contract.ts: unchanged. I found no size limit on contracts in tools/; I searched by name only.
- S/ops.ts: `openMoneyProposals` added to the `Pick<typeof money, …>` and as `opRef("open_money_proposals")`. The other reads are there.
- app/plane: no row. tools.ts:616 sends no `of`, and ui/projects already calls all three reads in a member's session. Bundler: no new package. No package.json, so no lockfile change.
- ui/subjects/CLAUDE.md: item 49 (Power), and one line each for Money and Standard. ui/projects/src/parts.ts: the address constants beside `CALCULATION`.
- **Joint 40:** its large part of ui/subjects (standard-parts.ts, standard-provisions.ts, standard-forms.ts, standard.ts) is in this branch already. What is still only there: `due-working.ts`, a case in subjects.test.ts (near :1132) and `screen.due-date.uncertain-office`. None of it meets this unit. Its later office-acts differs from ours: take main in before the first run.

## 6. Tests
**Old cases, by reading: none becomes untrue.** Those nearest:
- ui/subjects/test/subjects.test.ts:4088 (`decided` after setting aside) holds if the entry is appended and the old one of that id is filtered out. :4103–4109 hold: the aside read is missing there, so it is waiting and draws nothing. Fixture `powerWith` :3825.
- :2226 (money), :2536–2660 and taken-in.test.ts:142 (standard) give no aside read: the same. The standard fixtures lack `at`: don't draw it for open ones.
- ui/projects/test/aside.test.ts uses `hunches`, `follows`, `figures` refused and `options`: untouched. money's shapes.test.ts and sets.cases.ts send no `of`.

**New, in small files of their own:**
- `ui/subjects/test/power-aside.test.ts` — the reads of `powerWith` (power, uses, askedWork, proposed) and `proposedAside` (`openOfficeActsProposals` with its events and documents).
  1. The page asks the set-aside ones by `aside: true` and `of`, apart from the open ones.
  2. With none open, one set aside is told with who and "No explanation is shown.", and is taken up as proposed and edited.
  3. One set aside here is told once when the list has it, and taken up from there counts as decided.
  4. The aside list refused: said, and the open ones stay.
- `ui/subjects/test/money-aside.test.ts` — reads: `set` (`readSet` and each figure as `FactAsked`), `proposedAside` (`openMoneyProposals` and each figure).
  1. Asked with `of` = the trail, and not on the page of a project or of a figure.
  2. Taken up with the member's reason.
  3. No act where the figure is in the trail by hand; an act where it was left out.
- `ui/subjects/test/standard-aside.test.ts` — reads: `list`, `projects`, `proposals`, `proposalsAside` (each with the rules, documents, events and labels named).
  1. `/app/standard/PROJ-1` asks both reads for that project; the menu's "No project" then governs.
  2. A relation set aside is taken up at once; an imposition by the form, with the rule read beside the ASIDE list.
  3. One adopted since has no act. Setting one aside with its form open closes the form.
- `ui/projects/test/aside-links.test.ts`: the address of each shape of `offices` (power, occurrence), `figures` (inclusion, fact) and `rules` (norm for none, norm for the project, force).
- `substrate/money/test/workers/trail-aside.cases.ts`, named in workers.test.ts: two trails, one inclusion set aside in each; `of` gives its own alone, with `aside` and without; to a caller outside the run's project, nothing.

## 7. Decided here (no ruling makes these)
1. **`openMoneyProposals` takes a trail (`of`), as the read of office acts takes a power.** *Tradeoff:* a change low in the tiers; without it, every trail reads the whole team's list.
2. **Each page shows what was set aside at the foot of where the open ones stand, by the shell's list, whole and with the acts of an open one,** as on Calculation. *Tradeoff:* one more read as each page opens.
3. **A figure that a member put in the trail by hand since is told as that, with no act.** *Tradeoff:* the proposal never reads as taken up; it wasn't.
4. **`/app/standard/<project>` opens the list of rules with that project's proposals chosen.** *Tradeoff:* a new form of address, and the gap told in 4.
5. **A link stands only where the page can take that one up:** none for a proposed figure of no trail, nor for a statement on an occurrence of a duty.
6. **On Money and Standard one just set aside moves to the list at once and loses its receipt; on Power it keeps its place until the list has it.** Each as its page does today.
7. Left out, seen on the way, to be raised as notices or not by the coordinator: Standard never asks why one is set aside, though b386fv lets a member say why; Money can't be set aside without a reason (`screen.shell.reason-needed`), though its op takes `null`; no page shows an open proposed figure of no trail (`fact`), nor one on an occurrence of a duty.

For the canon (Arch): b386fv, the pages Power, Money trail (inclusions) and Standard join those that show what was set aside; its "Not built yet" stays true of the rest. a1s848, ctghwy and pex8b5: the act "Take up what was set aside".
