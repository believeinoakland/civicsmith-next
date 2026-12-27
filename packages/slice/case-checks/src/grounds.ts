// What tells that the legs of a case may share an origin otherwise, where no mark of theirs can: over an occurrence,
// whose event must be waited for (`originsMark` of `slice/question-reading`).
import { canonicalJson, type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { authoritiesHeld } from "@civicsmith/kernel-provenance";
import { linesMark } from "@civicsmith/substrate-organisations";
import type { Making } from "./making.ts";
import type { Grounds } from "./pins.ts";
import { isObservation } from "./seen.ts";
import type { State } from "./state.ts";
import { asJson } from "./values.ts";

/** A mark over who issued each of these documents, with when that was said, and every line between bodies. It is another
 *  whenever an origin may be, and also where a line that has nothing to do with the case changed. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function groundsMark(state: State, project: string, documents: Grounds["documents"]): Sha256Hex {
  const { given } = state;
  const issued = authoritiesHeld(
    given.provenance,
    documents.map(({ document, veiled }) => ({
      document: document as Id<string>,
      capture: state.veiled(project, document, veiled),
    })),
  );
  return sha256(canonicalJson(asJson([issued, linesMark(given.organisations)])));
}
/** The grounds of a case being composed: every document it reaches, as it stands. */
export function groundsPinned(making: Making): Grounds {
  const { state, project } = making;
  const documents = making.reach.materials.flatMap(({ material }) => {
    const one = isObservation(material) ? null : making.stated(material);
    return one === null ? [] : [{ document: material as string, veiled: state.veiled(project, material, one.own) }];
  });
  return { documents, mark: groundsMark(state, project, documents) };
}
