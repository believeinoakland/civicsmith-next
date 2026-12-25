// The engines whose measuring a team turned on: since when each is owed a measurement, worked out as it is asked, and
// the consumer that finds those whose time has come.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { liveRow } from "./calibrations.ts";
import { PROBE_CADENCE_DAYS } from "./declare.ts";
import { done, keep, runIn, type State } from "./state.ts";
import { CALIBRATION, MEASURED, SIGNAL } from "./tables.ts";
import { DAY } from "./trying.ts";
import { after, must } from "./values.ts";

const earlier = (one: Instant, other: Instant): Instant => (other < one ? other : one);
const later = (one: Instant, other: Instant): Instant => (other > one ? other : one);

/** When a version came to have no live calibration: as another version's took the place of its last, `null` for one never
 *  measured. */
function overtaken(state: State, engine: string, version: string): Instant | null {
  const [row] = state.rows(
    sql`SELECT n.recorded FROM ${CALIBRATION} c JOIN ${CALIBRATION} n ON n.supersedes = c.calibration WHERE c.engine = ${engine} AND c.version = ${version} ORDER BY c.write_order DESC LIMIT 1`,
  );
  return row === undefined ? null : (String(row.recorded) as Instant);
}

/** How an engine stands whose measuring is on. What is owed is owed since no instant before the act that turned it on,
 *  and a signal calls for no measurement before it was given itself. */
// canon:cpp0gx — An engine never probed is due at once; otherwise a probe is due within a fixed interval of the last
// canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
function shown(state: State, row: Row): C.CalibratedEngine {
  const [engine, version, since] = [String(row.engine), String(row.version), String(row.since) as Instant];
  const signals = state
    .rows(sql`SELECT source, at, probe_by FROM ${SIGNAL} WHERE engine = ${engine} ORDER BY n`)
    .map((one) => ({ source: String(one.source), at: one.at as Instant, probeBy: one.probe_by as Instant }));
  const live = liveRow(state, engine, version);
  const byCadence =
    live === null
      ? (overtaken(state, engine, version) ?? since)
      : after(String(live.at) as Instant, PROBE_CADENCE_DAYS * DAY);
  const due = signals.reduce((first, { at, probeBy }) => earlier(first, later(probeBy, at)), byCadence);
  const nextDue = later(due, since);
  const owedSince = nextDue <= state.now() ? nextDue : null;
  return { engine, version, probe: String(row.probe), owedSince, nextDue, signals };
}
/** The engines whose measuring is on, or the one named, where it is. */
export const enginesMeasured = (state: State, engine: string | null): readonly C.CalibratedEngine[] =>
  state
    .rows(sql`SELECT * FROM ${MEASURED} WHERE ${engine} IS NULL OR engine = ${engine} ORDER BY engine`)
    .map((row) => shown(state, row));

/** Turns an engine's measuring on for a version, by a probe. One that is on for that version already is owed since as
 *  long as before. */
export const turnOn = (state: State, tx: Transaction, engine: string, version: string, probe: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${MEASURED} (engine, version, probe, since) VALUES (${engine}, ${version}, ${probe}, ${state.now()}) ON CONFLICT (engine) DO UPDATE SET since = CASE WHEN version = excluded.version THEN since ELSE excluded.since END, version = excluded.version, probe = excluded.probe`,
  );

const FOUND = "engines owed";
/** Finds the engines whose measurement fell due since it last looked. It measures nothing and writes no measurement: that
 *  one is owed is told of the engine from that instant on, by whoever reads it. Until a team turns the measuring of an
 *  engine on, it wants no wake. */
// canon:153d8a — The recalibration consumer never manufactures a measurement
// canon:aqe6nw — What a consumer costs a team
export function calibrationConsumer(state: State): ConsumerSpec {
  const unfound = (): readonly Instant[] => {
    const found = state.kept(FOUND) ?? "";
    return enginesMeasured(state, null).flatMap(({ nextDue }) => (nextDue > found ? [nextDue] : []));
  };
  // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
  const wake = (): Instant | null =>
    unfound().reduce<Instant | null>((first, due) => (first === null ? due : earlier(first, due)), null);
  return {
    name: "text-calibration",
    phase: must(parsePhase(4), "the phase"),
    wake,
    due: wake,
    // Each run finds all that is owed by then, so that the next wake is always a later one.
    holdsItself: true,
    async run(ctx) {
      const now = state.now();
      const hasFound = unfound().some((due) => due <= now);
      state.transact(ctx, (tx) => {
        keep(tx, FOUND, now);
        return done;
      });
      return { endedRows: hasFound };
    },
  };
}
