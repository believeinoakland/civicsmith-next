# `b17-portions`: what was done to one portion of a rule, asked of another; and an override only for whom it binds

The last step of the flaw notice `nh6e832yy`, and the whole of `n6hv17szk`.

## For the canon

- To `pegwa2`: a repeal of a section ends what lies within it, but not a part that had been moved elsewhere by then, and a renumbering moves it along. An amendment of a section leaves what lies within it undetermined. What is done to a part of a section leaves the section undetermined, and so does anything where the numbering doesn't tell whether one lies in the other. Asked whether a whole law was in force, what was done to a part of it says nothing; asked of the whole as the rule that an act or a duty is judged by, it leaves that undetermined.
- To `q8750j`: a portion within an overridden one is overridden with it, and one around it is undetermined. For a duty, a portion is overridden only by a norm that binds whoever owes. One that they are recorded as outside of counts as none; where a member's declaration alone makes it a benchmark, or whether it binds isn't known, the duty stands with the doubt beside it.

## Must act

- `substrate/norms` `InForceReason` -> none: `ui/subjects` and `ui/matter` word the new `partChanged`, and no other package goes by each reason.
- `substrate/norms` `InForceAsk` -> `slice/norm-answers`: where a rule has no portion, ask of it `asRule`, or an act is told as "not followed" though the part of the rule that it was about had been repealed or displaced.
- `substrate/norms` `inForceTurns` -> `slice/norm-answers`: ask it `asRule` too of a rule that has no portion; and let its own `turnsOf` (`src/list.ts`) take, by `portionRelation`, each relation on a portion that holds the one asked, or that may, as `inForceTurns` does.
- `substrate/norms` `overridesAt` -> `slice/norm-answers`: go by `own`, which is `undetermined` where it isn't known that the override reaches the portion; `displacing` as it stands on `claude/br-every-day` works that out from the overriding norm alone, and would take such an override for a sure one: before this is on main, or the whole section reads as displaced once one part of it was.
- `substrate/norms` `OverrideHeld` -> `slice/norm-answers`: the same.
- `substrate/norms` `overridesAt` -> `slice/success-records`: an override may stand on another portion now than the one asked; of a rule that has no portion, `null` gives those of every portion, once norm-answers asks `asRule`.
- `substrate/norms` `inForce` -> `slice/success-records`: count each relation on the norm whose path isn't `apart` (`versionRests`), as `claude/br-every-day` does, before this is on main.
- `substrate/norms` `inForce` -> `slice/determinations`: the same for what a determination is pinned to (`actingOn`), as that branch does.
- `substrate/norms` * -> none: the other items' comments are shorter and promise the same.
- `substrate/obligation-forms` `Occurrence` -> none: a duty that another rule displaces stands where that rule isn't shown to bind who owes it, which every read of an occurrence tells as before.
- `substrate/obligations` `powersOf` -> none: the same of a power; the pages show what is undetermined apart already.
