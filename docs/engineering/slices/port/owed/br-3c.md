# `br-3c`: what was recorded for an office counts for the one it was corrected to

Unit 3c of [`civicsmith-states-breach.md`](civicsmith-states-breach.md), by the second half of the flaw notice `n72a0thfv` and `p8gvwb`. A corrected office and the one read in its place are one body to `substrate/norm-binding` (its contract's rule "one body"): what was issued by, adopted by, imposed on or declared of either counts for both, in `binds`, `bindsAt`, `bindsWithout`, `bindingTurnsOn` and what is told of what went, and `recordAdoption` takes either for the issuer of the adopting act. The lists and the feed go on naming the body that something was recorded for. No correction is hidden from anybody, so no answer tells more than its reader could learn.

## Met

- `substrate/norm-binding`: of `n72a0thfv` the half on corrected offices. The notice stays open for the other half, departments and reliance: units 7 and 8 of [`held-to.md`](held-to.md).
- `slice/case-checks`: the walk of its own over an office's ids (`bindingUnder`) is out. It keeps each of `bodiesBound` with the one read in its place, by which a correction made since voids a case.
- `app/plane`: `normMayBind` of `src/offices.ts` asks `binds` once; its walk is out too.

## Must act

- `substrate/norm-binding` `adoptionsOf` -> `substrate/standards`: `editionAtOf` (`src/reads.ts`) picks a body's adoptions by comparing ids, so of a corrected office it finds none where `binds` says that the standard binds it. Give `adoptionsOf` the body, and drop the comparison.
- `substrate/norm-binding` `NormBindingStart`, `startNormBinding` -> none: `app/plane` and the tests' worlds give `readAs` here.
- `substrate/norm-binding` `binds`, `bindsAt`, `bindsWithout`, `bindingTurnsOn` -> none: asked as before, they answer for a corrected office too; `slice/determinations` and `slice/success-records` need no change.
- `substrate/norm-binding` `bodiesBound` -> none: new, and `slice/case-checks` alone asks it.
- `substrate/norm-binding` * -> none: comments alone.
