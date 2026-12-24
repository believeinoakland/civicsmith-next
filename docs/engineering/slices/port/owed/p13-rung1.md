# `p13-rung1`: an expunging is `terminal`, in five slices

## Met

- `slice/looks`, `slice/operations`, `slice/content`, `slice/following`, `slice/guides`: their part of "The rung of an expunging, which the contracts don't agree on" (row 46 of `faults-now.md`). `slice/docket`, `intake/capture` and `intake/sources` still stand in it.

## Owed by others

- `slice/registers`: `removeRow` and `expungeRegisterWords` are declared `irreversible` too, in `src/declare.ts`, and row 46 doesn't name them. They should be `terminal`, with `neverUndone` still true. Its contract states no rung. It blocks nothing: the member sees the same mark and dialog, and the password is asked, either way.

## Must act

- `slice/looks` `expungeWords` -> none: only its published rung changes; what the member sees and is asked, and what the call takes and answers, are the same.
- `slice/operations` `expungeStandingWords` -> none: the same.
- `slice/content` `expungeObservation` -> none: the same.
- `slice/following` `expungeFollowWords` -> none: the same.
- `slice/guides` `expungeGuideWords` -> none: the same.
