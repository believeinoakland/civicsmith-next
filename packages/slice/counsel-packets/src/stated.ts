// What Civicsmith states of a determination in a packet: asked of `slice/filing-facts` at every look, and kept nowhere.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PieceNamed } from "@civicsmith/slice-content";
import type { DeterminationHeld } from "@civicsmith/slice-determinations";
import { statementOutside } from "@civicsmith/slice-filing-facts";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { keyOf } from "./values.ts";

type Why = NonNullable<C.PacketStatement["why"]>;
const WHYS: readonly Why[] = ["not_live", "not_stated", "withheld", "not_publishable", "cure_withdrawn"];

/** Civicsmith's statement of each norm and portion of a determination as a call may be told it, whole, or why there is
 *  none; a reason that isn't known here is told as withheld, which keeps the file back. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const statesOf = (
  state: State,
  ctx: CallContext,
  { determination, norms }: Pick<DeterminationHeld, "determination" | "norms">,
): readonly C.PacketStatement[] =>
  norms.map(({ norm, portion }) => {
    const stated = statementOutside(state.given.facts, ctx, { determination, norm, portion });
    if (stated.ok) return { norm, portion, ...stated.value, why: null };
    const facts = stated.facts ?? [];
    const isOf = (why: Why) => facts.some((fact) => fact.name === "reason" && "code" in fact && fact.code === why);
    return { norm, portion, says: null, from: [], why: WHYS.find(isOf) ?? "withheld" };
  });

/** The passages laid before each norm of a determination that Civicsmith's statement of it, among `states`, was worked out
 *  from, each norm's in one order whichever was laid first: those that stand, of the documents that it names. One laid anew
 *  has given way, and shows nothing. Of a norm of which nothing is stated here there are none. */
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
export const laidFor = (
  { norms }: Pick<DeterminationHeld, "norms">,
  states: readonly C.PacketStatement[],
): readonly (readonly PieceNamed[])[] =>
  norms.map(({ answers }, n) => {
    const pieces = answers
      .flatMap(({ laid }) => laid.flatMap((one) => (one.is === "stands" ? one.pieces : [])))
      .filter(({ document }) => states[n]?.from.includes(document))
      .map(({ document, address }) => [keyOf([document, address]), { document, address }] as const);
    return [...new Map(pieces)].sort(([one], [other]) => (one < other ? -1 : 1)).map(([, piece]) => piece);
  });
