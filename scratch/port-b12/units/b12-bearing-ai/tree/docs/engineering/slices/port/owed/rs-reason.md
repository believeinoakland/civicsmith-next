# rs-reason: the reason for which a lesser document was brought in stays with it

## Met

- `intake/review`: "`intake/capture` or `intake/review`, whichever keeps the reason: once a document's data is stated, `statesOfData(interpreting, ctx, { document })`, through a slot likewise" ([`fg-interpretation.md`](fg-interpretation.md)): `giveReasonBroughtIn`, `whyBroughtIn`, `reasonsBroughtIn`, `keepReasonBroughtIn`, and the slot `registerLaterHeld`, which `app/plane` fills.
- `ui/document`: "A member states data by `stateReading` with `data` in place of `names`, which no screen offers yet" ([`fg-interpretation.md`](fg-interpretation.md)); "the question for the reason, the mark that none was given" on Document ([`rulings-figures.md`](rulings-figures.md), "a lesser document (715)"). What members stated of a document is listed there too, and one's own can be taken back (`withdrawStated`).
- `intake/review`: the flaw `nxg0s1r7p` on `forgetReviewed`.

## Owed by others

- `intake/gathering`: a reason given before the document is in is kept with the request or the upload, and handed over in the filing's transaction through a slot of its own, `registerReasonKept`, which `app/plane` fills with `keepReasonBroughtIn(reviewing, tx, document, reason, by, at)`. It judges the words as they are given: they say something, are no longer than `WORDS_MAX`, and begin with no web address (`beginsWithAddress` of `kernel/provenance`). Any others throw as they are kept, and undo the filing.
- `slice/find`: `reasonsBroughtIn(reviewing, ctx, documents)`, in the context of the member who reads the list, for the link to the later state, the reason or its lack in `DocumentTold`. It throws for a context that sees every project, and takes 200 documents at most.
- `ui/find`, `ui/intake`: the same by the op `why_brought_in`; the act `give_reason_brought_in`, before which the member is told that whoever reads the document reads the reason. The answer's codes are `review.why-brought-in` of `edge/words`. `cannot_be_told` may stand beside later states: more are held than are told. A later state that came in only after the document is told in `later`, and asks for no reason (`none_needed`): the mark and the question go by `why`, and the link by `later`.

## For the canon

- `1a76ee`: a reason is kept with a document now, asked for on its page, and marked as lacking there. Nothing found is listed by it yet (claude/rs-listed).

## Must act

- `intake/review` `keepReasonBroughtIn` -> none: new; claude/rs-listed takes it, as said above.
- `intake/review` `giveReasonBroughtIn`, `whyBroughtIn`, `reasonsBroughtIn`, `registerLaterHeld` -> none: new; `ui/document`, `app/plane` and `edge/words` are in step here.
- `intake/review` `forgetReviewed` -> none: `intake/withholding` calls it as before. A verdict on another page's link stays that page's, with the bare id of the document removed, and is told to nobody.
- `intake/review` `cutReviewed` -> none: `intake/withholding` calls it as before. A verdict that would tie an address cut back to a document names nothing any more and is told to nobody, where it was removed.
- `intake/review` * -> none: comments that name the additions.
