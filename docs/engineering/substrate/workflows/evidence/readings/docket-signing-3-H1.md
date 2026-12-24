# docket-signing, reading 3, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: serious)
- File: /home/user/wt/p11-docket-signing/packages/slice/docket-signing/src/owed.ts:235-236 (undisclosed; reached from dueOf and answerable)
- Source: contract.ts, `Owed` (contradiction): "`candidate` is `null` where the owner may not see its other side, and one entry then answers every such conflict of that finding"; canon 8p0q9n, 1a89rd, w6sevv

An owed conflict that the signer could see, and was told of under its own id, disappears from docketOwes when they sign an entry that answers only the unseen ones. An entry with `candidate: null` closes every conflict that is notShownToAll now, which includes those with `otherLimited: true`. Nothing keeps, or asks, whether the signer could see the other side. Probe: check-H1/probe/null.cases.ts, in workerd. Ann and bo own TIPS. Conflict Y is with a conclusion of DUES, hidden from bo. Conflict X is with a conclusion of hidden project MINE, which bo has joined. docketOwes gives bo two things: [null, unseen] and [X, in_tension, otherLimited true]. bo places one disclosure answering {finding, candidate: null}. docketOwes is then empty for bo and for ann, and X, which nobody answered, is owed by nobody and has no item. The same follows for whoever signs `candidate: null` where answerable accepts it because contradictions could not all be read (owed.ts, last line of answerable).

## H1-2

- Marked serious by the checker: yes (severity given: serious)
- File: /home/user/wt/p11-docket-signing/packages/slice/docket-signing/src/order.ts:158-172 (copiesApart)
- Source: contract.ts, `EntryTold.copiesUntold`: "whether there may be more of these that could not be looked for, since a document it names, or such a copy, is no longer held or is not one the caller may see"; canon t5w5rx, 8ghvb1; package CLAUDE.md, How it is built (`copiesUntold` says where it is gone or not the owner's to see)

An owner entering an order is told `copiesUntold: false` when a redacted copy of a document it names is no longer held, or is not theirs to see. That copy's own redacted copies are then neither named nor said to be unlooked for. `copiesUntold` is set only where redactionsOf refuses. Capture leaves out a redaction whose copy the caller can't see, so the loop never learns of it, and line 168 also skips such a copy without setting the flag. Probe: check-H1/probe/copies.cases.ts, in workerd. Original A has copy C, open to the team, and C has copy D, open to the team. For an order that names A, bo is told [C, D] and false. After C is limited to a project bo hasn't joined, bo is told [] and false. After C is expunged, ann is told [] and false. D is still held and open to the team in both cases. The owner is told that nothing escapes the order while D does.

## H1-3

- Marked serious by the checker: yes (severity given: serious)
- File: /home/user/wt/p11-docket-signing/packages/slice/docket-signing/src/owed.ts:197 (`stood`), used at 201-205 and 226
- Source: contract.ts, `Owed`: what states no other side "is taken to be of a conflict only where it can be told that this stood as it was signed"; package CLAUDE.md, How it is built ("only where that stood as it was signed"); canon ar00xf, 1a89rd

Whether a conflict stood "as it was signed" is judged for an edition at `edition.publishedAt`, not at its signing. slice/publication keeps the two apart: `SignedAct.signedAt` is given by the caller, may be earlier than the publication or a day alone, and `PublishedEdition` gives both `signedAt` and `publishedAt`. An edition may also be set to publish later (canon f354y7). Sequence shown by the lines, not by a probe: the edition is signed disclosing, one-sided and not shown, conflict A of a finding. Before it is published, conflict B arises on the same held side, its other side not shown to all. A is then resolved. conflictsToDisclose gives B alone, stoodAt(B, publishedAt) is true, and the one statement fits the one conflict, so B is marked known. B, which the signed text cannot have disclosed, is never owed and raises no item. While A still stands, both count as having stood, so A, which the edition did disclose, is told as owed. For entries the code does use the signing instant (`signed_at`).
