# `b12-unbound`: no kind of norm says how it reads unbound

## Met

- `substrate/norms`: `Unbound` and `KindRegistration.unbound` are gone, and `kindHeld` answers only whether a norm of the kind may impose. By `jkdhqp` no kind is a benchmark by default, and nothing read them. `substrate/law`, `substrate/judgments`, `substrate/policies` and `substrate/standards` no longer give one.

## Must act

- `substrate/norms` `Unbound` -> none: nothing read it, and the word `benchmark` in `edge/words` is now bound to what `substrate/norm-binding` answers.
- `substrate/norms` `KindRegistration` -> none: every layer, and every world of tests that registers a kind, follows in the same change.
- `substrate/norms` `kindHeld` -> none: its callers, `substrate/norm-binding` and `slice/action-dates`, read only `imposes`, or whether the kind is registered.
