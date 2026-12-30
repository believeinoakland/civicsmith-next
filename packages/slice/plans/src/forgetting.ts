// Removing for good an AI's words beside the options adopted from them, once something that their run had read went; and what
// so went though a hold stood.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { despiteHoldWithWords, forgetsWords } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import { type FreeWords, type Uptake, withoutFreeWords } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { PROPOSED } from "./options.ts";
import type { OriginHeld } from "./rows.ts";
import { runIn, State } from "./state.ts";
import { ACT, OPTION, WORDS } from "./tables.ts";

/** How one that a member changed was taken up, as `kernel/work` judges it: its words are gone wherever they didn't leave
 *  them as they were. */
const changed = (
  { whole, beside }: FreeWords,
  proposed: JsonValue,
  uptake: "edited" | "own_words",
  left: readonly string[],
): Uptake<JsonValue> => ({
  uptake,
  content: withoutFreeWords(
    { whole: [], beside: [...whole, ...beside].filter((place) => !left.includes(place)) },
    proposed,
  ),
});

/** By an option's origin alone, which travels with a copy, and not by what the package above holds of the proposal. What a
 *  member took as proposed is all theirs. One left alone, the option's own words expunged while a hold kept it, goes whole. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetsProposed: typeof C.forgetsProposed = (plans, free) =>
  forgetsWords({
    store: State.of(plans).given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const { origin: told, beside, ...row } of runIn(
        tx,
        sql`SELECT w.*, o.origin, EXISTS (SELECT 1 FROM ${WORDS} x WHERE x.act = o.act AND x.slot <> ${PROPOSED}) AS beside FROM ${OPTION} o JOIN ${ACT} a ON a.act = o.act JOIN ${WORDS} w ON w.act = o.act AND w.slot = ${PROPOSED} WHERE json_extract(o.origin, '$.machine') = 1 AND json_extract(o.origin, '$.run') = ${by} AND coalesce(json_extract(o.origin, '$.at'), a.at) >= ${from}`,
      )) {
        const origin = JSON.parse(String(told)) as OriginHeld;
        if (origin.from === "member" || origin.uptake === "as_proposed") continue;
        const held = JSON.parse(String(row.words)) as JsonValue;
        const left =
          Number(beside) === 0
            ? null
            : withoutFreeWords(free, held, changed(free, held, origin.uptake, origin.left ?? []));
        const key = { act: String(row.act), slot: PROPOSED };
        if (left === null) rows.take(WORDS, key);
        else if (left !== held) rows.put(WORDS, key, row, { words: JSON.stringify(left) });
      }
    },
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const proposedWordsExpungedUnderHold: typeof C.proposedWordsExpungedUnderHold = (plans, after, limit) =>
  despiteHoldWithWords(State.of(plans).given.store, PACKAGE_NAME, [], [WORDS], after, limit);
