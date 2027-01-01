**A contradiction that an edition discloses is told as owed on its docket, where a side had no words when the case was signed and has some now.** Weight 3.

`slice/case-checks` states such a side by a sentence (`WORDLESS` in `src/said.ts`), as "Its document is out of use, so what stands there isn't given." or "Nobody has read what stands there." Once the document is in use again, or was read, the record gives the side's words (`Known.words`), and `meaningOf` (`src/meant.ts`) holds the disclosure to them. They differ, so it fits no conflict, and the docket tells the owners that it is still to be disclosed.

What it breaks: 1a89rd, 8ghvb1.

To mend: nothing in an edition says that a side's words are such a sentence, so `slice/docket-signing` can't tell one from words that are another side's. Either the sentences stand in a contract that both packages read, or `CarriedSide` of `slice/case-document` says that the side had no words. The first needs no change to what is published.

Found by reading, beside the mend of the same for a side with something covered in its document (claude/br-case-words, `statedOtherwise`). Older than that branch.
