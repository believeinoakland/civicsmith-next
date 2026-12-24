// What here rests on documents about to be limited to some projects, by no edge of the record, and how an event or a
// participant would then stand. An event is seen through any one of its attestations, so it goes only where none is
// left; each attestation is seen only with every document it cites.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import {
  documentOutside,
  type KeptOnDocuments,
  type LimitAsked,
  outsideTogether,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { EventId, Time } from "../contract.ts";
import { standing } from "./events.ts";
import { json, text } from "./shapes.ts";
import { TimeState } from "./state.ts";
import {
  ALIAS,
  ATTESTATION,
  CONCERN,
  DATED_FACT,
  DEFINITION,
  DISCHARGE,
  EVENT,
  PARTICIPANT,
  PLACEMENT,
  RELATION,
  STATED,
} from "./tables.ts";

/** Something still seen outside the projects, part of which goes with the documents. */
const LEFT_BEHIND: readonly StandsOutside[] = ["apart", "goes"];

const listed = (ids: Iterable<string>): string => canonicalJson([...new Set(ids)] as JsonValue);

/** How time's own things stand once the documents asked are limited. */
class Outside {
  readonly #state: TimeState;
  readonly #document: (bundle: Id<string>) => StandsOutside;

  constructor(state: TimeState, asked: LimitAsked) {
    this.#state = state;
    this.#document = documentOutside(state.record, asked);
  }

