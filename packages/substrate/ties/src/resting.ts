// What of ties rests on documents that are about to be limited to some projects. A connection is seen only with both its
// ends and every document it cites. What a rule of the system joined says no more than its two documents show, so it goes
// with either; what a member asserted, attached, confirmed or placed is theirs, and is told.
import type { Id } from "@civicsmith/kernel-grammar";
import {
  type KeptOnDocuments,
  type OutsideReader,
  type RestingReader,
  restingOutside,
} from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { Ties } from "../contract.ts";
import { TiesState, text } from "./state.ts";
import { CONNECTION, FILE_JUDGMENT, PLACEMENT } from "./tables.ts";

/** The standing connections that are a member's own: asserted, attached to a declared relation, or inferred and, by
 *  their latest judgment, confirmed. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
const ofMembers = (state: TiesState): readonly Row[] =>
  state.rows(
    sql`SELECT c.id, c.kind, c.from_id, c.to_id, c.cites FROM ${CONNECTION} c WHERE c.withdrawn_at IS NULL AND (c.kind IN ('asserted_referential', 'asserted_temporal', 'step_source') OR (c.kind = 'file_member' AND (SELECT j.verdict FROM ${FILE_JUDGMENT} j WHERE j.connection = c.id ORDER BY j.n DESC LIMIT 1) = 'confirmed')) ORDER BY c.id`,
  );

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const connectionsResting =
  (ties: Ties, stands: OutsideReader): RestingReader =>
  (documents, within, projects) => {
    const state = TiesState.of(ties);
    const asked = { documents, within, projects };
    const how = stands(asked);
    const kept: KeptOnDocuments[] = [];
    for (const row of ofMembers(state)) {
      const cites = (JSON.parse(text(row.cites)) as readonly CitedPassage[]).map((one) => one.document as Id<string>);
      const on = [...[row.from_id, row.to_id].map((end) => text(end) as Id<string>), ...cites].map(how);
      if (on.includes("hidden")) continue;
      const told = on.filter((one) => one !== null);
      if (told.length < on.length) return null;
      // A member's word stands by itself, and a relation stands without the source attached to it.
      const isByItself = row.kind !== "file_member";
      kept.push({ id: text(row.id) as Id<string>, on: isByItself ? ["apart", ...told] : told });
    }
    for (const row of state.rows(
      sql`SELECT DISTINCT theme FROM ${PLACEMENT} WHERE standing = 'member' AND ended IS NULL AND document IN (SELECT value FROM json_each(${JSON.stringify(documents)})) ORDER BY theme`,
    ))
      kept.push({ id: text(row.theme) as Id<string>, on: ["goes", "apart"] });
    return restingOutside(state.record, asked, kept);
  };
