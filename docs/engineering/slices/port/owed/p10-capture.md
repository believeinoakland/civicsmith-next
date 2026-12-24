# `intake/capture`, written anew

## Met

- `app/plane`: "A binding for the archive worker, for whoever reads such archives": `ARCHIVE_WORKER`, given to `intake/capture` as `CaptureStart.largeArchives` and bound by `dist/bundler`.

## Owed by others

- `fleet/archive-worker`: a call takes no signal and states no time limit, so capture can stop a cut and not a list. It blocks nothing: a list that outlasts the alarm is tried again, and after three such runs once a day.
- `fleet/archive-worker`: its image has never been built or started on Cloudflare, so an archive that needs more memory (`k2b07q`) is proved read against a stand-in alone.
- `app/plane`: the report on each part (`partsProbe`) reads an archive worker installed without its file store or its container (`WorkerVersion.bound`) as healthy. Such archives then wait, and their members are told so.
- The direct deploy (`cye777`): the trial installation as Bob was shown it (`dist`, c, "A trial installation") leaves the archive worker out, and the main program now calls it. Leave it out there, or ask him for a fourth image and an eighth member.

## Must act

- `intake/capture` `Arrived`, `arrivalNamed`, `ArrivalId` -> `intake/sources`: build `arrivalsGiven` and `withdrawnOf` on the arrival's name; keep it, and its document's id, with each giver.
- `intake/capture` `Captured`, `AlreadyHeld` -> `intake/sources`: `pullItem.filed` now carries `arrival`; keep it with the item.
- `intake/capture` `documentsGone` -> `slice/docket`: raise "still published" for each edition or entry that carries a document of `stillHeld`, and nothing on `null`.
- `intake/capture` * -> none: a field more, which readers may pass over; the other comments promise the same. `CaptureStart.largeArchives` is given by everybody who starts capture, and an archive whose `waits` is not `null` still reads as one that is not whole.
- `app/plane` `Installed` -> none: a binding more, which may be left out.
