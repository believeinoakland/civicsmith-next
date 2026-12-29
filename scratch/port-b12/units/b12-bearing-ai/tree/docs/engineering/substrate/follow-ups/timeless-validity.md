# Follow-up: a timeless validity in `kernel/dimension`

Answers `entities-port.md` question 1 (`fhtf5y`, `tehk02`; harvest map §6 item 286). Branch `claude/kernel-dim-timeless`.

## Decision (technical)

`Relationship` gains an optional `timeless?: true`. A timeless relationship's `valid` states no bound (`from` and `to`
both `null`) and is read as every moment: it holds at any moment asked, is never marked undetermined, and sets no start
a path holds from. Without the mark, an open validity stays undetermined, never "always", as `found/civil-time` reads it.
*Tradeoff:* a flag beside `valid` rather than widening `valid` to `Validity | Timeless`. The flag keeps every existing
promise (`valid` is still a `Validity` in its one form, `ajd3xa`; every answer that conformed still conforms), at the cost
that a reader must read `timeless` before `valid`; the contract says so. The mark is per relationship, not per kind, so an
owner whose kind mixes dated and undated relationships can answer each as it is.

## Contract items changed, with their users

- `kernel/dimension` `Relationship`: adds `timeless?: true` and its doc. Users: `substrate/entities` (produces it now),
  `substrate/traverse` (reads it now); every other substrate package that will answer a `NeighboursRead` (analysis,
  contracts, judgments, law, money, norms, obligations, organisations, policies, standards, ties, time) may use it.
- `kernel/dimension` `AnswerNonconforming` (doc): a timeless relationship stating a bound, marked undetermined, or with a
  mark other than `true` is refused. Users: `substrate/traverse` (passes the code on); no code change needed.
- `substrate/traverse` `Walked` (doc): the order's "earliest date" ignores timeless hops; a path of timeless hops holds
  always and comes first. Users: `substrate/money`, `substrate/ties`, `substrate/time` depend on traverse; none
  orders by it in code yet.

## Code

- `kernel/dimension/src/neighbours.ts`: `timeConforms` judges a timeless item before `validityConforms`; `rederive` alike.
- `substrate/entities/src/neighbours.ts`: declared relations and `resolves_to` hops are answered timeless, unmarked.
  (Aliases and scheme identifiers are not hops of its read, so nothing there changes.)
- `substrate/traverse/src/paths.ts`: a timeless hop's start is `"always"`; `pathOf` skips it for the path's start, and
  `comparePaths` puts "always" before every instant and an unsettled start last.

## Tests

Node: `kernel/dimension` (neighbours and re-derivation, conforming and every breach), `substrate/traverse` (a timeless
hop at 1850, 2026 and 2999; ordering). workerd: `kernel/dimension` (a timeless row over a real store), `substrate/entities`
(declared and resolution hops timeless at any moment). `turbo typecheck test --filter=...@civicsmith/kernel-dimension`:
45 of 45 tasks pass; Biome clean.

## Owed

- `kernel/dimension/CLAUDE.md`'s contract paragraph could name the mark; not edited here.
- No canon fold: `fhtf5y` and `ajd3xa` hold as written. The coordinator records the decision under item 286.
