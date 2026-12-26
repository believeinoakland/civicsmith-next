# flb2-made: a text kept inside the team along a line of copies

The flaw notice `nzyzy66w2` on `keptFrom` of `intake/text`, by `5cajqx`: a document is judged with those it was made from and those made from it, beside those of the same bytes. The ways, and which of them are followed, are in the table at the head of `src/line.ts` of `intake/text`; the promise is in the comment of `keptFrom`.

## Decided

- Places are the same in documents of the same bytes alone. `intake/capture` doesn't say who made a redacted copy, a member's own may leave pages out, and a covered passage may move what follows it. *Tradeoff:* a long document of which one page is a paywalled standard gives the assistant nothing of its redacted copy, nor of itself where the entry was made from the copy.
- A page's part and an archive's file: what was declared from the page or the archive is kept in all of them, and what was declared from one of them is kept in the page or the archive, whose text may be that part's, and not in the others.
- `slice/registers` goes by the whole of the document a file came as. So an entry made from one kept part closes to whoever is no member the rows of every file read from that document. *Tradeoff:* more is closed than the rows named, where the source is held as a document.
- A new table of `intake/text`, `gone_line`, by ids alone and in no team's copy: what an expunged document was made from, and who had its bytes. No digest is kept (item 925).
- `intake/capture` has one more item, `cameAgainFrom`: what `madeFrom` leaves out, the documents whose bytes came of one by a later arrival, and those that `arrivalsUntold` tells of. By it a copy that was held already as it was made keeps its original as any copy does. It ends the flaw notices `nydta7erw` and, with it, `nzyzy66w2`. `madeFrom` answers as it did.
- Why it stands beside `madeFrom`, whose users were each read: `intake/review` counts the files that stand under an archive in a list where one that came in by itself has a line of its own, and would count it twice; `intake/withholding` finds the copies held before by its own approvals, an archive's files by `filesInArchive`, and a register's kept part by the reader of `slice/registers`. They need nothing. `intake/sources` and `slice/case-evidence` have functions of the same name and don't ask it. The two that lack something are under "Must act".
- A part of a register's file that no arrival tells of goes by that file's other parts, as one told of does: it is known by being a register's file itself.

## Must act

- `intake/capture` `cameAgainFrom` -> `slice/registers`: `forgetKept` of `src/forgetting.ts` finds the member's own redacted copy of a kept file that is expunged by `madeFrom` alone. Where the team held the copy's bytes already, it finds none, and marks the file's rows as removed, though the approved copy still has them. It is to take those that come again as `redacted` too, but one that is a kept file itself (`KEPT_FILE.document` is unique).
- `intake/capture` `cameAgainFrom` -> `app/plane`: `mayBeArchive` of `src/published.ts` takes an expunged document for no archive where `madeFrom` names something of it and no file unpacked. Where its files were all held already and a redacted copy was made of it, it is an archive all the same, and what was deleted as unlawful to hold isn't refused inside it. It is to count one that comes again as `unpacked` too.
- `intake/capture` * -> none: of `copiesOf`, `arrivalsUntold` and `arrivalNamed` the comments are shorter, and promise the same.
- `intake/text` `keptFrom` -> none: whoever asks it gets the new answer at the next call.
- `intake/text` `forgetText` -> none: `startText` registers it as before, and nobody else calls it.
