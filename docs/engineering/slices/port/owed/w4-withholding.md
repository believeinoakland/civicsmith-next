# w4-withholding: `intake/withholding` written anew from its contract

Written in two parts on `claude/w4-withholding`. Part 1 is written: the start, the tables of every part, expunging with its feeds and its consumer, and the cut of a paid address.

## Owed by others

- `app/plane`: `startWithholding` with `WithholdingStart`, after `startReview`: its record hold bound with no bundle type; `demandKnown` from the team's active jurisdiction profiles; `forgetters` and `resting` naming every package that registers a forgetter or a resting reader, each of which must do so at its own start, or no document can be removed or limited; `registerPublishedReader` with the reader of `slice/publication`.
- `edge/words`: the op `expunge_document` is now this package's, and asks for the password. Its codes are as they were. Nobody meets `document_forgetter_registered`, `document_forgetter_unexpected`, `published_reader_registered`, `registration_refused` or the other codes of the start.
- `intake/sources`: opens the transaction in which it calls `cutPaidAddress` inside `askHold` of the whole store, in a member's own session; for a member who is away, or an instant at which the document has no arrival, the call throws, so both are refused before it (`not_a_session`, `arrival_unknown`).

## For the canon

- `intake/capture` `Arrived` (`pv4be6`): nothing tells at which address one arrival came, which `cutPaidAddress` must know before it cuts, since a document may have come at several. It is read from the arrival's receipt, or from the latest one before it, which `observationsOf` promises states the same; a case with two addresses by turns shows it. Recommended: `address` on `Arrived`, `null` for none, and `addressOf` of `src/cutting.ts` goes. Technical.
- `intake/withholding` `DocumentExpunged.underHold` (`5qbxm3`): its comment says "whether a litigation hold covered it", and not what is answered where the hold could not be asked. It is `true` then, as `giveWayToCopy` says of its own. Recommended: say so in the comment. Technical.
- `intake/withholding` `documentsGone`, `remains.waits` (`3d7khy`): `null` "where only documents hold them". Where only documents of the same bytes held them at the removal, no digest is kept, so a file of the same bytes that a stranger sends later is not told by it. It came later, as documents that did are not told of either. Recommended: say so in the comment. Technical.

## Must act

- `intake/withholding` * -> none: no item's signature or promise has changed.
