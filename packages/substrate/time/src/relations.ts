// A relation between events as read: its kind and ends, the grade of the attestation it rests on, and its ends'
// governing attestations' grades, the two parts never combined.
import { type EndGrades, type Grade, type RelationshipId, weakerGrade } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { AttestationId, EventId, EventRelation, EventRelationKind } from "../contract.ts";
import { attestationsSeen, datedInOrder, deriveWhen } from "./events.ts";
import { gradeRead, text } from "./shapes.ts";
import { rowsIn, type TimeState } from "./state.ts";
import { ATTESTATION, DATED_FACT, IN_TEXT, RELATION } from "./tables.ts";

/** The grade a record cannot yet tell: an end with no attestation the call may see that governs it. */
const UNDETERMINED: Grade = { scale: "capture", letter: null };

/** The grade of the attestation that governs among those of the event the call may see, or undetermined where none does. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function governingGrade(state: TimeState, ctx: CallContext, event: EventId, tx: Transaction | null): Grade {
  const seen = new Map(attestationsSeen(state, ctx, event, tx).map((row) => [text(row.id), row]));
  const { governing } = deriveWhen(datedInOrder(state, tx, event), new Set(seen.keys()));
  const row = governing === null ? undefined : seen.get(governing);
  return row === undefined ? UNDETERMINED : gradeRead(row.grade, row);
}

/** A relation by its id, as the contract's `EventRelation` and as the call may see its ends' grades; a relation not held is a defect. */
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
export function relationOf(state: TimeState, ctx: CallContext, tx: Transaction | null, id: string): EventRelation {
  const [row] = rowsIn(
    state,
    tx,
    sql`SELECT r.*, a.grade, i.in_text, f.author AS fact_author, f.method AS fact_method FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact LEFT JOIN ${IN_TEXT} i ON i.fact = a.dated_fact WHERE r.id = ${id}`,
  );
  if (row === undefined) throw new TypeError("time: a relation read back is not held");
  const from = text(row.from_event) as EventId;
  const to = text(row.to_event) as EventId;
  const fromGrade = governingGrade(state, ctx, from, tx);
  const toGrade = governingGrade(state, ctx, to, tx);
  const ends: EndGrades = { from: fromGrade, to: toGrade, weaker: weakerGrade(fromGrade, toGrade) };
  return {
    id: text(row.id) as RelationshipId,
    kind: text(row.kind) as EventRelationKind,
    from,
    to,
    assertion: gradeRead(row.grade, row),
    ends,
    attestation: text(row.attestation) as AttestationId,
  };
}
