No item of the contract cuts back a member's words that the record itself keeps of a bundle, other than the note of an edge (`cutEdgeNotes`, claude/fc-edge-notes). `pv4be6` says that a reason which is a paid result's address and nothing more is cut back with that address.

The words nothing reaches:
1. The reason of a move from one state to another (`changeState`): in the document's `state_history`, in every version since.
2. The reason of a limit put on a bundle afterward (`restrictBundles`) and of its opening (`releaseRestriction`).
3. The reason of a gated deletion (`deleteBundle`), which stays after the history is expunged.
4. The note of a re-evaluation (`recordReevaluation`), kept with its version.
5. An annotation's text and the answer to it (`annotate`, `addressAnnotation`).

What it breaks: `pv4be6`, for such a reason of a captured document. `cutArrivals` of `intake/capture` and `cutReviewed` of `intake/review` reach none of them.

How sure: seen by reading `packages/kernel/record` and, on claude/w4-capture-family, `cutArrivals` and `cutReviewed`; not run.

Recommended: an item beside `cutEdgeNotes`, by the same means, for those of the five that a captured document can have; then one call in `cutReviewed`.
