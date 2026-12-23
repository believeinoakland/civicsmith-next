// What of organisations rests on documents that are about to be limited to some projects. A line, an identity claim and
// a person fact are each seen only with every document and event they name, so one that names nothing else goes with
// the documents. A member's declared tie names none.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  documentOutside,
  type KeptOnDocuments,
  type LimitAsked,
  type OutsideReader,
  outsideTogether,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { factsConcerning, factsOutside } from "@civicsmith/substrate-money";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { ClaimBasis, Organisations } from "../contract.ts";
import { IDENTITY_CLAIM_ID, LINE_ID, PERSON_FACT_ID } from "./declare.ts";
import { json, text } from "./shapes.ts";
import { OrgState } from "./state.ts";
import { IDENTITY_CLAIM, LINE, LINE_WITHDRAWAL, PERSON_FACTS } from "./tables.ts";

const listed = (ids: Iterable<string>): string => JSON.stringify([...ids]);

/** The two lines an identity claim is corroborated by, or none. */
function linesOf(claim: Row): readonly string[] {
  const basis = json<ClaimBasis>(claim.basis);
  return "corroborated" in basis ? [basis.corroborated.fact.a, basis.corroborated.fact.b] : [];
}

/** What each line rests on stands as: of one its document alone states, that document, whatever dates it; of any other,
 *  its basis and the events that bound it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function linesBy(state: OrgState, asked: LimitAsked, document: (bundle: Id<string>) => StandsOutside) {
  const event = eventsOutside(state.time, asked);
  return (row: Row): readonly StandsOutside[] => {
    const basis = row.document === null ? "apart" : document(text(row.document) as Id<string>);
    if (basis === "goes") return ["goes"];
    const bounds = [row.from_event, row.to_event].filter((one) => one !== null);
    return [basis, ...bounds.map((one) => event(text(one) as Id<string>))];
  };
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const linesOutside =
  (organisations: Organisations): OutsideReader =>
  (asked) => {
    const state = OrgState.of(organisations);
    const document = documentOutside(state.record, asked);
    const lineOn = linesBy(state, asked, document);
    const line = (id: string): StandsOutside => {
      const [row] = state.rows(sql`SELECT document, from_event, to_event FROM ${LINE} WHERE id = ${id}`);
      return row === undefined ? "apart" : outsideTogether(lineOn(row));
    };
    const claim = (id: string): StandsOutside => {
      const [row] = state.rows(sql`SELECT basis, documents FROM ${IDENTITY_CLAIM} WHERE id = ${id}`);
      if (row === undefined) return "apart";
      const on = json<readonly Id<string>[]>(row.documents).map(document);
      return outsideTogether([...on, ...linesOf(row).map(line)]);
    };
    const personFact = (id: string): StandsOutside => {
      const [row] = PERSON_FACTS.flatMap((table) => state.rows(sql`SELECT document FROM ${table} WHERE id = ${id}`));
      return row === undefined ? "apart" : document(text(row.document) as Id<string>);
    };
    return (id) => {
      if (parseId(LINE_ID, id).ok) return line(id);
      if (parseId(IDENTITY_CLAIM_ID, id).ok) return claim(id);
      return parseId(PERSON_FACT_ID, id).ok ? personFact(id) : "apart";
    };
  };

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const linesResting =
  (organisations: Organisations, whole: () => CallContext): RestingReader =>
  (documents, within, projects) => {
    const state = OrgState.of(organisations);
    const asked = { documents, within, projects };
    const document = documentOutside(state.record, asked);
    const lineOn = linesBy(state, asked, document);
    const kept: KeptOnDocuments[] = [];
    /** Keeps what rests on others: once withdrawn, it is somebody's only where it is still cited. */
    const keep = (id: unknown, on: readonly StandsOutside[], isWithdrawn: boolean): StandsOutside => {
      const stands = outsideTogether(on);
      kept.push({ id: text(id) as Id<string>, on: isWithdrawn ? (stands === "goes" ? ["goes"] : []) : on });
      return stands;
    };

    const going: Id<string>[] = [];
    for (const row of state.rows(
      sql`SELECT l.id, l.document, l.from_event, l.to_event, w.line AS withdrawn FROM ${LINE} l LEFT JOIN ${LINE_WITHDRAWAL} w ON w.line = l.id WHERE l.document IN (SELECT value FROM json_each(${listed(documents)})) OR l.from_event IS NOT NULL OR l.to_event IS NOT NULL`,
    ))
      if (keep(row.id, lineOn(row), row.withdrawn !== null) === "goes") going.push(text(row.id) as Id<string>);

    const isGoing = new Set<string>(going);
    for (const row of state.rows(sql`SELECT id, basis, documents, withdrawn_at FROM ${IDENTITY_CLAIM}`)) {
      const on = json<readonly Id<string>[]>(row.documents).map(document);
      keep(
        row.id,
        [
          ...on,
          ...linesOf(row)
            .filter((one) => isGoing.has(one))
            .map(() => "goes" as const),
        ],
        row.withdrawn_at !== null,
      );
    }
    for (const table of PERSON_FACTS)
      for (const row of state.rows(
        sql`SELECT id FROM ${table} WHERE document IN (SELECT value FROM json_each(${listed(documents)}))`,
      ))
        kept.push({ id: text(row.id) as Id<string>, on: ["goes"] });

    const fact = factsOutside(state.money, whole, asked);
    for (const id of factsConcerning(state.money, going)) {
      const stands = fact(id);
      if (stands === null) return null;
      if (stands !== "goes") kept.push({ id, on: [stands, "goes"] });
    }
    return restingOutside(state.record, asked, kept);
  };
