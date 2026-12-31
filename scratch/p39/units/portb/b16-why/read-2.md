# Second reading of 1261, step 1 and the redaction flags

SOUND, with one mend (9625bcbd4). Read: the whole diff, `entering`, `sending`, `forgetting`, `expunging`, `asking` (tellable), `begin`, the export (`carriedAs`), `kernel/store`'s expunge, `kernel/credentials`' names, `app/plane`'s holds and tools. Nothing driven beyond the one suite.

## The first reader's mends
- `keepGiven`: writes with the run's first row, in one transaction. A turn's run that isn't found is no turn of this one (`tellable` drops it before). Instants are the other run's own, so they lie before anything this one proposes. `names` is the walker over all ids and digests, so a request's shape is no matter. Sound.
- `lostFrom`: documents alone, by `aiMayHave` and old files. `looksFor` then says "unasked", settled as `not_known`: never sent twice, nothing told of why. Reaches only a tool with `free`. Sound.
- The migration: `ai:` + credential is what `aiCaller` made since 21 December, before the assistant's tables were (27 December). A run has one credential for life. The store applies a step once; a run with none stays null till its first call. Rows in a team's copy keep `caller`. Right for all.
- `RESTS` is never deleted anywhere, so a run doesn't come to read as one that read nothing.

## The flags
- `forgetFlagWords`: one transaction for each document, so a stop leaves whole documents done and the consumer asks again; a second time finds no reason left and keeps nothing; a hold that keeps one document stops no other. The row written back holds all but the reason. FOUND: the flags were read again after the hold was asked, but a removal was kept under a hold though none was left (the document expunged meanwhile), so the hold's placer would be told of a removal that wasn't. MENDED. No test of its own: the way there is a race of two acts.
- `takes` of ui/document: a reason shown goes along; none shown, the member's own is asked for, and the fields are fresh for the next. A page typed for another place meanwhile is cleared with them: accepted.
- `work` optional in tools/world-capture: only tests' worlds start by it (some 30). `app/plane` calls `startWithholding`, where it is required. Forgotten, it hides words and never tells them. Stays optional.
- "No explanation is shown." alike for none given, not to be seen, and expunged: the same empty text by the same op, no code beside it. The hold's notice names a member and no document.
- A flag's place and that an AI flagged it: allowed by `5cnh6y` (bytes shared, attribution withheld); no run, project, member or day is told. Ruling 18.

## The team's copy
"For administrators alone" is a mark in the manifest and locks nothing: `carriedAs` carries such a table open, like an exported one. pr-1.md read as if it kept others out; corrected (ruling 19). Who takes it: the holder of the root of trust. Such a reader learns the documents a hidden project's run read; the project's tables, the run and the limited documents lie open beside it already (`5871np`: the whole record). In Civicsmith no op answers these rows, so `nvzqqy` stands. A reduced copy has the same rows, and none is a source's. No change needed.

## Corrected in the descriptions
Ruling 7 lacked a cost (in an old copy put back such reasons stay stored though a document goes); ruling 9 that nobody is told until its step; the marking above; the clause for `5sn82d`, which stood nowhere, is drafted for Arch.

## Test run
`pnpm check packages/intake/withholding`, once, since its code changed (33 s; passed). main was taken in before it; it brings documents alone.
