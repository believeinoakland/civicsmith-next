// A question's document, in two files of its bundle. `bundle.md` holds what the record itself reads (its state and its
// edges), its words as the title, and its support in the fields that `slice/basis` owns. `held.json` holds every mark
// beside them, in canonical JSON, so that the record's history keeps each earlier state whole. The second is given to no
// other package. What may not stand where every reader of the question may read is in the tables.
//
// Both call a version by its number in the question, never by its name (`tables.ts`).
import { canonicalJson, type FrontMatterFields, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { EdgeStatus } from "@civicsmith/kernel-record";
import {
  type BasisVersion,
  type Falsifier,
  type Leg,
  type QuestionBasis,
  readQuestionBasis,
  writeQuestionBasis,
} from "@civicsmith/slice-basis";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { VERSIONS } from "./states.ts";
import { isEntity, namedBy } from "./targets.ts";
import { must } from "./values.ts";

export const HELD_PATH = "held.json";

/** A leg's marks beside what `bundle.md` holds of it: its row, by which how its target stood is found. */
export type Marks = {
  readonly n: number;
  readonly drafted: C.HeldLeg["drafted"];
  readonly applied: readonly C.AppliedHere[];
};
/** A leg that is in no basis any more, whole. */
export type PastLeg = Marks & { readonly was: Leg };
type Basis = { readonly legs: readonly Marks[]; readonly grounds: readonly C.HeldLeg["drafted"][] };
/** `held.json`. Legs and sets of reasons are in the order `bundle.md` has them; versions name themselves by `v`. */
export type Held = {
  readonly drafted: C.HeldQuestion["drafted"];
  readonly at: C.HeldQuestion["at"];
  readonly askedBy: C.HeldQuestion["askedBy"];
  readonly origin:
    | { readonly from: "member" | "machine" }
    | { readonly from: "division"; readonly parent: C.QuestionId }
    | { readonly from: "package"; readonly package: string; readonly of: string };
  readonly about: readonly Omit<C.HeldQuestion["about"][number], "seen">[];
  readonly requirement: C.HeldQuestion["requirement"];
  readonly ownMatter: boolean;
  readonly live: Basis;
  readonly structure: C.HeldQuestion["structure"];
  readonly withdrawn: readonly { readonly leg: PastLeg; readonly by: string; readonly at: string }[];
  readonly cleared: readonly {
    readonly leg: PastLeg;
    readonly how: C.HunchCleared;
    readonly by: string;
    readonly at: string;
    readonly reason: string | null;
  }[];
  readonly versions: readonly (Basis &
    Pick<C.HeldVersion, "state" | "moved" | "hidden" | "drafted" | "legLeftBehind"> & { readonly v: number })[];
  readonly conclusion:
    | (Omit<C.ConclusionMade, "version" | "adopted" | "falsifier"> & {
        readonly v: number;
        readonly falsifier: Falsifier;
      })
    | null;
  readonly dividedInto: C.HeldQuestion["dividedInto"];
  /** Every edition that had the finding as it was last reopened; `null` where that never was. */
  readonly reopened: readonly EditionRef[] | null;
};

/** The number a document calls a version by, as `slice/basis` takes a name. */
export const numbered = (v: number): string => String(v);

/** A question's support as `bundle.md` holds it: versions under their numbers, and the statements applied to a leg by
 *  what they did. */
export function basisFields(
  question: Pick<C.HeldQuestion, "live" | "versions">,
  numberOf: (name: string) => number,
): FrontMatterFields {
  const version = (one: C.HeldVersion): BasisVersion => ({
    name: numbered(numberOf(one.name)),
    description: one.description,
    claim: one.claim,
    derivedFrom: one.derivedFrom === null ? null : numbered(numberOf(one.derivedFrom)),
    by: one.by,
    at: one.at,
    regrouped: one.regrouped,
    ...plainBasis(one),
  });
  return writeQuestionBasis({ live: plainBasis(question.live), versions: question.versions.map(version) });
}
/** What `slice/basis` holds of a leg, without the marks. */
export const plainLeg = ({ leg: _, drafted: __, applied, stood: ___, ...leg }: C.HeldLeg): Leg => ({
  ...leg,
  applied: applied.map(({ statement, effect }) => ({ statement: `${statement.set}/${statement.statement}`, effect })),
});
export const plainBasis = ({ legs, grounds }: C.HeldBasis) => ({
  legs: legs.map(plainLeg),
  grounds: grounds.map(({ drafted: _, ...ground }) => ground),
});
export const basisOf = (question: C.QuestionId, fields: FrontMatterFields): QuestionBasis =>
  must(readQuestionBasis(question, fields, "held"), `the support of ${question}`);

export const heldText = (held: Held): string => `${canonicalJson(held as unknown as JsonValue)}\n`;
/** `held.json` as it is read. A conclusion kept while members were still asked whether an office broke a rule has their
 *  answer beside it, which is no part of what it says: it is handed on to nobody, and no later write keeps it. */
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
export function readHeld(text: string): Held {
  const { conclusion: kept, ...held } = JSON.parse(text) as Held;
  if (kept === null) return { ...held, conclusion: null };
  const { againstOffice: _, ...conclusion } = kept as typeof kept & { readonly againstOffice?: unknown };
  return { ...held, conclusion };
}

/** An edge as the document names it, its kind yet to be given the record's own word for it. */
export type EdgeOwed = {
  readonly kind: "rests_on" | "relies_on" | "divided_from";
  readonly target: Id<string>;
  readonly status: EdgeStatus;
};
/** The edges a question owes for what it holds. A thing named by several legs has one, confirmed where any of them
 *  still counts as support. An entity at an end of a connection has none: it is no object of the record. */
// canon:75741y — Severing an edge discharges support, never connection
export function edgesOf(
  question: Pick<C.HeldQuestion, "live" | "withdrawn" | "cleared" | "versions">,
  parent: C.QuestionId | null,
): readonly EdgeOwed[] {
  const rests = new Map<Id<string>, EdgeStatus>();
  const relies = new Set<Id<string>>();
  const add = (leg: C.HeldLeg, status: EdgeStatus) => {
    for (const id of namedBy(leg.target)) if (!isEntity(id) && rests.get(id) !== "confirmed") rests.set(id, status);
    for (const id of leg.stood?.through ?? []) relies.add(id);
  };
  for (const leg of question.live.legs) add(leg, "confirmed");
  for (const version of question.versions) for (const leg of version.legs) add(leg, VERSIONS[version.state].edges);
  for (const { leg } of [...question.withdrawn, ...question.cleared]) add(leg, "severed");
  return [
    ...[...rests].map(([target, status]) => ({ kind: "rests_on", target, status }) as const),
    ...[...relies].map((target) => ({ kind: "relies_on", target, status: "severed" }) as const),
    ...(parent === null ? [] : [{ kind: "divided_from", target: parent, status: "severed" } as const]),
  ];
}
