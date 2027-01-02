# First reading of claude/sm-b34-cases (d52efb400 to 36663fa48)
SOUND once mended; every mend below is pushed. Nothing beyond the public page is given away.

## Mended
1. **Heavy. A list corrected since was told to nobody** (slice/public-read src/pages.ts `caseWords`; contract `CaseWordsPage`). The public page tells `listsCorrected` beside an outcome against an office; the AI's reading left it out. Now given. bab3f60ed
2. **Heavy. What became of a quoted edition was shown nowhere** (ui/ai src/beside.ts, src/conversation.ts `restsShown`). An answer that quotes edition 1 said only "Published case, edition 1", though it was withdrawn since or a newer one exists (`t5sg25`, `66req8`). Now "Withdrawn", a destroyed document and the newer edition stand beside it, asked as the panel is drawn. 3c85ea63a
3. **Middling. The team's own word passed as the source of a cause** (slice/answer-check src/readings.ts, `DOCUMENT.states`). On a sentence of a published case an AI could say in its own voice that X caused Y. Now only as a quote. 6c5bd4eb8
4. **Middling. Words of one edition could rest on the case without an edition** (public-read contract, field `case`): "figure" on `held` CASE-… found the whole answer by that field, and "A published case" led to the newest edition though edition 1 was read. The field is gone; `id` has both. bab3f60ed
5. **Middling. An untrue sentence to the member** (slice/run-web src/shown.ts; slice/assistant src/using.ts:179): an address in a published case stood as in a confidential document. plain.md knew it and advised against a mend. It is now found, as in an open document. bb3f8baad. It goes a word beyond `rf0e22`'s list: Arch to confirm, and the fold is in pr.md. To undo it, revert that commit alone.
6. Light. app/plane src/tools.ts:334 and ruling 6 said that each part counts as a page; several short ones are one page.

## Looked at and sound
- Same as the page: text above the facts line of the signed document, which the page shows whole. Drafts, prepared cases: `case_unknown` from `editionsOf`. Positions tell the edition and a part's number alone. No facts as data, no file, no key.
- Withdrawn: `own` null unless `withdrawn` is exactly false; its words in the answer are `supposed` (readings.ts `isUndone`), so neither quote nor figure nor rule stands on them, also within quotation marks.
- The fence of S: a case is of nobody's (`OF_ANYBODY`), so nothing it read keeps a proposal from anybody, and what the run is over still does. After S a use of nothing is judged by what the run is over, `gone` included: who left the project loses the quotes of a case too. Strict, and as before.
- Bounds: one look an answer, 12,000 characters, pages by length.
- A case as its own source (read from the contracts of case-drafts and answer-check, not traced through every owner): no proposal can rest on `CASE-…/editions/n`, since owners take a document's place; the account of a new edition is checked by its cites and never by what the AI read.

## Left, by weight (none stands against landing)
- Light. A part that goes on in an item longer than 3,000 characters loses the item's first line, such as its role in the case; ruling 5 says so. A `###` heading isn't repeated either.
- Light. Beneath a quote in the panel a corrected list isn't told; the edition's page tells it, one press away.
- Light. An address in a withdrawn edition alone reads "The assistant worked this address out, and found it nowhere."

## The merge with claude/sm-b36-flow (tried, not made)
One conflict, in a comment: app/plane src/tools.ts at `LOOKS_OF`. This branch's figures hold ("73 hundredths … every other at 74 or less"), since the two looks are in; the flow's 70 and 73 are without them. The same against S and claude/arch48-ai apart or together. All else merges by itself, in edge/words screens.ts, answer-check contract.ts and readings.ts, ui/ai conversation.ts.
Changed in meaning beneath: answer-check (`Readings` takes `isCutByProgram`; a quote cut by the program may be parted: a case is never cut so); slice/assistant read.ts (`seen`, `gone`, `untold`: see the fence above); ui/ai `restsShown` is the same there. None makes this unit untrue.
