# flb2-e5: a kept text in the other copies of an expunged document's file

`intake/text` mends `ntcysax42`: as a document is expunged, its other held copies are written down by id, and `keptFrom` keeps the text in them. Why a file that comes again once none is held isn't known stands in the comment of `keptFrom`.

## Owed by others

- Nobody's yet: whoever builds the purge of one document alone takes care of its other copies too. A purge calls no forgetter, so nothing would be written down of them.

## Must act

- `intake/text` `keptFrom` -> none: whoever asks it gets the new answer at the next call.
- `intake/text` `forgetText` -> none: `startText` registers it as before, and nobody else calls it.
