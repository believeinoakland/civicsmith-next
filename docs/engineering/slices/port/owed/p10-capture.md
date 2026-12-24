# `intake/capture`, written anew

## Must act

- `intake/capture` `Arrived`, `arrivalNamed`, `ArrivalId` -> `intake/sources`: build `arrivalsGiven` and `withdrawnOf` on the arrival's name; keep it, and its document's id, with each giver.
- `intake/capture` `Captured`, `AlreadyHeld` -> `intake/sources`: `pullItem.filed` now carries `arrival`; keep it with the item.
- `intake/capture` `documentsGone` -> none: `slice/docket-signing`, which has no code yet, raises "still published" for each edition or entry that carries a document of `stillHeld`, and nothing on `null`, by its contract (`DOCKET_SIGNING_ITEMS`).
- `intake/capture` * -> none: a field more, which readers may pass over; the other comments promise the same.
