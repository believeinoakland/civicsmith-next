# `intake/capture`, written anew

## Met

- `app/plane`: "A binding for the archive worker, for whoever reads such archives": `ARCHIVE_WORKER`, given to `intake/capture` as `CaptureStart.largeArchives` and bound by `dist/bundler`.

## Owed by others

- `fleet/archive-worker`: a call takes no signal and states no time limit, and how long a list it answers may be isn't stated, so capture can stop a cut and not a list. It blocks nothing: a list that outlasts the alarm is tried again, and after three such runs once a day.
- `fleet/archive-worker`: its image has never been built or started on Cloudflare, so an archive that needs more memory (`k2b07q`) is proved read against a stand-in alone.
- `app/plane`: the report on each part (`partsProbe`) reads an archive worker installed without its file store or its container (`WorkerVersion.bound`) as healthy. Such archives then wait, and their members are told so.
- The direct deploy (`cye777`): the main program now calls the archive worker, and the trial installation as Bob allowed it (harvest map §6 item 454; `dist.md`) leaves that worker out. So the deploy leaves out the binding `ARCHIVE_WORKER` as well; archives that need more memory then say `no_archive_worker`.
- `kernel/provenance`: receipts of one document in one millisecond carry one instant, by which alone `ReceiptCut` and `ServedWithPage` name them. So a cut of one address may reach a public receipt of that millisecond too, and a part of a page captured twice in it for one member, in two ways, can't be filed on its own. A receipt named by a number of its own would mend both.

## Owes

- `intake/capture`: the third route of `c3bj1m`, a web archive that held the target at the date, is given of no link: nothing here keeps which copy an archive had standing at an instant, and the canon doesn't say how near the date one must be.
- `intake/capture`: a file that waits in the inbox, and whose very bytes the team was putting in as an upload of several parts, is held by those parts until the alarm has made them one, moments later. A purge of the whole store in between takes the parts, and the file then reads as altered.
- `intake/capture`: an archive whose unpacking ends `stuck` lists the files still waiting without a reason.

## Must act

- `intake/capture` `Arrived`, `arrivalNamed`, `ArrivalId` -> `intake/sources`: build `arrivalsGiven` and `withdrawnOf` on the arrival's name; keep it, and its document's id, with each giver.
- `intake/capture` `Captured`, `AlreadyHeld` -> `intake/sources`: `pullItem.filed` now carries `arrival`; keep it with the item.
- `intake/capture` `documentsGone` -> `slice/docket`: raise "still published" for each edition or entry that carries a document of `stillHeld`, and nothing on `null`.
- `intake/capture` `NotCaptured` -> `slice/operations`, `slice/following`: a new `why`, `capture_stopped`: our own copy stopped three times. Count it as `browser_stopped`, never as a failure of the source, and word it.
- `intake/capture` * -> none: a field more, which readers may pass over; the other comments promise the same, or say more of what is kept. `CaptureStart.largeArchives` is given by everybody who starts capture, and an archive whose `waits` is not `null` still reads as one that is not whole.
- `app/plane` `Installed` -> none: a binding more, which may be left out.
