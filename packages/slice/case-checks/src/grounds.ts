// What tells that the legs of a case may share an origin otherwise, where no mark of theirs can: over an occurrence,
// whose event must be waited for (`originsMark` of `slice/question-reading`).
import { canonicalJson, type Id, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { authoritiesHeld } from "@civicsmith/kernel-provenance";
import { normOf } from "@civicsmith/substrate-norms";
import { linesConcerning, linesMark } from "@civicsmith/substrate-organisations";
import type { Making } from "./making.ts";
import type { Grounds } from "./pins.ts";
import { isObservation, ownSightOfRules } from "./seen.ts";
import type { State } from "./state.ts";
import { asJson } from "./values.ts";

const LINES = 200;
/** Every line that leads up from one of these bodies, step after step, as a sight has them. */
function linesUp({ given }: State, sight: CallContext, bodies: readonly string[]): readonly string[] {
  const found = new Set(bodies);
  const all = new Set<string>();
  for (const body of found)
    for (let after: string | null = null; ; ) {
      const kinds = ["part_of", "acts_for"] as const;
      const read = linesConcerning(given.organisations, sight, body as Id<string>, kinds, "from", after, LINES);
      if (!read.ok) throw new TypeError("case-checks: the lines of a body can't be read");
      for (const { id, to } of read.value.lines) {
        all.add(id);
        found.add(to.entity);
        after = id;
      }
      if (!read.value.more) break;
    }
  return [...all].sort();
}

/** A mark over who issued each of these documents, with when that was said, and every line above one of these bodies that
 *  the project's own sight has: it is another whenever an origin may be. A line that not all the project may see, and one
 *  above no such body, is told to nobody. For a case of the form before, which doesn't say of which bodies (`null`), it
 *  goes by every line there is. Under the project's secret; `null` where none is held. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function groundsMark(
  state: State,
  project: Id<string>,
  { documents, bodies }: Pick<Grounds, "documents" | "bodies">,
): Sha256Hex | null {
  const { given } = state;
  const issued = authoritiesHeld(
    given.provenance,
    documents.map(({ document, veiled }) => ({
      document: document as Id<string>,
      capture: state.veiled(project, document, veiled),
    })),
  );
  const lines =
    bodies === null ? linesMark(given.organisations) : linesUp(state, ownSightOfRules(state, project), bodies);
  return state.under(project, `grounds ${canonicalJson(asJson([issued, lines]))}`);
}
/** The bodies that issued a law which a leg of the case names, as far as they are held: of whose lines alone an origin
 *  comes. */
function issuing({ state: { given }, reach }: Making): readonly string[] {
  const legs = [...reach.chains.values()].flatMap(({ findings }) => [...findings.values()].flatMap((one) => one.legs));
  const issuers = legs.flatMap(({ target }) => {
    const read = target.kind === "standard" ? normOf(given.norms, given.whole(), target.norm) : null;
    return read?.ok && "entity" in read.value.issuer ? [read.value.issuer.entity as string] : [];
  });
  return [...new Set(issuers)].sort();
}
/** The grounds of a case being composed: every document it reaches, as it stands, and those bodies. */
export function groundsPinned(making: Making): Grounds {
  const { state, project } = making;
  const documents = making.reach.materials.flatMap(({ material }) => {
    const one = isObservation(material) ? null : making.stated(material);
    return one === null ? [] : [{ document: material as string, veiled: state.veiled(project, material, one.own) }];
  });
  const of = { documents, bodies: issuing(making) };
  return { ...of, mark: groundsMark(state, project, of) };
}
