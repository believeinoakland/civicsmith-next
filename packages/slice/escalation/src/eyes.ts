// Who sees what: the only way to an escalation, and what a call is shown of a member's words, an attached action and a
// norm (rules: who sees an escalation; what is withheld).
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { sightOf } from "@civicsmith/slice-action";
import type { DeterminationHeld, DeterminationId } from "@civicsmith/slice-determinations";
import { gate, type ProjectGate, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type Did, EFFECTS } from "./effects.ts";
import { endingAsTold, type Line, lineFrom, lineTold } from "./line.ts";
import { heldSeen } from "./once.ts";
import { type Stands, standsOf } from "./standing.ts";
import { idOf, type State, textOrNull } from "./state.ts";
import { ACT, ESCALATION, EXPUNGED, WORDS } from "./tables.ts";
import { parsed } from "./values.ts";

/** How a call reads what is of one project, and whether it may act there. */
export type Reader = {
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly opened: boolean;
  readonly acts: ProjectGate["acts"];
};
/** `null` for a call that reads nothing of the project, a counsel matter's that a published case alone opened too. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export function readerOf(state: State, ctx: CallContext, project: string): Reader | null {
  const { stances, counselMatter } = state.given;
  const let_ = gate(stances, ctx, project);
  if (!let_.ok) return null;
  const { reads, acts } = let_.value;
  const opened = reads === "opened";
  if (opened && counselMatter(let_.value.project)) return null;
  return { ctx, project: let_.value.project, opened, acts };
}
/** Whether an act or a thing is kept from a call that a published case alone let in, since it would tell of a source. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const tells = (state: State, { opened, project }: Reader, what: string): boolean =>
  opened && tellsOfSource(state.given.stances, project, what, []);

// ---- an escalation ----

/** An escalation as it is held, with how it stands and the line it pursues: from the determination it was opened on to
 *  the last, or to the one it ended on. */
export type Held = {
  readonly n: number;
  readonly escalation: C.EscalationId;
  readonly first: DeterminationId;
  readonly openedOn: DeterminationId;
  readonly project: Id<string>;
  readonly office: EntityId;
  readonly stands: Stands;
  readonly line: Line;
};
/** One that a call may see, its line as the call is told it, with each determination of that as the call has it, and which
 *  of the breach's whole line it is told are of one act (`lineTold`). */
export type Seen = Held & {
  readonly reader: Reader;
  readonly shown: readonly DeterminationHeld[];
  readonly told: ReadonlySet<string>;
};

export function heldOf(state: State, row: Row): Held | null {
  const escalation = String(row.over_bundle) as C.EscalationId;
  const stands = standsOf(state, escalation);
  const line = lineFrom(state, String(row.opened_on), stands.ended?.on ?? null);
  if (line === null) return null;
  return {
    n: Number(row.n),
    escalation,
    first: String(row.line) as DeterminationId,
    openedOn: String(row.opened_on) as DeterminationId,
    project: idOf(row.project),
    office: String(row.office) as EntityId,
    stands,
    line,
  };
}
/** An escalation as it is held, whoever asks; `null` where the id names none, or it can't be read. */
export function heldAt(state: State, asked: string): Held | null {
  const row = state.row(sql`SELECT * FROM ${ESCALATION} WHERE over_bundle = ${asked}`);
  return row === null ? null : heldOf(state, row);
}
/** What a row holds as the call may see it. An escalation whose determination it is refused is not there for it. */
export function seenIn(state: State, ctx: CallContext, row: Row): Seen | null {
  const reader = readerOf(state, ctx, String(row.project));
  if (reader === null) return null;
  const held = heldOf(state, row);
  if (held === null) return null;
  const told = lineTold(state, ctx, held.openedOn);
  const line = endingAsTold(state, ctx, held.line, told);
  const shown = shownTo(state, ctx, line);
  return shown.every((one) => one !== null) ? { ...held, line, reader, shown, told } : null;
}
/** The only way to an escalation for a call: one it may not see is not there for it. */
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export function escalationSeen(state: State, ctx: CallContext, asked: string): Seen | null {
  const row = state.row(sql`SELECT * FROM ${ESCALATION} WHERE over_bundle = ${asked}`);
  return row === null ? null : seenIn(state, ctx, row);
}

// ---- what is shown of it ----

/** Each determination of a line as the call may see it. */
export const shownTo = (
  state: State,
  ctx: CallContext,
  line: readonly DeterminationHeld[],
): readonly (DeterminationHeld | null)[] => line.map(({ determination }) => heldSeen(state, ctx, determination));
/** Of the documents that an act here kept, those the record still holds; `null` where one is kept from the call. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function documentsSeen(
  state: State,
  reader: Reader,
  documents: readonly Id<string>[],
): readonly Id<string>[] | null {
  const stands = thingsSeen(state.given.stances, reader.ctx, documents);
  if (stands.includes("withheld") || documents.some((one) => tells(state, reader, one))) return null;
  return documents.filter((_, at) => stands[at] === "seen");
}

/** The reason of an act, as the call may read it; `null` for an act that has none. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function whyOf(state: State, reader: Reader, act: string): C.Written | null {
  const row = state.row(
    sql`SELECT a.did, a.drafted, w.words, e.reason FROM ${ACT} a LEFT JOIN ${WORDS} w ON w.act = a.act LEFT JOIN ${EXPUNGED} e ON e.act = a.act WHERE a.act = ${act}`,
  );
  if (row === null || EFFECTS[String(row.did) as Did].why === "none") return null;
  const words = textOrNull(row.words) ?? textOrNull(row.reason);
  const kept = words !== null && tells(state, reader, act);
  return {
    act: act as C.EscalationActId,
    words: kept ? null : words,
    gone: words === null ? "expunged" : kept ? "source" : null,
    drafted: row.drafted === null ? null : parsed<DraftMark>(row.drafted),
  };
}
/** The reason of an act that has one. */
export function reasonShown(state: State, reader: Reader, act: string): C.Written {
  const why = whyOf(state, reader, act);
  if (why === null) throw new TypeError("escalation: an act that has a reason is held without one");
  return why;
}
/** Whether the call may see an action, by its own id or that of one of its entries. */
export const actionSeen = (state: State, reader: Reader, id: string): boolean =>
  sightOf(state.given.actions, reader.ctx, id) !== null && !tells(state, reader, id);