  /** An attestation, by its form and what it cites. One whose document was purged is seen by nobody. */
  attestation(row: Row): StandsOutside {
    if (row.form !== "dated_fact") return "apart";
    if (row.fact_document === null) return "hidden";
    const cited = [text(row.fact_document)];
    if (row.passage !== null) cited.push(json<CitedPassage>(row.passage).document);
    return outsideTogether(cited.map((document) => this.#document(document as Id<string>)));
  }

  /** A standing event as its own attestations show it: `loses` where one goes and another keeps it seen. */
  seen(event: string): StandsOutside {
    const by = this.#state
      .rows(
        sql`SELECT a.form, a.passage, f.document AS fact_document FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.event = ${event}`,
      )
      .map((row) => this.attestation(row));
    if (by.length === 0) return "apart";
    if (by.includes("apart")) return by.includes("goes") ? "loses" : "apart";
    return by.includes("goes") ? "goes" : "hidden";
  }

  /** A standing event with everything held of it. What it concerns, its status and where, and the larger event it is
   *  within may each rest on an attestation that a split left on another event, or name an event that goes. */
  event(event: string): StandsOutside {
    const seen = this.seen(event);
    if (seen !== "apart") return seen;
    const parts = this.#state.rows(
      sql`SELECT p.names, a.form, a.passage, f.document AS fact_document FROM (SELECT attestation, target AS names FROM ${CONCERN} WHERE event = ${event} UNION ALL SELECT attestation, NULL FROM ${STATED} WHERE event = ${event} UNION ALL SELECT within_by, within FROM ${EVENT} WHERE id = ${event} AND within IS NOT NULL) p JOIN ${ATTESTATION} a ON a.id = p.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact`,
    );
    const lost = parts.some((part) => {
      const stated = this.attestation(part);
      if (stated !== "apart") return stated === "goes";
      const named = part.names === null ? null : standing(this.#state, part.names);
      return named !== null && this.seen(named) === "goes";
    });
    return lost ? "loses" : "apart";
  }
}

/** Every id a standing event answers to: its own, those of the events absorbed into it, and the old ids of its acts. */
function idsOf(state: TimeState, event: string): readonly string[] {
  return state
    .rows(
      sql`WITH RECURSIVE one (id) AS (SELECT ${event} UNION SELECT e.id FROM ${EVENT} e JOIN one ON e.absorbed_into = one.id) SELECT id FROM one UNION SELECT act FROM ${ALIAS} WHERE event = ${event}`,
    )
    .map((row) => text(row.id));
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function eventsOutside(time: Time, asked: LimitAsked): (event: Id<string>) => StandsOutside {
  const state = TimeState.of(time).serve();
  const outside = new Outside(state, asked);
  return (id) => {
    const [part] = state.rows(
      sql`SELECT a.form, a.passage, f.document AS fact_document FROM ${PARTICIPANT} p JOIN ${ATTESTATION} a ON a.id = p.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE p.id = ${id}`,
    );
    if (part !== undefined) return outside.attestation(part);
    const [act] = state.rows(sql`SELECT event FROM ${ALIAS} WHERE act = ${id}`);
    const event = standing(state, act?.event ?? id);
    return event === null ? "apart" : outside.event(event);
  };
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function eventsResting(time: Time): RestingReader {
  const state = TimeState.of(time);
  return (documents, within, projects) => {
    state.serve();
    const asked = { documents, within, projects };
    const outside = new Outside(state, asked);
    const limited = listed(documents);
    const touched = state.rows(
      sql`SELECT a.id, a.event FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE f.document IN (SELECT value FROM json_each(${limited})) OR json_extract(a.passage, '$.document') IN (SELECT value FROM json_each(${limited}))`,
    );
    const citing = listed(touched.map((row) => text(row.id)));
    // A relation's attestation is on no event.
    const attested = new Set(touched.filter((row) => row.event !== null).map((row) => text(row.event)));
    const gone = [...attested].filter((event) => outside.seen(event) === "goes");
    const goneIds = gone.flatMap((event) => idsOf(state, event));
    const going = listed(goneIds);
    const naming = state
      .rows(
        sql`SELECT event FROM ${CONCERN} WHERE attestation IN (SELECT value FROM json_each(${citing})) OR target IN (SELECT value FROM json_each(${going})) UNION SELECT event FROM ${STATED} WHERE attestation IN (SELECT value FROM json_each(${citing})) UNION SELECT id FROM ${EVENT} WHERE within_by IN (SELECT value FROM json_each(${citing})) OR within IN (SELECT value FROM json_each(${going}))`,
      )
      .map((row) => standing(state, row.event))
      .filter((event): event is EventId => event !== null);
    const kept: KeptOnDocuments[] = goneIds.map((id) => ({ id: id as Id<string>, on: ["goes"] }));
    for (const event of new Set([...attested, ...naming]))
      if (outside.event(event) === "loses") kept.push({ id: event as Id<string>, on: LEFT_BEHIND });
    for (const part of state.rows(
      sql`SELECT p.id, a.form, a.passage, f.document AS fact_document FROM ${PARTICIPANT} p JOIN ${ATTESTATION} a ON a.id = p.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE p.attestation IN (SELECT value FROM json_each(${citing}))`,
    ))
      kept.push({ id: text(part.id) as Id<string>, on: [outside.attestation(part)] });
    for (const relation of state.rows(
      sql`SELECT r.id, r.from_event, r.to_event, a.form, a.passage, f.document AS fact_document FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE r.withdrawn_at IS NULL AND (r.attestation IN (SELECT value FROM json_each(${citing})) OR r.from_event IN (SELECT value FROM json_each(${going})) OR r.to_event IN (SELECT value FROM json_each(${going})))`,
    )) {
      const stated = outside.attestation(relation);
      const ends = [relation.from_event, relation.to_event].map((end) => outside.seen(text(end)));
      if (stated !== "hidden") kept.push({ id: text(relation.id) as Id<string>, on: [stated, ...ends] });
    }
    // What a member did for the whole team by naming one of them, told by the entity its instance follows, or the key of
    // the progression. An excuse names a document, or a passage of one.
    for (const row of state.rows(
      sql`SELECT entity AS id FROM ${PLACEMENT} WHERE item IN (SELECT value FROM json_each(${limited})) OR item IN (SELECT value FROM json_each(${going})) UNION SELECT entity FROM ${DISCHARGE} WHERE coalesce(json_extract(document, '$.document'), json_extract(document, '$')) IN (SELECT value FROM json_each(${limited})) UNION SELECT progression FROM ${DEFINITION} WHERE json_extract(basis, '$.cites.document') IN (SELECT value FROM json_each(${limited}))`,
    ))
      kept.push({ id: text(row.id) as Id<string>, on: LEFT_BEHIND });
    return restingOutside(state.record, asked, kept);
  };
}
