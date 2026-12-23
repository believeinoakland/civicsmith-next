// What of the norms rests on documents that are about to be limited to some projects. A norm is known by its citation,
// so it stays seen where its text goes, and everything recorded of it by a document is part of what a reader of it
// loses. A norm's record names a passage or an event by its whole id wherever it does, so its rows are read for those.
import type { Id } from "@civicsmith/kernel-grammar";
import {
  documentOutside,
  type KeptOnDocuments,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { Norms } from "../contract.ts";
import { text } from "./shapes.ts";
import { NormsState } from "./state.ts";
import {
  ADOPTION,
  DETAIL_NAMES,
  FORCE,
  IMPOSITION,
  KNOWN,
  NORM,
  OVERRIDE,
  PORTION,
  RELATION,
  WITHDRAWAL,
} from "./tables.ts";

/** An id as canonical JSON writes it where it stands as a whole value. */
const NAMED = /"([A-Z]+-[^"\\]+)"/g;

/** Every norm's own row, and each standing fact recorded of one, with the norm it is of and all of it that may name a
 *  passage or an event. */
const recorded = (state: NormsState): readonly Row[] =>
  [
    sql`SELECT n.id AS norm, n.held || n.text_versions || n.copy || n.period || coalesce(n.basis, '') || coalesce(n.undetermined, '') || n.detail || coalesce(d.names, '') AS says FROM ${NORM} n LEFT JOIN ${DETAIL_NAMES} d ON d.subject = n.id`,
    sql`SELECT norm, passage || requires AS says FROM ${PORTION} WHERE id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    sql`SELECT f.norm, f.cites || f.detail || coalesce(d.names, '') AS says FROM ${FORCE} f LEFT JOIN ${DETAIL_NAMES} d ON d.subject = f.id WHERE f.id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    sql`SELECT r.from_norm AS norm, r.cites || coalesce(r.effective, '') || r.detail || coalesce(d.names, '') AS says FROM ${RELATION} r LEFT JOIN ${DETAIL_NAMES} d ON d.subject = r.id WHERE r.id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    sql`SELECT by_norm AS norm, until || cites AS says FROM ${OVERRIDE} WHERE id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    sql`SELECT norm, '"' || act || '"' || cites || start || detail AS says FROM ${ADOPTION} WHERE id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    sql`SELECT norm, cites AS says FROM ${IMPOSITION} WHERE id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    sql`SELECT norm, through || source AS says FROM ${KNOWN} WHERE id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
  ].flatMap((statement) => state.rows(statement));

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const normsResting =
  (norms: Norms): RestingReader =>
  (documents, within, projects) => {
    const state = NormsState.of(norms);
    const asked = { documents, within, projects };
    const document = documentOutside(state.record, asked);
    const event = eventsOutside(state.given.time, asked);
    const known = new Map<string, StandsOutside>();
    const goes = (id: string): boolean => {
      let stands = known.get(id);
      if (stands === undefined) {
        stands = id.startsWith("EVT-")
          ? event(id as Id<string>)
          : documents.some((one) => one === id)
            ? "goes"
            : "apart";
        known.set(id, stands);
      }
      return stands === "goes";
    };
    const losing = new Set<string>();
    for (const row of recorded(state)) {
      const norm = text(row.norm);
      if (!losing.has(norm) && [...text(row.says).matchAll(NAMED)].some(([, id]) => goes(String(id)))) losing.add(norm);
    }
    const kept: readonly KeptOnDocuments[] = [...losing].map((id) => {
      const its = document(id as Id<string>);
      return { id: id as Id<string>, on: [its, "goes"] };
    });
    return restingOutside(state.record, asked, kept);
  };
