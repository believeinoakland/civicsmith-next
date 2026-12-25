# w4-captured-files: `intake/captured-files`, written from its paper

The paper is now the package's contract, each function bound to its code. It differs from the paper in three functions of `KeptFiles`, and in one comment:

- `finish` answers `file_absent` where the file begun was dropped before, or its whole was cleared since. The paper left only `digest_mismatch`, which would tell a member that good bytes were wrong.
- `drop` returns a promise and wakes the alarm, or an idle instance would keep the parts for eight days more.
- `begin` returns the file begun and no outcome, since it asks the files nothing.
- `FilesUnavailable` says that it is answered too while the same bytes are being cleared.

## Met

- `intake/captured-files`: "a new package, made by the unit that writes it" (`w4-capture-contracts.md`, "Owes"): written, with its tables, its two consumers and its words.

## Owes

- `intake/captured-files`: started by nobody yet. The unit that brings the new code of `intake/capture` starts it in `app/plane`, before `startCapture`, with its declaration, readings and rebuild, and gives its handle and hold as `w4-capture-contracts.md` says. Until then main's `intake/capture` keeps the files itself, under a consumer that is also named `capture-clear`, and the scheduler takes a name once.
- `app/plane`: with that, the line `NOT_STARTED_BESIDE_CAPTURE` of `test/names.test.ts` goes, or the test would no longer see that the package is started.
- `intake/capture`: on an installation that has files, its own tables name them and those of `intake/captured-files` begin empty. Nothing is installed (item 531), so no move of rows is written; were one installed first, that unit would have to name each file here before the first run of `capture-clear`.

## Must act

- `intake/captured-files` * -> none: a new package, which nobody uses yet. The papers of the four above it name none of the four items changed from its paper; whoever writes `finishUpload` of `intake/gathering` answers `file_absent` of `finish` as `upload_unknown`, and awaits `drop` after its commit.
