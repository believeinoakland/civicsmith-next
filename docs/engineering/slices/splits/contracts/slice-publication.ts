// What `slice/publication` is still to get: what whoever would build on an edition from which something was taken is told of
// it. Everything else of this paper is in `packages/slice/publication/contract.ts`.

// ---- reading an edition ----

/** A stamp that takes something from an edition and leaves the rest. */
export type RemovingStamp = Extract<Stamp, { readonly is: "ordered" | "document_deleted" }>;

/** What was taken from an edition that stands, for whoever would build on it: each stamp by which something is
 *  withheld from it now or was deleted from it, which says what was done and why, oldest first; that its conclusions
 *  weren't changed by it, though what the edition still carries may support them no longer; and the edition to rely
 *  on instead: the newest after it that is neither withdrawn nor deleted and from which nothing is taken so, or
 *  `null` where there is none. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
export type RemovedFrom = {
  readonly by: readonly [RemovingStamp, ...RemovingStamp[]];
  readonly conclusions: "unchanged";
  readonly next: number | null;
};

/** Takes the handle and an edition, and returns what was taken from it, or `null` where nothing is, where every
 *  order over it has ended and no document was deleted, or where it was deleted whole, which `EditionStanding` says;
 *  or refuses one not published. Whoever shows an edition to somebody who may cite it or build on it tells them
 *  this. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export declare const removedFrom: (
  publication: Publication,
  ref: EditionRef,
) => Outcome<RemovedFrom | null, EditionUnknown>;
