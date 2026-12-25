# `w3-ai-use-cut`: in `slice/ai-accounts`, what goes up to `slice/ai-use` stands in a folder of its own

`src/use/` is the use of accounts, its cases in `test/workers/use/`. It asks of accounts only by `AccountsHeld` and is asked only by `UseOfAccounts`, both in `src/between.ts` and shaped as the paper `splits/contracts/slice-ai-accounts.ts` has them; `src/start.ts` alone knows both halves. No contract changed.

## Met

- `slice/ai-accounts`: of `w3-ai-contracts.md`, "For the builder of `slice/ai-accounts`": `noteCall`, `counts_shared`, `mayPay`, `keptBy`, `isMeasurable` and `goesPast`. "For the builder of `slice/ai-use`": the transaction, `choose`, `credential`, and the free amount by `use_hold.plan`. They hold within the package.

## Owes

For the builder of `slice/ai-use`:

- `slice/ai-use`: `AccountsHeld` has one function the first paper hadn't, `ready`, which ends the loans of lenders who left and has the alarm set for it. `mayPay` and `forWork` answer at once and can't set it. The paper says so now.
- `slice/ai-use`: `src/use/` and `test/workers/use/` move whole. From `src/` it imports, beside `between.ts`, only `names`, `running`, `table`, `ops`, `marks`, `consumers`, `outcome`, `shapes`, `instants`, `money`, `amounts`, `owners` and `words`, which know nothing of one piece: each is written there with what is used of it. `slice/ai-accounts` then drops `src/use/`, the `USE_` lines of `declare.ts`, and of `start.ts` what starts `UseState`; `MACHINE`, by which the change of a refused credential is told, gets the other package's name.
- `slice/ai-use`: `ai-counts` and what `ai-accounts-upkeep` does of the use (`nextForgetting`, `forgetPurged` in `src/use/upkeep.ts`, handed to it by `start.ts`) become `ai-use-upkeep`.
- `slice/ai-accounts`: its cases that stay (`lending`, `ranking`, `owners`, `own-ai`, `connecting`, `signing-in`, `catalog`, `migrating`) prove what accounts promise, some by asking `myAi`, `aiAttention` or the seam. With the use gone they ask the same of `accountsHeld`, over a stand-in for `UseOfAccounts`.

## Must act

- `slice/ai-accounts` * -> none: its contract doesn't change.
