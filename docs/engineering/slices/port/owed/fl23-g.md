# `fl23-g`: a passage of an expunged document goes from a document that stays

## Met

- `intake/withholding`: `nesz30c95`, by `removePassage`: the document that holds a letter as it was sent keeps its id, and its file gives way to a text of its words with a note and the day where the passage stood. `asItCame` says whether the bytes held are those that came, and the digest of those (`xr88q9`, `ej45e4`; item 905).
- `intake/withholding`, `intake/capture`: `n66ak3ejb` and `njc48gssz` ask nothing of them: neither finds a telephone number.

## Owed by others

- `kernel/provenance`: the register still names a document as a home of the bytes that gave way, so the audit would find them absent, once somebody runs it, and says so as an error. Its item for a redacted copy names "the member whose act it was"; the receipt of such a copy names `intake/capture`, so that no reader learns by whose act the other document went. A flaw notice says both (`nzqt6b68z`).
- `kernel/passages` `whenExpunged`: a package in another scope removes what it read out of a document only once that is expunged. What it read out of a letter's own text before the passage went stays with it. A flaw notice says so (`nyvvgkc2t`).
- `intake/captured-files`: the row of a finished upload keeps the last bytes of the file, up to 63, in the state of its digest until that row is cleared, days after the file went. So it is with every document expunged. A flaw notice says so (`nrpkym3q3`).

## Decided

- `intake/withholding`: the copy is a plain text for a file of any kind, a text too, so that no part of the old file can be left in it. *Tradeoff:* the look of a letter sent as a PDF or a Word file is lost.
- `intake/withholding`: the caller gives the words of the document, since no package beneath reads a file's text. It gives them whole each time, with the place of each passage that went, and the copy is made anew.
- `intake/withholding`: the day in the note is the day on which the passage went from this document, by UTC. *Tradeoff:* where a hold kept it, that is a later day than the other document's own.
- `intake/withholding`: all that was read or made of the old file goes with it, what members quoted from it and what a question or a sweep was told of it included, since none of it can be told from the passage here. *Tradeoff:* a quotation of another sentence of the letter goes too, and is made again from the copy. What cites the document is flagged.
- `intake/withholding`: the two passages that one call names go together or not at all. One that a hold keeps is given as its words, and then the other goes.
- `intake/capture`: the bytes that were sent, brought in again by somebody who sees the letter, are answered as that document's and not kept, so that nothing brings the passage back and the team learns that the copy shown to it is the letter that was sent. *Tradeoff:* they can't be filed beside the letter as a document of their own.
- `app/plane`: it takes the note's words from `edge/words`, on which it depends from now on. They are English, as all of the program's words are where no page translates them.

## Must act

- `intake/withholding` `removePassage` -> `slice/filings`: from its consumer `filings-expunged`, for each version sent of which a passage goes, call `removePassage(withholding, ctx, { document, words })` with the document of the entry of the sending. `words` is all the text of that document as `intake/text` has it, cut where each passage of an emptied blank stood, with `{ of: <the document expunged> }` in its place; every blank emptied before is named again. A copy's own head and notes are left out of `words`, since they are written anew. Where the document's text isn't read, or doesn't hold the words approved, give the letter's own words, as left. Ask before the words of the blank are emptied, or find the place by the digest of the approved words. On `hold_in_place`, `hold_unknown`, `files_unavailable` keep the mark and ask again a day later; `removed: "before"` is done. It waits, so it can't run within the consumer's `remove`. Letters emptied already are followed once by their rows of `emptied`. `asApproved` is `undetermined` of a letter whose document gave way.
- `intake/withholding` `asItCame` -> `slice/action`: the entry of a sending goes on naming the same document. Say on it, by `asItCame`, that a passage was removed from what was sent, each day, and the digest of what was sent (`n4fh9ga3g`).
- `intake/withholding` `DocumentForgetter` -> none: it is asked too of a document that stays, and by their contracts each of the packages that register one keeps nothing by which the document would be refused when its copy arrives.
- `intake/withholding` `expungedUnderHold` -> none: `slice/litigation-holds` tells of each row it reads, and one more kind of act now writes one.
- `intake/withholding` * -> none: new items, or comments.
- `intake/capture` * -> none: `replaceFile` and `cameAs` are for `intake/withholding` alone.
- `kernel/record` * -> none: `replaceOriginal` is for `intake/capture`.
