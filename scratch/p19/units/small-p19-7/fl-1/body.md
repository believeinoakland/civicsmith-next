Closes the flaw `n49q578sx`: a document whose stored file holds fewer bytes than were captured was read again without end by `readAgain` of `intake/acquisition`.

## What it does

- Every range of a captured file that `intake/file-safety` reads for use, for an original that opens, or for a look at a file's structure goes through one place, `src/ranges.ts`. It compares what the storage gave with what the range has within the file as it was captured. Where they differ, the file is held for `file_altered` and none of that range is given.
- `readForUse` then refuses `file_not_in_use`, so a reader that asks for the rest ends. The run of `readAgain` ends too, and the document is held.
- `captureReader` refuses `document_not_in_use`. Where several documents hold the same capture, each that the caller may see is held at the first ask.
- An original that is being opened ends its stream in an error at the short piece.
- The look at a file's structure, in a scan and in a deeper check, notes `file_altered` where the file was cut short, and `file_unreadable` only where the storage didn't answer.
- `viewedFiles` gives ranges as the storage does, as before: `intake/safe-views` is told the size and compares each piece itself.

## How it was checked

- `pnpm check packages/intake/file-safety`, whole, passed on the branch's last code. `pnpm check packages/intake/acquisition` passed; its files did not change since, but the mends in `intake/file-safety` that followed a blind check came after it.
- New cases: a file cut short read by ranges and by `captureReader`; a capture of two documents cut short; the structure's look in a scan and in a deeper check; a range of endless length, which is malformed; and, in `intake/acquisition`, `readAgain` over a stored file cut short.
- That an original's short piece marks the file has no case of its own.
- `main` was merged in without a conflict and had changed neither package, so nothing was run again.

## Contract changes

Comments alone, on `readForUse` and `captureReader` of `intake/file-safety`: each gives a range or a capture whole or not at all. Nobody must act: whoever reads by them handles both refusals already. `canon merged --dry-run` would raise no notice.

## Technical decisions (for harvest map §6)

**A stored file that no longer holds all of what was captured is held as altered by the first read that shows it** (a session, under Bob's delegation, items 208 and 243). `intake/file-safety` compares each range it reads of a captured file with the size kept at capture. A range that comes in another length is refused and never given in part, and the file is held for `file_altered`, as where a scan or a size tells of other bytes; it is in use again once its bytes are read whole. So the end lies where the bytes are given out, and no reader needs a guard of its own. *Tradeoff:* three small indexed reads more for each range, which say when the look began, so that an old answer withdraws no file found whole since. *Read by the session:* a stored file longer than the captured one is of other bytes too, but a range shows that only where bytes stand past the captured end; a range that begins there is otherwise malformed, as before. A hold is for one file of one document, so `captureReader` reads once for each document in use that the caller may see, and withdraws none that the caller may not see. *Tradeoff:* a capture of several documents that was cut short is read as many times at the first ask. The note of a look that met a short file says `file_altered`, not that it could not be read.

## Left open

Nothing. No question for Bob, and no known fault. The one line changed in a CLAUDE.md is in the package's own notes (`packages/intake/file-safety/CLAUDE.md`), not the root's.

Open notices on the two packages and beneath them (`canon notices --below`):

- `n49q578sx` (`intake/acquisition`): closed by this pull request.
- `nsqcq09ne` (`intake/capture`, `SourceStatus`): not closed. It asks since when a document's source has stood as it does, and that one change at a source be told once; nothing here records or reads a source's status, and it needs a change of that package's contract and its callers.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
