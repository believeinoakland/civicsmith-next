// Every text members wrote on an aspiration or a goal, and removing for good what may not be held.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { askHoldOf, type ExpungeGround, expunge, sql } from "@civicsmith/kernel-store";
import { TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "@civicsmith/slice-understanding";
import type * as C from "../contract.ts";
import { type ArgsOf, ASPIRATION_ID, GOAL_ID } from "./declare.ts";
import { goalHeld } from "./goals.ts";
import { actsOn, aspirationSeen, seesAct } from "./held.ts";
import {
  type Act,
  actHeld,
  actRefused,
  DIDS,
  lastOf,
  NEWEST_FIRST,
  nextOf,
  pageOf,
  readsThinking,
  runIn,
  State,
  writtenBy,
} from "./state.ts";
import { ACT, CHANGED, REMOVAL, UNDER_HOLD, WORDS } from "./tables.ts";
import { accept, limitOf, once, refuse, textOf } from "./values.ts";

// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function wordsRun(state: State, ctx: CallContext, args: ArgsOf<"aspirationWords">) {
  const thing = aspirationSeen(state, ctx, args.of)?.aspiration ?? goalHeld(state, ctx, args.of)?.goal ?? null;
  if (thing === null) {
    const [aspiration, goal] = [parseId(ASPIRATION_ID, args.of), parseId(GOAL_ID, args.of)];
    return refuse("thing_unknown", aspiration.ok || goal.ok ? { items: [args.of as Id<string>] } : {});
  }
  // What stands is told by the acts the call sees, so that one it doesn't see shows in nothing.
  const acts = actsOn(state, thing).filter((act) => seesAct(state, ctx, act));
  const standing = new Set(lastOf(acts).map((act) => act.act));
  const found = acts.flatMap((act) => act.texts.map((text, place) => ({ act, text, place })));
  const asked = { after: args.after, limit: limitOf(args.limit, UNDERSTANDING_PAGE_MAX) };
  const page = pageOf(
    state,
    JSON.stringify(["words", thing]),
    asked,
    found,
    ({ act, place }) => [NEWEST_FIRST - act.n, place],
    2,
  );
  if (!page.ok) return page;
  return accept({
    items: page.value.items.map(
      ({ act, text }): C.AspirationWordsKept => ({
        on: DIDS[act.did].on,
        text,
        written: writtenBy(state, act.act, text),
        by: act.by,
        at: act.at,
        stands: standing.has(act.act),
      }),
    ),
    next: page.value.next,
  });
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function expungeRun(state: State, ctx: CallContext, args: ArgsOf<"expungeFromAspirations">) {
  const ground: ExpungeGround = args.ground;
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const acts: Act[] = [];
    const missing: RefusalFact[] = [];
    for (const asked of once(args.acts)) {
      const act = actHeld(state, asked);
      const wrote = act !== null && act.texts.some((text) => writtenBy(state, act.act, text).words !== null);
      if (act !== null && wrote && seesAct(state, ctx, act)) acts.push(act);
      else missing.push({ name: "act", value: asked });
    }
    return acts.length === 0 || missing.length > 0 ? refuse("nothing_there", { facts: missing }) : accept(acts);
  };
  const first = judge();
  if (!first.ok) return first;
  const incomplete =
    (ground.ground === "court_order" && ground.order.trim() === "") ||
    (ground.ground === "lawful_demand" && (ground.demandKind.trim() === "" || ground.demand.trim() === ""));
  if (incomplete) return refuse("ground_incomplete");
  if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted", { facts: [{ name: "kind", value: ground.demandKind }] });
  const reason = textOf("reason", { words: args.reason, drafted: null }, TEXT_MAX.reason);
  if (!reason.ok) return reason;
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  if (beginsWithAddress(reason.value.words))
    return refuse("text_malformed", { facts: [{ name: "field", code: "reason" }] });
  // Words are kept with the project they were written in, and that is the bundle a hold is asked of where all are one's.
  const [project, ...others] = once(first.value.map((act) => act.project));
  const over = others.length > 0 || project === undefined ? null : project;
  // Words on a link are read by some who don't see its project in full, and a hold on that may not be told them.
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const asking = {
    over: over === null ? ({ form: "whole" } as const) : ({ form: "bundle", bundle: over } as const),
    ...{ ground: ground.ground, unseen: over !== null && !readsThinking(ctx, over) },
  };
  return askHoldOf(state.given.store, asking, (hold) =>
    state.transact(ctx, (tx) => {
      const acts = judge();
      if (!acts.ok) return acts;
      for (const { act, texts } of acts.value)
        for (const text of texts) {
          const left = expunge(tx, WORDS, { act, text }, ground, ctx.caller, hold);
          if (left.ok || left.code === "nothing_to_expunge") continue;
          if (left.code === "hold_in_place" || left.code === "hold_unknown" || left.code === "ground_incomplete")
            return refuse(left.code);
          throw new TypeError(`aspirations: an expunging was refused (${left.code})`);
        }
      const removal = state.drawn();
      const at = state.instant();
      const names = JSON.stringify(acts.value.map(({ act }) => act));
      runIn(
        tx,
        sql`INSERT INTO ${REMOVAL} (removal, acts, project, by_actor, at, ground, reason) VALUES (${removal}, ${names}, ${over}, ${ctx.caller}, ${at}, ${JSON.stringify(ground)}, ${reason.value.words})`,
      );
      if (hold.stands !== false)
        runIn(
          tx,
          sql`INSERT INTO ${UNDER_HOLD} (position, removal, hold, project) VALUES (${nextOf(tx, "under_hold")}, ${removal}, ${hold.stands === null ? "unknown" : "in_place"}, ${over})`,
        );
      return accept({ expunged: true as const });
    }),
  );
}

// ---- the feeds ----

// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const aspirationsChangedAfter: typeof C.aspirationsChangedAfter = (handle, after, limit) => {
  const state = State.of(handle);
  const changes = state
    .rows(
      sql`SELECT c.position, a.did, a.by_actor, a.at, a.project, a.thing FROM ${CHANGED} c JOIN ${ACT} a ON a.act = c.act WHERE c.position > ${after ?? 0} ORDER BY c.position LIMIT ${limitOf(limit, Number.MAX_SAFE_INTEGER)}`,
    )
    .map(
      (row) =>
        ({
          position: Number(row.position),
          did: DIDS[row.did as Act["did"]].told,
          by: row.by_actor,
          at: row.at,
          project: row.project as Id<string> | null,
          of: row.thing,
        }) as unknown as C.AspirationChanged,
    );
  return { changes, next: changes.at(-1)?.position ?? after };
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const aspirationsExpungedUnderHold: typeof C.aspirationsExpungedUnderHold = (handle, after, limit) => {
  const state = State.of(handle);
  type One = ReturnType<typeof C.aspirationsExpungedUnderHold>["expunged"][number];
  const expunged = state
    .rows(
      sql`SELECT u.position, u.hold, r.project, r.ground, r.by_actor, r.at FROM ${UNDER_HOLD} u JOIN ${REMOVAL} r ON r.removal = u.removal WHERE u.position > ${after ?? 0} ORDER BY u.position LIMIT ${limitOf(limit, Number.MAX_SAFE_INTEGER)}`,
    )
    .map(
      (row) =>
        ({
          position: Number(row.position),
          over: row.project,
          ground: (JSON.parse(String(row.ground)) as ExpungeGround).ground,
          by: row.by_actor,
          at: row.at,
          hold: row.hold,
        }) as unknown as One,
    );
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
