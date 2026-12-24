// Recording a measurement, turning an engine's measuring on and off, and noting that an engine may have changed; and the
// reads of what was measured.
import type { CapLetter } from "@civicsmith/found-text-chain";
import { compareInstants, type JsonValue, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import type { Handlers } from "../ops.ts";
import type { CALIBRATING_OPS } from "../ops-calibrating.ts";
import { CALIBRATION_ID } from "../package.ts";
import { pageOf } from "../pages.ts";
import { actRefused, sessionRefused, textInUse } from "../standing.ts";
import { asJson, runIn, type State } from "../state.ts";
import { CALIBRATION, ENGINE, SIGNAL } from "../tables.ts";
import { accept, MEASUREMENT_TEXT_MAX, must, refuse, wordsOf } from "../values.ts";
import { engineShown, enginesShown, inMilliseconds, isMeasured } from "./due.ts";
import {
  type CalibrationRow,
  calibrationShown,
  calibrationsBefore,
  driftOf,
  liveOf,
  restingAfter,
  restingSeen,
  type Worse,
  worseHeld,
} from "./measured.ts";

/** Why a call may not record, turn on or signal. */
// canon:8arjxb — The capability needed for the provenance and calibration acts
const measuringRefused = (state: State, ctx: CallContext) => actRefused(state, ctx);

const named = (value: string): string | null => wordsOf(value, MEASUREMENT_TEXT_MAX);
/** Whether a value says nothing: nothing at all, or a text, a list or an object that holds nothing. */
const isEmpty = (value: JsonValue): boolean => {
  if (value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  return typeof value === "object" && Object.keys(value).length === 0;
};
const isLetter = (value: string | null): value is CapLetter | null => value === null || /^[ABC]$/.test(value);

/** Has an engine's measuring on at this version and by this probe, whatever it was on for before. Where it was on at this
 *  version it stays on from then. */
function turnOn(state: State, tx: Transaction, engine: string, version: string, probe: string): void {
  runIn(
    tx,
    sql`INSERT INTO ${ENGINE} (engine, version, probe, turned_on, owed_since) VALUES (${engine}, ${version}, ${probe}, ${state.instant()}, NULL) ON CONFLICT (engine) DO UPDATE SET turned_on = CASE WHEN version = excluded.version THEN turned_on ELSE excluded.turned_on END, owed_since = CASE WHEN version = excluded.version THEN owed_since END, version = excluded.version, probe = excluded.probe`,
  );
}

export const calibratingHandlers: Handlers<typeof CALIBRATING_OPS> = {
  calibrations: async (state, ctx, { engine, after, limit }) => {
    const refused = sessionRefused(ctx);
    if (refused !== null) return refuse(refused);
    const page = pageOf<CalibrationRow, C.Calibration>(
      state,
      ctx,
      {
        list: ["calibrations", engine],
        after,
        limit,
        says: ({ inputs, scores }) => asJson([inputs, scores]),
        atOnce: 8,
      },
      (from, most) => calibrationsBefore(state, engine, Number(from?.[0] ?? Number.MAX_SAFE_INTEGER), most),
      (row) => ({ order: [row.n], item: calibrationShown(row) }),
    );
    return page.ok ? accept({ ...page.value, engines: enginesShown(state, engine) }) : page;
  },

  recordCalibration: async (state, ctx, sent) => {
    const refused = measuringRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const { letter, inputs, scores, figures } = sent;
    const [engine, version, probe, decision] = [sent.engine, sent.version, sent.probe, sent.decision].map(named);
    if (!engine || !version || !probe || !decision || isEmpty(inputs) || isEmpty(scores))
      return refuse("measurement_malformed");
    if (!isLetter(letter)) return refuse("letter_malformed");
    const at = parseInstant(sent.at);
    if (!at.ok) return refuse("instant_malformed");
    if (Object.hasOwn(sent, "regrade")) return refuse("cannot_regrade");
    const made = state.transact(ctx, (tx) => {
      const recorded = state.instant();
      const before = liveOf(state, engine);
      if (compareInstants(at.value, recorded) > 0 || (before !== null && compareInstants(at.value, before.at) < 0))
        return refuse("measurement_misdated");
      const year = new Date(state.now()).getUTCFullYear();
      const calibration = must(allocateId(tx, CALIBRATION_ID, year, null), "a calibration's id");
      const drift = before === null ? null : driftOf(before, { letter, probe, figures });
      // The engine has one live calibration at every moment, which the store holds it to.
      runIn(
        tx,
        sql`UPDATE ${CALIBRATION} SET superseded_by = ${calibration} WHERE engine = ${engine} AND superseded_by IS NULL`,
      );
      runIn(
        tx,
        sql`INSERT INTO ${CALIBRATION} (calibration, engine, version, at, letter, probe, inputs, scores, figures, decision, by_actor, recorded, supersedes, drift) VALUES (${calibration}, ${engine}, ${version}, ${at.value}, ${letter}, ${probe}, ${asJson(inputs)}, ${asJson(scores)}, ${figures}, ${decision}, ${ctx.caller}, ${recorded}, ${before?.calibration ?? null}, ${drift})`,
      );
      runIn(
        tx,
        sql`UPDATE ${SIGNAL} SET answered_by = ${calibration} WHERE engine = ${engine} AND answered_by IS NULL AND at <= ${inMilliseconds(at.value)}`,
      );
      // What the team turned it on for stays owed until that is measured.
      if (!isMeasured(state, engine)) turnOn(state, tx, engine, version, probe);
      runIn(tx, sql`UPDATE ${ENGINE} SET owed_since = NULL WHERE engine = ${engine}`);
      return accept({ replaced: drift === "worse" ? before : null });
    });
    if (!made.ok) return made;
    await arm(state.given.scheduler);
    const { replaced } = made.value;
    const live = liveOf(state, engine);
    if (live === null) throw new TypeError("acquisition: a calibration just recorded is not held");
    const restingOnWorse = replaced === null ? 0 : [...restingSeen(state, ctx, replaced.calibration)].length;
    return accept({ calibration: calibrationShown(live), restingOnWorse });
  },

  measureEngine: async (state, ctx, sent) => {
    const refused = measuringRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const [engine, version] = [named(sent.engine), named(sent.version)];
    const probe = sent.probe === null ? null : named(sent.probe);
    if (engine === null || version === null || (sent.probe !== null && probe === null))
      return refuse("measurement_malformed");
    state.transact(ctx, (tx) => {
      if (probe === null) runIn(tx, sql`DELETE FROM ${ENGINE} WHERE engine = ${engine}`);
      else turnOn(state, tx, engine, version, probe);
      return accept(true);
    });
    await arm(state.given.scheduler);
    return accept(engineShown(state, engine));
  },

  signalEngine: async (state, ctx, sent) => {
    const refused = measuringRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    if (Object.hasOwn(sent, "letter") || Object.hasOwn(sent, "scores")) return refuse("signal_not_measurement");
    const [engine, source] = [named(sent.engine), named(sent.source)];
    if (engine === null || source === null) return refuse("measurement_malformed");
    const now = state.instant();
    const probeBy = parseInstant(sent.probeBy ?? now);
    if (!probeBy.ok) return refuse("instant_malformed");
    const made = state.transact(ctx, (tx) => {
      if (!isMeasured(state, engine)) return refuse("engine_unmeasured");
      runIn(
        tx,
        sql`INSERT INTO ${SIGNAL} (engine, source, at, probe_by, by_actor) VALUES (${engine}, ${source}, ${now}, ${probeBy.value}, ${ctx.caller})`,
      );
      return accept(true);
    });
    if (!made.ok) return made;
    await arm(state.given.scheduler);
    const shown = engineShown(state, engine);
    return shown === null ? refuse("engine_unmeasured") : accept(shown);
  },

  restingOnWorse: async (state, ctx, { engine, after, limit }) => {
    const refused = sessionRefused(ctx);
    if (refused !== null) return refuse(refused);
    const worse = worseHeld(state, engine);
    type Resting = { readonly one: Worse; readonly document: C.RestsOnWorse["document"] };
    return pageOf<Resting, C.RestsOnWorse>(
      state,
      ctx,
      { list: ["resting_on_worse", engine], after, limit },
      (from, most) => {
        const [n, last] = [Number(from?.[0] ?? 0), String(from?.[1] ?? "")];
        const rows: Resting[] = [];
        for (const one of worse) {
          if (one.n < n || rows.length >= most) continue;
          const documents = restingAfter(state, one.was.calibration, one.n === n ? last : "", most - rows.length);
          rows.push(...documents.map((document) => ({ one, document })));
        }
        return rows;
      },
      ({ one: { n, by: _, ...worse }, document }) => ({
        order: [n, document],
        item: textInUse(state, ctx, document).ok ? { document, ...worse } : null,
      }),
    );
  },
};
