// The acts and reads by which members keep how faithful each engine was measured to be, and which documents rest on a
// measurement since found worse.
import { ACQUISITION_PAGE_MAX, type AcquisitionPage } from "@civicsmith/intake-text";
import { type Instant, type JsonValue, type Outcome, parseInstant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusedWhy } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { allocateId, append, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { actRefused, lookRefused } from "./asking.ts";
import { calibrationOf, lastRow } from "./calibrations.ts";
import { CALIBRATION_ID } from "./declare.ts";
import { driftOf, foundWorse, LETTERS, type Rests, restsOn, seenResting } from "./drift.ts";
import { enginesMeasured, turnOn } from "./measuring.ts";
import { fact } from "./planning.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { runIn, type State } from "./state.ts";
import { CALIBRATION, MEASURED, SIGNAL } from "./tables.ts";
import { accept, limitOf, must, ordered, refuse } from "./values.ts";

const WORDS_BOUND = 200;
/** So many characters of JSON: the inputs and the scores stand in one row, which holds two megabytes. */
const JSON_BOUND = 250_000;

const blank = (field: string) => refuse("measurement_malformed", { facts: [{ name: "field", code: field }] });
const overBound = (field: string, size: number, bound: number) =>
  refuse("measurement_malformed", {
    facts: [
      { name: "field", code: field },
      { name: "size", value: size },
      { name: "bound", value: bound },
    ],
  });

/** What a measurement or a signal names, each without the space around it; or which of them is blank or too long. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function namedIn<K extends string>(
  given: Readonly<Record<K, string>>,
): Outcome<Readonly<Record<K, string>>, C.MeasurementMalformed, RefusedWhy> {
  const named = {} as Record<K, string>;
  for (const [field, words] of Object.entries(given) as [K, string][]) {
    const word = words.trim();
    const size = [...word].length;
    if (!/[^\s\p{Cc}\p{Cf}]/u.test(word)) return blank(field);
    if (size > WORDS_BOUND) return overBound(field, size, WORDS_BOUND);
    named[field] = word;
  }
  return accept(named);
}
const isEmpty = (value: JsonValue): boolean =>
  value === null ||
  (typeof value === "string" && value.trim() === "") ||
  (typeof value === "object" && Object.keys(value).length === 0);

type Measurement = {
  readonly engine: string;
  readonly version: string;
  readonly at: string;
  readonly letter: string | null;
  readonly probe: string;
  readonly inputs: JsonValue;
  readonly scores: JsonValue;
  readonly figures: "accuracy" | "agreement";
  readonly decision: string;
  readonly regrade?: JsonValue;
};
/** A measurement as it is kept, but for what it is to the one before it; or why it is none. */
// canon:hgaf6r — A calibration names the engine and version, is dated, records who measured it, and carries its probe inputs and scores
// canon:cqntre — A calibration's letter is recorded by whoever measured it, never computed from its scores
function measuredBy(args: Measurement) {
  const { decision, engine, figures, inputs, letter, probe, scores, version } = args;
  const named = namedIn({ engine, version, probe, decision });
  if (!named.ok) return named;
  for (const [field, value] of Object.entries({ inputs, scores })) {
    if (isEmpty(value)) return blank(field);
    const size = JSON.stringify(value).length;
    if (size > JSON_BOUND) return overBound(field, size, JSON_BOUND);
  }
  const isLetter = (one: string | null): one is C.Calibration["letter"] =>
    (LETTERS as readonly unknown[]).includes(one);
  if (!isLetter(letter)) return refuse("letter_malformed");
  const at = parseInstant(args.at);
  if (!at.ok) return refuse(at.code);
  return accept({ ...named.value, at: ordered(at.value), letter, figures });
}

export async function recordCalibrationRun(state: State, ctx: CallContext, args: Measurement) {
  const recorded = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    // canon:hbnqn7 — Recording a calibration re-grades nothing, in either direction
    if (args.regrade !== undefined && args.regrade !== null && args.regrade !== false) return refuse("cannot_regrade");
    const measured = measuredBy(args);
    if (!measured.ok) return measured;
    const { at, engine, probe, version } = measured.value;
    const now = state.now();
    const before = lastRow(state, engine);
    if (at > now) return refuse("measurement_misdated", fact("latest", now));
    if (before !== null && at < String(before.at))
      return refuse("measurement_misdated", fact("earliest", String(before.at)));
    const year = Number(now.slice(0, 4));
    const calibration = must(allocateId(tx, CALIBRATION_ID, year, null), "the id of a calibration");
    const row: Row = {
      calibration,
      ...measured.value,
      inputs: JSON.stringify(args.inputs),
      scores: JSON.stringify(args.scores),
      by_actor: ctx.caller,
      recorded: now,
      supersedes: before?.calibration ?? null,
      drift: before === null ? null : driftOf(before, measured.value),
    };
    must(append(tx, CALIBRATION, row), "a calibration");
    // canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
    runIn(tx, sql`DELETE FROM ${SIGNAL} WHERE engine = ${engine} AND at <= ${at}`);
    if (enginesMeasured(state, engine).length === 0) turnOn(state, tx, engine, version, probe);
    return accept(calibrationOf(row));
  });
  if (!recorded.ok) return recorded;
  await arm(state.given.scheduler);
  const { calibration, engine, supersedes } = recorded.value;
  const worse = foundWorse(state, engine).filter(
    ({ now, was }) => now.calibration === calibration && was.calibration === supersedes?.calibration,
  );
  const resting = new Set([...seenResting(state, ctx, restsOn(state, worse))].map(({ document }) => document));
  return accept({ calibration: recorded.value, restingOnWorse: resting.size });
}

