# `b17-binding`: whether a rule bound an office is judged over all the days of an act

The part of `substrate/norm-binding` in the flaw notice `n98e54kzd`: the days of `BindingTurnsOn` now take in the force of the norm, of each that takes it in and of each law that imposes one.

## Must act

- `substrate/norm-binding` `BindingTurnsOn` -> none: more days stand in the same field, and `slice/norm-answers` and `slice/case-checks` ask on them through `daysToAsk` as they did; no other package reads them.
- `substrate/norm-binding` `daysToAsk` -> none: its comment alone says more.
- `substrate/norm-binding` `bindingTurnsOn` -> none: it promises what it did.
