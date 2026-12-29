// What here rests on documents about to be limited to some projects, by no edge of the record, and how a line would then
// stand. A line is seen only with everything it names, so it goes with the first of them to go; what it names besides is
// left behind.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  documentOutside,
  goneOutside,
  type KeptOnDocuments,
  type LimitAsked,
  type OutsideReader,
  outsideTogether,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import { factsConcerning, factsOutside } from "@civicsmith/substrate-money";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { Organisations } from "../contract.ts";
import { lineRow, lineStands, seenBy } from "./lines.ts";
import { text } from "./shapes.ts";
import { OrgState, type Standing } from "./state.ts";
import { LINE, LINE_WITHDRAWAL } from "./tables.ts";

/** Something still seen outside the projects, part of which goes with the documents. */
const LEFT_BEHIND: readonly StandsOutside[] = ["apart", "goes"];

const listed = (ids: Iterable<string>): string => canonicalJson([...new Set(ids)] as JsonValue);

/** How what each thing here is seen by stands, once the documents asked are limited. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
class Outside {
  readonly document: (bundle: Id<string>) => StandsOutside;
  readonly event: (event: Id<string>) => StandsOutside;
  readonly #gone: (went: readonly string[]) => StandsOutside;
  readonly #stands: Standing;

  constructor(state: OrgState, asked: LimitAsked) {
    this.document = documentOutside(state.record, asked);
    this.#gone = goneOutside(state.record, asked);
    this.event = eventsOutside(state.time, asked);
    this.#stands = state.standing();
  }

  /** A line: the document its passage lies in, and each event that bounds it; once what it was read from stands no
   *  more, as `goneOutside` says too, `hidden` settling it. */
  line(row: Row): readonly StandsOutside[] {
    const { documents, events } = seenBy(row);
    const gone = lineStands(row, this.#stands) ? "apart" : this.#gone([text(row.document)]);
    if (gone === "hidden") return [gone];
    return [...documents.map(this.document), ...events.map(this.event)];
  }
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function linesOutside(organisations: Organisations): OutsideReader {
  const state = OrgState.of(organisations);
  return (asked) => {
    const outside = new Outside(state.serve(), asked);
    return (id) => {
      const line = lineRow(state, id);
      return outsideTogether(line === null ? [] : outside.line(line));
    };
  };
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function linesResting(organisations: Organisations, whole: () => CallContext): RestingReader {
  const state = OrgState.of(organisations);
  return (documents, within, projects) => {
    state.serve();
    const asked = { documents, within, projects };
    const outside = new Outside(state, asked);
    const kept: KeptOnDocuments[] = [];
    /** Keeps a thing that goes; one withdrawn is no longer left behind, and only what cites it still rests on it. */
    const keep = (row: Row, standing: boolean, on: readonly StandsOutside[]): boolean => {
      if (!on.includes("goes") || on.includes("hidden")) return false;
      kept.push({ id: text(row.id) as Id<string>, on: standing ? on : ["goes"] });
      return true;
    };
    const events = state
      .rows(sql`SELECT from_event AS event FROM ${LINE} UNION SELECT to_event FROM ${LINE}`)
      .filter((row) => row.event !== null)
      .map((row) => text(row.event))
      .filter((event) => outside.event(event as Id<string>) === "goes");
    const [limited, going] = [listed(documents), listed(events)];
    const lines = state
      .rows(
        sql`SELECT l.*, w.line AS ended FROM ${LINE} l LEFT JOIN ${LINE_WITHDRAWAL} w ON w.line = l.id WHERE l.document IN (SELECT value FROM json_each(${limited})) OR l.from_event IN (SELECT value FROM json_each(${going})) OR l.to_event IN (SELECT value FROM json_each(${going}))`,
      )
      .filter((row) => keep(row, row.ended === null, outside.line(row)) && row.ended === null);
    const fact = factsOutside(state.money, whole, asked);
    const concerning = factsConcerning(
      state.money,
      lines.map((row) => text(row.id) as Id<string>),
    ).map((id) => ({ id, stands: fact(id) }));
    // canon:8ghvb1 — Undetermined is a first-class answer
    if (concerning.some(({ stands }) => stands === null)) return null;
    for (const { id, stands } of concerning)
      if (stands === "apart" || stands === "loses") kept.push({ id, on: LEFT_BEHIND });
    return restingOutside(state.record, asked, kept);
  };
}
