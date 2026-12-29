# ps-1: a caller's mark for a source's rows and lines, and an entity's identifiers read with no call

## Met

- `substrate/time` (`npj26shyn`) and `substrate/organisations` (`n4abmhts1`): `importSourceRows` and `importSourceLines` take the caller's `mark`, and tell of what was done for the rows given under it before, so that a caller stopped before it kept the answer learns it. Every row given under a mark is kept with it, one already held too: given again, it is told as the first time and brought in no second time over what another import did since.
- `substrate/entities` (`ndh5n0xm9`): `identifiersHeld` answers an entity's standing identifiers, by space and value alone, with no call's context.
