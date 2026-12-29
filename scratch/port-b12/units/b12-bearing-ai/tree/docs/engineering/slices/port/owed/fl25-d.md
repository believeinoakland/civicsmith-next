# `fl25-d`: a register's expunged file leaves no fingerprint, a number named by the cell before it stays out, and three acts that could do nothing

Mends the flaw notices `nkw8ahdeq`, `nch41e74t`, `n90cjhnrm`, `nppyv3ydv`, `nb9gm35mw` and `nzwepzb6f`.

## For the canon

- `razm7v`: "with that file's fingerprint and date" holds no more for a file that was a document of the record and was expunged since. By `qx9bnd`, the later of the two, the extract states neither its fingerprint nor its size, and says why. Words to add: "Once the document that the file was held as has been expunged, neither its fingerprint nor its size is stated, and the case says so."

## Must act

- `slice/registers` `FileTraveling`, `RowExtract` -> none: `sha256` and `bytes` are both `null` too of a file whose document was expunged; `slice/case-judging`, `slice/case-document`, `slice/case-facts` and `tool/case-checker` are brought into step here, and `slice/case-checks` hands both on as they come.
- `slice/registers` `SourceFile` -> none: `sha256` may be `null`; `ui/find` and its words are brought into step here.
- `slice/registers` `FileOnceGone`, `sourceFileIdOf`, `sourceFileOf` -> none: `slice/register-imports` alone uses them, and is brought into step here.
- `slice/registers` * -> none: comments, and `FileReadFrom` is as it was.
- `slice/case-facts` `RegisterFile`, `RegisterExtract` -> none: a comment; the fields are as they were.
- `slice/case-judging` `DocumentCheck` -> none: `extract_differs` passes a file whose document was expunged; its words say it still.
- `slice/case-document` `FixedWordKey`, `fixedWords` -> none: one more fixed word, `register.digest.removed`, which `writeCaseDocument` and `writeCompleteEdition` alone use.
- `intake/text` `FilesRead`, `keptFrom` -> none: `slice/registers` gives it and nobody else.
- `intake/interpretation` `ReadingProposed` -> none: `by` is given to the run that proposed it, by which `app/plane`'s tools go as they stand.
- `intake/attestations` `retryAttestations` -> none: it does more for a file whose containers are gone, and is called as before.
