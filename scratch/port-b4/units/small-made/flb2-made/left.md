WAITS: for `madeFrom` of `intake/capture` to answer by every arrival and not by a document's first alone, and by what `arrivalsUntold` tells (or a new item beside it that does): from a document, every held document whose bytes came of it, each with how. Without it one part of `nzyzy66w2` stays open, below. No pull request is open; auto-merge is off.

Branch claude/sm-b4-made, two commits, pushed. `pnpm check packages/intake/text` passes, biome too. Contract 97,213 bytes. Not yet read blind.

DONE
- `keptFrom` judges a document with those it was made from and those made from it, beside those of the same bytes. The table of ways is in design.md (in the scratch folder) and, as built, at the head of packages/intake/text/src/line.ts (new).
- By place in the same bytes alone; whole along a redacted copy and a register's kept part, up and down. A page's part and an archive's file: declared from the page or archive, whole in all its files; declared from one file, whole in the page or archive, and nothing in the other files. A file of a redacted archive goes with those files of the original that don't stand in both.
- It holds once the original, or one between two others, is expunged: `forgetText` writes down by ids what the document was made from and who had its bytes. No digest (item 925).
- Cost: nothing of a line is read where no text at all is kept; else each document's neighbours are read once a call. Past 500 documents a line is not followed, and the document is kept whole.

THE GAP
A document that was held already as a copy with its bytes was made is a second sighting. Its arrivals name the original, but `madeFrom(original)` is empty (tried in workerd, for a redacted copy and for an archive's file). So a text declared from the original is kept in it, but one declared from it is not kept in the original. A flaw notice is raised on `intake/capture` `madeFrom`: `nydta7erw`.
WHEN IT IS THERE: `lineOf` in src/line.ts takes what `madeFrom` answers (`made`), and the type `Way` already has `untold`. Take out the bullet of `keptFrom`'s comment that begins "A copy whose bytes the record held already", take the row out of "Owed by others" on the unit's page, and add one row to the case "a text is kept whole in what its document was made from ..." for it. Then `pnpm check packages/intake/text`, the second blind read, and the landing.

CONTRACT CHANGES (comments alone; `canon merged --dry-run`: no notice raised)
- `keptFrom`: the line, what can't be known (another file of the same text until a standard is declared from it), and a team's copy put back. Users: app/plane, intake/interpretation, slice/citing, content, determinations, find, follow-readings, registers, sweeps. None must act.
- `forgetText`: what it writes down besides. None must act.
"Must act" stands on docs/engineering/slices/port/owed/flb2-made.md.

NOTICES: `nzyzy66w2` is met but for the gap; close it only with the gap. `canon notices --below intake/text` also named `nqh5zx0ct` (`found/formats` `Unit`), not this unit's.

TESTS: one case in test/workers/reading.cases.ts, with a row for each way, the one between that goes, and a copy put back; world.ts can now make a redacted copy, a register's part, a page and its part. Of the packages that use `keptFrom` I ran slice/registers' files.cases.ts alone, which passes; I found by search no other whose tests both keep a text and make a copy of its document, and ran none of them.

TECHNICAL DECISIONS
- A redacted copy is always whole, even one made here: capture doesn't tell this package who made it. Tradeoff: a long document with one paywalled page gives the assistant nothing of its copy, nor of itself where the entry was made from the copy.
- A page or archive is kept whole by an entry on one of its files, since a page's text may be that part's (what the source served). Tradeoff: more is closed than is surely needed.
- `slice/registers` goes by the whole of the source document. So an entry on one kept part now closes, to whoever is no member, every row read from that document where the source is held. No test there covers it; read from its src/kept.ts.
- A page or archive that merely shares a file with another isn't kept by what is declared from that other, unless the file itself is asked for. Tradeoff: two captures of one page with the same served file don't close each other. The blind reader should judge this against `5cajqx`; the contract says it.
- New table `gone_line`, in no team's copy, since such a copy may not tell that bytes of a removed document are held elsewhere. So as a document goes, what is kept by a line through it alone is marked `kept_copy`, and is whole in a copy put back, where no correction opens it. An entry declared after such an expunging isn't followed past the gap in a copy put back; the contract says so.
- It has no bundle column, so a purge of one document leaves its ids there.
- `copiesOf` replaces `holdersOf` for the same bytes: no sight is needed, and a page or archive is no longer judged at a file's places.

QUESTIONS FOR BOB: none.
