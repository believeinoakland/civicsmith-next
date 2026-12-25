# w4-gathering: `intake/gathering` written anew from its contract

Written in four parts on `claude/w4-gathering`. Parts 1 and 2 are written: the start, the tables of every part, the slot after a filing, uploads, what other packages bring; and archives.

## Owed by others

- `app/plane`: `startGathering` after `startCapture`, before anything is filed, with `items` bound by `GATHERING_ITEMS`, `largeArchives`, `fileHold` and `captureHold`.
- `edge/words`: the codes and acts of uploads are as they were. `deferred`, of a part of a page (`PartNotHeld`), is now met wherever nobody asks for the part, as of a page somebody uploaded: "Not asked for: nobody's request brings it in." `registration_refused` and the codes of a start are met by no member.

- `app/plane`: `largeArchives` is `null` where the installation has no archive worker, and else `{ worker, keyOf }`, `keyOf` being `fileKey` of `kernel/store` over the captured files.
- `edge/words`: no code of an archive is new.

## For the canon

- `intake/gathering` `ArchiveWaits`, `EntryState` (`k2b07q`, `p5p0rd`): no code says that the team's own copy was cut off each time at an archive, or at one file of it. The archive then reads `not_opened` or `needs_memory`, and the file `waiting`; it is tried again after a day, then two, and so on, and nothing is said of the source. Recommended: `stopped_here` as a fifth `ArchiveWaits.why`, for both. Technical.

## Must act

- `intake/gathering` * -> none: no item's signature or promise has changed.
