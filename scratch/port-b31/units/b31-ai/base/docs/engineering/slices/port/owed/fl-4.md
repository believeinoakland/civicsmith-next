# `fl-4`: one holder of whether an adjustment counts

## Met

- `substrate/money-sums`, `LeftOut` (flaw notice `nhxxe6ccj`): `adjustedCounts` holds the rule that an adjustment counts only while the amount it adjusts does, and `substrate/analysis` asks it.
- `substrate/analysis`: a calculation left out an adjustment of a withdrawn fact, though another state of that fact's figure gave the same amount and counted, where its contract and money's sums have it count. It counts now.
- `substrate/analysis`, `FiguresWait` (flaw notice `nn8nc0t8q`): a calculation didn't wait where an amount that an adjustment adjusts, and that its input doesn't name, may be one payment with one that it names. It waits now, as money's sums do, for every state of the figures that its answer turns on.
- `substrate/analysis`: where an input names a withdrawn fact and an adjustment of it, the states that are left of that fact's figure settle whether the adjustment counts, or are waited for. The withdrawn fact stays counted apart, with no other state in its place.

## Must act

- `substrate/money-sums` `adjustedCounts`, `AdjustedReader` -> none: new, and `substrate/analysis` takes them up here.
- `substrate/analysis` * -> none: the rule on which figures a calculation counts says who holds the rule on adjustments, and promises the same.
