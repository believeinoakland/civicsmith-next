# Unit 8: what a record of actions says, and a law that ended

**After the unit on a member's reason, 8b and 9b** (they hold `slice/action-dates`, `slice/action`, `slice/action-keeping`), and after unit 4. Packages: `slice/action-dates` (71,083 bytes), `slice/action`, `slice/action-keeping`, tests of `slice/filing-templates` and `slice/litigation-holds`, `edge/words`.

1. **`n7tj85p2b`, a misstatement in a published case, first; it can go with the unit on a member's reason, which opens the same package:** src/outward.ts:52-58 prints how a member closed an action as what the office did ("it was complied with"). It says what the team did ("We closed it as answered"), or what the office's reply shows, with the reply cited. The rest of the notice has the words.
2. **`1b41t1` (C):** dates after the end of a source go; whoever answers for the action is told once which source ended, when, and what that changes; what was sent stays. Told by an item of the queue. An escalation of an earlier breach goes on. A plan is Port B's.
3. The worlds of two tests give `sources` (`startActionKeeping` in test/workers/world.ts of each).

## Notices it closes: 6

- **contract `slice/action-keeping.ActionKeepingStart`**: one line in test/workers/world.ts: `sources`
  - `nsexf7gv1` slice/filing-templates
  - `n271fb665` slice/litigation-holds
- **flaw `outwardActs`**: the case says what the team did, or what the office's reply shows, cited
  - `n7tj85p2b` slice/action-dates
- **requirement `1b41t1`** "When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is ": dates after the end go, and whoever answers is told once
  - `nm5j47rf4` slice/action: cited nowhere yet
  - `nnct5v8dq` slice/action-dates: cited nowhere yet
  - `nbnhx4b8m` slice/action-keeping: cited nowhere yet

## Newer, 29 December, Port #31

- **contract `substrate/obligations.startedBy`** (1152): a duty that ended with its source tells nobody of the date any more; the date goes, and `sourceEnded.lastDay` is the day that whoever answers is told. The other half of `nnct5v8dq`
  - `n8frn4h60` slice/action-dates: src/teller.ts

**In work** on claude/br-law-ended, with the five still open above. `n7tj85p2b` is closed (1163).
