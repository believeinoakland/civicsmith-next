// How faithful each engine was measured to be: measurements recorded and never made, one of them live, the engines
// whose measuring a team turned on, and the documents that rest on a measurement since found worse.
import type { CapLetter } from "@civicsmith/found-text-chain";
import type { InformationId } from "@civicsmith/intake-capture";
import { compareInstants, type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  Acquiring,
  AcquisitionPage,
  CalibratedEngine,
  Calibration,
  CalibrationId,
  Drift,
  RestsOnWorse,
} from "../contract.ts";
import type * as D from "./declare.ts";
import { CALIBRATION_ID } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { inUse, sees } from "./sight.ts";
import { AcquisitionState, runIn, yearOf } from "./state.ts";
import { CALIBRATION, ENGINE, RESTS, SIGNAL } from "./tables.ts";
import {
  at,
  DAY,
  FIELD_MAX,
  json,
  msOf,
  PROBE_CADENCE_DAYS,
  pageOf,
  position,
  readPosition,
  roomFor,
  said,
  textOrNull,
  written,
} from "./values.ts";

// ---- measurements ----

const calibrationOf = (row: Row): Calibration => ({
  calibration: String(row.calibration) as CalibrationId,
  engine: String(row.engine),
  version: String(row.version),
  at: String(row.at) as Instant,
  letter: textOrNull<CapLetter>(row.letter),
  probe: String(row.probe),
  inputs: json(row.inputs),
  scores: json(row.scores),
  figures: row.figures as Calibration["figures"],
  decision: String(row.decision),
  by: String(row.by) as Actor,
  recorded: String(row.recorded) as Instant,
  supersedes:
    row.supersedes === null
      ? null
      : { calibration: String(row.supersedes) as CalibrationId, drift: String(row.drift) as Drift },
  supersededBy: textOrNull<CalibrationId>(row.superseded_by),
});

/** An engine's live measurement, whatever its version. */
// canon:bjhded — An engine has one live calibration; a later one supersedes it and the earlier stays in the record
const live = (state: AcquisitionState, engine: string): Calibration | null => {
  const row = state.row(sql`SELECT * FROM ${CALIBRATION} WHERE engine = ${engine} AND superseded_by IS NULL`);
  return row === null ? null : calibrationOf(row);
};

// canon:23q1dy — Asking which calibration is live for an engine version answers that calibration or nothing, never the nearest
export function liveFor(state: AcquisitionState, engine: string, version: string): Calibration | null {
  const found = live(state, engine);
  return found?.version === version ? found : null;
}

export const liveCalibration = (acquiring: Acquiring, engine: string, version: string): Calibration | null =>
  liveFor(AcquisitionState.of(acquiring), engine, version);

/** How a measurement stands to the one before it: by the same probe alone, since two probes share no scale. */
// canon:cqntre — A calibration's letter is recorded by whoever measured it, never computed from its scores
function driftOf(now: { readonly letter: CapLetter | null; readonly probe: string }, before: Calibration): Drift {
  if (now.probe !== before.probe) return "incomparable";
  if (now.letter === before.letter) return "same";
  if (now.letter === null) return "worse";
  return before.letter === null || now.letter < before.letter ? "better" : "worse";
}

const LETTERS = ["A", "B", "C"];
const isEmpty = (value: unknown): boolean =>
  value === null ||
  (typeof value === "string" ? value.trim() === "" : typeof value === "object" && Object.keys(value).length === 0);

/** The first of the fields that is blank or too long, or `null`. */
const malformed = (fields: Readonly<Record<string, string>>): string | null =>
  Object.entries(fields).find(([, value]) => !said(value, FIELD_MAX))?.[0] ?? null;

type RecordArgs = D.ArgsOf<typeof D.recordCalibration>;

