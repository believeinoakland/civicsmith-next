# What the unit `sf-reading` leaves

## Met

- `found/reading`: a page of an unencrypted PDF that the PDF worker failed on is told as settled (`nc94tqyb9`; the row stands in `w6-acquisition-contracts.md`).
- `found/reading`: a letter for a transcribed page whose model is calibrated (`ne0rqxjts`; the same file).

## Owed by others

- `intake/acquisition` (wave 6): a PDF worker that the platform ended on a range of pages is taken for one that doesn't answer (`drive.ts`, `gaveUp`), so the ladder's halves are answered as unreachable, and the pages are owed until a member asks again. Its paper now says how the two are told apart (`startAcquisition`): by whether the worker still says its version. Nothing is blocked.

## Must act

- `found/reading` `PageUnread`, `unreadStands`, `answerStep`, `StepFailed`, `Classifiable` -> none: `pdf-worker-failed` is new, and `worker-failed` speaks of the OCR worker alone. `intake/acquisition` and `edge/words` are brought into step here, and wave 6's papers say it.
- `found/reading` `ReadPart`, `composeChain`, `CalibrationStep`, `CalibrationAnswer`, `TranscriberAnswer` -> none: a model's part names its letter, who measured it and its calibration. No other package uses `ReadPart`; `intake/acquisition` answers the step for a model as it does for an engine, by name and version.
- `found/reading` * -> none: nothing else is changed.
