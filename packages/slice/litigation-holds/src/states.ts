// What goes through states, each as one table. Nothing keeps a state: each is folded over the deeds that moved it, in the
// order they were recorded.
//
// | Thing | States | Kept as |
// |---|---|---|
// | a hold | stands; released, for good | whether a deed `released` is on it |
// | how a legal threat stands, to one call | the head of the contract, "how a legal threat stands" | the deeds of the holds it prompted that the call may see, and those that said none is needed |
// | pressure recorded here | of a kind; none; of a kind again | the last deed `recorded` or `marked` on it |
//
// A removal under a hold is read once (rule: how a removal under a hold is told): the feed's position and the rows of
// `removed` land together, and it is told from then on. What is expunged reads `null` and changes no state.

/** What a deed is. The first four are a hold's; the next three, of pressure recorded here; the last, of a legal threat
 *  wherever it came. */
export type Did = "placed" | "released" | "notice" | "told" | "recorded" | "marked" | "asked" | "not_needed";

/** How a legal threat stands. */
export type Threat = "nobody_said" | "stands" | "released" | "not_needed";
/** What moves it: a hold that names it is placed; one is released, another standing or not; a member says that none is
 *  needed. */
export type Moved = "placed" | "released_one" | "released_last" | "not_needed";

/** The table of the head's rule. A hold that stands outweighs that none is needed, in whichever order the two were
 *  recorded; so while one stands nothing but the release of the last moves it. */
// canon:7vkb7r — Litigation hold
export const THREAT: Readonly<Record<Threat, Readonly<Partial<Record<Moved, Threat>>>>> = Object.freeze({
  nobody_said: { placed: "stands", not_needed: "not_needed" },
  not_needed: { placed: "stands", not_needed: "not_needed" },
  released: { placed: "stands", not_needed: "not_needed" },
  stands: { placed: "stands", not_needed: "stands", released_one: "stands", released_last: "released" },
});

/** How a threat stands after these deeds, given in the order recorded, each hold's by its id. */
export function threatAfter(
  deeds: readonly { readonly did: "placed" | "released" | "not_needed"; readonly thing: string }[],
): Threat {
  const standing = new Set<string>();
  let threat: Threat = "nobody_said";
  for (const { did, thing } of deeds) {
    if (did === "placed") standing.add(thing);
    if (did === "released") standing.delete(thing);
    const moved: Moved = did === "released" ? (standing.size > 0 ? "released_one" : "released_last") : did;
    const to: Threat | undefined = THREAT[threat][moved];
    if (to === undefined) throw new TypeError(`litigation-holds: ${moved} moves no threat that reads ${threat}`);
    threat = to;
  }
  return threat;
}
