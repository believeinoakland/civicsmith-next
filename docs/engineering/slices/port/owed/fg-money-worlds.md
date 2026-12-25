# `fg-money-worlds`: which state of a payment counts goes along to a contract's money, and the worlds start money as it is

## Met

- [`money.md`](../../splits/money.md), "When it is built", 5: whole. With it the split of `substrate/money` is done.
- [`fg-money-contracts.md`](fg-money-contracts.md), "Owes", `claude/fg-money-worlds`; and there, "Owed by others", of `substrate/contracts` and of `substrate/datasets`.
- [`fg-money-sums.md`](fg-money-sums.md), "Owed by others", of `substrate/contracts`, `substrate/datasets` and the worlds: the list in the test of `slice/restore` names `substrate/money-sums`.
- [`rulings-figures.md`](rulings-figures.md): no line of its own; what it says of `substrate/datasets` and `substrate/money` was met by 742 and 778, and reaches a money fact written from a table with this.

## Changed since the paper

- `substrate/contracts` declares the choice, what is left out and what is waited for (`MoneyChosen`, `MoneyChosenAsked`, `MoneyLeftOut`, `MoneyWaitsOn`), and `substrate/money-sums` alone judges a choice: contracts passes it on as it was given. So the code of `contractMoneyReader` changed too, which the paper leaves unsaid.
- A debt whose figure's states fall on different dates waited always. A choice now tells the date, by the same judge that says which amount counts, and the figure is due on that one alone.
- A row's cell of the role `standing` goes to money whatever the binding maps: the table's columns say it already, so a binding has no role for it that a member could forget.
- `substrate/money` no longer depends on `kernel/scheduler`, but for its tests.

## Owed by others

- `slice/citing`, `slice/question-reading` (`claude/w8-question-family`, not on `main`): their new worlds call `startMoney` with `scheduler` and `contribute`, which no longer compile. The two lines go as that branch takes `main` in.
- `claude/p11-docket`, `claude/p11-docket-signing` (407, 410, held): the same two lines, where their worlds start money.

## For the canon

- `nj9e72`: nothing further than [`fg-money-sums.md`](fg-money-sums.md) says. `0vxfpt` and `1a76ee`: nothing here touches them.

## Must act

- `substrate/contracts` `ContractMoneyReader`, `MoneySide`, `ContractMoney`, `DebtService`, `DebtServiceRow`, `contractValue`, `debtService` -> none: `substrate/money-sums`, which fills the reader, is brought into step here, `edge/words` has the words, and no package calls the two reads yet.
- `substrate/contracts` * -> none: the other items' comments name the package that fills the slot now, and promise the same.
- `substrate/money` `MoneyStart`, `startMoney` -> none: every world is brought into step here, and `app/plane` gives neither field by name.
- `substrate/money` * -> none: nothing else changed.
- `substrate/money-sums` `contractMoneyReader` -> none: `app/plane` hands it on as before.
- `substrate/money-sums` * -> none: nothing else changed.
- `substrate/datasets` `bindingResolver`, `writeMoneyFromTable` -> none: `substrate/money` reads what they now give already.
- `substrate/datasets` * -> none: nothing else changed.
