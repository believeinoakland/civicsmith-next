# `intake/capture`, written anew

## Met

- `app/plane`: "A binding for the archive worker, for whoever reads such archives": `ARCHIVE_WORKER`, given to `intake/capture` as `CaptureStart.largeArchives` and bound by `dist/bundler`.

## Owed by others

- `fleet/archive-worker`: a call takes no signal and states no time limit, and how long a list it answers may be isn't stated, so capture can stop a cut and not a list. It blocks nothing: a list that outlasts the alarm is tried again, and after three such runs once a day.
- `fleet/archive-worker`: its image has never been built or started on Cloudflare, so an archive that needs more memory (`k2b07q`) is proved read against a stand-in alone.
- `app/plane`: the report on each part (`partsProbe`) reads an archive worker installed without its file store or its container (`WorkerVersion.bound`) as healthy. Such archives then wait, and their members are told so.
- The direct deploy (`cye777`): the main program now calls the archive worker, and the trial installation as Bob allowed it (harvest map §6 item 454; `dist.md`) leaves that worker out. So the deploy leaves out the binding `ARCHIVE_WORKER` as well; archives that need more memory then say `no_archive_worker`.
- `intake/fetch`: whether captures ask an archive by the team's setting is told only by an op that the alarm's call may not make (`archiveSaving`). So where a page was last captured while the setting was off, a later capture left to it, now that it is on, still asks the source conditionally, and has no save owed where nothing changed. It blocks nothing.
- `kernel/provenance`: the receipt of a redacted copy keeps the reason of each removal, and a cut (`cutReceiptAddress`) leaves it, also where that reason is the paid address and nothing more. Capture's own rows are cut.
- The packages that keep sweeps and what is followed: a cut can't tell whose a standing act's request is while it has brought nothing in, so that one keeps its address, as the act itself does.

## Owes

- `intake/capture`: `documentsGone` names the places in public of a document alone. A file expunged from the inbox that never became one is in no feed here, so the owners of a published case that carries the same bytes aren't told by it; `intake/sources` could ask the same reader. It wasn't looked up whether it tells them another way.
- `intake/capture`: while the team's files can't be reached, a page whose parts are coming is tried every ten minutes without an end. It asks the source nothing meanwhile.
- `intake/capture`: a stylesheet that a rendering had loaded, and that is settled only as the page's last request ends, or after three calls in a row that ended at it, is held without being read, so what it names is told of only where the rendering loaded that too.
- `intake/capture`: after a call that was signed in is cut off, its member or run waits up to 20 minutes, until its claim ends, before a login goes on with the request.
- `intake/capture`: the third route of `c3bj1m`, a web archive that held the target at the date, is given of no link: nothing here keeps which copy an archive had standing at an instant, and the canon doesn't say how near the date one must be.
- `intake/capture`: an archive whose unpacking ends `stuck` lists the files still waiting without a reason.
- `intake/capture`: in a team's copy put back the secret that marks are sealed under is drawn anew, so the same bytes brought again with the same statement have one receipt more than they need. Nothing is lost by it.
- `intake/capture`: a purge of one bundle takes a file's document and leaves no word that its archive holds the bytes, so the archive is no holder of them to `holdersOf` any more. No package makes such a purge outside its tests.
- `intake/capture`: a purge of the bundle of an archive that lies in another one leaves its files' `Arrived.fromCopy` as it was last written, which is out of date where the outer archive came another way since, and takes with it what `arrivalsUntold` told of those files by that archive. No package makes such a purge outside its tests.
- `intake/capture`: nothing says of an expunged archive that `arrivalsUntold` names whether it was the team's redacted copy. The contract says so.
- `intake/capture`: a request whose member left, and which nobody takes over, counts as still bringing in its page's parts, so the page says for good that they are to come, as the contract has it.

## Must act

