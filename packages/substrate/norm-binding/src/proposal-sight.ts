// Who may see a proposal: only a viewer who may fully see its project and see every passage, norm and event it names,
// and nobody once a passage it names stands no more; and of a machine's own words, who may see all that its run had
// read. By it the reads of proposals answer one, and whatever a proposal was taken up as names it.
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { proposalsTold, type SetAside, type Uptake } from "@civicsmith/kernel-work";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { DetailPart } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { NORMS_FREE_WORDS } from "./declare.ts";
import { canonical, json, text, textOrNull } from "./shapes.ts";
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

/** What was proposed, or a detail's parts, with each of these events named by the id by which the call knows it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function eventsKnown<T>(state: BindingState, ctx: CallContext, said: T, events: readonly string[]): T {
  const known = new Map<unknown, string>(events.map((one) => [one, state.knownAs(ctx, one)]));
  if ([...known].every(([one, as]) => one === as)) return said;
  return JSON.parse(JSON.stringify(said), (_field, one: unknown) => known.get(one) ?? one) as T;
}

const partsOf = (row: Row): readonly DetailPart[] => (row.names === null ? [] : json(row.names));

/** What a proposal's row proposes, as the call knows its events. */
function proposedOf(state: BindingState, ctx: CallContext, row: Row): C.NormsProposal {
  const proposal = json<C.NormsProposal>(row.proposal);
  return eventsKnown(state, ctx, proposal, named(proposal, partsOf(row)).events);
}

/** What a proposal's row names, or `null` once a passage of it says no more what was read there as it was proposed. */
export function namedStanding(state: BindingState, row: Row): ReturnType<typeof named> | null {
  // What it proposed cited a document that is expunged, or a file that gave way.
  if (row.proposal === "null") return null;
  const names = named(json<C.NormsProposal>(row.proposal), partsOf(row));
  const at = text(row.made_at) as Instant;
  return names.passages.every((one) => state.stands(one, at)) ? names : null;
}

/** Whether the viewer may see the proposal's row: its project fully, and every passage, norm and event it names, its
 *  detail's included. */
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:p80hn5 — A fact from a public document follows that document's visibility
function proposalSeen(state: BindingState, ctx: CallContext, row: Row): boolean {
  const project = textOrNull(row.project);
  if (project !== null && !fullySees(ctx, project)) return false;
  const names = namedStanding(state, row);
  return (
    names !== null &&
    names.norms.every((norm) => state.sees(ctx, norm)) &&
    names.passages.every((one) => state.sees(ctx, one.document)) &&
    names.events.every((one) => state.seesEvent(ctx, one, text(row.made_at) as Instant))
  );
}

/** What tells each proposal's row of one answer to a viewer: with what it proposes, and why it was set aside, as they
 *  may be told; or `null` where they may not see it, or what its machine's words rest on where those are what is
 *  proposed. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export function proposalsSeen(state: BindingState, ctx: CallContext): (row: Row) => Row | null {
  const told = proposalsTold(state.given.work, ctx, NORMS_FREE_WORDS);
  return (row) => {
    if (!proposalSeen(state, ctx, row)) return null;
    const made = { by: text(row.proposer), machine: Number(row.machine) === 1, at: text(row.made_at) as Instant };
    const aside =
      row.aside_by === null
        ? null
        : ({ by: row.aside_by, at: row.aside_at, reason: textOrNull(row.aside_reason) } as SetAside);
    const taken = row.uptake === null ? null : json<Uptake<JsonValue>>(row.uptake);
    const proposal = proposedOf(state, ctx, row) as unknown as JsonValue;
    const one = told(made, { proposal, aside }, taken);
    return one === null ? null : { ...row, proposal: canonical(one.proposal), aside_reason: one.aside?.reason ?? null };
  };
}

/** What was proposed, as it is held of one that a call was told, whatever of it the call wasn't, its events by the ids by
 *  which the call knows them. */
export function proposalHeld(state: BindingState, ctx: CallContext, id: string): C.NormsProposal {
  const [row] = state.rows(sql`SELECT proposal, names FROM ${PROPOSAL} WHERE id = ${id}`);
  if (row === undefined) throw new TypeError("norm-binding: a proposal that was told isn't held");
  return proposedOf(state, ctx, row);
}

/** The proposal's row, as the viewer may be told it, where one is held under the id and they may see it, else `null`:
 *  hidden and absent alike. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function proposalRow(state: BindingState, ctx: CallContext, id: string): Row | null {
  const [row] = state.rows(sql`SELECT * FROM ${PROPOSAL} WHERE id = ${id}`);
  return row === undefined ? null : proposalsSeen(state, ctx)(row);
}
