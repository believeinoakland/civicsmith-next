# `fl25-d`: a register's expunged file leaves no fingerprint, a number named by the cell before it stays out, and three acts that could do nothing

Mends the flaw notices `nkw8ahdeq`, `nch41e74t`, `n90cjhnrm`, `nppyv3ydv` and `nb9gm35mw`.

## Owed by others

- `slice/register-imports`: it keeps the same plain digest of a file whose document was expunged, in `got` of `reading_file` and `count_file` and in `asked` (its flaw notice `nzwepzb6f`).
- `slice/case-judging`, `slice/case-document`: until they act as below, a case that cites a row of a register whose file was expunged is refused as `extract_differs`. Nothing false is published meanwhile.

## For the canon

- `razm7v`: "with that file's fingerprint and date" holds no more for a file that was a document of the record and was expunged since. By `qx9bnd`, the later of the two, the extract states neither its fingerprint nor its size, and says why. Words to add: "Once the document that the file was held as has been expunged, neither its fingerprint nor its size is stated, and the case says so."

## Must act

- `slice/registers` `FileTraveling`, `RowExtract` -> `slice/case-judging`: `sha256` and `bytes` are both `null` too of a `file` or a `file_in_archive` whose document was expunged; `isFileMisstated` (`src/extracts.ts`) must take that for sound, and `extract_differs` say so.
- `slice/registers` `FileTraveling`, `RowExtract` -> `slice/case-document`: where they are `null` and `of` is no `answer`, `register.digest.not_stated` is untrue: say that the document the file was held as has been removed from the team's record, so that its fingerprint isn't stated.
- `slice/registers` `FileTraveling`, `RowExtract` -> `slice/case-facts`: the comment of an extract's file gives an answer's left out part as the one cause of `null`; it has this second.
- `slice/registers` `FileTraveling`, `RowExtract` -> `tool/case-checker`: `extract_differs` in `src/specification.ts` calls a file that states neither `sha256` nor `bytes` wrong; it goes with the change of `slice/case-judging`.
- `slice/registers` `SourceFile` -> none: `sha256` may be `null`; `ui/find` and its words are brought into step here, and `slice/register-imports` hands it on.
- `slice/registers` * -> none: comments, and `FileReadFrom` is as it was.
- `intake/text` `FilesRead`, `keptFrom` -> none: `slice/registers` gives it and nobody else.
- `intake/interpretation` `ReadingProposed` -> none: `by` is given to the run that proposed it, by which `app/plane`'s tools go as they stand.
- `intake/attestations` `retryAttestations` -> none: it does more for a file whose containers are gone, and is called as before.
