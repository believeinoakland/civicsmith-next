// The calibrations held, how one measures against another, and which documents rest on one that the engine's live one is
// worse than. No recording changes a chain, a cap or a grade: what was given holds its letter by value.
// canon:hbnqn7 — Recording a calibration re-grades nothing, in either direction
import { type CapLetter, type Chain, calibrationsOf } from "@civicsmith/found-text-chain";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { textInUse } from "../standing.ts";
import { runIn, type State, textIn } from "../state.ts";
import { CALIBRATION, RESTS_ON } from "../tables.ts";

export type CalibrationRow = C.Calibration & { readonly n: number };
const calibrationIn = (row: Row): CalibrationRow => ({
  n: Number(row.n),
  calibration: String(row.calibration) as C.CalibrationId,
  engine: String(row.engine),
  version: String(row.version),
  at: String(row.at) as Instant,
  letter: textIn(row.letter) as CapLetter | null,
  probe: String(row.probe),
  inputs: JSON.parse(String(row.inputs)) as JsonValue,
  scores: JSON.parse(String(row.scores)) as JsonValue,
  figures: String(row.figures) as C.Calibration["figures"],
  decision: String(row.decision),
  by: String(row.by_actor) as Actor,
  recorded: String(row.recorded) as Instant,
  supersedes:
    row.supersedes === null
      ? null
      : { calibration: String(row.supersedes) as C.CalibrationId, drift: String(row.drift) as C.Drift },
  supersededBy: textIn(row.superseded_by) as C.CalibrationId | null,
});
export const calibrationShown = ({ n: _, ...shown }: CalibrationRow): C.Calibration => shown;

