# ps-1: a caller's mark for a source's rows and lines, and an entity's identifiers read with no call

## Met

- `substrate/time` (`npj26shyn`) and `substrate/organisations` (`n4abmhts1`): `importSourceRows` and `importSourceLines` take the caller's `mark`, and tell of what was done for the rows given under it before, so that a caller stopped before it kept the answer learns it. Every row given under a mark is kept with it, one already held too: given again, it is told as the first time and brought in no second time over what another import did since.
- `substrate/entities` (`ndh5n0xm9`): `identifiersHeld` answers an entity's standing identifiers, by space and value alone, with no call's context.

## Must act

- `substrate/time` `importSourceRows` -> `slice/follow-readings`: give a `mark` for each handing on, made of what stays the same when it is done again (the look, or the reading, with the address and the document; at most 200 characters, so a digest of them where they are longer), and count each id once over the parts handed on under it.
- `substrate/organisations` `importSourceLines` -> `slice/follow-readings`: give the same mark, and count each line's id once, `written` or `corrected`, over the parts handed on under it; one key can be answered more than once.
- `substrate/entities` `identifiersHeld` -> `slice/follow-readings`: take it in place of `entityOf` under `NOBODY`, which goes.