// canon:hgaf6r — A calibration names the engine and version, is dated, records who measured it, and carries its probe inputs and scores
// canon:hbnqn7 — Recording a calibration re-grades nothing, in either direction
export function recordCalibration(state: AcquisitionState, ctx: CallContext, given: RecordArgs) {
  if ("regrade" in given) return refuse("cannot_regrade");
  const { engine, version, probe, decision, inputs, scores, letter, figures } = given;
  const field =
    malformed({ engine, version, probe, decision }) ?? (isEmpty(inputs) ? "inputs" : isEmpty(scores) ? "scores" : null);
  if (field !== null) return refuse("measurement_malformed", { field });
  if (letter !== null && !LETTERS.includes(letter)) return refuse("letter_malformed");
  const read = parseInstant(given.at);
  if (!read.ok) return read;
  const before = live(state, engine);
  if (msOf(read.value) > state.now() || (before !== null && compareInstants(read.value, before.at) < 0))
    return refuse("measurement_misdated");
  const drift = before === null ? null : driftOf({ letter: letter as CapLetter | null, probe }, before);
  const calibration = state.write(ctx.caller, (tx) => {
    const id = must(allocateId(tx, CALIBRATION_ID, yearOf(state), null), "a calibration's id");
    if (before !== null)
      runIn(tx, sql`UPDATE ${CALIBRATION} SET superseded_by = ${id} WHERE calibration = ${before.calibration}`);
    runIn(
      tx,
      sql`INSERT INTO ${CALIBRATION} (calibration, engine, version, at, letter, probe, inputs, scores, figures, decision, by, recorded, supersedes, drift) VALUES (${id}, ${engine}, ${version}, ${read.value}, ${letter}, ${probe}, ${written(inputs)}, ${written(scores)}, ${figures}, ${decision}, ${ctx.caller}, ${state.instant()}, ${before?.calibration ?? null}, ${drift})`,
    );
    // It measured the engine as it was, so it answers no signal given after it.
    // canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
    runIn(
      tx,
      sql`UPDATE ${SIGNAL} SET answered = ${id} WHERE engine = ${engine} AND answered IS NULL AND at <= ${at(msOf(read.value))}`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${ENGINE} (engine, version, probe, since) VALUES (${engine}, ${version}, ${probe}, ${state.instant()}) ON CONFLICT (engine) DO UPDATE SET version = excluded.version, probe = excluded.probe, owed = NULL`,
    );
    return id;
  });
  const held = live(state, engine);
  if (held === null || held.calibration !== calibration) throw new Error("a calibration recorded is not the live one");
  const resting =
    drift === "worse" && before !== null
      ? restingOn(state, engine).filter(
          (one) => one.was.calibration === before.calibration && sees(state, ctx, one.document),
        ).length
      : 0;
  return accept({ calibration: held, restingOnWorse: resting });
}

export function calibrations(
  state: AcquisitionState,
  { engine, after, limit }: D.ArgsOf<typeof D.calibrations>,
  ctx: CallContext,
): Outcome<AcquisitionPage<Calibration> & { readonly engines: readonly CalibratedEngine[] }, "position_malformed"> {
  const from = after === null ? [Number.MAX_SAFE_INTEGER] : readPosition(after, "calibration", 1);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${CALIBRATION} WHERE calibration_no < ${from[0] ?? 0} AND (${engine} IS NULL OR engine = ${engine}) ORDER BY calibration_no DESC LIMIT 1000`,
  );
  const page = pageOf(rows, roomFor(ctx, limit), calibrationOf, (row) =>
    position("calibration", Number(row.calibration_no)),
  );
  return accept({ ...page, engines: engines(state, engine) });
}

// ---- the engines whose measuring is on ----

/** When an engine's next measurement is due: at once for one never measured, else the cadence after its last, or
 *  earlier by a signal and never later. */
// canon:cpp0gx — An engine never probed is due at once; otherwise a probe is due within a fixed interval of the last
function engineOf(state: AcquisitionState, row: Row): CalibratedEngine {
  const engine = String(row.engine);
  const signals = state
    .rows(sql`SELECT * FROM ${SIGNAL} WHERE engine = ${engine} AND answered IS NULL ORDER BY signal_no`)
    .map((signal) => ({
      source: String(signal.source),
      at: String(signal.at) as Instant,
      probeBy: String(signal.probe_by) as Instant,
    }));
  // A measurement of another version says nothing of this one, which is then an engine never measured.
  const last = liveFor(state, engine, String(row.version));
  const cadence = last === null ? msOf(String(row.since)) : msOf(last.at) + PROBE_CADENCE_DAYS * DAY;
  const due = Math.min(cadence, ...signals.map(({ probeBy }) => msOf(probeBy)));
  return {
    engine,
    version: String(row.version),
    probe: String(row.probe),
    // canon:153d8a — The recalibration consumer never manufactures a measurement
    owedSince: due <= state.now() ? at(due) : null,
    nextDue: at(due),
    signals,
  };
}

const engines = (state: AcquisitionState, engine: string | null): readonly CalibratedEngine[] =>
  state
    .rows(sql`SELECT * FROM ${ENGINE} WHERE ${engine} IS NULL OR engine = ${engine} ORDER BY engine`)
    .map((row) => engineOf(state, row));

// canon:aqe6nw — What a consumer costs a team
export function measureEngine(
  state: AcquisitionState,
  ctx: CallContext,
  { engine, version, probe }: D.ArgsOf<typeof D.measureEngine>,
) {
  const field = malformed({ engine, version, ...(probe === null ? {} : { probe }) });
  if (field !== null) return refuse("measurement_malformed", { field });
  state.write(ctx.caller, (tx) => {
    if (probe === null) runIn(tx, sql`DELETE FROM ${ENGINE} WHERE engine = ${engine}`);
    else
      runIn(
        tx,
        sql`INSERT INTO ${ENGINE} (engine, version, probe, since) VALUES (${engine}, ${version}, ${probe}, ${state.instant()}) ON CONFLICT (engine) DO UPDATE SET since = CASE WHEN version = excluded.version THEN since ELSE excluded.since END, version = excluded.version, probe = excluded.probe`,
      );
  });
  return accept(engines(state, engine)[0] ?? null);
}

// canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
export function signalEngine(state: AcquisitionState, ctx: CallContext, given: D.ArgsOf<typeof D.signalEngine>) {
  if ("letter" in given || "scores" in given) return refuse("signal_not_measurement");
  const { engine, source, probeBy } = given;
  const field = malformed({ engine, source });
  if (field !== null) return refuse("measurement_malformed", { field });
  const by = probeBy === null ? accept(state.instant()) : parseInstant(probeBy);
  if (!by.ok) return by;
  if (state.row(sql`SELECT 1 AS held FROM ${ENGINE} WHERE engine = ${engine}`) === null)
    return refuse("engine_unmeasured");
  state.write(ctx.caller, (tx: Transaction) =>
    runIn(
      tx,
      sql`INSERT INTO ${SIGNAL} (engine, source, at, probe_by) VALUES (${engine}, ${source}, ${state.instant()}, ${at(msOf(by.value))})`,
    ),
  );
  const [held] = engines(state, engine);
  if (held === undefined) throw new Error("an engine signaled has no row");
  return accept(held);
}

// ---- the consumer ----

/** When the next engine not yet found to be owed a measurement comes to be. */
export function owedNext(state: AcquisitionState): number | null {
  const unfound = state.rows(sql`SELECT * FROM ${ENGINE}`).flatMap((row) => {
    const due = msOf(engineOf(state, row).nextDue);
    return row.owed === null || msOf(String(row.owed)) !== due ? [due] : [];
  });
  return unfound.length === 0 ? null : Math.min(...unfound);
}

/** Notes which engines are owed a measurement now. It runs none and records none. */
// canon:153d8a — The recalibration consumer never manufactures a measurement
export function findOwed(state: AcquisitionState): boolean {
  const owed = state.rows(sql`SELECT * FROM ${ENGINE}`).flatMap((row) => {
    const { engine, owedSince } = engineOf(state, row);
    return owedSince !== null && row.owed !== owedSince ? [{ engine, owedSince }] : [];
  });
  if (owed.length === 0) return false;
  state.write(null, (tx) => {
    for (const { engine, owedSince } of owed)
      runIn(tx, sql`UPDATE ${ENGINE} SET owed = ${owedSince} WHERE engine = ${engine}`);
  });
  return true;
}

// ---- what rests on a measurement since found worse ----

/** One document that rests on a measurement since found worse, whoever may see it. */
export interface Resting {
  readonly document: Id<string>;
  readonly engine: string;
  readonly was: { readonly calibration: CalibrationId; readonly letter: CapLetter | null };
  readonly now: { readonly calibration: CalibrationId; readonly letter: CapLetter | null };
  readonly place: number;
}

/** The documents that rest on a measurement a worse one, by the same probe, took the place of. */
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
export const restingOn = (state: AcquisitionState, engine: string | null): readonly Resting[] =>
  state
    .rows(
      sql`SELECT r.document, c.calibration_no AS place, c.engine, c.calibration AS was, c.letter AS was_letter, l.calibration AS now, l.letter AS now_letter FROM ${RESTS} r JOIN ${CALIBRATION} c ON c.calibration = r.calibration JOIN ${CALIBRATION} l ON l.engine = c.engine AND l.superseded_by IS NULL WHERE (${engine} IS NULL OR c.engine = ${engine}) AND l.calibration <> c.calibration AND l.probe = c.probe AND c.letter IS NOT NULL AND (l.letter IS NULL OR l.letter > c.letter) ORDER BY r.document, c.calibration_no`,
    )
    .map((row) => ({
      document: String(row.document) as Id<string>,
      engine: String(row.engine),
      was: { calibration: String(row.was) as CalibrationId, letter: textOrNull<CapLetter>(row.was_letter) },
      now: { calibration: String(row.now) as CalibrationId, letter: textOrNull<CapLetter>(row.now_letter) },
      place: Number(row.place),
    }));

// canon:tkrg69 — Calibration is the content axis's staleness rule
export function restingOnWorse(
  state: AcquisitionState,
  ctx: CallContext,
  { engine, after, limit }: D.ArgsOf<typeof D.restingOnWorse>,
): Outcome<AcquisitionPage<RestsOnWorse>, "position_malformed"> {
  const placeOf = ({ document, place }: Resting): string => `${document} ${place}`;
  if (after !== null && !/^\S+ \d+$/.test(after)) return refuse("position_malformed");
  // A place needs nothing to stand there still, so a page is read on from though its last document was read again.
  const [at_ = "", n = ""] = after?.split(" ") ?? [];
  const rows = restingOn(state, engine).filter(
    (one) => after === null || one.document > at_ || (one.document === at_ && one.place > Number(n)),
  );
  return accept(
    pageOf(
      rows,
      roomFor(ctx, limit),
      ({ document, engine: name, was, now }) =>
        sees(state, ctx, document) && inUse(state, ctx, document)
          ? { document: document as InformationId, engine: name, was, now }
          : null,
      placeOf,
    ),
  );
}
