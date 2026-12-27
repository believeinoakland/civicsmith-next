In `slice/ai-accounts` alone, what goes up to `slice/ai-use` now stands in a folder of its own, `src/use/`, with its cases in `test/workers/use/`, so that the next unit only moves it: the choice of an account and the room held, calls counted, exploring asked, the name a member goes by with a provider, what waits for an account's owners, and the counts shared, with the five tables, the setting `counts`, the marks and the upkeep that belong to it.

- `use/` asks of accounts only by `AccountsHeld` (`src/held.ts`), and accounts ask of `use/` only by `UseOfAccounts`; both are in `src/between.ts`, shaped as the paper `slice-ai-accounts.ts` has them. `src/start.ts` alone knows both halves.
- `choose` waits first, then asks `mayPay`, judges and holds with nothing awaited between. One transaction holds a call and what it did to the account.
- A plan's free amount is added up by the plan kept with each step's hold. One migration gives `use_hold` two indexes, by plan and by owner.

## How it was checked

`pnpm check packages/slice/ai-accounts` passes: the 208 cases that stood before all stand, moved between files, none weakened. One was strengthened, for the flaw below. The moved code was read whole against the contract and the canon entries it cites. Biome passes.

## A flaw found and mended

Switching the sharing of counts on again while it was on moved the instant it counts from, so days the service hadn't received yet were never sent. The instant now stays as long as the setting does; the case of counts sent proves it.

## Contract changes

None, so nobody must act. The paper `docs/engineering/slices/splits/contracts/slice-ai-accounts.ts` gains one function of `AccountsHeld`, `ready`.

## Technical decisions, for harvest map §6

**The use of AI accounts asks of accounts by one door** (25 December 2026, decided by the session that built it, under Bob's delegation; none of it Bob's words). (1) `AccountsHeld` has `ready`, which the first paper hadn't: it ends the loans of lenders who left and has the alarm set for it (`9pt351`), and is awaited before `mayPay` and `forWork`, which answer at once and so can't. *Tradeoff:* one more thing each asker must await. (2) What both halves write with (running statements, marks, consumers, op declarations, money, shapes, owners) stays in `src/`, named in the package's `CLAUDE.md`, and is written where it is used at the split. *Tradeoff:* the next unit copies those files. (3) What the upkeep does of the use runs in `ai-accounts-upkeep` until the split, in a transaction of its own. *Tradeoff:* a purged project's name goes in two transactions, each found again from the rows. (4) A plan's free amount is counted by going through the day's calls, not the plan's steps, which are without end. *Tradeoff:* calls on other plans are gone through too. (5) *Reading* of `aiAttention`, which promises no order: what the use leaves to tell comes first, then what the accounts say. (6) *Reading* of `credential`: where an account is both stopped and lent no more, it answers `account_absent`, since such an account isn't one the work may be paid by. (7) Cases that prove what accounts promise by asking the use stay with the accounts.

## Left open

What the next unit must know is in `docs/engineering/slices/port/owed/w3-ai-use-cut.md`. No question for Bob, and no known fault.

Open notice this lands past: `nth26ce81` (`j69h1r`) on `kernel/store`, how a source's tables travel; this package keeps no source's table.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