- `intake/capture` `registerPublishedReader`, `documentsGone` -> `slice/docket-signing`: register at its start a reader made from `slice/publication`'s `placesCarrying`: each edition that carries the digest at a path or as an archive, and each entry by its captured copy, each once; not `fingerprintOnly`, an entry's own text, nor what was deleted. In `docket-late` join `publishedIn` with what is found by the document and by `stillHeld`, one To-do for each removal and place, none for a place deleted since, saying the ground and the day alone; and strike from `DOCKET_SIGNING_ITEMS` and from its owed page that an archive or a document brought in again raises none.
- `intake/capture` `registerPublishedReader`, `documentsGone` -> none: the other readers of the feed may pass over `publishedIn`, and `slice/publication`'s `placesCarrying` is for this use already.
- `intake/capture` `expungeDocument`, `CAPTURE_PACKAGE` -> none: the comments now say that the places in public which carried the bytes are kept for good, for administrators, and never of a confidence; and that a place which is a docket entry names the one copy it carries, though of an edition it isn't said which file it was.
- `intake/capture` `takeOverCaptureRequest` -> none: what the member who left had tried last is in the log of looks once another takes the request over, in the name of the one who left.
- `intake/capture` `Arrived`, `arrivalNamed`, `ArrivalId` -> `intake/sources`: build `arrivalsGiven` and `withdrawnOf` on the arrival's name; keep it, and its document's id, with each giver.
- `intake/capture` `Captured`, `AlreadyHeld` -> `intake/sources`: `pullItem.filed` now carries `arrival`; keep it with the item.
- `intake/capture` `documentsGone` -> none: `slice/docket-signing`, which has no code yet, raises "still published" for each edition or entry that carries a document of `stillHeld`, and nothing on `null`, by its contract (`DOCKET_SIGNING_ITEMS`).
- `intake/capture` `Arrived`, `arrivalsOf`, `ArrivalNamed`, `arrivalNamed` -> none: a file cut from an archive says in `Arrived.fromCopy` whether that was the team's own redacted copy, also once the archive is expunged; `slice/docket` is brought into step by the change that divides it.
- `intake/capture` `ARRIVAL_ID`, `expungeDocument` -> none: the comments now say where the sendings of a file cut from an archive are found, and what stays with whatever was made from a removed document.
- `intake/capture` `arrivalsUntold`, `arrivalsOf`, `AlreadyHeld` -> `intake/sources`: in `arrivalsGiven`, ask `arrivalsUntold` of the document too. Give the arrivals of each document it names that the call may see, as of one the document was made from, and answer `whole: false` where it names one the call may not see, or one since expunged. `arrivalsUntold` names a limited archive too that brought only an archive the document was cut from. A file of a limited archive, a part of a limited register's file, or a redacted copy that a limited document gave way to, that the team holds openly already leaves no arrival at the open document, so `whole` was said where it wasn't so.
- `intake/capture` `NotCaptured`, `CaptureUnfinished` -> none: a new `why`, `capture_unfinished`, which the log of looks alone has, and no act or request answers. `edge/words` has the words. `slice/operations` and `slice/following` are in step with `capture_stopped`.
- `slice/operations` `CannotTell`, `FoundIndeterminate`, `Found` -> none: a new `why`, `capture_stopped`, taken as `browser_stopped` is; `slice/following` and `edge/words` are in step.
- `intake/capture` `withdrawCaptureRequest`, `captureAddress`, `Completeness` -> none: the last attempt that may have asked the source, of a request that ended with nothing in, is in the log of looks now; and the comments say how the requests of one page share its parts.
- `intake/capture` `retryCaptureRequest`, `requestCapture`, `RequestState` -> none: a request that a call is still at is `request_standing` to a retry, though it reads `needs_login`, and a run's is answered as it stands. One whose opening ended once the source, or an archive in its place, may have been asked, with nothing in, stays as `needs_login` and is no longer refused `opening_over`, as it still is where nothing was asked; `captureAddress` answers that it goes on so. One whose page another's request finished reads `captured`.
- `intake/capture` `PageUnreadable`, `PartNotHeld`, `companionOf`, `linksOf` -> none: a page that can't be read says so by a word of its own, `page_unreadable`, and no longer that it is over a bound; `edge/words` has the words.
- `intake/capture` `BrowserStopped`, `RequestState`, `limitToProjects`, `admitImported`, `RawFiles`, `Companion`, `ArrivalMalformed` -> none: the comments now say what their users relied on already. A shell the browser stopped at is `application_shell`; an act's failing source is asked again as a member's is; a register's part taken from a document rests on it; an import has no archive save asked for; a range that begins past a file's end is `range_malformed`; a companion made again has the same digest; a copy stated in unknown words is `observation_malformed`.
- `intake/capture` `fileOnItsOwn` -> none: a new refusal, `address_not_public`, for a page's part whose address carries a login within it; `edge/words` has the words, and no package calls it but by its op.
- `intake/capture` `REASON_MAX`, `WordsMalformed` -> none: what a reason for opening, limiting, releasing or retiring was held to already, one line of at most 500 characters, is now stated, for a screen to say beforehand.
- `intake/capture` `HolderTold`, `holdersOf` -> none: where the holder has left every project a document is limited to, the owners of those are answered, as where the holder has left the team. The shape is the same.
- `intake/capture` `documentsGone` -> none: a redacted copy that waited as the same bytes were removed is told of by its original, and once approved by the document it is.
- `intake/capture` `NotPosted`, `ArrivalMalformed`, `captureAddress`, `CAPTURE_PACKAGE` -> none: the comments now say what is refused, and what never leaves; which members want no suggestions now travels, as was promised.
- `intake/capture` `transportOf` -> none: it answers for a page's part that was made a document too, and its comment says when it has nothing to answer.
- `intake/capture` `PaidReader`, `registerPaidReader` -> none: a file from a member's own browser is now asked about though nobody was signed in, and a mark lowers its letter as it cuts its address. `intake/sources`' reader answers `true` for a mark and `false` for the rest of these already.
- `intake/capture` `cutPaidAddress` -> none: a document that stands whole at another address too keeps the parts that a request of that address brings in, and its folder.
- `intake/capture` `RequestState`, `requestsToPause` -> none: a request reads `paused` only while something of its own is left to do.
- `intake/capture` `HeldCapture` -> none: a file of a limited archive that the team held openly already is listed by itself, and is counted under the archive no more.
- `intake/capture` `approveRedaction` -> none: a copy that is to stay limited is refused `held_openly` also where the team holds its bytes openly as a page's part or in an archive, as was promised.
- `intake/capture` `linkFrontier`, `digestsOf`, `CaptureRequest`, `Arrived` -> none: the comments now say what was so: which targets get no edge, who is told of no repeat, that parts are counted whichever request brings them in, and that a redacted copy's arrival is by who made it.
- `intake/capture` `admitPulled`, `WaitingFiles` -> `intake/sources`: once a pull has committed, let the waiting file go (`drop`), which wakes the alarm for what the pull filed; where that is done already there is nothing to do.
- `intake/capture` `digestsOf` -> none: a source cited and not captured answers `nothing_captured`, and no longer `not_derived_yet`, which said that digests were to come. Only tests call it outside this package, of documents that hold bytes.
- `intake/capture` `admitRegisterPart` -> none: the part of a limited document is held by whoever holds that document, and so nobody else opens it.
- `intake/capture` `NotCaptured` -> none: `statedBytes` is `null` too where a source stated less than came, as `intake/fetch` has it.
- `intake/capture` `captureAddress`, `NotPosted` -> none: the comments now say that a save left to the team's setting is asked for where every act before declined one, and that a copy that came with its page counts as posted.
- `intake/capture` * -> none: a field more, which readers may pass over; the other comments promise the same, or say more of what is kept. `CaptureStart.largeArchives` is given by everybody who starts capture, and an archive whose `waits` is not `null` still reads as one that is not whole.
- `app/plane` `Installed` -> none: a binding more, which may be left out.
- `kernel/provenance` `recordReceipt` -> none: no two receipts of a document have one instant, so what names one by the two reaches that one alone.
