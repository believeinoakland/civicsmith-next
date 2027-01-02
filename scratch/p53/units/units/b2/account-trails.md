# B2, trails of a hidden project (nxwcj3xe0) — claude/br-b2-figure

NO TEST RAN. Type checks clean: money, money-sums, edge/words, the 9 other substrate and 10 slice packages whose worlds start money, tools/world-docket, tools/world-imported, app/plane, ui/subjects, ui/projects (tools/world has no check of its own; it is built as a reference of those). biome clean. main isn't taken in. Contract of money: 99,981 bytes of 100,000 (19 free).

## Built
- `MoneyStart` takes `position` and `fence` (required). They are typed by shape, as money's `PositionReader` was already ("which money imports not"), so there is no new dependency. app/plane gives both already by `common`.
- The places, found by the types (`MoneySetId`, the tables `money_set`, `set_act`, `proposal.money_set`):
  - `readSet`, `actInSet`, `proposeToMoney` (an inclusion) and an edited acceptance: `set_unknown`, the same as for no such id (`setRow`).
  - `openMoneyProposals` (open, set aside, `of`), `acceptMoneyProposal`, `setAsideMoneyProposal`: not listed, `proposal_unknown`.
  - `setsOf` by what sets concern and by project: left out, and not counted in a page; a position naming one is `position_malformed`.
  - `factsAttributed`, `setsIncluding`: left out. `removed` of a set is told only inside a set that is told.
  - money-sums `detectorResults`, `detectorNoticedBy`, and the count of undetermined: a result whose SUBJECT is such a set was told with its id. Withheld now, by the new `isSetTold`.
  - `factsResting` takes `hiddenReader` as a third argument: a trail of a hidden project that the paper is limited to isn't said to be left behind (as analysis has it). compose.ts passes `common.hidden`.
  - The id: it was a sequence, so a gap told whoever began the next trail that a hidden one exists. New ids are opaque, old ones are still read (as CALC). Sets are therefore listed by when they were begun, no longer by id.
- An open project's trail is read and listed by every member, its `focus` told. To begin one for it, act in it, or accept or set aside what is proposed for it: `focus_refused` unless joined (an administrator who hasn't joined too). `createSet` answered `arguments_malformed` for a project out of sight; now `focus_refused` for that and for one not joined, alike.
- Trails of no project: unchanged.
- Words: `money.focus_refused`, and `set_unknown` says "that you can see" (edge/words refusals.ts).

## Decided by me, for the reader to weigh
1. An attribution may still name a project; it counts toward the contract only for whom it is told to, and `unseen` stays false (8vc2p7: a total doesn't move). No page makes one with a project.
2. To PROPOSE asks no more than to read: an AI in a run over a question has no joined project by its sight, so refusing would stop it for a member who has joined.
3. Setting aside counts as acting.
4. `isToldOf` (a proposal made in a run over a project) still goes by sight, not the fence: landing T's.

## Cases, none run
New: packages/substrate/money/test/trail-hidden.test.ts (4 cases), packages/substrate/money-sums/test/trail-hidden.test.ts (1). Run each by `once` first. Traced by hand against the ops' refusals: `createSet`, `actInSet`: member, text, set, joined, fact, act; the proposals as in trail-aside.cases.ts; the detector as in detector-sight.cases.ts, with subject "set".
Changed: sets.cases.ts (the id's form; `focus_refused`; Bo's `focus: null` of Ann's hidden trail is out), resting.cases.ts and tying.cases.ts (third argument). Worlds: 21 in packages (money and money-sums among them), 3 in tools; those where no case makes a set of a project answer `null` and `fenced`.

## Overlap
- Landing S (origin/claude/sm-b35-s, 3c5adbcf8e): in money only one line of test/workers/words.cases.ts; not its sets. Same files, other lines: compose.ts, the worlds of case-drafts, citing, contradiction, contradiction-acts, question-reading, reevaluation, review-copies, steps, and tools/world-docket, tools/world-imported. S puts open projects into an administrator's `sight` as `readsOnly`; the fence and `position` don't change by it.
- claude/br-b2-judge: packages/substrate/obligations/test/workers/support.ts has three new lines here.

## Entries to fold
- 7gkfw3 (rule): "A trail or an attribution begun for a project is told to whom that project may be shown: of one that isn't hidden, every member; of a hidden one, who is in it. To anybody else it is as an id that names nothing, and counts nothing. Only who has joined the project begins one for it, acts in it or decides what is proposed for it. One of no project is the whole team's." Owes: ui/subjects (below); nobody else.
- 0htwma (rule), one sentence: what an attribution of a hidden project counts is counted for who is told of it alone. Owes: nobody.

## Must act
- `substrate/money` `MoneyStart`, `factsResting` -> none: compose.ts and every world give them here.
- `substrate/money` `MoneySet`, `createSet`, `actInSet`, `acceptMoneyProposal`, `setAsideMoneyProposal` -> `ui/subjects`: NOT done here, since the pages are another worker's (/home/user/br-b2-pages). (a) `focus` is now told of an open project that the member hasn't joined, and the trail's page starts the next trail with it (src/money.ts, `startTrail(view, given.focus)`): that is refused to them. (b) The page offers the acts in such a trail to who hasn't joined; they should be left out, with the way to join. (c) The sentence nfg7q9qvh asks for should say: of a hidden project only who is in it reads the trail; any other, every member.
- `substrate/money` `isSetTold` -> `substrate/money-sums`: done here.

## Notices
- nxwcj3xe0: mended here; close with the pull request.
- Raised today. The canon adds a text to the open notice on the same item, so two have no id of their own:
  - npy1zj6rj, substrate/money `factsWent` (gone-of-hidden-table): true of origin/main and of this branch.
  - added to nj1rr41cy, substrate/obligations `standsOn` (stands-on-payment): only on this branch; on main the match is told openly (nkzcjq4c2).
  - added to n47rpg6gh, substrate/obligations `Transition` (match-limits-pass, with read-figure.md's addition as 3): 1 and 3 only on this branch; 2 true of origin/main too.
  So nj1rr41cy and n47rpg6gh may be closed only once these parts are mended too: the worker on br-b2-judge has to know.
- No open notice told any of the three before.
- `canon stale substrate/money --local`: citations of vkn739 have its old title; older than this unit, left.