export async function measureEngineRun(
  state: State,
  ctx: CallContext,
  args: { readonly engine: string; readonly version: string; readonly probe: string | null },
) {
  const turned = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const named = namedIn({ engine: args.engine, version: args.version });
    if (!named.ok) return named;
    const { engine, version } = named.value;
    if (args.probe === null) {
      for (const table of [MEASURED, SIGNAL]) runIn(tx, sql`DELETE FROM ${table} WHERE engine = ${engine}`);
      return accept(null);
    }
    const by = namedIn({ probe: args.probe });
    if (!by.ok) return by;
    turnOn(state, tx, engine, version, by.value.probe);
    return accept(enginesMeasured(state, engine)[0] ?? null);
  });
  if (turned.ok) await arm(state.given.scheduler);
  return turned;
}

export async function signalEngineRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly engine: string;
    readonly source: string;
    readonly probeBy: string | null;
    readonly letter?: JsonValue;
    readonly scores?: JsonValue;
  },
) {
  const signalled = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    if (args.letter !== undefined || args.scores !== undefined) return refuse("signal_not_measurement");
    const named = namedIn({ engine: args.engine, source: args.source });
    if (!named.ok) return named;
    const now = state.now();
    const by: Outcome<Instant, "instant_malformed"> = args.probeBy === null ? accept(now) : parseInstant(args.probeBy);
    if (!by.ok) return refuse(by.code);
    const { engine, source } = named.value;
    if (enginesMeasured(state, engine).length === 0) return refuse("engine_unmeasured");
    runIn(
      tx,
      sql`INSERT INTO ${SIGNAL} (engine, source, at, probe_by, by_actor) VALUES (${engine}, ${source}, ${now}, ${ordered(by.value)}, ${ctx.caller})`,
    );
    const [stands] = enginesMeasured(state, engine);
    if (stands === undefined) throw new Error("acquisition: an engine's measuring went as a signal of it was kept");
    return accept(stands);
  });
  if (signalled.ok) await arm(state.given.scheduler);
  return signalled;
}

type Asked = { readonly engine: string | null; readonly after: string | null; readonly limit: number };

export async function calibrationsRun(state: State, ctx: CallContext, { after, engine, limit }: Asked) {
  const refused = lookRefused(ctx);
  if (refused !== null) return refuse(refused);
  const from = orderAfter(state, "calibrations", after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const most = limitOf(limit, ACQUISITION_PAGE_MAX);
  const rows = state.rows(
    sql`SELECT c.*, n.calibration AS superseded_by FROM ${CALIBRATION} c LEFT JOIN ${CALIBRATION} n ON n.supersedes = c.calibration WHERE (${engine} IS NULL OR c.engine = ${engine}) AND c.write_order < ${from.value} ORDER BY c.write_order DESC LIMIT ${most + 1}`,
  );
  const page = rows.slice(0, most);
  const last = page.at(-1);
  const next =
    rows.length > most && last !== undefined ? positionAt(state, "calibrations", Number(last.write_order)) : null;
  return accept({ items: page.map(calibrationOf), next, engines: enginesMeasured(state, engine) });
}

/** The order of a page: by nothing that tells how many others there are, and the same at every call. */
const orderOf = ({ document, worse }: Rests): number =>
  Number.parseInt(sha256(`${worse.was.calibration}\n${document}`).slice(0, 12), 16);
const sideOf = ({ calibration, letter }: Row): C.RestsOnWorse["now"] =>
  ({ calibration, letter }) as unknown as C.RestsOnWorse["now"];

// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
export async function restingOnWorseRun(state: State, ctx: CallContext, { after, engine, limit }: Asked) {
  const refused = lookRefused(ctx);
  if (refused !== null) return refuse(refused);
  const from = orderAfter(state, "resting on worse", after, -1);
  if (!from.ok) return from;
  const most = limitOf(limit, ACQUISITION_PAGE_MAX);
  const rests = restsOn(state, foundWorse(state, engine))
    .map((one) => ({ ...one, order: orderOf(one) }))
    .filter(({ order }) => order > from.value)
    .sort((one, other) => one.order - other.order);
  const items: C.RestsOnWorse[] = [];
  let last = from.value;
  for (const one of seenResting(state, ctx, rests)) {
    if (items.length === most)
      return accept<AcquisitionPage<C.RestsOnWorse>>({ items, next: positionAt(state, "resting on worse", last) });
    const { document, order, worse } = one;
    const { now, was } = worse;
    items.push({ document, engine: String(was.engine), was: sideOf(was), now: sideOf(now) });
    last = order;
  }
  return accept<AcquisitionPage<C.RestsOnWorse>>({ items, next: null });
}
