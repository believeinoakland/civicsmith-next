# b22-binds: having issued a standard, an order or a judgment is no ground on which it binds

## For the canon

- `m2h4y2`, the first line of its list: "the body issued it, where it is a law, a policy or a commitment;" and after the list: "A decision or an order of a court or an agency binds whom it names, and a standard binds a body only once the body, or one it is part of, has taken it on, or a law or another norm holds the body to it. That a body issued one doesn't by itself bind it: until something else shows whether it does, that is undetermined." Its title stays.

## Must act

- `substrate/norm-binding` `BodyBound` -> none: `slice/determinations` alone reads `binds`, to prefer a body that may be bound over one that isn't, and `null` is passed over there as `false` is; `slice/case-checks` reads the body alone.
- `substrate/norm-binding` * -> none: the types of the others are as they were, and their readers already take `undetermined`, `not_recorded`.
