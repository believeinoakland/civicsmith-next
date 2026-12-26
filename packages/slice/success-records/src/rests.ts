// What a determination, or an outcome of one, rests on, by which `slice/case-checks` judges whether a reader outside the
// team may be told of it. It is read by the sight of the whole record, says nothing of who may see any of it, and is
// `null` where not all of it can be told.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DeterminationsForCases } from "@civicsmith/slice-case-checks";
import {
  consequenceOf,
  cureOf,
  type DeterminationHeld,
  determinationOf,
  type Evidence,
  type NormShown,
} from "@civicsmith/slice-determinations";
import { adoptionsOf, type BindingBasis, bindingTurnsOn } from "@civicsmith/substrate-norm-binding";
import { eventDocuments } from "@civicsmith/substrate-time";
import { type Carried, evidenceOf } from "./outcomes.ts";
import { isPiece } from "./said.ts";
import type { State } from "./state.ts";
import { writtenIn } from "./words.ts";

type All = NonNullable<ReturnType<DeterminationsForCases["restsOn"]>[number]>;
export type RestedOn = All[number];
/** Several together, `null` where one of them is. */
const together = (all: readonly (readonly RestedOn[] | null)[]): readonly RestedOn[] | null => {
  const known = all.flatMap((one) => one ?? []);
  const each = new Map(known.map((one) => [canonicalJson(one as unknown as JsonValue), one]));
  return all.includes(null) ? null : [...each.values()];
};

const shownBy = (evidence: readonly Evidence[]): readonly RestedOn[] =>
  evidence.map((one) =>
    "piece" in one ? { document: one.piece.document } : { kind: "inquiry", inquiry: one.question },
  );
/** The documents that say when an event was, none where only a member's word does. */
function eventRests({ given }: State, event: string): readonly RestedOn[] | null {
  const read = eventDocuments(given.time, given.whole(), event);
  return read.ok ? read.value.map((document) => ({ document })) : null;
}

/** The adoptions and impositions by which an answer says that a norm binds, at any depth. */
const factsNamed = (restsOn: readonly BindingBasis[]): readonly string[] =>
  restsOn.flatMap((one) => {
    if ("adoption" in one) return [one.adoption];
    if ("imposition" in one) return [one.imposition];
    return "incorporatedBy" in one ? factsNamed(one.incorporatedBy.restsOn ?? []) : [];
  });
/** What puts a norm in force for the office: every norm that takes it in and every law that imposes one, with what
 *  shows each adoption. An answer that names something found for no body of that id was made of an office that was
 *  corrected since, and what shows it can't be told here. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
function bindingRests(state: State, office: string, norm: NormShown): readonly RestedOn[] | null {
  const { given } = state;
  const { bindings } = given;
  const turns = bindingTurnsOn(bindings, given.whole(), norm.norm, (body) => body === office);
  if (!turns.ok || norm.binds === null) return null;
  const found = new Set<string>(turns.value.flatMap(({ facts }) => facts));
  if (!factsNamed(norm.binds.restsOn as readonly BindingBasis[]).every((one) => found.has(one))) return null;
  return together(
    turns.value.flatMap(({ norm: by, facts, laws, events }) => {
      const adoptions = adoptionsOf(bindings, given.whole(), by);
      if (!adoptions.ok) return [null];
      const its = adoptions.value.flatMap(({ adoption }) => (facts.includes(adoption.id) ? [adoption] : []));
      const norms = [by, ...laws, ...its.flatMap(({ act }) => ("norm" in act ? [act.norm] : []))];
      return [
        norms.map((one) => ({ kind: "standard", norm: one, portion: null }) as const),
        its.map(({ cites }) => ({ document: cites.document })),
        ...events.map((event) => eventRests(state, event)),
      ];
    }),
  );
}

/** A finding on a held case can't be told outside: nothing of such a case is public. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
const findingRests = (on: DeterminationHeld["rests"][number]): readonly RestedOn[] | null => {
  if (on.from === "held") return null;
  if (on.from === "accepted") return [on.finding];
  return [{ kind: "published_case", case: on.at.case, edition: on.at.edition, finding: on.finding }];
};

/** What a determination rests on, as a case would state it: one of the project named, or, for `null`, of any. */
export function determinationRests(state: State, project: Id<string> | null, id: string): readonly RestedOn[] | null {
  const read = determinationOf(state.given.determinations, state.given.whole(), id);
  if (!read.ok || (project !== null && read.value.project !== project)) return null;
  const { act, rests, norms, cause, withheld } = read.value;
  if (withheld || act.event === null) return null;
  return together([
    act.shownBy.map(({ document }) => ({ document })),
    eventRests(state, act.event),
    ...rests.map(findingRests),
    ...norms.flatMap((norm) => [
      bindingRests(state, act.office, norm),
      norm.questions.map((inquiry) => ({ kind: "inquiry", inquiry }) as const),
      norm.rows.flatMap(({ requires, did }): readonly RestedOn[] => [
        { document: requires.document },
        ...(did === null
          ? []
          : [
              isPiece(did)
                ? { document: did.piece.document }
                : { kind: "calculation" as const, calculation: did.calculation },
            ]),
      ]),
    ]),
    shownBy(cause?.shownBy ?? []),
  ]);
}
/** The last of the determinations that took one another's place, by which a cure stands. */
export const newestOf = (state: State, ctx: CallContext, id: Id<string>): Id<string> => {
  const held = determinationOf(state.given.determinations, ctx, id);
  return held.ok && held.value.standing.is === "superseded" ? newestOf(state, ctx, held.value.standing.by) : id;
};
/** What an outcome carried rests on: what shows it, and the determinations it is of. How large a harm was, and whom it
 *  reached, no case says, so that is not among it. */
export function outcomeRests(state: State, project: Id<string>, one: Carried | null): readonly RestedOn[] | null {
  if (one === null || one.project !== project) return null;
  // One whose words were removed for good is stated by no case, and nothing that may repeat them is shown.
  if (writtenIn(state, one.carried)("says")?.gone === "expunged") return null;
  const { determinations, whole } = state.given;
  const { kind, id, statement } = one.of;
  if (kind === "success") return shownBy(evidenceOf(state, id));
  if (kind === "addressed") {
    const part = consequenceOf(determinations, whole(), id);
    const said = part.ok ? part.value.addressed.find(({ why }) => why.act === statement) : undefined;
    if (!part.ok || said === undefined) return null;
    return together([shownBy(said.shownBy), determinationRests(state, project, part.value.determination)]);
  }
  const cure = cureOf(determinations, whole(), id);
  if (!cure.ok) return null;
  // What cured a breach may have been found in another project.
  const by = newestOf(state, whole(), cure.value.by);
  return together([determinationRests(state, project, cure.value.breach), determinationRests(state, null, by)]);
}
