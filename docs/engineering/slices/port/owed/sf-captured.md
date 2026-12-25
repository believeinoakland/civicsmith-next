# `sf-captured`: altered bytes are put back by the same bytes coming in again

## Met

- `intake/captured-files`: how altered bytes are put back (`nzb7vvby1`; `w6-acquisition-contracts.md`, "Owed by others"). A file that `intake/file-safety` holds for `file_altered` is put again from the next arrival of the same bytes, whole or in parts, and is then given again (`filesTaken`).
- `intake/captured-files`: bytes put as their file was let go and cleared could stay in the bucket for good, where the call that put them was cut off. A digest removed is removed once more a quarter of an hour later.
- `intake/captured-files`: an arrival that was refused (`files_unavailable`) left the file its day, so one let go after it, as by an expunging, stayed up to a day. Now nothing is kept of it, as the contract says.

## Owed by others

- `intake/capture`, for `claude/w4-capture-family`: two comments of its contract on `claude/w4-capture-pieces` say less than this now does. `filesArrived` says nothing of a file given again: after "(`FileArrived.sound` of `intake/captured-files`)" add ", and once more when altered bytes were put again". The filing's "A file that was not sound is put again" becomes "A file that was not sound, or was altered since, is put again". The code of both asks `filesTaken` and `KeptFiles` and changes in nothing. `app/plane` already has to call `registerFileUse`; without it every file that comes again is read.
- The four pieces of capture, for `claude/w4-capture-family`: a file may be put again between two reads (`KeptFiles`), so what one of them puts together of several ranges, as an archive or a page read whole, it holds to the file's digest.

## Must act

- `intake/captured-files` * -> none: `intake/file-safety` scans each file `filesArrived` gives, one given again too, and holds `file_altered` only as the last to read it whole found, so it judges anew by its contract as it stands; the four pieces of capture, being written on their branches, rest on nothing that changed, and what they are to add or hold to is above.
