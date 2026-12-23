// What of time rests on documents that are about to be limited to some projects, and what time keeps that goes with
// them. An event is seen by any one of its attestations, so it stays with whoever sees another; everything else here is
// seen only with all it rests on.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import {
  documentOutside,
  type KeptOnDocuments,
  type LimitAsked,
  outsideTogether,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { EventId, Time } from "../contract.ts";
import { PARTICIPANT_ID } from "./declare.ts";
import { standing } from "./events.ts";
import { json, text } from "./shapes.ts";
import { TimeState } from "./state.ts";
import {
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

const listed = (ids: Iterable<string>): string => JSON.stringify([...ids]);

/** How attestations and events stand, each worked out once. */
class Outside {
  readonly #state: TimeState;
  readonly #document: (bundle: Id<string>) => StandsOutside;
  readonly #events = new Map<string, StandsOutside>();

  constructor(state: TimeState, asked: LimitAsked) {
    this.#state = state;
    this.#document = documentOutside(state.record, asked);
  }

  /** How an attestation stands: a source's row or a testimony is seen by all; one whose dated fact is gone, by none. */
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  #stands(row: Row): StandsOutside {
    if (row.form !== "dated_fact") return "apart";
    if (row.fact_document === null) return "hidden";
    const passage = row.passage === null ? [] : [json<CitedPassage>(row.passage).document];
    return outsideTogether([text(row.fact_document), ...passage].map((one) => this.#document(one as Id<string>)));
  }

  attestation(id: unknown): StandsOutside {
    const [row] = this.#state.rows(
      sql`SELECT a.form, a.passage, f.document AS fact_document FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.id = ${text(id)}`,
    );
    return row === undefined ? "apart" : this.#stands(row);
  }

  /** How a participant stands: by the attestation stating it, and by its event, whose own losses are not its. */
  participant(id: string): StandsOutside {
    const [row] = this.#state.rows(sql`SELECT event, attestation FROM ${PARTICIPANT} WHERE id = ${id}`);
    if (row === undefined) return "apart";
    const event = this.event(text(row.event));
    return outsideTogether([event === "loses" ? "apart" : event, this.attestation(row.attestation)]);
  }

  /** How an event stands: by its attestations, and by each that states its status or where, who took part, what it
   *  concerns or what it is within, which a split may have left with another event. */
  event(given: string): StandsOutside {
    const id = standing(this.#state, given);
    if (id === null) return "apart";
    const known = this.#events.get(id);
    if (known !== undefined) return known;
    const on = this.#state
      .rows(
        sql`SELECT a.form, a.passage, f.document AS fact_document FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.event = ${id}`,
      )
      .map((row) => this.#stands(row));
    const parts = this.#state
      .rows(
        sql`SELECT attestation FROM ${STATED} WHERE event = ${id} UNION SELECT attestation FROM ${PARTICIPANT} WHERE event = ${id} AND replaced_by IS NULL UNION SELECT attestation FROM ${CONCERN} WHERE event = ${id} UNION SELECT within_by FROM ${EVENT} WHERE id = ${id}`,
      )
      .filter((row) => row.attestation !== null)
      .map((row) => this.attestation(row.attestation));
    const isSeen = on.includes("apart");
    const isTouched = on.includes("goes") || (isSeen && parts.includes("goes"));
    const stands = isTouched ? (isSeen ? "loses" : "goes") : isSeen ? "apart" : "hidden";
    this.#events.set(id, stands);
    return stands;
  }
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function eventsOutside(time: Time, asked: LimitAsked): (event: Id<string>) => StandsOutside {
  const outside = new Outside(TimeState.of(time), asked);
  return (id) => (parseId(PARTICIPANT_ID, id).ok ? outside.participant(id) : outside.event(id));
}

/** The attestations that rest on one of the documents. */
const attestationsOn = (state: TimeState, documents: readonly string[]): readonly Row[] =>
  state.rows(
    sql`SELECT a.id, a.event FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE f.document IN (SELECT value FROM json_each(${listed(documents)})) OR json_extract(a.passage, '$.document') IN (SELECT value FROM json_each(${listed(documents)}))`,
  );

/** The events an attestation given states something of. */
const statedBy = (state: TimeState, attestations: readonly Row[]): ReadonlySet<EventId> => {
  const ids = listed(attestations.map((row) => text(row.id)));
  const named = state.rows(
    sql`SELECT event FROM ${STATED} WHERE attestation IN (SELECT value FROM json_each(${ids})) UNION SELECT event FROM ${PARTICIPANT} WHERE replaced_by IS NULL AND attestation IN (SELECT value FROM json_each(${ids})) UNION SELECT event FROM ${CONCERN} WHERE attestation IN (SELECT value FROM json_each(${ids})) UNION SELECT id FROM ${EVENT} WHERE within_by IN (SELECT value FROM json_each(${ids}))`,
  );
  const found = [...attestations, ...named].flatMap((row) => {
    const id = row.event === null ? null : standing(state, row.event);
    return id === null ? [] : [id];
  });
  return new Set(found);
};

/** Every id an event answers to: its own, and those of the events merged into it. */
const idsOf = (state: TimeState, event: EventId): readonly Id<string>[] =>
  state
    .rows(
      sql`WITH RECURSIVE known (id) AS (SELECT ${event} UNION SELECT e.id FROM known k JOIN ${EVENT} e ON e.absorbed_into = k.id) SELECT id FROM known`,
    )
    .map((row) => text(row.id) as Id<string>);

/** What members put to use here of the documents, or of events that go with them: placed in a stage, cited as why one
 *  was skipped, or given as the basis of a definition. Each is told by the entity followed, or by the definition. */
const usesOf = (state: TimeState, documents: readonly string[], going: ReadonlySet<string>): readonly string[] =>
  state
    .rows(
      sql`SELECT entity AS used FROM ${PLACEMENT} WHERE item IN (SELECT value FROM json_each(${listed([...documents, ...going])})) UNION SELECT entity FROM ${DISCHARGE} WHERE json_extract(document, '$.document') IN (SELECT value FROM json_each(${listed(documents)})) UNION SELECT progression FROM ${DEFINITION} WHERE json_extract(basis, '$.cites.document') IN (SELECT value FROM json_each(${listed(documents)}))`,
    )
    .map((row) => text(row.used));

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const eventsResting =
  (time: Time): RestingReader =>
  (documents, within, projects) => {
    const state = TimeState.of(time);
    const asked = { documents, within, projects };
    const outside = new Outside(state, asked);
    const on = attestationsOn(state, documents);
    const kept: KeptOnDocuments[] = [];
    const going = new Set<string>();
    for (const event of statedBy(state, on)) {
      const stands = outside.event(event);
      for (const id of idsOf(state, event)) {
        kept.push({ id, on: [stands] });
        if (stands === "goes") going.add(id);
      }
    }
    const attested = listed(on.map((row) => text(row.id)));
    const gone = listed(going);
    for (const row of state.rows(
      sql`SELECT id FROM ${PARTICIPANT} WHERE attestation IN (SELECT value FROM json_each(${attested}))`,
    ))
      kept.push({ id: text(row.id) as Id<string>, on: ["goes"] });
    for (const row of state.rows(
      sql`SELECT id, from_event, to_event, attestation FROM ${RELATION} WHERE withdrawn_at IS NULL AND (from_event IN (SELECT value FROM json_each(${gone})) OR to_event IN (SELECT value FROM json_each(${gone})))`,
    )) {
      // One the documents alone state goes with them, whatever it joins.
      const stated = outside.attestation(row.attestation);
      const ends = [row.from_event, row.to_event].map((end) => outside.event(text(end)));
      kept.push({ id: text(row.id) as Id<string>, on: stated === "goes" ? ["goes"] : [stated, ...ends] });
    }
    for (const row of state.rows(
      sql`SELECT id FROM ${EVENT} WHERE absorbed_into IS NULL AND within IN (SELECT value FROM json_each(${gone})) UNION SELECT event FROM ${CONCERN} WHERE target IN (SELECT value FROM json_each(${gone}))`,
    )) {
      const event = standing(state, row.id);
      if (event !== null && !going.has(event)) kept.push({ id: event, on: [outside.event(event), "goes"] });
    }
    for (const used of usesOf(state, documents, going)) kept.push({ id: used as Id<string>, on: ["goes", "apart"] });
    return restingOutside(state.record, asked, kept);
  };
