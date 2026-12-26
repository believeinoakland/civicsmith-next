// What bears for and against a hypothesis, in each member's judgment. A leg of the question and the thing that leg is on
// are one: `legsOf` says which, for what is judged now and for what was judged before, so that a judgment stays the
// same one where its leg is withdrawn, moved to the other side or cited anew.
import { canonicalJson, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { LegRole, LegTarget } from "@civicsmith/slice-basis";
import { type LegKey, type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { basesHeld } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { type ArgsOf, SIDE_BY_SIDE_MAX, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./declare.ts";
import { type Held, hypothesisFor, shown, standsNow, stateOf } from "./hypotheses.ts";
import { Look, matterOf, type Named, type NamedAs, namedBy, writeNamed } from "./named.ts";
import { actRefused, runIn, type State, writeAct } from "./state.ts";
import { ACT, BEARING, NAMED } from "./tables.ts";
import { type ActHeld, actIn, wordingJudged, writtenIn } from "./texts.ts";
import { accept, fact, limitOf, overBound, refuse, textOrNull } from "./values.ts";

// ---- the legs of a question ----

type Leg = {
  readonly key: LegKey;
  readonly role: LegRole;
  readonly seen: boolean;
  /** Whether it is in the live basis; one that only an accepted version holds is a leg of the question too. */
  readonly live: boolean;
  /** What it is on, in the one spelling of a thing. */
  readonly thing: string;
  readonly target: LegTarget;
};
/** Every leg a question holds that the call may be told of or not (`seen`): its live basis first, in the order cited. */
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
export function legsOf(look: Look, question: QuestionId): ReadonlyMap<string, Leg> {
  const legs = new Map<string, Leg>();
  for (let after: string | null = null; ; ) {
    const page = basesHeld(look.state.given.reading, look.ctx, question, after, 50);
    if (!page.ok) return legs;
    for (const { legs: held, version } of page.value.items)
      for (const { leg: key, role, seen, target } of held)
        if (!legs.has(key)) legs.set(key, { key, role, seen, live: version === null, thing: thingOf(target), target });
    after = page.value.next;
    if (after === null) return legs;
  }
}
const thingKey = ({ record, address }: Pick<Named, "record" | "address">): string => JSON.stringify([record, address]);
/** What a leg is on, whatever its role: the record or passage, where it is on just one; else a digest of its target. */
function thingOf(target: LegTarget): string {
  const of = (record: string, address: string | null = null) => thingKey({ record, address });
  if (target.kind === "content") return of(target.document, target.address);
  if (target.kind === "inquiry") return of(target.inquiry);
  if (target.kind === "calculation") return of(target.calculation);
  if (target.kind === "standard" && target.portion === null) return of(target.norm);
  return sha256(canonicalJson(target as unknown as JsonValue));
}
/** Whether a thing is one record or passage, which can be told by itself once no leg is on it. */
const isTellable = (thing: string): boolean => thing.startsWith("[");
/** The ids a leg's target names, by which it is judged who may see it once the question holds it no longer. */
function idsIn(target: LegTarget): readonly C.MatterAsked[] {
  if (target.kind === "content") return [{ piece: { document: target.document, address: target.address } }];
  if (target.kind === "inquiry") return [{ record: target.inquiry }];
  if (target.kind === "calculation") return [{ record: target.calculation }];
  if (target.kind === "standard") return [{ record: target.norm }];
  if (target.kind === "occurrence") return [{ record: target.obligation }];
  if (target.kind === "derived_connection") return [{ record: target.from }, { record: target.to }];
  return [{ record: target.kind === "published_case" ? target.case : target.imported }];
}

// ---- judgments, as they stand ----

/** One member's judgment, as it was written. */
export type Judged = {
  readonly act: ActHeld;
  readonly leg: string | null;
  readonly bears: C.Bears | null;
  /** The act by which the hypothesis said what it said then. */
  readonly form: string;
  readonly named: readonly NamedAs[];
  /** What it weighs, spelled the one way: the leg, where the question has one on the thing; else the thing. */
  readonly on: string;
};
const LEG = "leg/";
/** The one spelling of what is weighed: a thing that is a leg of the question is always the leg, a live one before one
 *  that only an accepted version holds; and of two legs on one thing, that which was weighed. */
function spelled(legs: ReadonlyMap<string, Leg>, leg: string | null, thing: string): string {
  if (leg !== null && legs.get(leg)?.live === true) return `${LEG}${leg}`;
  const own = [...legs.values()].find((one) => one.thing === thing);
  return own === undefined ? thing : `${LEG}${own.key}`;
}
/** Every judgment ever written on a hypothesis, oldest first, whoever may see it. */
export function judgedOn(state: State, legs: ReadonlyMap<string, Leg>, hypothesis: C.HypothesisId): readonly Judged[] {
  return state
    .rows(
      sql`SELECT a.*, b.leg, b.thing, b.bears, b.form FROM ${ACT} a JOIN ${BEARING} b ON b.act = a.act WHERE a.hypothesis = ${hypothesis} ORDER BY a.n`,
    )
    .map((row) => {
      const act = actIn(row);
      const named = namedBy(state, NAMED, act.act);
      const leg = textOrNull(row.leg);
      const bears = textOrNull(row.bears) as C.Bears | null;
      return { act, leg, bears, form: String(row.form), named, on: spelled(legs, leg, String(row.thing)) };
    });
}
/** The judgments that stand: each member's last on each thing, but where they took it back. */
// canon:7016j9 — Six forms present a contradiction, one per purpose
export function standing(all: readonly Judged[]): readonly Judged[] {
  const last = new Map<string, Judged>();
  for (const one of all) last.set(JSON.stringify([one.act.by, one.on]), one);
  return all.filter((one) => one.bears !== null && last.get(JSON.stringify([one.act.by, one.on])) === one);
}
/** Whether the call may see what a judgment weighs: a leg the question holds, as the question's own reading says; and
 *  anything else by what was named. */
export function weighedSeen(look: Look, legs: ReadonlyMap<string, Leg>, one: Judged): boolean {
  const leg = one.on.startsWith(LEG) ? legs.get(one.on.slice(LEG.length)) : undefined;
  return leg === undefined ? one.named.every((thing) => look.sees(thing)) : leg.seen;
}
/** Whether what a judgment weighs can be told: a leg, or one record or passage. */
const isToldOf = ({ on }: Judged): boolean => on.startsWith(LEG) || isTellable(on);
const weighedOf = (one: Judged): C.Weighed =>
  one.on.startsWith(LEG) ? { leg: one.on.slice(LEG.length) as LegKey } : matterOf(one.named[0] as Named);
/** Why something was judged to bear, as it may be shown. */
export const whyOf = (look: Look, { act, named }: Judged): C.Written | null =>
  writtenIn(look.state, act, "why", look.withholds(act.at, named));
function bearingOf(look: Look, held: Held, one: Judged): C.Bearing {
  return {
    hypothesis: held.id,
    weighed: weighedOf(one),
    bears: one.bears as C.Bears,
    by: one.act.by as Actor,
    at: one.act.at as Instant,
    why: whyOf(look, one),
    beforeRevision: one.form !== standsNow(held).act.act,
  };
}

// ---- saying how something bears ----

export async function sayBearingRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.sayBearing>) {
  return state.act(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const look = new Look(state, ctx);
    const held = hypothesisFor(look, args.hypothesis);
    if (held === null) return refuse("hypothesis_unknown");
    if (stateOf(held) === "withdrawn") return refuse("hypothesis_withdrawn");
    const legs = legsOf(look, held.question);
    const weighed = weighedNow(look, legs, args.weighed);
    if (!weighed.ok) return weighed;
    const why = wordingJudged(args.why, TEXT_MAX.reason, "why");
    if (!why.ok) return why;
    const { leg, named, on, thing } = weighed.value;
    const own = standing(judgedOn(state, legs, held.id)).some((one) => one.act.by === ctx.caller && one.on === on);
    // Nothing to take back leaves nothing to write.
    if (args.bears === null && !own) return accept({ bearing: null });
    return accept(writeBearing(state, tx, ctx, held, { leg, thing, named, bears: args.bears, why: why.value }));
  });
}
/** What is given to be weighed: a leg of the question that the call may see; or a thing it may see that is no leg. */
function weighedNow(look: Look, legs: ReadonlyMap<string, Leg>, asked: C.WeighedAsked) {
  let leg: Leg | undefined;
  if ("leg" in asked) {
    leg = legs.get(asked.leg);
    if (leg === undefined || !leg.seen) return refuse("leg_unknown", { facts: [fact("leg", asked.leg)] });
    leg = legs.get(spelled(legs, leg.key, leg.thing).slice(LEG.length)) ?? leg;
  } else {
    const thing = look.name(asked);
    if (thing === null) return refuse("matter_unknown", { facts: [fact("place", 0)] });
    const key = thingKey(thing);
    const on = spelled(legs, null, key);
    if (!on.startsWith(LEG))
      return accept({ leg: null, on, thing: key, named: [{ ...thing, role: "weighed" } as NamedAs] });
    leg = legs.get(on.slice(LEG.length)) as Leg;
  }
  // What can't be named by itself, as another team's finding, is limited to nobody once the question lets go of it.
  const named = idsIn(leg.target).map((asked): NamedAs => {
    const unnamed = { held: "row", record: "record" in asked ? asked.record : asked.piece.document } as const;
    return { ...(look.name(asked) ?? { ...unnamed, address: null, limited: [] }), role: "leg" };
  });
  return accept({ leg: leg.key as string, on: `${LEG}${leg.key}`, thing: leg.thing, named });
}
function writeBearing(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  held: Held,
  said: {
    readonly leg: string | null;
    readonly thing: string;
    readonly named: readonly NamedAs[];
    readonly bears: C.Bears | null;
    readonly why: Parameters<typeof writeAct>[3]["texts"]["why"] | null;
  },
): { readonly bearing: C.Bearing | null } {
  const { id, project, question } = held;
  const texts = { why: said.why ?? null };
  const { act } = writeAct(state, tx, ctx.caller, { did: "bearing", project, question, hypothesis: id, texts });
  const form = standsNow(held).act.act;
  runIn(
    tx,
    sql`INSERT INTO ${BEARING} (act, leg, thing, bears, form, bundle) VALUES (${act}, ${said.leg}, ${said.thing}, ${said.bears}, ${form}, ${question})`,
  );
  writeNamed(state, tx, NAMED, act, question, said.named);
  if (said.bears === null) return { bearing: null };
  const look = new Look(state, ctx);
  const one = judgedOn(state, legsOf(look, question), id).at(-1) as Judged;
  return { bearing: bearingOf(look, held, one) };
}

// ---- side by side ----

// canon:7016j9 — Six forms present a contradiction, one per purpose
// canon:hdf862 — Hunches and hypotheses have a place, but are never facts and never influence findings
export async function sideBySideRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.weighSideBySide>) {
  if (!questionOf(state.given.inquiries, ctx, args.question).ok) return refuse("question_unknown");
  const asked = [...new Set(args.hypotheses)];
  if (asked.length < 1 || asked.length > SIDE_BY_SIDE_MAX)
    return refuse("side_by_side_miscounted", { facts: overBound(asked.length, SIDE_BY_SIDE_MAX) });
  const look = new Look(state, ctx);
  const held: Held[] = [];
  for (const one of asked) {
    const seen = hypothesisFor(look, one);
    if (seen === null || seen.question !== args.question) return refuse("hypothesis_unknown");
    held.push(seen);
  }
  const list = `side by side/${args.question}/${JSON.stringify(asked)}`;
  const after = state.placeAfter(list, args.after);
  if (!after.ok) return after;

  const legs = legsOf(look, held[0]?.question as QuestionId);
  // The order in which each thing was first weighed, by the acts, which are numbered as they were written.
  const first = new Map<string, { readonly n: number; readonly one: Judged }>();
  const by = held.map((hypothesis) => {
    const all = judgedOn(state, legs, hypothesis.id).filter((one) => isToldOf(one) && weighedSeen(look, legs, one));
    for (const one of all) {
      const before = first.get(one.on);
      if (before === undefined || one.act.n < before.n) first.set(one.on, { n: one.act.n, one });
    }
    return { hypothesis, stands: standing(all) };
  });
  const rows = [...legs.values()]
    .filter(({ live, seen }) => live && seen)
    .map(({ key }) => ({ on: `${LEG}${key}`, weighed: { leg: key } as C.Weighed }));
  const judged = new Set(by.flatMap(({ stands }) => stands.map(({ on }) => on)));
  const live = new Set(rows.map(({ on }) => on));
  const rest = [...first.entries()].filter(([on]) => judged.has(on) && !live.has(on)).sort((a, b) => a[1].n - b[1].n);
  for (const [on, { one }] of rest) rows.push({ on, weighed: weighedOf(one) });

  const limit = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  const from = startAfter(rows, after.value);
  const page = rows.slice(from, from + limit);
  const last = page.at(-1);
  const next =
    from + limit < rows.length && last !== undefined
      ? state.positionAt(list, JSON.stringify([from + page.length, last.on]))
      : null;
  return accept({
    hypotheses: held.map((one) => shown(look, one)),
    items: page.map(({ on, weighed }) => ({
      weighed,
      role: on.startsWith(LEG) ? (legs.get(on.slice(LEG.length))?.role ?? null) : null,
      bearings: by.flatMap(({ hypothesis, stands }) =>
        stands.filter((one) => one.on === on).map((one) => bearingOf(look, hypothesis, one)),
      ),
    })),
    next,
  });
}
/** Where a page begins: after the row the page before ended with, or, where that is gone since, at the place it had. */
function startAfter(rows: readonly { readonly on: string }[], place: string | null): number {
  if (place === null) return 0;
  const [index, on] = JSON.parse(place) as [number, string];
  const at = rows.findIndex((row) => row.on === on);
  return at === -1 ? Math.min(index - 1, rows.length) : at + 1;
}
