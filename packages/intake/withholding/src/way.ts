// What becomes of a kept text that quotes things which were removed for good: the one place that judges it, for a letter,
// a prepared case and the evidence of a review copy. Each asker says what went, and `kernel/store` how each went while a
// hold stood. It is destroyed only where that is known; whatever nobody can tell ends in the text being kept locked.
import { type HeldRemoval, type PackageStore, removedWhileHeld, wentWhileHeld } from "@civicsmith/kernel-store";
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
/** Who removed a part of something as unlawful to hold, `null` where it isn't known to have gone so: by the very act by
 *  which it went, since any other may be of another part. */
function unlawfulPart(store: PackageStore, { of, at }: C.QuotedGone): HeldRemoval["by"] | null {
  for (const { isLocked, ground, about, at: when, by } of removals(store))
    if (!isLocked && ground === "unlawful_to_hold" && about.includes(of) && Date.parse(when) === Date.parse(at))
      return by;
  return null;
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:8ghvb1 — Undetermined is a first-class answer
export const wayOfText: typeof C.wayOfText = (store, quoted, isAll) => {
  const gone = [...quoted]
    .sort((one, other) => Date.parse(one.at) - Date.parse(other.at))
    .map((thing) => ({ thing, went: wentWhileHeld(store, thing.of) }));
  for (const { thing } of gone)
    if (thing.act !== null && thing.act.ground.ground !== "confidential")
      return { destroyed: thing.act, follows: thing };
  for (const { thing, went } of gone) {
    // What was destroyed by its id before the thing itself went was something else that hung on it.
    const isSince = went.unlawful !== null && Date.parse(went.unlawful.at) >= Date.parse(thing.at);
    const by = thing.isWhole ? (isSince ? went.unlawful.by : null) : unlawfulPart(store, thing);
    if (by !== null) return { destroyed: { ground: { ground: "unlawful_to_hold" }, by }, follows: thing };
  }
  const first = (is: (one: (typeof gone)[number]) => boolean) => gone.find(is)?.thing ?? null;
  const locked = first(({ thing, went }) => thing.act !== null && went.isLocked === true);
  if (locked !== null) return { destroyed: null, follows: locked };
  if (!isAll || gone.some(({ thing }) => thing.act === null)) return { destroyed: null, follows: null };
  // By one that isn't known to have gone for good while a hold stood the text is locked; by any other it goes for good.
  return { destroyed: null, follows: first(({ went }) => went.isLocked !== false) ?? first(() => true) };
};
