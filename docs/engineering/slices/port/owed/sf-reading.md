# What the unit `sf-reading` leaves

## Met

- `found/reading`: a page of an unencrypted PDF that the PDF worker failed on is told as settled (`nc94tqyb9`; the row stands in `w6-acquisition-contracts.md`).
- `found/reading`: a letter for a transcribed page whose model is calibrated (`ne0rqxjts`; the same file).

- `intake/acquisition`: a PDF or OCR worker that answered with an HTTP status was always told to the ladder as ended, so an outage settled a page for good; and one that was truly ended on a range was asked no more, so that the ladder's halves came to nothing. The two are now told apart by whether the worker still says its version (`drive.ts`, `pictures.ts`), and wave 6's paper says so (`startAcquisition`).
- `intake/acquisition`: a whole reading made again replaced better text held where a page's worker had been ended on it or had refused it (`finish.ts`, `gaveLess`).

## Owed by others

None.

## Must act

- `found/reading` `PageUnread`, `answerStep`, `StepFailed`, `Classifiable` -> none: `pdf-worker-failed` is new, and `worker-failed` speaks of the OCR worker alone; a page that alone ends the PDF worker, or is of a file it refused, is settled. `StepFailed.ended` is said of a worker only while it still says its version. `intake/acquisition` and `edge/words` are brought into step here, and wave 6's papers say it.
- `found/reading` `ReadPart`, `composeChain`, `CalibrationStep`, `CalibrationAnswer`, `TranscriberAnswer` -> none: a model's part names its letter, who measured it and its calibration. No other package uses `ReadPart`; `intake/acquisition` answers the step for a model as it does for an engine, by name and version.
- `found/reading` * -> none: nothing else is changed.