/** The calibrations of an engine, or of all, recorded before the number given, newest first. */
export const calibrationsBefore = (
  state: State,
  engine: string | null,
  before: number,
  most: number,
): readonly CalibrationRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${CALIBRATION} WHERE engine = coalesce(${engine}, engine) AND n < ${before} ORDER BY n DESC LIMIT ${most}`,
    )
    .map(calibrationIn);
/** An engine's live calibration, of whatever version it is. */
export function liveOf(state: State, engine: string): CalibrationRow | null {
  const row = state.row(sql`SELECT * FROM ${CALIBRATION} WHERE engine = ${engine} AND superseded_by IS NULL`);
  return row === null ? null : calibrationIn(row);
}
/** The same where it is of the version named, and nothing where it is not. */
// canon:23q1dy — Asking which calibration is live for an engine version answers that calibration or nothing, never the nearest
export function liveFor(state: State, engine: string, version: string): C.Calibration | null {
  const live = liveOf(state, engine);
  return live === null || live.version !== version ? null : calibrationShown(live);
}

const RANK: Readonly<Record<CapLetter, number>> = { A: 3, B: 2, C: 1 };
const rankOf = (letter: CapLetter | null): number => (letter === null ? 0 : RANK[letter]);
type Measured = Pick<C.Calibration, "letter" | "probe" | "figures">;
/** How a calibration measures against an earlier one. Two probes share no scale, nor do accuracy and agreement. */
// canon:cqntre — A calibration's letter is recorded by whoever measured it, never computed from its scores
// canon:gfgrvv — A fidelity figure across many documents is agreement between engines, not accuracy, unless it says accuracy
export function driftOf(was: Measured, now: Measured): C.Drift {
  if (was.probe !== now.probe || was.figures !== now.figures) return "incomparable";
  const moved = rankOf(now.letter) - rankOf(was.letter);
  return moved === 0 ? "same" : moved < 0 ? "worse" : "better";
}

// ---- what rests on one found worse ----

export const restOn = (_state: State, tx: Transaction, document: string, chain: Chain | null): void => {
  runIn(tx, sql`DELETE FROM ${RESTS_ON} WHERE document = ${document}`);
  for (const calibration of chain === null ? [] : calibrationsOf(chain))
    runIn(tx, sql`INSERT INTO ${RESTS_ON} (document, calibration) VALUES (${document}, ${calibration})`);
};

/** An earlier calibration, by its number, and the worse one that took its place (`worseOf`). */
export type Worse = { readonly n: number; readonly by: Pick<CalibrationRow, "n" | "recorded"> } & Omit<
  C.RestsOnWorse,
  "document"
>;
type Superseded = Measured & { readonly n: number; readonly engine: string; readonly calibration: C.CalibrationId };
const supersededIn = (row: Row): Superseded => ({
  n: Number(row.n),
  engine: String(row.engine),
  calibration: String(row.calibration) as C.CalibrationId,
  letter: textIn(row.letter) as CapLetter | null,
  probe: String(row.probe),
  figures: String(row.figures) as C.Calibration["figures"],
});
/** Each against the last after it that it can be compared with, and not the next: a later one by another probe says
 *  neither that the engine is better again nor that it is worse. */
function worseOf(state: State, superseded: readonly Superseded[]): readonly Worse[] {
  return superseded.flatMap((was) => {
    const { engine } = was;
    const row = state.row(
      sql`SELECT * FROM ${CALIBRATION} WHERE engine = ${engine} AND n > ${was.n} AND probe = ${was.probe} AND figures = ${was.figures} ORDER BY n DESC LIMIT 1`,
    );
    const now = row === null ? null : calibrationIn(row);
    if (now === null || driftOf(was, now) !== "worse") return [];
    return [
      {
        n: was.n,
        by: { n: now.n, recorded: now.recorded },
        engine,
        was: { calibration: was.calibration, letter: was.letter },
        now: { calibration: now.calibration, letter: now.letter },
      },
    ];
  });
}
/** The calibrations of an engine, or of all, since found worse, that any document rests on, the first recorded first. */
export const worseHeld = (state: State, engine: string | null): readonly Worse[] =>
  worseOf(
    state,
    state
      .rows(
        sql`SELECT n, engine, calibration, letter, probe, figures FROM ${CALIBRATION} c WHERE engine = coalesce(${engine}, engine) AND superseded_by IS NOT NULL AND EXISTS (SELECT 1 FROM ${RESTS_ON} r WHERE r.calibration = c.calibration) ORDER BY n`,
      )
      .map(supersededIn),
  );
/** Those of them that one document rests on. */
export const worseUnder = (state: State, document: string): readonly Omit<C.RestsOnWorse, "document">[] =>
  worseOf(
    state,
    state
      .rows(
        sql`SELECT c.n, c.engine, c.calibration, c.letter, c.probe, c.figures FROM ${RESTS_ON} r JOIN ${CALIBRATION} c ON c.calibration = r.calibration WHERE r.document = ${document} AND c.superseded_by IS NOT NULL ORDER BY c.n`,
      )
      .map(supersededIn),
  ).map(({ n: _, by: __, ...worse }) => worse);

const RESTING_AT_ONCE = 200;
/** The documents that rest on a calibration, by id, after the one given. It applies no sight. */
export const restingAfter = (
  state: State,
  calibration: string,
  after: string,
  most: number,
): readonly InformationId[] =>
  state
    .rows(
      sql`SELECT document FROM ${RESTS_ON} WHERE calibration = ${calibration} AND document > ${after} ORDER BY document LIMIT ${most}`,
    )
    .map((row) => String(row.document) as InformationId);
/** Those of them whose text the call may read now, read a batch at a time. */
// canon:m3nb22 — A count is a disclosure
export function* restingSeen(state: State, ctx: CallContext, calibration: string): Generator<InformationId> {
  let after = "";
  for (;;) {
    const documents = restingAfter(state, calibration, after, RESTING_AT_ONCE);
    for (const document of documents) if (textInUse(state, ctx, document).ok) yield document;
    if (documents.length < RESTING_AT_ONCE) return;
    after = documents.at(-1) ?? after;
  }
}
