// The section of a norm by which a fact or a relation has it say something of another: a law that imposes it, a norm that
// takes it in, an act that adopted it; and whether that section still said so on a day.
import { type PortionPath, portionRelation } from "@civicsmith/found-passages";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import {
  type InForceAnswer,
  type Norm,
  type NormId,
  portionsOf,
  type VersionInForce,
  versionInForce,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { must } from "./outcome.ts";
import { within } from "./shapes.ts";
import type { BindingState } from "./state.ts";
import { enactmentTakenBack, isUndone } from "./taken-back.ts";

/** Where a norm says something of another: the norm, the portion that a fact or a relation names, or `null`, and the
 *  passage that it cites. */
export type Said = { readonly norm: NormId; readonly path: PortionPath | null; readonly cites: CitedPassage };
type Provision = C.BindingTurnsOn["provisions"][number];

/** The kinds of norm whose sections are numbered apart, as `src/portions.ts` of `substrate/norms` has them. */
const LAWS: readonly Norm["kind"][] = ["statute", "regulation", "ordinance"];
export const isLaw = (kind: Norm["kind"]): boolean => LAWS.includes(kind);

/** The portions by which a norm says it: the one named, where the call is told that it is held; else each whose passage
 *  covers the one cited, but any within which another of these lies whose passage is the narrower; and where none does, the
 *  whole, for `null`, by which what was done to any part of it bears. That one was found by its passage doesn't show that it
 *  is the one: a portion that nobody entered may stand in the same passage (`says` of `forceOn`). */
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:8ghvb1 — Undetermined is a first-class answer
export function provisionsOf(state: BindingState, ctx: CallContext, said: Said): readonly Provision[] {
  const { norm, path, cites } = said;
  const read = portionsOf(state.given.norms, ctx, norm);
  const portions = read.ok ? read.value : [];
  if (path !== null && portions.some((one) => one.path === path)) return [{ norm, path }];
  const kind = state.norm(ctx, norm)?.kind;
  const law = kind !== undefined && isLaw(kind);
  const holding = portions.filter(({ passage }) => within(cites, [passage]));
  // One entered with the same passage as what lies within it isn't left out for that: the passage doesn't tell them apart.
  const nearest = holding.filter((one) =>
    holding.every(
      (other) =>
        one.path === other.path ||
        portionRelation(one.path, other.path, law) !== "within" ||
        within(one.passage, [other.passage]),
    ),
  );
  return nearest.length === 0
    ? [{ norm, path: null }]
    : [...new Set(nearest.map(({ path: one }) => one))].map((one) => ({ norm, path: one }));
}

/** Whether what a norm says of another held on the day: it did; it did no more, or not yet; or that can't be told. */
export type Says = "holds" | "gone" | "not_known";

/** The same by one portion, by how that stood on the day. That an act of adoption had begun is told by the adoption's own
 *  start, and what was adopted stays so until the act ends; what a law imposes or takes in holds while it is in force.
 *  What was amended, or followed by a later version, may say the same still; so it isn't known of one that is in force by
 *  its own dates alone either, where a later version may have begun or a correction of it says that it had ended. */
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
function saysBy({ answer: { answer, reason }, ended }: VersionInForce, isAct: boolean): Says {
  if (ended === "yes") return "gone";
  if (isAct || answer === "in_force") return ended === "not_known" ? "not_known" : "holds";
  return answer === "not_in_force" && "excludedBy" in reason && reason.excludedBy === "start" ? "gone" : "not_known";
}

/** How the norms that one answer turns on stood on its day, each asked once: a version by itself; and what one says of
 *  another. A norm that counts for nothing was not in force and says nothing. What a norm says by a portion that only its
 *  passage tells is surely over with the whole norm alone. Of one whose enactment a later vote took
 *  back, neither is known from that vote on, though nothing else says that it ended. */
export type Force = {
  readonly version: (norm: NormId) => InForceAnswer["answer"];
  readonly says: (said: Said, isAct: boolean) => Says;
  /** What the call is told went from any of these, as each was asked. */
  readonly removed: () => readonly RemovedNote[];
};

export function forceOn(state: BindingState, ctx: CallContext, date: string, without: ReadonlySet<string>): Force {
  const asked = new Map<string, VersionInForce>();
  const read = (key: string, ask: Omit<Parameters<typeof versionInForce>[2], "date">): VersionInForce => {
    const known =
      asked.get(key) ?? must(versionInForce(state.given.norms, ctx, { ...ask, date }), "a version's in-force answer");
    asked.set(key, known);
    return known;
  };
  const undone = new Map<NormId, boolean>();
  const isTakenBack = (norm: NormId): boolean => {
    const known = undone.get(norm) ?? isUndone(enactmentTakenBack(state, ctx, norm), date, without);
    undone.set(norm, known);
    return known;
  };
  return {
    version: (norm) => {
      if (without.has(norm)) return "not_in_force";
      const { answer } = read(norm, { norm }).answer;
      return answer === "in_force" && isTakenBack(norm) ? "undetermined" : answer;
    },
    says: (said, isAct) => {
      if (without.has(said.norm)) return "gone";
      const found = provisionsOf(state, ctx, said);
      const each = found.map(({ norm, path }) =>
        saysBy(read(`${norm} ${path ?? ""}`, { norm, path, asRule: true }), isAct),
      );
      const [first] = each;
      if (first === undefined || each.some((one) => one !== first)) return "not_known";
      const isNamed = found.every(({ path }) => path === said.path);
      if (first === "gone" && !isNamed)
        return saysBy(read(said.norm, { norm: said.norm }), isAct) === "gone" ? "gone" : "not_known";
      return first === "holds" && isTakenBack(said.norm) ? "not_known" : first;
    },
    removed: () => [...asked.values()].flatMap(({ answer }) => answer.removed ?? []),
  };
}
