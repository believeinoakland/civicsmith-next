// What calendar holds that rests on documents about to be limited to some projects, by no edge of the record.
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import {
  type KeptOnDocuments,
  type LimitAsked,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { Calendar } from "../contract.ts";
import { json, text } from "./shapes.ts";
import { CalendarState } from "./state.ts";
import { DEFINITION, DISCHARGE, PLACEMENT } from "./tables.ts";
import { eventIdOf } from "./time.ts";

/** Something still seen outside the projects, part of which goes with the documents. */
const LEFT_BEHIND: readonly StandsOutside[] = ["apart", "goes"];

/** What a member did for the whole team by naming one of the documents, or an event seen by them alone, told by the
 *  entity its instance follows, or the key of the progression. An excuse names a document, or a passage of one. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
function keptOn(state: CalendarState, asked: LimitAsked): readonly KeptOnDocuments[] {
  const outside = eventsOutside(state.time, asked);
  const going = state
    .rows(sql`SELECT DISTINCT item FROM ${PLACEMENT}`)
    .map((row) => text(row.item))
    .filter((item) => eventIdOf(item) !== null && outside(item as Id<string>) === "goes");
  const limited = canonicalJson([...new Set<string>(asked.documents)] as JsonValue);
  const named = canonicalJson(going);
  // A basis read in a file that its document has no more is shown to nobody.
  const based = state
    .rows(
      sql`SELECT progression AS id, json_extract(basis, '$.cites') AS cites, made_at FROM ${DEFINITION} WHERE json_extract(basis, '$.cites.document') IN (SELECT value FROM json_each(${limited})) ORDER BY progression, version`,
    )
    .filter((row) => state.stands(json<CitedPassage>(row.cites), text(row.made_at) as Instant));
  return state
    .rows(
      sql`SELECT entity AS id FROM ${PLACEMENT} WHERE item IN (SELECT value FROM json_each(${limited})) OR item IN (SELECT value FROM json_each(${named})) UNION SELECT entity FROM ${DISCHARGE} WHERE coalesce(json_extract(document, '$.document'), json_extract(document, '$')) IN (SELECT value FROM json_each(${limited}))`,
    )
    .concat(based)
    .map((row) => text(row.id) as Id<string>)
    .filter((id, at, ids) => ids.indexOf(id) === at)
    .map((id) => ({ id, on: LEFT_BEHIND }));
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function stagesResting(calendar: Calendar): RestingReader {
  const state = CalendarState.of(calendar);
  return (documents, within, projects) => {
    const asked = { documents, within, projects };
    return restingOutside(state.record, asked, keptOn(state.serve(), asked));
  };
}
