// What a bundle cites, and the state it is in, as its acts leave it.
import type { EdgeKind, EdgeStatus } from "@civicsmith/kernel-record";
import { type Act, isAct } from "./acts.ts";
import type { BookKind } from "./ids.ts";
import { selectedNow } from "./selecting.ts";
import { stanceState } from "./stance.ts";
import type { Edges } from "./state.ts";
import { closingHeld, foldWork } from "./work.ts";

/** What each kind of edge means, as registered with the record. */
export const EDGE_MEANING = {
  draws_on: "the project draws on the question",
  selects: "the project selected the target",
  measured_by: "the project's condition or a milestone of its names the target",
  says_found: "what a member recalled was found in the target",
  recounts: "an account a member gave names the target",
} as const;

type Edge = {
  readonly kind: EdgeKind;
  readonly target: string;
  readonly status: EdgeStatus;
  readonly note: string;
};

export const targetOf = (selected: { readonly record: string } | { readonly piece: { readonly document: string } }) =>
  "record" in selected ? selected.record : selected.piece.document;

// canon:75741y — Severing an edge discharges support, never connection
// canon:tnxf4b — The removal of cited material is never silent
export function edgesOf(edges: Edges, kind: BookKind, acts: readonly Act[]): readonly Edge[] {
  const to = (name: keyof Edges, targets: Iterable<string>, status: EdgeStatus = "confirmed"): readonly Edge[] =>
    [...new Set(targets)].map((target) => ({ kind: edges[name], target, status, note: EDGE_MEANING[name] }));
  switch (kind) {
    case "stance": {
      const drawn = acts.find((act) => isAct(act, "drawn_on"));
      const status = stanceState(acts) === "left" ? "severed" : "confirmed";
      return drawn !== undefined && isAct(drawn, "drawn_on") ? to("draws_on", [drawn.question], status) : [];
    }
    case "selection":
      return to(
        "selects",
        selectedNow(acts).map(({ selected }) => targetOf(selected)),
      );
    case "work": {
      const { condition, milestones } = foldWork(acts);
      const needs = (condition?.needs ?? []).map((need) => (need.needs === "flow" ? need.of : need.question));
      const waits = [...milestones.values()].flatMap(({ waitsFor }) =>
        waitsFor.map((one) => ("question" in one ? one.question : one.step)),
      );
      return to("measured_by", [...needs, ...waits]);
    }
    case "account": {
      const named = new Set<string>();
      let found: string | null = null;
      for (const act of acts) {
        if (isAct(act, "kept"))
          for (const one of [...act.rests, act.question, act.step, act.body]) if (one !== null) named.add(one);
        if (isAct(act, "tied_step")) named.add(act.step);
        if (isAct(act, "tied_found")) found = act.found === null ? null : targetOf(act.found);
      }
      return [...to("recounts", named), ...(found === null ? [] : to("says_found", [found]))];
    }
  }
}

/** The state a bundle is in. A project its owners abandoned is closed by authority, and its work here stays open. */
export function stateOf(kind: BookKind, acts: readonly Act[]): string {
  switch (kind) {
    case "stance":
      return stanceState(acts);
    case "selection":
      return "held";
    case "work":
      return closingHeld(acts) === null ? "open" : "closed";
    case "account":
      return acts.some((act) => act.did === "withdrawn") ? "withdrawn" : "kept";
  }
}
