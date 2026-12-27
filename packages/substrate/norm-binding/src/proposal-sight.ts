// Who may see a proposal: only a viewer who may fully see its project and see every passage, norm and event it names,
// and nobody once a passage it names stands no more. By
// it the reads of proposals answer one, and whatever a proposal was taken up as names it.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { DetailPart } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { json, text, textOrNull } from "./shapes.ts";
import { type BindingState, fullySees } from "./state.ts";
import { PROPOSAL } from "./tables.ts";

/** The norms, passages and events a proposal names, those its detail's parts name included. */
export function named(
  proposal: C.NormsProposal,
  parts: readonly DetailPart[],
): {
  readonly norms: string[];
  readonly passages: CitedPassage[];
  readonly events: string[];
} {
  if ("norm" in proposal) return { norms: [], passages: [...proposal.norm.text], events: [] };
  if ("force" in proposal) return { norms: [proposal.force.norm], passages: [proposal.force.cites], events: [] };
  if ("relation" in proposal) {
    const w = proposal.relation.write;
    const events = w.effective !== null && "event" in w.effective ? [w.effective.event] : [];
    return {
      norms: [w.from.norm, w.to.norm],
      passages: [w.cites, ...parts.flatMap((one) => one.rests)],
      events: [...events, ...parts.flatMap((one) => one.events ?? [])],
    };
  }
  if ("adoption" in proposal) {
    const a = proposal.adoption;
    return {
      norms: [a.norm, ...("norm" in a.act ? [a.act.norm] : [])],
      passages: [a.cites],
      events: "event" in a.act ? [a.act.event] : [],
    };
  }
  const i = proposal.imposition;
  return { norms: [i.norm, i.by.norm], passages: [i.cites], events: [] };
}

/** What a proposal's row names, or `null` once a passage of it says no more what was read there as it was proposed. */
export function namedStanding(state: BindingState, row: Row): ReturnType<typeof named> | null {
  // What it proposed cited a document that is expunged, or a file that gave way.
  if (row.proposal === "null") return null;
  const parts = row.names === null ? [] : json<readonly DetailPart[]>(row.names);
  const names = named(json<C.NormsProposal>(row.proposal), parts);
  const at = text(row.made_at) as Instant;
  return names.passages.every((one) => state.stands(one, at)) ? names : null;
}

/** Whether the viewer may see the proposal's row: its project fully, and every passage, norm and event it names, its
 *  detail's included. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function proposalSeen(state: BindingState, ctx: CallContext, row: Row): boolean {
  const project = textOrNull(row.project);
  if (project !== null && !fullySees(ctx, project)) return false;
  const names = namedStanding(state, row);
  return (
    names !== null &&
    names.norms.every((norm) => state.sees(ctx, norm)) &&
    names.passages.every((one) => state.sees(ctx, one.document)) &&
    names.events.every((one) => state.seesEvent(ctx, one))
  );
}

/** The proposal's row where one is held under the id and the viewer may see it, else `null`: hidden and absent alike. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function proposalRow(state: BindingState, ctx: CallContext, id: string): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);
  return row !== undefined && proposalSeen(state, ctx, row) ? row : null;
}
