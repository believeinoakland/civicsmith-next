# `intake/sources`, one arrival by its name

**Met:** the two lines of `p10-capture.md` ("Must act") that name `intake/sources`: the arrival's name is kept with each giver and each item, and `arrivalsGiven` and `withdrawnOf` go by it.

**Owed by others**

- `intake/capture`: of a file cut from an archive inside another, nothing leads to the outer archive once the inner one is expunged. `arrivalsGiven` then says `whole: false`, and `withdrawnOf` takes the caller's word that the name is one the file stood on.

## Must act

- `intake/sources` `fileItem`, `ItemFiled` -> `slice/docket`: keep `arrival` with the response as it is filed; it is the same each time it is asked.
- `intake/sources` `arrivalsGiven` -> `slice/docket`: choose a response's arrival from these where it wasn't filed by its item. Compare the day with `reached`, never `at`. Where `whole` is false, never take the only one left as the one it came by. A member who is asked which one names `of` and `at` together, and is shown no name.
- `intake/sources` `withdrawnOf`, `withdrawalsWaiting` -> `slice/docket`: ask `withdrawnOf` of a response, by the arrival kept, and hold it on `stands` and on `waits`; ask `withdrawalsWaiting` of a case's own documents only. Pass `given` only where `throughInbox` is false. `unstated` is the usual answer until somebody records who gave it: say what follows from it.
- `intake/sources` * -> none: `Rests`, `TimestampsShown` and `sourcesOf` say what is told once what a document was made from is expunged, which readers treat as before; the other comments promise the same.
