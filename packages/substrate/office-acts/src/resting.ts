// What of this package rests on documents that are about to be limited to some projects: of an act that somebody outside
// them still sees, what was read in one of the documents reads otherwise to them from then on.
import type { Id } from "@civicsmith/kernel-grammar";
import {
  type KeptOnDocuments,
  type OutsideReader,
  type RestingReader,
  restingOutside,
} from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { OfficeActs } from "../contract.ts";
import { canonical, text, textOrNull } from "./shapes.ts";
import { ActsState } from "./state.ts";
import { SAID } from "./tables.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const officeActsResting =
  (acts: OfficeActs, duties: OutsideReader): RestingReader =>
  (documents, within, projects) => {
    const state = ActsState.of(acts).serve();
    const { record, time } = state.given;
    const asked = { documents, within, projects };
    const event = eventsOutside(time, asked);
    const duty = duties(asked);
    const kept = new Map<string, KeptOnDocuments>();
    for (const row of state.rows(
      sql`SELECT DISTINCT event, obligation, document, at FROM ${SAID} WHERE says IS NOT NULL AND withdrawn_at IS NULL AND document IN (SELECT value FROM json_each(${canonical(documents)}))`,
    )) {
      if (!state.stands(text(row.document), text(row.at) as Parameters<ActsState["stands"]>[1])) continue;
      const obligation = textOrNull(row.obligation);
      const on = [
        ...(row.event === null ? [] : [event(text(row.event) as Id<string>)]),
        ...(obligation === null ? [] : [duty(obligation as Id<string>)]),
      ];
      const told = on.filter((one) => one !== null);
      if (told.length < on.length) return null;
      // An act that nobody outside sees, or that goes from them with the documents, leaves nothing to read otherwise.
      if (told.includes("hidden") || told.includes("goes")) continue;
      const id = (obligation ?? text(row.event)) as Id<string>;
      kept.set(id, { id, on: ["apart", "goes"] });
    }
    return restingOutside(record, asked, [...kept.values()]);
  };
