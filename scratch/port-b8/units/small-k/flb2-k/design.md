# Unit K as built (design kernel-gave-way.md, sections 5 to 7), set against the code at 798e8b591

## States of a document's file, in one package that states `files: true`
Tables: `read` (place in the feed), `gave_way` (document, until, again_at, ground, expunged_by), `gone`.

| # | From | What moves it | Transaction | To |
|---|---|---|---|---|
| 1 | stands | the file gives way (`replaceOriginal` + cascade `source_status`, one corpus transaction) | the corpus's | old, not marked: `passageStands` false for rows made up to `until` at once |
| 2 | old, not marked | a firing reads the cascade; `held` names it | page: `held`, `marks`, insert into `gave_way` with the act of `originalsOf`, move `read` | old, marked |
| 3 | old, not marked | the same; `held` names nothing | the same, no mark | stands, of a copy |
| 4 | old, marked | no hold in the way (or an open ground) | one for each `elsewhere`, each under its own hold; then `remove`, `under` less `stays`, the mark last | stands, of a copy |
| 5 | old, marked | a hold stops the confidential ground | those not stopped go; `again_at` a day on | old, waits |
| 6 | old, waits | a day later, the hold ended | as 4 | stands, of a copy |
| 7 | old, waits | a second giving way on an open ground | as 2 then 4 with the later `until`: reaches what 5 left, and takes the earlier marks along | stands, of the second copy |
| 8 | stands, of a copy | gives way again | as 1 | old, not marked, later `until` |
| 9 | any | document expunged | as today; `gave_way` rows of the document go with the last | document gone |
| 10 | old, not marked | the document is purged | the cascade stays, `replaced` stays, the tombstones stay; hold asked of the whole store | as 4 |
Files' marks run before documents'. A copy put back has no `read` and no `gave_way`: 2 or 3 again.

## Found otherwise than the design has it (no change of shape)
1. `REPLACED` isn't made `exempt`. `RECORD_PACKAGE` promises that a purge clears all but the feed's key and the ids it
   cleared, and that those ids never leave; an exempt exported table would break both. It names no bundle column
   instead, as `cascades` does: a purge of one bundle leaves it, a whole purge clears it together with the feed.
2. `REPLACED.day` becomes `at` (not on main): the day told is worked out from it, one holder.
3. A document no longer live has no standing digest in the record, yet provenance needs what it held last as it is
   expunged: there it is the last capture registered, which is the copy (`weightOf` reads so too).
4. The five packages may state `files: false` "and no more", so `OnceExpunged` is a union on `files`: `false` keeps the
   shapes of `held`, `marks` and `elsewhere`; `true` gives what went. `gaveWay` is touched only at `true`, so they needn't
   bind the third table.
5. The act of `3d7khy` is called by withholding, not by `replaceFile`: withholding must keep the number, capture's
   contract is to stay as it is (`replaceFile` answers nothing), and withholding holds provenance already. Provenance reads
   the ground from the record itself.
6. A passage taken over from a letter that stays: one source may give way twice, so which passage of it is meant can't
   be told by the source alone, nor which act reaches it. The caller says when it was read (`read`). The act followed is
   that of the document whose expunging the source's file followed (`PASSAGE.follows`), so `replaceOriginal` and
   `replaceFile` are asked as today. `PASSAGE` is keyed by document, source and `went`; no purge clears it, since a purged
   letter's passage still stands in the next one.
7. withholding's three ways round provenance are taken out: what they worked out has one holder now.
Open grounds first, then the act that came first: the followed act in one call; ties keep the order named.
Not done: a file that waits outside the record with the bytes of a letter that gave way isn't told of by
`documentsGone`: 3d7khy speaks of documents.
