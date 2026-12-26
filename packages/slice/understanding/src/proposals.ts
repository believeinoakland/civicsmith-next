// The hypotheses proposed and kept apart. `proposalFor` is the only way to one for a call, and says how it stands for it.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { parseWorkProposalId, type WorkProposalId, type WorkRequestId } from "@civicsmith/kernel-work";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type Look, type NamedAs, namedBy } from "./named.ts";
import { keptTo, projectOpen } from "./state.ts";
import { OFFERED, type ProposalTables, TAKEN } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** One thing decided of a proposal, for one side. */
export type Decided = {
  readonly n: number;
  readonly did: "taken_up" | "set_aside";
  readonly side: string | null;
  /** It opened the proposal to whoever sees the question, for good. */
  readonly forTeam: boolean;
  readonly uptake: "as_proposed" | "edited" | "own_words" | null;
  readonly hypothesis: C.HypothesisId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly hasReason: boolean;
};
/** A proposal as it is held, which the call may see. */
export type ProposalSeen = {
  readonly id: WorkProposalId;
  /** The tables it stands in: those that travel once a member took it up. */
  readonly tables: ProposalTables;
  readonly request: WorkRequestId | null;
  readonly question: QuestionId;
  /** The project it is kept to whenever that is hidden. */
  readonly project: string | null;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
  readonly falseAlarms: string | null;
  readonly kind: C.HypothesisKind;
  readonly named: readonly NamedAs[];
  /** The project it is kept to because that is hidden now, `null` too once it was opened to the team. */
  readonly keptTo: string | null;
  /** What was decided of it, of what the call may see, oldest first. */
  readonly decided: readonly Decided[];
  /** Its texts by their parts; `null` once they were expunged, and from the moment a document it names is gone. */
  readonly words: ReadonlyMap<string, string> | null;
  /** Whether a member may still take it up or set it aside, as far as the call may see. */
  readonly open: boolean;
};

/** Whether the call may see a proposal, and how it stands for it: its question; the project it is kept to while that is
 *  hidden, unless it was opened to the team; and everything it names or was worked out from. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
export function proposalFor(look: Look, asked: unknown): ProposalSeen | null {
  const id = parseWorkProposalId(asked);
  if (!id.ok) return null;
  for (const tables of [TAKEN, OFFERED]) {
    const [row] = look.state.rows(sql`SELECT * FROM ${tables.proposal} WHERE proposal = ${id.value}`);
    if (row !== undefined) return proposalIn(look, tables, row);
  }
  return null;
}
export function proposalIn(look: Look, tables: ProposalTables, row: Row): ProposalSeen | null {
  const { ctx, state } = look;
  if (!questionOf(state.given.inquiries, ctx, row.question).ok) return null;
  const id = String(row.proposal) as WorkProposalId;
  const project = textOrNull(row.project);
  const all = state.rows(sql`SELECT * FROM ${tables.decided} WHERE proposal = ${id} ORDER BY n`).map(decidedIn);
  const isOpened = all.some(({ forTeam }) => forTeam);
  if (!isOpened && !projectOpen(state, ctx, project)) return null;
  const named = namedBy(state, tables.named, id);
  if (!named.every((one) => look.sees(one))) return null;
  const decided = all.filter(({ forTeam, side }) => forTeam || projectOpen(state, ctx, side));
  const at = String(row.at) as Instant;
  const held = state.rows(sql`SELECT part, words FROM ${tables.words} WHERE owner = ${id}`);
  const words = new Map(held.map((one) => [String(one.part), String(one.words)]));
  const isTold = words.has("statement") && !look.withholds(at, named);
  return {
    id,
    tables,
    request: textOrNull(row.request) as WorkRequestId | null,
    question: String(row.question) as QuestionId,
    project,
    by: String(row.by_actor) as Actor,
    machine: Number(row.machine) === 1,
    at,
    falseAlarms: textOrNull(row.false_alarms),
    kind: String(row.kind) as C.HypothesisKind,
    named,
    keptTo: isOpened ? null : keptTo(state, project),
    decided,
    words: isTold ? words : null,
    open: isTold && decided.length === 0,
  };
}
const decidedIn = (row: Row): Decided => ({
  n: Number(row.n),
  did: String(row.did) as Decided["did"],
  side: textOrNull(row.side),
  forTeam: Number(row.for_team) === 1,
  uptake: textOrNull(row.uptake) as Decided["uptake"],
  hypothesis: textOrNull(row.hypothesis) as C.HypothesisId | null,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  hasReason: Number(row.has_reason) === 1,
});
