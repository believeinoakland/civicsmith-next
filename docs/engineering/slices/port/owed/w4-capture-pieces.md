# w4-capture-pieces: the ground of the four pieces of `intake/capture`

The papers of `intake/capture`, `gathering`, `review` and `withholding` are their packages' contracts now, and stand no longer in `splits/contracts/`. Each item is bound to its code or, until that is written, to `later("<item>")`. They are the papers word for word but for what follows.

- `intake/gathering`: `UploadUnknown` and `finishUpload` say that an upload whose parts, or the whole made of them, are held no more is `upload_unknown`, and never `digest_mismatch`. It holds for `uploadReady` too.
- `intake/gathering`: `beginUpload` no longer answers `files_unavailable`, since `begin` of `KeptFiles` asks the files nothing and refuses nothing. `putUploadPart` and `finishUpload` still do.
- `intake/withholding`: `PublishedPlace` names a document of an edition by the edition's number and its `path` there (item 606, `693q64`), where it named the edition alone. `documentsGone` says that the owners are told the place, with the ground and when. A document listed at two paths is two places, and an archive of an edition is none.

## Owed by others

- `slice/publication`: offers the `PublishedReader` from its `placesCarrying`, with the `path` of each `FilePlace` in an edition's case file. It leaves out an edition's archives, beside the fingerprints alone and what was deleted: the documents in an archive are told of each by itself.
- `slice/docket-signing`, `slice/public-docket`: the entry that destroys one document of an edition ([`ruling-606.md`](ruling-606.md)) names it so that a `PublishedPlace` leads there: by the edition and the path, or by a digest found from them in the manifest.
- `slice/docket`: tells the owners of a case which document of which edition is to be destroyed, by `publishedIn` of `documentsGone`: its path, the ground and when, and nothing else of the document removed.
- `edge/words`: the remedy of `files_unavailable` under `begin_upload` goes to `put_upload_part` and `finish_upload`, which answer it.

## Must act

- `intake/gathering` `beginUpload` -> `edge/words`: the remedy of `files_unavailable` under `begin_upload` goes to `put_upload_part` and `finish_upload`.
- `intake/gathering` `finishUpload`, `UploadUnknown` -> none: the code and what to do after it are as before.
- `intake/withholding` `PublishedPlace`, `PublishedReader`, `registerPublishedReader`, `documentsGone` -> none: nobody registers a reader or reads `publishedIn` yet; who will is said above.
