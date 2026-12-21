// A relation between events as read: its kind and ends, the grade of the attestation it rests on, and its ends'
// governing attestations' grades, the two parts never combined.
import { type EndGrades, type Grade, type RelationshipId, weakerGrade } from "@civicsmith/kernel-dimension";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { AttestationId, EventId, EventRelation, EventRelationKind } from "../contract.ts";
import { deriveWhen } from "./events.ts";
import { json, text } from "./shapes.ts";
import { rowsIn, type TimeState } from "./state.ts";
import { ATTESTATION, RELATION } from "./tables.ts";

/** The grade a record cannot yet tell: an end with no governing attestation. */
const UNDETERMINED: Grade = { scale: "capture", letter: null };

/** The grade of an event's governing attestation, or undetermined where none governs. */
export function governingGrade(state: TimeState, tx: Transaction | null, event: EventId): Grade {
  const governing = deriveWhen(state, tx, event).governing;
  if (governing === null) return UNDETERMINED;
  const [row] = rowsIn(state, tx, sql`SELECT grade FROM ${ATTESTATION} WHERE id = ${governing}`);
  return row === undefined ? UNDETERMINED : json<Grade>(row.grade);
}

/** A relation by its id, as the contract's `EventRelation`; a relation not held is a defect. */
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
export function relationOf(state: TimeState, tx: Transaction | null, id: string): EventRelation {
  const [row] = rowsIn(
    state,
    tx,
    sql`SELECT r.*, a.grade FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation WHERE r.id = ${id}`,
  );
  if (row === undefined) throw new TypeError("time: a relation read back is not held");
  const from = text(row.from_event) as EventId;
  const to = text(row.to_event) as EventId;
  const fromGrade = governingGrade(state, tx, from);
  const toGrade = governingGrade(state, tx, to);
  const ends: EndGrades = { from: fromGrade, to: toGrade, weaker: weakerGrade(fromGrade, toGrade) };
  return {
    id: text(row.id) as RelationshipId,
    kind: text(row.kind) as EventRelationKind,
    from,
    to,
    assertion: json<Grade>(row.grade),
    ends,
    attestation: text(row.attestation) as AttestationId,
  };
}
