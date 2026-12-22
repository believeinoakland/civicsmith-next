// Every strength of a chain, as an edition states one.
import { AXES, type ChainFacts, type FrozenStrength, freezeStrength, gradeChain } from "@civicsmith/slice-basis";

const UNTOLD = Object.fromEntries(
  AXES.map((axis) => [axis, { state: "undetermined", letter: null }]),
) as unknown as FrozenStrength;

/** A reader of each finding's strength by its key. Every version a case document that reads can name is held, so a
 *  strength that cannot be told is one of no finding of the chain. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export function strengthsOf(version: string, facts: ChainFacts): (finding: string) => FrozenStrength {
  const graded = gradeChain(version, facts);
  return (finding) => {
    const strength = graded.ok ? graded.value.get(finding) : undefined;
    return strength === undefined ? UNTOLD : freezeStrength(strength);
  };
}
