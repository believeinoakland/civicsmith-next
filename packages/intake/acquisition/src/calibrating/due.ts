// When an engine whose measuring is on is to be measured next, and marking it as owed. Nothing here measures.
// canon:cpp0gx — An engine never probed is due at once; otherwise a probe is due within a fixed interval of the last
// canon:153d8a — The recalibration consumer never manufactures a measurement
import { compareInstants, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { runIn, type State } from "../state.ts";
import { ENGINE, SIGNAL } from "../tables.ts";
import { accept, DAY, PROBE_CADENCE_DAYS } from "../values.ts";
import { liveOf } from "./measured.ts";

export const inMilliseconds = (instant: Instant): Instant => instantAt(Date.parse(instant), "millisecond");
const later = (one: Instant, other: Instant): Instant => (compareInstants(one, other) < 0 ? other : one);

type Signalled = C.CalibratedEngine["signals"][number];
const signalsOpen = (state: State, engine: string): readonly Signalled[] =>
  state
    .rows(sql`SELECT source, at, probe_by FROM ${SIGNAL} WHERE engine = ${engine} AND answered_by IS NULL ORDER BY n`)
    .map((row) => ({
      source: String(row.source),
      at: String(row.at) as Instant,
      probeBy: String(row.probe_by) as Instant,
    }));
const engineRow = (state: State, engine: string): Row | null =>
  state.row(sql`SELECT * FROM ${ENGINE} WHERE engine = ${engine}`);
export const isMeasured = (state: State, engine: string): boolean => engineRow(state, engine) !== null;

/** When an engine is to be measured next, or since when it is owed where that is past; `null` where its measuring is off.
 *  Nothing is owed from before its measuring was turned on, nor by a signal from before that was given. */
// canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
export function dueOf(state: State, engine: string): Instant | null {
  const row = engineRow(state, engine);
  if (row === null) return null;
  const turnedOn = String(row.turned_on) as Instant;
  const live = liveOf(state, engine);
  if (live === null || live.version !== String(row.version)) return turnedOn;
  const byCadence = later(instantAt(Date.parse(live.at) + PROBE_CADENCE_DAYS * DAY, "millisecond"), turnedOn);
  const bySignals = signalsOpen(state, engine).map(({ at, probeBy }) =>
    later(later(inMilliseconds(probeBy), at), turnedOn),
  );
  return [byCadence, ...bySignals].reduce((least, one) => (compareInstants(one, least) < 0 ? one : least));
}

export function engineShown(state: State, engine: string): C.CalibratedEngine | null {
  const row = engineRow(state, engine);
  const due = dueOf(state, engine);
  if (row === null || due === null) return null;
  return {
    engine,
    version: String(row.version),
    probe: String(row.probe),
    owedSince: compareInstants(due, state.instant()) <= 0 ? due : null,
    nextDue: due,
    signals: signalsOpen(state, engine),
  };
}
/** The engines whose measuring is on. */
export const enginesShown = (state: State, engine: string | null): readonly C.CalibratedEngine[] =>
  state
    .rows(sql`SELECT engine FROM ${ENGINE} WHERE engine = coalesce(${engine}, engine) ORDER BY engine`)
    .flatMap((row) => engineShown(state, String(row.engine)) ?? []);

const unmarked = (state: State): readonly { readonly engine: string; readonly due: Instant }[] =>
  state.rows(sql`SELECT engine FROM ${ENGINE} WHERE owed_since IS NULL`).flatMap((row) => {
    const engine = String(row.engine);
    const due = dueOf(state, engine);
    return due === null ? [] : [{ engine, due }];
  });
export const nextOwed = (state: State): Instant | null =>
  unmarked(state).reduce<Instant | null>(
    (least, { due }) => (least === null || compareInstants(due, least) < 0 ? due : least),
    null,
  );
export const markOwed = (state: State): void => {
  state.transact(null, (tx) => {
    const now = state.instant();
    for (const { engine, due } of unmarked(state))
      if (compareInstants(due, now) <= 0)
        runIn(tx, sql`UPDATE ${ENGINE} SET owed_since = ${due} WHERE engine = ${engine}`);
    return accept(true);
  });
};
