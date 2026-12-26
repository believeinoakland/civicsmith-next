// What each act sets off. The writer of an act reads it here, and no act tells by itself.
import type * as C from "../contract.ts";

type Did = C.DeterminationsChanged["did"];
/** Of each act:
 *  - `tells`: what the feed says of the determination it is on; for one on a part of a harm, the determination that
 *    the part is read under by then.
 *  - `ofEarlier`: what the feed says of the determination whose place the new one takes.
 *  - `ofCured`: that a cure by the line may stand otherwise from then on, so `cure_moved` is told of each breach whose
 *    cure came to stand, or no longer to. Of one just linked `cured` tells already.
 *  - `look`: that the member looked at the determination, so what stood is pinned anew, and a note of its fall ends.
 *    One on a determination made before, or in its place, first has `takeEditions` (`feed.ts`) tell `republished` of
 *    that one, where a held case it rests on is out and no round came by.
 *  - `rewrites`: that the bundle it is on says otherwise from then on, in its words or in what it cites, so its document
 *    is written, or written anew.
 *
 *  What rests on a determination is marked by the feed alone. No act sets off a cascade: neither a determination's
 *  falling nor its being replaced is among what sets the record's flag. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
export const EFFECTS = Object.freeze({
  determine: { tells: "made", ofEarlier: null, ofCured: false, look: true, rewrites: true },
  supersede: { tells: "made", ofEarlier: "superseded", ofCured: true, look: true, rewrites: true },
  reevaluate: { tells: "settled", ofEarlier: null, ofCured: true, look: true, rewrites: true },
  record_consequence: { tells: "consequence", ofEarlier: null, ofCured: false, look: false, rewrites: true },
  revise_consequence: { tells: "consequence", ofEarlier: null, ofCured: false, look: false, rewrites: true },
  state_addressed: { tells: "consequence", ofEarlier: null, ofCured: false, look: false, rewrites: true },
  link_cure: { tells: "cured", ofEarlier: null, ofCured: true, look: false, rewrites: false },
  end_cure: { tells: "cure_ended", ofEarlier: null, ofCured: false, look: false, rewrites: false },
  expunge: { tells: "expunged", ofEarlier: null, ofCured: false, look: false, rewrites: true },
} as const satisfies Readonly<
  Record<
    string,
    {
      readonly tells: Did;
      readonly ofEarlier: Did | null;
      readonly ofCured: boolean;
      readonly look: boolean;
      readonly rewrites: boolean;
    }
  >
>);
/** What the feed says in the place of `expunge`'s own, where the words of a determination's cause went: a case that
 *  states the cause has to know that from any other removal. */
export const CAUSE_GONE: Did = "cause_expunged";
/** An act on a record here, by its name. */
export type EffectOf = keyof typeof EFFECTS;
/** The acts by which a member looked at a determination, the making of it among them. */
export const LOOKS: readonly EffectOf[] = Object.freeze(
  (Object.keys(EFFECTS) as readonly EffectOf[]).filter((did) => EFFECTS[did].look),
);
