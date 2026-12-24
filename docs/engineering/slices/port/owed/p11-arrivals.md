# `intake/sources`, one arrival by its name

**Met:** the four lines of `p10-capture.md` ("Must act") that name `intake/sources`: the arrival's name is kept with each giver and each item, and `arrivalsGiven` and `withdrawnOf` go by it; both ask `arrivalsUntold`; and `sources-clear` lets a pulled file go (`drop`) at the next firing after the pull, which arms the alarm, so nothing was to be done there.

## Owed by others

- The screens (the source's screen, and wherever a member states who gave a document or records a consent): in a team's copy put back, say that earlier withdrawals didn't come along and are to be recorded again first (`qrsq7qgqv`, decided meanwhile under item 494). It blocks nothing; `main` has no word of it, nor a read that tells those screens the copy was put back.

## Owes

- `intake/sources`: `attributionOf`, `restsOf`, `sameGiver`, `withdrawalsWaiting` and `sourcesOf` don't ask `arrivalsUntold`. So where the team holds a document openly and a person sent the same bytes in a limited archive, a case that cites the open one says nothing of that sender, and their waiting withdrawal doesn't hold it; `withdrawnOf`, asked of that arrival, does tell it. To say more would tell the open document's readers of one they may not see.

- `intake/sources`: `fromCopy` is `null`, and a member is asked, for a file cut from the team's copy of an archive, even one that was covered. To say `false` or `true` there, `intake/capture` would have to answer of a document which others hold the same bytes and were cut from what it stands on, and whether an archive was read whole. It says `true` of a copy of an archive that was never opened, though a member could have brought as that copy a file that lay in it.

## Must act

- `intake/sources` `fileItem`, `ItemFiled` -> `slice/docket`: keep `arrival` with the response as it is filed; it is the same each time it is asked.
- `intake/sources` `arrivalsGiven` -> `slice/docket`: choose a response's arrival from these where it wasn't filed by its item. Compare the day with `reached`, never `at`; it is `null` for what was pulled before the team's copy was put back, and the day can't be judged then. Where `whole` is false, never take the only one left as the one it came by. A member who is asked which one names `of` and `at` together, and is shown no name.
- `intake/sources` `arrivalsGiven`, `ArrivalGiven` -> `slice/docket`: never take, nor offer, an arrival whose `fromCopy` is `true` for the one a response came by: the response is itself the team's redacted copy of what came by it, and nobody sent these bytes by it. Where it is `null` that can't be told: take it by no rule, and only as a member names it. It is so of every file known only as cut from the team's copy of an archive, though `whole` be true: it may have stood unchanged in the archive that was sent, as a response in a limited archive whose copy was opened does. `false` stands too for a sending of the copy itself. The arrivals of a limited document in which the same bytes came untold are among them now, and `whole` is false where the call may not see one or it is expunged, so `arrivalsUntold` needn't be asked beside it.
- `intake/sources` `withdrawnOf`, `withdrawalsWaiting` -> `slice/docket`: ask `withdrawnOf` of a response, by the arrival kept, and hold it on `stands` and on `waits`; ask `withdrawalsWaiting` of a case's own documents only. Pass `given` only where `throughInbox` is false. `unstated` is the usual answer until somebody records who gave it: say what follows from it. What `reached` was for an arrival whose item isn't known goes in `given`, where it was kept.
- `intake/sources` `withdrawnOf`, `arrivalsGiven` -> `slice/docket`: in a team's copy put back the kept names still answer, but nothing is known here of who gave what or withdrew it (the contract's rule "a copy put back"). Never read `none` or `unstated` there as a withdrawal's having ended: what becomes of a response that was held as withdrawn is to be settled from what the docket itself keeps.
- `intake/sources` `withdrawnOf` -> none: it takes the name of such an arrival of a limited document too, as `arrivalsGiven` gives it.
- `intake/sources` * -> none: `Rests`, `TimestampsShown` and `sourcesOf` say what is told once what a document was made from is expunged, which readers treat as before; the other comments promise the same.
