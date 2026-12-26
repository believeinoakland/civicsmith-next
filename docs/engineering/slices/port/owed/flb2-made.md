# flb2-made: a text kept inside the team along a line of copies

The flaw notice `nzyzy66w2` on `keptFrom` of `intake/text`, by `5cajqx`: a document is judged with those it was made from and those made from it, beside those of the same bytes. The ways, and which of them are followed, are in the table at the head of `src/line.ts` of `intake/text`; the promise is in the comment of `keptFrom`.

## Decided

- Places are the same in documents of the same bytes alone. `intake/capture` doesn't say who made a redacted copy, a member's own may leave pages out, and a covered passage may move what follows it. *Tradeoff:* a long document of which one page is a paywalled standard gives the assistant nothing of its redacted copy, nor of itself where the entry was made from the copy.
- A page's part and an archive's file: what was declared from the page or the archive is kept in all of them, and what was declared from one of them is kept in the page or the archive, whose text may be that part's, and not in the others.
- `slice/registers` goes by the whole of the document a file came as. So an entry made from one kept part closes to whoever is no member the rows of every file read from that document. *Tradeoff:* more is closed than the rows named, where the source is held as a document.
- A new table of `intake/text`, `gone_line`, by ids alone and in no team's copy: what an expunged document was made from, and who had its bytes. No digest is kept (item 925).

## Owed by others

- `intake/capture` `madeFrom`: it goes by a document's first arrival. A document that was held already as a redacted copy, a kept part or an archive's file with its bytes was made is not told of the original, though its own arrivals name that (a trial shows it, of a copy and of an archive's file); nor is one that `arrivalsUntold` tells of. So a text declared from such a copy isn't kept in the original. It needs to be answered by every arrival, and by what no arrival tells; it blocks the end of `nzyzy66w2`; a flaw notice, `nydta7erw`.

## Must act

- `intake/text` `keptFrom` -> none: whoever asks it gets the new answer at the next call.
- `intake/text` `forgetText` -> none: `startText` registers it as before, and nobody else calls it.
