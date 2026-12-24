// What a name earns, what stands behind a statement, and the cap of a machine's proposal: each worked out here and never
// taken from whoever proposes.
import type { Extent } from "@civicsmith/found-passages";
import { appendStep, type Cap, type Chain, derivationCap, type Step } from "@civicsmith/found-text-chain";
import type * as C from "../../contract.ts";
import { liveFor } from "../calibrating/index.ts";
import { pictureName } from "../pictures.ts";
import { capAt, chainAt } from "../places.ts";
import type { HeldText } from "../standing.ts";
import type { State } from "../state.ts";
import { pageOf } from "../units.ts";

/** The key was found in the document's words already, or the name would have been refused. */
// canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
export const gradeOf = ({ key }: Pick<C.NameStated, "key">): C.NameGrade => (key === null ? "C" : "B");

/** The document's words stand behind a machine's proposal taken as proposed, and behind nothing else: what a member
 *  proposed, edited or wrote is their own word. */
// canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
export const standsOn = (
  proposed: { readonly machine: boolean } | null,
  uptake: C.ReadingUptake | null,
): "text" | "member" => (proposed?.machine === true && uptake === "as_proposed" ? "text" : "member");

type Program = NonNullable<C.ReadingProposal["machine"]>;
/** The machine's step as this copy would write it now: its letter is the live calibration's of that very version. */
// canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
export function stepOf(state: State, place: Extent, program: Program): Step {
  const live = liveFor(state, program.function, program.version);
  const page = pageOf(place);
  return {
    step: "ai",
    engine: program.function,
    version: program.version,
    cap: live?.letter ?? null,
    calibration: live?.calibration ?? null,
    measuredBy: live?.by ?? null,
    ...(page === null ? {} : { extent: { kind: "pages", pages: [page] } }),
  };
}
function withStep(chain: Chain, step: Step): Chain {
  const added = appendStep(chain, step);
  if (added.ok) return added.chain;
  if (added.code !== "chain_strengthens")
    throw new TypeError(`acquisition: a machine's step was refused (${added.code})`);
  // No derivation is stronger than what it was made from, whatever its program measures.
  return withStep(chain, { ...step, cap: added.have });
}
/** The cap at a place once a machine's step follows the chain there; `null` where there is no chain. */
export function capWithStep(state: State, held: HeldText, place: Extent, step: Step): Cap | null {
  const chain = chainAt(state, held, place);
  return chain === null ? null : derivationCap(withStep(chain, step), place);
}

const STRONGER = { A: 3, B: 2, C: 1 } as const;
const rankOf = (cap: Cap): number => (cap.letter === null ? 0 : STRONGER[cap.letter]);
/** The cap of all that one proposal says, at however many places: the weakest there, an undetermined one before any
 *  letter; `null` where no place has a chain. */
export function capOver(
  state: State,
  held: HeldText,
  places: readonly Extent[],
  program: C.ReadingProposal["machine"],
): Cap | null {
  // A chain is one for the whole document but for a picture's own, and a cap differs by page alone.
  const one = new Map(places.map((place) => [place.kind === "image" ? pictureName(place) : pageOf(place), place]));
  return [...one.values()].reduce<Cap | null>((weakest, place) => {
    const cap =
      program === null ? capAt(state, held, place) : capWithStep(state, held, place, stepOf(state, place, program));
    return cap === null || (weakest !== null && rankOf(weakest) <= rankOf(cap)) ? weakest : cap;
  }, null);
}
