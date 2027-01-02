# `fl22-o`: how an office was read over time, and what a change to a relation bears on

Two flaws of finished packages, on which [`fl22-b`](fl22-b.md) waited, with their one user, `slice/determinations`.

## Met

- `substrate/organisations`: `n3bnaecag`, the office part. `officesReadFor` tells every office read in an office's place, in order, with an entry only where an act made it read as another. `officeActsMark`, which told of any act and which `slice/determinations` alone used, is gone. Several offices confirmed in one act change how each other office reads once: the one that leads to the others is done first.
- `substrate/norms`: `nhekq2s1j`. `NormChanged` says of a relation its set and kind, and of a relation and an override the norm and the portion it acts on (`on`). It is read from the fact's own row, which stays once withdrawn, so no table changed.
- `substrate/norms`: `overridesAt`, new: every standing override of a portion with what ends it. No read told of one that displaces nothing on the date, so a determination could not know that it had for a while.
- `slice/determinations`: all are taken up.
  - *The office:* a breach is live once its office, or the one that it reads as, is only confirmed; and undetermined once the office was read as two others since the look, though the norm binds the last.
  - *A norm's force* changes by a temporal relation or an override on it, on the whole or the portion named, and by an event of either or of its own period. So citations, amendments of another portion, and what the norm itself amends count as none.
  - *Another version of its instrument* counts only where the norm itself may have been out of force, or overridden, for a while since: only then does it matter whether the other was in force in its place.
  - *A known-through record* counts only where a version came to be known, or ceased to be, on the day of the act. Of the norm itself that bears on a breach alone, since not to know is a reason to refuse no other outcome.
  - *An override* counts by all it turns on, though no answer names it: what bounds the overriding portion, the event that ends it, and the later revisions that may. Not where something unmoved kept it from displacing the portion all the while. A look pins these (`forces.ts`), since what was withdrawn later is read no more.
  - *An incorporation* counts as a change of whom the norm binds, for a breach alone, and not where something unmoved bound the office all the while: that may be another incorporation, however far, if each step stood unmoved (`boundThroughout`).
  - *The mark* of a determination changes no more where an adoption, a benchmark or an incorporation was only added, by which nothing reads otherwise.
- `slice/determinations`: the row of `OWED.md` that begins "As it lands with `claude/dt-1`" (`fl21-1`), by `officesReadFor` in place of the line it names.

## Must act

- `substrate/organisations` `officesReadFor`, `officeActsMark` -> none: `slice/determinations` alone used the one that is gone, and takes the new one here.
- `substrate/norms` `NormChanged`, `normsChangedAfter` -> none: an entry says more, and nothing less. `slice/determinations` takes it here; `slice/following`, `slice/contradiction` and `slice/reevaluation` go by the norms it names, as before.
- `substrate/norms` `overridesAt`, `OverrideHeld` -> none: new, and `slice/determinations` alone uses them.
- `slice/determinations` `DeterminationMark` -> none: it is opaque, and `slice/success-records` compares it as before.
