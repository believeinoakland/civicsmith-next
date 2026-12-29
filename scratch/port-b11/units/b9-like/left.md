# NOW (27 December 2026, 15:50 UTC, Port B #9, the last): this governs over what stands below
Unchanged: paused at f632a8ccf, not begun.

---
# NOW (27 December 2026, 14:55 UTC, Port B #9)
**Paused:** claude/sm-b9-like at f632a8ccf, contracts and pages alone, no pull request, folded (items 1057, 1058). No code before the main chain's packages are in (item 954). Main 3f155b066 is in it, and today's main merges without a conflict.

---
# claude/sm-b9-like: like cases and held-to, in line with 1089

Branch: claude/sm-b8-like with origin/main (3f155b066) merged in; the one conflict was pnpm-lock.yaml (main's, then `pnpm install --lockfile-only`). Contracts on paper and pages only. No pull request.

## What changed

- **Unit 2** (`like-cases-unit-2.diff`, remade against main, since it no longer applied; `like-cases-units-1-2.md`): rule 8 and the comment of `Derivation` now say that the source is asked of the day that sets an occurrence off. Rules 4 and 5: outside the condition is judged first and is in `outside` whether or not the source was in force, never in `notOwed` too; then the source; then whether the amount can be told. `occurrenceAt`'s detail has `outside` or `notOwed`.
- **Unit 3** (`like-cases-unit-3.diff`, `like-cases-units-3-4.md` ruling 3, a table of five rows): an act on a day known to be out of force gives no occurrence, so it is taken from the event (`eventsConcerning`, then `occurrenceAt` by its key, whose `notOwed` says why). It stays a row: `covered` = `no`, no state, no reason (new `CellWhy` `not_owed`). Not known: `derivation.sourceInForce`, `covered` = `not_told`. For uses of powers `obligationOf` at the day stays.
- **The like, found elsewhere:** `slice/policy-use` took its acts from `occurrencesFor` alone, so such an act (the portion overridden that day, or due before the policy came in) would have gone from the count in silence, against `g8fs3a`; it now takes them in, as the table does. A line each in `substrate/like-cases` (`not_covered`) and `substrate/office-acts` (when an occurrence is there).
- **Pages:** `owed/like-cases.md`, `owed/held-to.md` (ruling 8), sizes.
- **Canon:** no text must change (`af60xm`, `gswtca`, `2pb6vf`, `g8fs3a`, `0f52ww` read against it). F9 of `../b8-like/arch-all.md` is settled by 1089.

- **Decided by the coordinator, done after:** an occurrence whose event comes to lie outside the amount limits is recorded once as `discharged` (cause `source_changed`), only where it was recorded before; `stateKnownOn` and the live deadlines follow; back inside, it is recorded anew (unit 2, rulings 5 and 6). As in 1089: one mechanism (`recordPart`), and its two lines of who is told, now by the amounts too. The builder must work out a state for each line, since by a hidden amount they may differ. `overdueNoticed` keeps its recorded changes, as main does (the diff had them leave). No new state, no canon change (`gswtca`: the event itself has no state). Unit 3's rows and counts, and policy-use's, need no change: they go by occurrences and `outside`, and never by recorded changes; unit 3's page says so.

## Checked

Biome passes on all contracts, with the diffs applied too. `tsc -b` of like-cases, office-acts, policy-use: no errors. The diffs with stand-ins: only the missing code (`outside`, `frozen`), and datasets' two package links not yet in its package.json (`substrate/office-acts`, `substrate/people`).

**`canon package-keys --check --since origin/main` FAILS:** `packages/slice/policy-use has no CLAUDE.md`. So it does without my changes. It names one package only; `slice/use-counts`, `substrate/like-cases` and `substrate/office-acts` have none either. The pages have them wait for their keys, which are folded now (`9fvt29`, `9qrh54`, `s94rp3`, `mkze59`). Decided by the coordinator: the four CLAUDE.md files wait for the units themselves, so this check stays failing on this branch until then.

## Open, for the coordinator

- `EventOutside` has the key, the trigger and the amounts, but not a match that a member had recorded on the event, as `NotOwed` has it: that match stays in the record and counts again once the event is back inside, but no list of occurrences shows it meanwhile. Not changed; adding it would be two or three names in one type.
- `substrate/datasets` comes to 99,887 of 100,000 bytes: nothing more fits before its cut.

## Which package implements which of the ten rules (as the owed pages say)

| Rule | Package |
|---|---|
| `0qkhff` none stated is a member's word | `substrate/office-acts` |
| `xp48ts` a decision isn't a rule followed | `substrate/office-acts`; `substrate/datasets` and `substrate/like-cases` keep the columns apart |
| `gswtca` limits for an amount | `substrate/obligation-forms`, `substrate/obligations` (unit 2) |
| `af60xm` a duty's table gives states | `substrate/datasets` (unit 3), `substrate/like-cases` |
| `5bxtm2` among acts that have a like | `substrate/like-cases` |
| `75fk2q` states stay inside the team | `substrate/like-cases` says which figures (`whatItTells`); the case's packages (unit 6, not drawn) leave them out |
| `xw0xb7` no order of merit | `substrate/like-cases`, `slice/use-counts` |
| `g8fs3a` no member picks the acts, and what is left out is said | `slice/policy-use` takes them, `slice/use-counts` says it, `slice/case-checks` states it in a case |
| `bze10j` part of a body only where the record shows it | `substrate/norm-binding` |
| `8g2s0y` once in public (question `qcg4d7rms` open) | `slice/use-counts` (the rule), `slice/case-checks` (judges), `slice/publication` (`editionsTellingOfPeople`), `slice/policy-use` (`eventsDetermined`) |

Decided by the coordinator: unit 2's builder adds a member's kept match to `EventOutside`, as `notOwed` shows it (contract first, two or three names).
