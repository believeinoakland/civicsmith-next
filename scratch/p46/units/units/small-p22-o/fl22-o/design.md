# fl22-o: design (origin/main merged once, at 9cdc1a701, which holds claude/six-determinations: 35c5d63bd)

1. organisations: `officesReadFor(handle, office)`: the office, then each office that came to be read in its place, by going
   through the kept acts on every office its corrections ever led to, in `seq` order; an entry only where the last of the
   followed corrections changed. `officeActsMark` goes. Confirming a list is one act: done from the office corrected
   first, so no office is read on the way as one nobody saw.
2. norms: `NormChanged` in three arms: a relation says `set` and `kind`, and with an override `on`, the norm and portion it
   acts on. Read by a join with the append-only rows (withdrawn ones stay), so no table and no migration.
3. determinations:
   - `NormPin.office` = how many offices had been read; each one since is a change (a breach alone).
   - feed `norms` (force): temporal relations, overrides, known-through; by the norm and portion acted on, and by its
     instrument, whose versions `inForce` reads together. So neither a citation, nor another portion's amendment, nor
     what a norm itself amends counts.
   - feed `incorporations`: by the norm incorporated, by the relation, and withdrawn ones apart. Counted as `bindings`.
   - `boundThroughout`: goes over the incorporations that stood unmoved, through norms in force and unmoved, and asks
     whether one of them binds by a ground of its own.
   - `markOf`: the list of offices.
