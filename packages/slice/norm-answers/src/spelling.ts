// One spelling of each thing that is compared: an act with a norm, an event, an office. Two things are one here, or
// nowhere.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import { type EventId, eventOf, eventWithdrawn } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { onceHeld } from "./once.ts";
import type { State } from "./state.ts";
import { PAIR } from "./tables.ts";
import { orNullText } from "./values.ts";

/** An event is the one its owner reads for the id today, since events are merged, or read before it was withdrawn; an id it
 *  doesn't read is itself. It is asked for what is so, never for what a call may see. */
export function eventNow(state: State, event: string): EventId {
  return onceHeld(state, `event ${event}`, () => {
    const { time, whole } = state.given;
    const read = eventOf(time, whole(), event);
    return read.ok ? read.value.id : (eventWithdrawn(time, whole(), event)[0]?.event ?? (event as EventId));
  });
}
/** An office is the one the record reads in a corrected one's place. */
export const officeNow = (state: State, office: string): EntityId =>
  officeReadAs(state.given.organisations, office as EntityId);

/** An act and a norm as they are read today, with `pairs`, the spelling of each that something may be held under. */
export type Pair = C.ActAndNormRead & { readonly pair: string };
export const pairKey = ({ project, event, office, norm, portion }: C.ActAndNorm): string =>
  canonicalJson([project, event, office, norm, portion]);
export function pairNow(state: State, of: C.ActAndNorm): Pair {
  const read = { ...of, event: eventNow(state, of.event), office: officeNow(state, of.office) };
  return { ...read, norm: of.norm as NormId, pair: pairKey(read) } as Pair;
}
const pairIn = (row: Readonly<Record<string, unknown>>): Pair =>
  ({
    pair: String(row.pair),
    project: String(row.project),
    event: String(row.event),
    office: String(row.office),
    norm: String(row.norm),
    portion: orNullText(row.portion),
  }) as Pair;
export const pairNamed = (state: State, pair: string): Pair | null => {
  const row = state.row(sql`SELECT * FROM ${PAIR} WHERE pair = ${pair}`);
  return row === null ? null : pairIn(row);
};
/** Every pair held in a project for the act, whichever norm, portion or office, those of an event merged into it too. */
export const pairsOfAct = (state: State, project: string, event: string): readonly Pair[] =>
  state
    .rows(sql`SELECT * FROM ${PAIR} WHERE project = ${project} ORDER BY n`)
    .map(pairIn)
    .filter((one) => eventNow(state, one.event) === event);
/** The spellings under which something is held for a pair: its own, and those of events and offices read as its own
 *  since. What was laid for either counts for the one. */
export const spellingsOf = (state: State, of: Pair): readonly string[] =>
  onceHeld(state, `spellings ${of.pair}`, () => spelled(state, of));
const spelled = (state: State, { pair, project, event, office, norm, portion }: Pair): readonly string[] => [
  ...new Set([
    pair,
    ...state
      .rows(sql`SELECT * FROM ${PAIR} WHERE project = ${project} AND norm = ${norm} ORDER BY n`)
      .map(pairIn)
      .filter(
        (one) =>
          one.portion === portion && eventNow(state, one.event) === event && officeNow(state, one.office) === office,
      )
      .map((one) => one.pair),
  ]),
];
