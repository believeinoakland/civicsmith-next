// The edges of each bundle, made from its acts at each write, so that nobody keeps them twice. None is a leg or
// evidence. Pure.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Edge } from "@civicsmith/kernel-record";
import { type Act, type Holds, isDid } from "./acts.ts";
import { milestonesFrom, selectedFrom, thingOf, waitedKey } from "./folds.ts";

/** The kinds this package registers with the record, each with its meaning. */
export const EDGE_KINDS = Object.freeze({
  selects: "A project selected the target as bearing on its work; it rests on nothing there.",
  milestones_name: "A project's milestone waits, or waited, for the target.",
  says_found: "A member tied the target to a claim as what was found of it; it judges nothing of the claim.",
  recounts: "A member's account names the target; it is narrative, and no evidence.",
});
export type EdgeName = keyof typeof EDGE_KINDS;

type Made = { readonly kind: EdgeName; readonly target: Id<string>; readonly status: Edge["status"] };
const each = (kind: EdgeName, targets: Iterable<Id<string>>, status: Edge["status"] = "confirmed"): readonly Made[] =>
  [...new Set(targets)].map((target) => ({ kind, target, status }));
/** Those that stand, and those that once did, severed. */
// canon:75741y — Severing an edge discharges support, never connection
const everNamed = (kind: EdgeName, now: Iterable<Id<string>>, ever: Iterable<Id<string>>): readonly Made[] => {
  const standing = new Set(now);
  return [
    ...each(kind, standing),
    ...each(
      kind,
      [...ever].filter((one) => !standing.has(one)),
      "severed",
    ),
  ];
};

/** What each bundle's edges are, by what it holds. A selection holds an edge to each thing in it and to nothing else:
 *  what a member took out bears on the project's work no longer, and only its history says that it was there. */
export function edgesOf(holds: Holds, acts: readonly Act[]): readonly Made[] {
  if (holds === "project_selection")
    return each(
      "selects",
      [...selectedFrom(acts).held.values()].map(({ selected }) => thingOf(selected)),
    );
  if (holds === "project_milestones")
    return everNamed(
      "milestones_name",
      [...milestonesFrom(acts).values()].flatMap(({ waitsFor }) => waitsFor.map(waitedKey)),
      acts.filter(isDid("milestone_set")).flatMap(({ waitsFor }) => waitsFor.map(waitedKey)),
    );
  const recounted = acts.flatMap((act): readonly Id<string>[] => {
    if (act.did === "reported") return [...(act.question === null ? [] : [act.question]), ...act.rests];
    if (act.did === "claimed") return act.about === null ? [] : [act.about];
    if (act.did === "interviewed") return act.step === null ? [] : [act.step.step];
    return act.did === "step_tied" ? [act.step.step] : [];
  });
  const found = acts.filter(isDid("found_tied")).map((tie) => (tie.found === null ? null : thingOf(tie.found)));
  const ever = found.filter((one) => one !== null);
  return [
    ...each("recounts", recounted),
    ...everNamed(
      "says_found",
      ever.slice(-1).filter((one) => one === found.at(-1)),
      ever,
    ),
  ];
}
