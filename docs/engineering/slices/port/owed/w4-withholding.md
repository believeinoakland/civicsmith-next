# w4-withholding: `intake/withholding` written anew from its contract

Written whole on `claude/w4-withholding`, by two writers one after the other. No promise of the contract has changed; bound, it is 61,300 bytes.

## Met

- `intake/withholding`, the readings: `WITHHOLDING_READINGS`, by which a redacted copy that waits is a captured file of an export. Nothing of the package is made again once a copy is put back.
- Every package that raises items: `BytesHeldCode` states the value that comes with each code.

## Owed by others

- `app/plane`: `startWithholding` with `WithholdingStart`, after `startReview`: its record hold bound with no bundle type; `items` bound by `WITHHOLDING_ITEMS`; `demandKnown` from the team's active jurisdiction profiles; `redactor` from `redactFile` of `found/redaction`, its `still_shown` among the codes, or `null`; `forgetters` and `resting` naming every package that registers a forgetter or a resting reader, each of which must do so at its own start, or no document can be removed or limited; `registerPublishedReader` with the reader of `slice/publication`; `heldInConfidence` with the package that deactivates members; `WITHHOLDING_READINGS` with the export.
- `edge/words`: the ops of this package keep their names, and have words: `limited_documents`, `open_to_team`, `hand_over_material`, `limit_to_projects`, `flag_for_redaction`, `redactions_of`, `pass_over_candidates`, `redact_document`, `approve_redaction`, `expunge_document`. That last one alone asks for the password. `approve_redaction` says "You can't undo this", and `open_to_team` too.
- `edge/words`: one code has no sentence there: `cannot_hold`: "That member can't hold this: they must be active, and have joined a project it is limited to. Material limited to another project is handed on by itself." `brought_by_another`, `not_the_receiver`, `cannot_hold`, `not_limited` and `document_unknown` are met one for each document where several are opened or handed on.
- `edge/words`: the kind `removed_bytes_held` keeps its name and codes, its catalog id being `withholding-1`; the day comes with each code as `on`, so a sentence may say it: "The same file was removed elsewhere in your team's record on {on}, and is still held here."
- `edge/words`: nobody meets `document_forgetter_registered`, `document_forgetter_unexpected`, `published_reader_registered`, `resting_reader_registered`, `resting_reader_unexpected`, `registration_refused` or the other codes of the start.
- `intake/review`: `forgetReviewed` and `cutReviewed` don't join the transaction they are given, so every expunging and every cut throws. A flaw notice stands on `forgetReviewed`, with what mends it.
- `intake/sources`: opens the transaction in which it calls `cutPaidAddress` inside `askHold` of the whole store, in a member's own session; for a member who is away, or an instant at which the document has no arrival, the call throws, so both are refused before it (`not_a_session`, `arrival_unknown`).
- `slice/registers`: before `giveWayToCopy` it refuses a member who may not expunge, a demand that no active profile lists, a reason or a ground whose words are blank or over `WORDS_MAX`, and a copy that would be the document's own bytes, for which the call throws. The copy has no name, since the document's goes with the document.

## For the canon

- `intake/capture` `Arrived` (`pv4be6`): nothing tells at which address one arrival came, which `cutPaidAddress` must know before it cuts, since a document may have come at several. It is read from the arrival's receipt, or from the latest one before it, which `observationsOf` promises states the same; a case with two addresses by turns shows it. Recommended: `address` on `Arrived`, `null` for none, and `addressOf` of `src/cutting.ts` goes. Technical.
- `intake/withholding` `DocumentExpunged.underHold` (`5qbxm3`): its comment says "whether a litigation hold covered it", and not what is answered where the hold could not be asked. It is `true` then, as `giveWayToCopy` says of its own. Recommended: say so in the comment. Technical.
- `intake/withholding` `documentsGone`, `remains.waits` (`3d7khy`): `null` "where only documents hold them". Where only documents of the same bytes held them at the removal, no digest is kept, so a file of the same bytes that a stranger sends later is not told by it. It came later, as documents that did are not told of either. Recommended: say so in the comment. Technical.
- `intake/withholding` `Redaction.approved` (`72kdx3`): it names the copy's document, which a reader of the original may not see once that copy alone was limited. The whole redaction is left out for them, as one whose copy was purged is for everybody. Recommended: the comment says so. Technical.
- `intake/withholding` `BroughtByAnother` (`72kdx3`): of a document whose bytes another member brought in as well, inside an archive that the caller may not see, the code would tell of that archive (`arrivalsUntold` of `intake/capture`). It is refused as `rests_elsewhere`, which is said alike where nothing can be told; and so it is where that archive is held no more and nobody can say whose it was. Recommended: the comment says so. Technical.
- `intake/withholding` `giveWayToCopy` (`9vk4q9`): no code says that the demand is one no profile lists, or that the words can't be kept, and the calling package is to have seen to it. Recommended: the comment names both among what the calling package has seen. Technical.
- `intake/withholding` `flagForRedaction` (`jxjkb9`): nothing says what becomes of a place flagged twice. It is flagged once while it stands, and a machine doesn't bring up again what a member took or passed over, as the words of `pass_over_candidates` promise members. `flagged` counts what is new. Recommended: the comment says so. Technical.

## Must act

- `intake/withholding` BytesHeldCode -> none: its comment names the value that comes with each code.
- `intake/withholding` * -> none: no other item's signature or promise has changed.
