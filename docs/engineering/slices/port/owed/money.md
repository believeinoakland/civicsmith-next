# `money`: what the approved designs ask of `substrate/money`

## Met

- `substrate/money`: "`acceptMoneyProposal` lists `ContactInText`", nor any other code that a proposed fact can't meet.
- `substrate/money`: "Types for what their acts take as `unknown`", money's part alone.
- `substrate/money`: "A short name for a fact, a rule and an obligation, by their ids", money's part alone: `factLabelsOf`.
- `substrate/money`: "A feed of what was recorded, withdrawn or stopped being held", money's part alone: `factsChangedAfter`.
- `substrate/money`: `Noticed` says its detector's version and when it was found (`understanding.md`, "What other packages must change"; `understanding-build.md`, C11).

## Owed by others

- `ui/find`: name a payment in a chain by `factLabelsOf` of `substrate/money`, in the screens' own words. Until then a chain says "a payment". `main` has the look and no user of it.
- `slice/contradiction`: read `factsChangedAfter` of `substrate/money` in place of looking once a day at money. Until then `slice/understanding` hears up to a day late.
- `slice/understanding`: key what it decides of money's "Noticed" by `version`, and show `found`, once it has its code.
- `substrate/entities`: tell, with no call's context, that a body's label or alias changed. Until then an alias by which a profile's year comes to fit a held fiscal label doesn't bring on a run of money's detectors by itself: a read of the fact places it at once, the detectors' results follow at the next run. No promise of money's contract rests on it.

## Must act

- `substrate/money` * -> none: every other package that uses money type-checks as it is, but for a helper in the tests of `slice/contradiction` and `slice/inquiry`, brought into step here; what is refused is the same.
