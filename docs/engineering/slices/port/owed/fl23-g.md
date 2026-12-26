# `fl23-g`: a passage of an expunged document goes from a document that stays

## Met

- `intake/withholding`: `nesz30c95`, by `removePassage`: the document that holds a letter as it was sent keeps its id, and its file gives way to a text of its words with a note and the day where the passage stood. `asItCame` says whether the bytes held are those that came, and the digest of those (`xr88q9`, `ej45e4`; item 905).
- `intake/withholding`, `intake/capture`: `n66ak3ejb` and `njc48gssz` ask nothing of them: neither finds a telephone number.
- `intake/review`: `nd40xjwgh`, and `intake/gathering`: `npcgem4bx`. `forgetReviewed` and `forgetGathered` take, last, whether the document goes or its file alone, and `removePassage` asks each for the file, of a document of any kind.
- `intake/captured-files`: `nrpkym3q3`. The row of an upload finished or given up keeps no running digest.
- `slice/sweeps`: it reads `goes`: at `"file"` the runs go on naming the document, and what its file said of itself goes (`LinkPassed.held` is then `null`).

## Owed by others

- Nothing calls `removePassage` before `slice/filings` does. Each of these is a fault, and holds this unit back until it is mended.
- `kernel/provenance`: the register still names a document as a home of the bytes that gave way, so the audit would find them absent, once somebody runs it, and says so as an error; `removalHolders` and `removedElsewhere` name it too, and `intake/withholding` leaves it out of what it tells. Its item for a redacted copy names "the member whose act it was"; the receipt of such a copy names `intake/capture`, so that no reader learns by whose act the other document went. A flaw notice says both (`nzqt6b68z`).
- `kernel/passages` `whenExpunged`: a package in another scope removes what it read out of a document only once that is expunged. What it read out of a letter's own text before the passage went stays with it. A flaw notice says so (`nyvvgkc2t`).

## Decided

- `intake/withholding`: the copy is a plain text for a file of any kind, a text too, so that no part of the old file can be left in it. *Tradeoff:* the look of a letter sent as a PDF or a Word file is lost.
- `intake/withholding`: the caller gives the words of the document, since no package beneath reads a file's text. It gives them whole each time, with the place of each passage that went, and the copy is made anew.
- `intake/withholding`: the day in the note is the day on which the passage went from this document, by UTC. *Tradeoff:* where a hold kept it, that is a later day than the other document's own.
- `intake/withholding`: all that was read or made of the old file goes with it, what members quoted from it and what a question or a sweep was told of it included, since none of it can be told from the passage here. *Tradeoff:* a quotation of another sentence of the letter goes too, and is made again from the copy. What cites the document is flagged.
- `intake/withholding`: the two passages that one call names go together or not at all. One that a hold keeps is given as its words, and then the other goes. A row has one tombstone, so of several acts it states the one that came first; every act stands with its passage in `PASSAGE`.
- `intake/withholding`: `slice/operations`, `slice/watches` and `slice/standing` keep of a document its id, codes, places and what members said, by their contracts, so they aren't asked when a passage goes (`WithholdingStart.namesAlone`): a watch isn't stopped, an address isn't closed, and a flag stays. *Tradeoff:* a place that a standing question told of in the old text leads nowhere.
- `intake/withholding`: what may hold the passage yet is followed at any depth, so a file cut from an archive is named though it holds none of it.
- `intake/review`: of a file that gives way, the suggestions go and a member's word on a link too: the reason of the one is a machine's, drawn from the file, and the other keeps how the link was written in it. Set-asides, matches, declarations, reasons and accounts stay. *Tradeoff:* what members answered of a suggestion goes with it, so that it may be suggested again.
- `kernel/record`: the history of a document whose file gave way tells which versions went and the day; the ground and the member stay in the tombstones, since they are another document's (`3d7khy`).
- `intake/capture`: the bytes that were sent, brought in again by somebody who sees the letter, are answered as that document's and not kept, so that nothing brings the passage back and the team learns that the copy shown to it is the letter that was sent. *Tradeoff:* they can't be filed beside the letter as a document of their own.
- `intake/withholding`: the copy's own sentences stand in the package, in English. They are the text of a file that never changes, as the fixed words of a published case are (`19f91f`), and are bound to no code.

## Asked

- `xr88q9`: may the team keep the letter as it was sent, when somebody brings it in again (`qqwqxsgwr`)? Built meanwhile: no, as under "Decided".

## Must act

- `intake/withholding` `removePassage` -> `slice/filings`: from its consumer `filings-expunged`, for each version sent of which a passage goes, call `removePassage(withholding, ctx, { document, words })` with the document of the entry of the sending. `words` is all the text of that document as `intake/text` has it, cut where each passage of an emptied blank stood, with `{ of: <the document expunged> }` in its place; every blank emptied before is named again. A copy's own head and notes are left out of `words`, since they are written anew. Where the document's text isn't read, or doesn't hold the words approved, give the letter's own words, as left. Ask before the words of the blank are emptied, or find the place by the digest of the approved words. On `hold_in_place`, `hold_unknown`, `files_unavailable` keep the mark and ask again a day later; `removed: "before"` is done. It waits, so it can't run within the consumer's `remove`. Letters emptied already are followed once by their rows of `emptied`. `asApproved` is `undetermined` of a letter whose document gave way.
- `intake/withholding` `asItCame` -> `slice/action`: the entry of a sending goes on naming the same document. Say on it, by `asItCame`, that a passage was removed from what was sent, each day, and the digest of what was sent (`n4fh9ga3g`).
- `intake/withholding` `WithholdingStart` -> none: `namesAlone` may be left out.
- `intake/withholding` `expungedUnderHold` -> none: `slice/litigation-holds` tells of each row it reads, and one more kind of act now writes one.
- `intake/withholding` * -> none: new items, or comments.
- `intake/capture` * -> none: `replaceFile`, `cameAs` and `capturesOf` are for `intake/withholding` alone.
- `intake/withholding` `DocumentForgetter` -> none: `slice/sweeps` reads `goes` here, and the others hold only what was read of a file, or aren't asked.
- `intake/review` * -> none: `forgetReviewed` is for `intake/withholding` alone, which passes `goes` here.
- `intake/gathering` * -> none: so with `forgetGathered`.
- `slice/sweeps` * -> none: a link's `held` may be `null` for one reason more.
- `kernel/record` * -> none: `replaceOriginal` is for `intake/capture`, and `bundleHistory` answers one field more, `replaced`.
