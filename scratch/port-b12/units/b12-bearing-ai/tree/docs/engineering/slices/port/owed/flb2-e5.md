# flb2-e5: a kept text in the other copies of an expunged document's file

`intake/text` mends `ntcysax42`: as a document is expunged, its other held copies are written down by id, read or not, and `keptFrom` keeps the text in them. Why a file that comes again once none is held isn't known, and what a purge of one document leaves unknown, stand in the comment of `keptFrom`.

## Must act

- `intake/capture` `copiesOf` -> none: new; `intake/text`, its one user, asks it here already.
- `intake/text` `keptFrom` -> none: whoever asks it gets the new answer at the next call.
- `intake/text` `forgetText` -> none: `startText` registers it as before, and nobody else calls it.
