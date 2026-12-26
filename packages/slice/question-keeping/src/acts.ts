// What an act was on, and who is told of it. An act on some of what a question rests on or is about is told to whoever
// sees one of those things; to anybody else nothing of it is told, neither that something moved nor when. Any other is on
// the question itself, and is told to whoever sees that.
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { runIn, State, unpacked, viewOf } from "./state.ts";
import { ACTS } from "./states.ts";
import { ACT, ACT_ON } from "./tables.ts";
import { idSeen, namedBy, targetSeen } from "./targets.ts";
import { parsed, written } from "./values.ts";

/** What a leg names, or a document that a question is about. */
export type Thing = LegTarget | { readonly document: Id<string> };
/** A thing an act was on, with how a leg's stood. */
export type Touched = { readonly target: Thing; readonly stood: Pick<C.LegStood, "limited" | "startedBy"> | null };

const isLeg = (thing: Thing): thing is LegTarget => "kind" in thing;
/** The ids a thing names. */
export const thingNames = (thing: Thing): readonly Id<string>[] => (isLeg(thing) ? namedBy(thing) : [thing.document]);

type Support = Pick<C.HeldQuestion, "live" | "structure" | "withdrawn" | "cleared">;
/** Each leg an act wrote otherwise, or whose set of reasons it did, as it was and as it is; or every live leg where the
 *  act says only how they belong together. */
export function legsTouched(was: Support, is: Support): readonly Touched[] {
  const keyOf = (...parts: readonly unknown[]) => canonicalJson(parts as readonly JsonValue[] as JsonValue);
  const placed = ({ live, withdrawn, cleared }: Support) =>
    new Map<string, C.HeldLeg>([
      ...live.legs.map((leg) => {
        const set = live.grounds.find(({ label }) => label === leg.ground) ?? null;
        return [keyOf("live", leg, set), leg] as const;
      }),
      ...withdrawn.map((one) => [keyOf("withdrawn", one), one.leg] as const),
      ...cleared.map((one) => [keyOf("cleared", one), one.leg] as const),
    ]);
  const [before, after] = [placed(was), placed(is)];
  const differ = (some: typeof before, others: typeof before) =>
    [...some].flatMap(([key, leg]) => (others.has(key) ? [] : [leg]));
  const legs = [...differ(after, before), ...differ(before, after)];
  return legs.length > 0 ? legs : is.live.legs;
}

/** Each document an act tied to a question or untied from it; none where it did so to anything of the registry, which
 *  every member sees. */
export function tiedOrUntied(was: C.HeldQuestion["about"], is: C.HeldQuestion["about"]): readonly Touched[] {
  const keyed = (about: typeof was) => new Map(about.map(({ subject }) => [JSON.stringify(subject), subject]));
  const [before, after] = [keyed(was), keyed(is)];
  const moved = [...[...before].filter(([key]) => !after.has(key)), ...[...after].filter(([key]) => !before.has(key))];
  const documents = moved.flatMap(([, subject]) => ("document" in subject ? [subject] : []));
  return documents.length < moved.length
    ? []
    : documents.map((target) => ({ target, stood: { limited: null, startedBy: null } }));
}

/** Keeps what an act was on, by its line in the history, with each instant at which it set off a cascade. */
export function keepActOn(
  tx: Transaction,
  { place, question }: { readonly place: number; readonly question: C.QuestionId },
  touched: readonly Touched[],
  setOff: readonly Instant[],
): void {
  const things = new Map(touched.map((one) => [JSON.stringify(one.target), one]));
  for (const at of setOff.length > 0 ? setOff : [null]) {
    if (things.size === 0 && at !== null)
      runIn(tx, sql`INSERT INTO ${ACT_ON} (place, question, set_off, stood) VALUES (${place}, ${question}, ${at}, 0)`);
    for (const [target, { stood }] of things)
      runIn(
        tx,
        sql`INSERT INTO ${ACT_ON} (place, question, set_off, target, stood, limited, started_by) VALUES (${place}, ${question}, ${at}, ${target}, ${stood === null ? 0 : 1}, ${written(stood?.limited)}, ${stood?.startedBy ?? null})`,
      );
  }
}

/** Whether a call sees one of the things that rows name, or one of them names none. */
function isAnySeen(state: State, ctx: Parameters<typeof viewOf>[1], rows: readonly Row[]): boolean {
  return rows.some((row) => {
    const target = parsed<Thing>(row.target);
    if (target === null) return true;
    const stood =
      row.stood === 1
        ? ({
            limited: parsed<C.TargetLimit>(row.limited),
            startedBy: row.started_by ?? null,
            cited: null,
            through: [],
            compared: null,
          } as C.LegStood)
        : null;
    return isLeg(target)
      ? targetSeen(state, ctx, target, stood) === "seen"
      : idSeen(state, ctx, target.document, stood, true);
  });
}
const said = (seen: boolean) => (seen ? "seen" : "withheld");

// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export const linesSeen: typeof C.linesSeen = (held, ctx, question, places) => {
  const state = State.of(held);
  const isHeld = viewOf(state, ctx, question) !== null;
  return places.map((place) => {
    const [line] = isHeld
      ? state.rows(sql`SELECT did, target, stood FROM ${ACT} WHERE question = ${question} AND place = ${place}`)
      : [];
    if (line === undefined) return "withheld";
    const target = parsed<LegTarget>(line.target);
    if (target !== null)
      return targetSeen(state, ctx, target, line.stood === null ? null : unpacked(state, target, String(line.stood)));
    const row = ACTS[line.did as keyof typeof ACTS] as (typeof ACTS)[keyof typeof ACTS] | undefined;
    if (row?.onThings !== true) return "seen";
    const on = state.rows(sql`SELECT * FROM ${ACT_ON} WHERE place = ${place}`);
    return said(on.length === 0 || isAnySeen(state, ctx, on));
  });
};

// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export const movesSeen: typeof C.movesSeen = (held, ctx, question, instants) => {
  const state = State.of(held);
  const isHeld = viewOf(state, ctx, question) !== null;
  return instants.map((at) => {
    if (!isHeld) return "withheld";
    const on = state.rows(sql`SELECT * FROM ${ACT_ON} WHERE question = ${question} AND set_off = ${at}`);
    // Every act that set one off has a row. An instant with none is no act's, such as that of a replay.
    return said(isAnySeen(state, ctx, on));
  });
};

// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const movesOn: typeof C.movesOn = (held, question, instants) => {
  const state = State.of(held);
  return instants.map((at) => {
    const on = state.rows(
      sql`SELECT target, started_by FROM ${ACT_ON} WHERE question = ${question} AND set_off = ${at} AND target IS NOT NULL`,
    );
    const ids = on.flatMap(({ target, started_by }) => [
      ...thingNames(JSON.parse(String(target)) as Thing),
      ...(started_by === null ? [] : [String(started_by) as Id<string>]),
    ]);
    return [...new Set(ids)];
  });
};
