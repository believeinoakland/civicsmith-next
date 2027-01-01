// What becomes of a kept text that quotes things which were removed for good: the one place that judges it, for a letter,
// a prepared case and the evidence of a review copy. Each asker says what went; whatever nobody can tell ends at the last
// line, where nothing is followed and the text is kept locked.
import { type HeldRemoval, type PackageStore, removedWhileHeld } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";

/** How many removals are read at a time. */
const READ = 500;
function* removals(store: PackageStore): Generator<HeldRemoval> {
  for (let after = 0; ; ) {
    const { removed, next } = removedWhileHeld(store, after, READ);
    if (removed.length === 0) return;
    yield* removed;
    after = next;
  }
}
/** Whether a removal was of the thing itself, as it went or since. `kernel/store` names first what went as a whole, and
 *  after it what that only hangs on: a note about a document that is locked says nothing of how the document went. */
const isOfItself = ({ about, at }: HeldRemoval, thing: C.QuotedGone): boolean =>
  about[0] === thing.of && Date.parse(at) >= Date.parse(thing.at);
/** Whether it was the very act by which a part of the thing went: any other may be of another part. */
const isItsAct = ({ about, at }: HeldRemoval, thing: C.QuotedGone): boolean =>
  about.includes(thing.of) && Date.parse(at) === Date.parse(thing.at);

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:8ghvb1 — Undetermined is a first-class answer
export const wayOfText: typeof C.wayOfText = (store, quoted, isAll) => {
  const gone = [...quoted].sort((one, other) => Date.parse(one.at) - Date.parse(other.at));
  for (const one of gone)
    if (one.act !== null && one.act.ground.ground !== "confidential") return { destroyed: one.act, follows: one };
  const locked = new Set<C.QuotedGone>();
  if (gone.length > 0)
    for (const removal of removals(store))
      for (const one of gone)
        if (removal.isLocked) {
          if (one.act !== null && isOfItself(removal, one)) locked.add(one);
        } else if (removal.ground === "unlawful_to_hold" && (one.isWhole ? isOfItself : isItsAct)(removal, one))
          return { destroyed: { ground: { ground: "unlawful_to_hold" }, by: removal.by }, follows: one };
  const kept = gone.find((one) => locked.has(one));
  if (kept !== undefined) return { destroyed: null, follows: kept };
  // None is known to be locked. All may have gone for good, and then the first tells: one that went before the hold began
  // went before any that its owner alone knew, and of it nothing is told, so that the text is locked.
  const isTold = isAll && gone.every(({ act }) => act !== null);
  return { destroyed: null, follows: isTold ? (gone[0] ?? null) : null };
};
