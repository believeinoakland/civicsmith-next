// What Civicsmith states of a determination in a packet: asked of `slice/filings` at every look, and kept nowhere.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DeterminationHeld } from "@civicsmith/slice-determinations";
import { statementOutside } from "@civicsmith/slice-filings";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";

type Why = NonNullable<C.PacketStatement["why"]>;
const WHYS: readonly Why[] = ["not_live", "not_stated", "withheld", "not_publishable"];

/** Civicsmith's statement of each norm and portion of a determination as a call may be told it, whole, or why there is
 *  none; a reason that isn't known here is told as withheld, which keeps the file back. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const statesOf = (
  state: State,
  ctx: CallContext,
  { determination, norms }: Pick<DeterminationHeld, "determination" | "norms">,
): readonly C.PacketStatement[] =>
  norms.map(({ norm, portion }) => {
    const stated = statementOutside(state.given.filings, ctx, { determination, norm, portion });
    if (stated.ok) return { norm, portion, ...stated.value, why: null };
    const facts = stated.facts ?? [];
    const isOf = (why: Why) => facts.some((fact) => fact.name === "reason" && "code" in fact && fact.code === why);
    return { norm, portion, says: null, from: [], why: WHYS.find(isOf) ?? "withheld" };
  });
