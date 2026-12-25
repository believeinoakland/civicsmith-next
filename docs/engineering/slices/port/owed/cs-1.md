# cs-1: each change found at a source flags what cites the document

The flaw notice `ndjebgje8` (`j2vacr`): `recordSourceStatus` of `intake/capture` flagged nobody where a document's source stood as `modified` already and changed again. Now each call that says `modified` or `removed` flags.

## Met

- `intake/capture`: the notice `nrnjhygqn` (`9pvqmf`) asks nothing of it. `intake/review` keeps the reason ([`rs-reason.md`](rs-reason.md)).

## Owed by others

- `slice/following`: on `main` it tells a document only where the status would differ, so a second change still flags nobody there (notice `n40ecwjhq`). claude/w8-following no longer has that code and closes the notice.
- `slice/registers`: on `main` a row newly gone tells the files of rows gone before once more (notice `nae866m3v`). claude/w9-registers no longer has that code and closes the notice.

## Must act

- `intake/capture` `recordSourceStatus` -> none: `slice/operations`, `slice/following`, `slice/follow-readings` and `slice/registers` call it once for each change they find, and count on the flag; what `main` still has otherwise in two of them stands under "Owed by others".
