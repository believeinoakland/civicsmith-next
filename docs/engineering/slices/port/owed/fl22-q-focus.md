# `fl22-q-focus`: the record finds in which project's scope a bundle is recorded

The flaw notice `nqfe2g4ne` (`kernel/record`, `focusOf`), met whole.

## Decided

- `kernel/record`: `focusOf` looks in the scope of every project after the team-wide ones, for the hold of a team-wide package alone. A hold opened on one project still finds nothing of another, as `onProject` promises. `slice/project-stances` rests on that: it asks through such a hold, and takes `bundle_unknown` for "nobody may be told", so another answer would tell its reader that a hidden project's bundle was there. *Tradeoff:* a check that lived in the projects' scope would have to ask through a team-wide hold; there is none.
- `kernel/record`: each project is asked in turn, by primary keys, until one holds the bundle; an id is issued once, so there is no second. *Tradeoff:* for an id held nowhere, or purged, every project is asked. Not measured.
- `kernel/record`: where the projects can't be read, the answer is `focus_unknown`, which a litigation hold's check takes for covered.

## Must act

- `kernel/record` `focusOf` -> `kernel/record-declared`: say in `EveryProjectReader` and `registerEveryProjectReader` that `focusOf` reads the projects too, and refuses `focus_unknown` where it can't rather than throw; and in `FocusUnknown` that this is one of its causes.
