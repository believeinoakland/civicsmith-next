// Removing for good what may not be held, by the acts that wrote it: the words of each, wherever they stand here, the
// record's document of the plan and its versions among them. Plan by plan, each in one commit, once every hold is
// asked; an AI's words beside an option apart (`forgetting.ts`). Then the feed of the removals that went on under a hold.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { RemovedUnderHold } from "@civicsmith/slice-litigation-holds";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { takeLeft } from "./forgetting.ts";
import { PROPOSED } from "./options.ts";
import { type ActHeld, type PlanRows, rowsOfAct, type Said } from "./rows.ts";
import { callRefused, doorOf, seesAct } from "./sight.ts";
import { orNothing, State } from "./state.ts";
import { surfaceForgets, tellRecord } from "./surface.ts";
import { ACT, PLAN, WORDS } from "./tables.ts";
import { accept, limitOf, naming, PLAN_MAX, PLANS_PAGE_MAX, refuse, type Text, telling, textOf } from "./values.ts";
import { beginAct } from "./words.ts";

type Args = ArgsOf<typeof C.expungeFromPlan>;
type Refused =
  | NotASession
  | CapabilityMissing
  | PositionCode
  | "text_malformed"
  | "nothing_there"
  | "ground_incomplete"
  | "demand_kind_unlisted"
  | "hold_in_place"
  | "hold_unknown";

/** The reason, which stands for as long as the plan does: no act cuts it later. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function reasonOf(words: string): Outcome<Text, "text_malformed", OffendingItems> {
  const reason = textOf({ words, drafted: null }, PLAN_MAX.note, "reason");
  return reason.ok && beginsWithAddress(reason.value.words)
    ? refuse("text_malformed", telling({ field: "reason" }))
    : reason;
}
/** The ground, with what it must name. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundOf(state: State, ground: Args["ground"]): Outcome<ExpungeGround, Refused, OffendingItems> {
  const named =
    ground.ground === "court_order"
      ? [ground.order]
      : ground.ground === "lawful_demand"
        ? [ground.demandKind, ground.demand]
        : [];
  if (named.some((name) => name.trim() === "")) return refuse("ground_incomplete");
  if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted");
  return accept(ground as ExpungeGround);
}

type OfOnePlan = { readonly rows: PlanRows; readonly acts: readonly ActHeld[] };
/** The acts named, plan by plan, each held, told to the caller and with words of its own; or why not. An expunging's own
 *  reason is no such words. A closed plan's words go like any other's. */
function found(
  state: State,
  ctx: CallContext,
  ids: readonly string[],
): Outcome<readonly OfOnePlan[], Refused, OffendingItems> {
  const plans = new Map<string, OfOnePlan>();
  const missing: string[] = [];
  const refused = new Map<PositionCode | NotASession | CapabilityMissing, string[]>();
  for (const id of new Set(ids)) {
    const door = doorOf(state, ctx, rowsOfAct(state, id)?.plan);
    const act = door?.rows.actHeld(id) ?? null;
    const writes = act !== null && act.did !== "expunged" && Object.keys(act.wrote).length > 0;
    if (door === null || act === null || !writes || !seesAct(door.rows, door.eyes, act)) missing.push(id);
    else if (door.refused !== null) refused.set(door.refused, [...(refused.get(door.refused) ?? []), id]);
    else {
      const { rows, acts } = plans.get(door.rows.plan) ?? { rows: door.rows, acts: [] };
      plans.set(rows.plan, { rows, acts: [...acts, act] });
    }
  }
  if (missing.length > 0) return refuse("nothing_there", naming(...missing));
  for (const [code, items] of refused) return refuse(code, naming(...items));
  return accept([...plans.values()]);
}
/** Whether an AI's own words stand under an act: what it proposed and a member changed, beside the option they made of it.
 *  Those may rest on anything that its run had read, so they go apart, by the hold's answer for the whole team
 *  (`takeLeft`), and what the member wrote by the plan's. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const holdsAisWords = (rows: PlanRows, act: string): boolean =>
  rows.texts.get(act)?.has(PROPOSED) === true &&
  rows.options.some(
    ({ act: made, origin }) =>
      made === act && origin.from === "proposal" && origin.machine && origin.uptake !== "as_proposed",
  );
type Going = {
  readonly act: ActHeld;
  /** The slots that go, where an AI's words are left behind; `null` where all goes that the act wrote. */
  readonly slots: readonly string[] | null;
};
/** What goes of the acts by the plan's hold. One whose words were expunged before is passed over, though an AI's are left. */
const goingOf = ({ rows, acts }: OfOnePlan): readonly Going[] =>
  acts.flatMap((act): readonly Going[] => {
    const held = [...(rows.texts.get(act.act)?.keys() ?? [])];
    if (!holdsAisWords(rows, act.act)) return held.length === 0 ? [] : [{ act, slots: null }];
    const slots = held.filter((slot) => slot !== PROPOSED);
    return slots.length === 0 ? [] : [{ act, slots }];
  });

