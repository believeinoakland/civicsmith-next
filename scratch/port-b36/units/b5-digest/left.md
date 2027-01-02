# Left for the join: one call in intake/withholding (another worker has the package)

Item: `restateReceipts` of `kernel/provenance` (with the type `Restating`). It takes the digest of a removed document out of receipts recorded BEFORE this change, each by the litigation hold of the document whose receipt it is. Receipts recorded from now on need no call: their digests go inside `expungeDocument` and `forgetFile`.

Where: in the round of `clearConsumer` (`src/clearing.ts`), once over every document that was ever removed (`REMOVED`) or gave way (`gave_way` by `cameAs`), outside the transaction of the round, since each asks a hold:

    for (const source of removedDocuments)                                   // expunged, or whose file gave way
      for (const { document } of madeFrom(state.given.captureHold, source))  // intake/capture
        await askHold(state.given.store, { form: "bundle", bundle: document }, (hold) =>
          state.transact(null, (tx) => restateReceipts(state.given.provenance, tx, { document, source, hold })));

- `hold_in_place` or `hold_unknown`: leave it for a later round.
- It is idempotent, so "once over all of them, then only the refused ones" is enough. `madeFrom` names the documents made from the source directly; for an archive go on from each of those marked `unpacked`, since a file at any depth states it.
- A letter whose digest was covered (`coverFile`) counts as one whose file gave way.
- A source that is neither expunged nor gave way throws: ask `wholeExpunging` or `originalsOf` first.
- Until it is called, a receipt from before already READS as it should (nobody is told the digest); the digest only stays in the row, and in a team's copy. A Civicsmith that begins on this version has no such row.