/** Removes what the acts wrote, in the plan's one commit, and writes what was done: one act of the history for each,
 *  which all give the one reason. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function remove(
  tx: Transaction,
  state: State,
  ctx: CallContext,
  of: OfOnePlan,
  { ground, reason, hold }: { readonly ground: ExpungeGround; readonly reason: Text; readonly hold: HoldAnswer },
): Outcome<true, Refused, OffendingItems> {
  const going = goingOf(of);
  if (going.length === 0) return accept(true);
  const { plan } = of.rows;
  const answered: Said["expunged"]["hold"] =
    hold.stands === false ? null : hold.stands === null ? "unknown" : "in_place";
  const at = state.instant();
  let why: ActHeld["why"] = null;
  for (const { act: held, slots } of going) {
    const { act, on } = held;
    for (const key of slots === null ? [{ act, plan }] : slots.map((slot) => ({ act, slot, plan }))) {
      const left = expunge(tx, WORDS, key, ground, ctx.caller, hold);
      if (left.ok) continue;
      const { code } = left;
      if (code === "hold_in_place" || code === "hold_unknown") return refuse(code, naming(act));
      if (code === "ground_incomplete") return refuse(code);
      throw new TypeError(`plans: an expunging was refused (${code})`);
    }
    const did = beginAct(tx, state, plan, ctx.caller, at);
    why ??= did.write("reason", reason);
    did.done("expunged", { on, said: { act, ground, hold: answered }, why });
  }
  tellRecord(tx, state, ctx, plan);
  surfaceForgets(
    tx,
    state,
    ctx,
    plan,
    going.map(({ act }) => act.act),
    { ground, hold },
  );
  return accept(true);
}

export async function expungeRun(
  state: State,
  ctx: CallContext,
  args: Args,
): Promise<Outcome<{ readonly expunged: true }, Refused, OffendingItems>> {
  const refused = callRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const reason = reasonOf(args.reason);
  if (!reason.ok) return reason;
  const ground = groundOf(state, args.ground);
  if (!ground.ok) return ground;
  const ids = args.what.map(({ act }) => act);
  const first = found(state, ctx, ids);
  if (!first.ok) return first;
  const { store } = state.given;
  const going = first.value.filter((of) => goingOf(of).length > 0);
  // Of a repeated act these alone may be left, on another ground than before.
  const ais = first.value.flatMap(({ rows, acts }) =>
    acts.flatMap(({ act }) => (holdsAisWords(rows, act) ? [act] : [])),
  );

  const asking = ({ rows }: OfOnePlan) =>
    ({ over: { form: "bundle", bundle: rows.plan }, ground: ground.value.ground }) as const;
  // Every hold is asked before anything goes, so that what one of them stops leaves the other plans whole too.
  if (ground.value.ground === "confidential")
    for (const of of going) {
      const stands = await askHoldOf(store, asking(of), (hold) => hold.stands);
      if (stands !== false)
        return stands === null
          ? // The plan too, which the hold was asked over: a member's answer whether it bears on a dispute goes by that.
            refuse("hold_unknown", naming(...goingOf(of).map(({ act }) => act.act), of.rows.plan))
          : refuse("hold_in_place", naming(...goingOf(of).map(({ act }) => act.act)));
    }
  for (const of of going) {
    const done = await askHoldOf(store, asking(of), (hold) =>
      state.transact(ctx, (tx): Outcome<true, Refused, OffendingItems> => {
        const now = found(
          state,
          ctx,
          of.acts.map(({ act }) => act),
        );
        if (!now.ok) return now;
        const [still] = now.value;
        return still === undefined
          ? accept(true)
          : remove(tx, state, ctx, still, { ground: ground.value, reason: reason.value, hold });
      }),
    );
    if (!done.ok) return done;
  }
  if (ais.length > 0)
    try {
      await takeLeft(state, { acts: ais, ground: ground.value, by: ctx.caller });
    } finally {
      // What is left, by a hold or a stop, is the consumer's.
      await arm(state.given.scheduler);
    }
  return accept({ expunged: true });
}

/** One expunging of a plan is told once, however many acts it named: by the first, which holds the reason. */
export const plansExpungedUnderHold: typeof C.plansExpungedUnderHold = (handle, after, limit) => {
  const rows = State.of(handle).rows(
    sql`SELECT a.plan, a.by_actor, a.at, a.detail, a.write_order, p.project FROM ${ACT} a JOIN ${PLAN} p ON p.plan = a.plan WHERE a.did = 'expunged' AND a.write_order > ${Number(after ?? 0)} AND json_extract(a.detail, '$.hold') IS NOT NULL AND json_extract(a.why, '$.act') = a.act ORDER BY a.write_order LIMIT ${limitOf(limit, PLANS_PAGE_MAX)}`,
  );
  const removed = rows.map((row) => {
    const { ground, hold } = JSON.parse(String(row.detail)) as Said["expunged"];
    return {
      over: String(row.plan),
      project: orNothing(row.project),
      ground: ground.ground,
      by: String(row.by_actor),
      at: String(row.at),
      hold,
    } as unknown as RemovedUnderHold;
  });
  const last = rows.at(-1);
  return { removed, next: last === undefined ? after : String(last.write_order) };
};
