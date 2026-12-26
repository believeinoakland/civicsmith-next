// Removing for good what a member wrote: of the act that made a version, or of a proposed theory.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type OneBundle,
  sql,
  type Transaction,
  type WholeStore,
} from "@civicsmith/kernel-store";
import { ACTION_TEXT_MAX } from "@civicsmith/slice-action";
import type { RemovedUnderHold } from "@civicsmith/slice-litigation-holds";
import type * as C from "../contract.ts";
import { Eyes } from "./eyes.ts";
import { actsIn } from "./judge.ts";
import { inSession, keep, runIn, State } from "./state.ts";
import { PROPOSAL_WORDS, REMOVED, WORDS } from "./tables.ts";
import { proposalSeen } from "./theories.ts";
import { accept, limitOf, refuse, refuseOf, spelled } from "./values.ts";

type ExpungeRefused = typeof C.expungeFromPackets extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type Asked = { readonly act: string } | { readonly proposal: string };
/** What one of the things named comes to: its rows, and what the hold is asked of. A proposal belongs to no bundle. */
type Target = {
  readonly what: string;
  readonly packet: C.PacketId | null;
  readonly project: Id<string> | null;
  readonly over: OneBundle | WholeStore;
};

function targetOf(eyes: Eyes, asked: Asked): Target | null {
  if ("proposal" in asked) {
    const held = proposalSeen(eyes, asked.proposal);
    return held === null ? null : { what: held.proposal, packet: null, project: held.project, over: { form: "whole" } };
  }
  const made = eyes.state.versionOfAct(asked.act);
  const known = made === null ? null : eyes.packet(made.packet);
  if (made === null || known === null) return null;
  const { packet, project } = known.packet;
  return { what: made.act, packet, project, over: { form: "bundle", bundle: packet } };
}
/** Judges who removes what: the caller sees each, holds contribute, and may act in the project of each. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function targetsOf(state: State, ctx: CallContext, what: readonly Asked[]) {
  if (!inSession(ctx)) return refuse("not_a_session");
  const eyes = new Eyes(state, ctx);
  const targets = new Map<string, Target>();
  const unseen: Id<string>[] = [];
  for (const asked of what) {
    const target = targetOf(eyes, asked);
    if (target === null) unseen.push(("act" in asked ? asked.act : asked.proposal) as Id<string>);
    else targets.set(target.what, target);
  }
  if (unseen.length > 0) return refuse("nothing_there", { items: unseen });
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  for (const { project } of targets.values()) {
    const place = actsIn(state, ctx, project);
    if (place !== null) return refuse(place);
  }
  return accept([...targets.values()] as readonly Target[]);
}
/** Why a hold stops a removal, or `null`: it stops one for confidentiality alone, and so does not knowing. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const stopped = (ground: ExpungeGround, stands: boolean | null) =>
  ground.ground !== "confidential" || stands === false ? null : stands === null ? "hold_unknown" : "hold_in_place";

export async function expungeRun(
  state: State,
  ctx: CallContext,
  asked: { readonly what: readonly Asked[]; readonly ground: ExpungeGround; readonly reason: string },
): Promise<Outcome<{ readonly expunged: true }, ExpungeRefused, OffendingItems>> {
  const { ground } = asked;
  const { store, demandKinds } = state.given;
  if (asked.what.length === 0) return refuse("arguments_malformed");
  const targets = targetsOf(state, ctx, asked.what);
  if (!targets.ok) return targets;
  if (ground.ground === "court_order" && ground.order.trim() === "") return refuse("ground_incomplete");
  if (ground.ground === "lawful_demand") {
    if (ground.demand.trim() === "") return refuse("ground_incomplete");
    if (!demandKinds().includes(ground.demandKind)) return refuse("demand_kind_unlisted");
  }
  const reason = spelled(asked.reason, "reason", ACTION_TEXT_MAX.long);
  if (!reason.ok) return reason;
  if (beginsWithAddress(reason.value)) return refuseOf("text_malformed", "reason");

  // Every hold is asked before anything goes, and once more of each as it goes.
  for (const { over } of targets.value) {
    const stands = stopped(ground, await askHold(store, over, (hold) => hold.stands));
    if (stands !== null) return refuse(stands);
  }
  for (const target of targets.value) {
    const removed = await askHold(store, target.over, (hold) =>
      state.transact(ctx, (tx): Outcome<true, ExpungeRefused, OffendingItems> => {
        const still = targetsOf(state, ctx, [
          target.packet === null ? { proposal: target.what } : { act: target.what },
        ]);
        if (!still.ok) return still;
        return removeWords(state, tx, target, ground, reason.value, ctx.caller, hold);
      }),
    );
    if (!removed.ok) return removed;
  }
  return accept({ expunged: true });
}

/** Removes all that one act or one proposal holds, a tombstone in its place, and keeps who did it, why, and what the
 *  hold's check answered. Where it is gone already nothing is done. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function removeWords(
  state: State,
  tx: Transaction,
  { what, packet, project }: Target,
  ground: ExpungeGround,
  reason: string,
  by: Actor,
  hold: HoldAnswer,
): Outcome<true, ExpungeRefused, OffendingItems> {
  const left =
    packet === null
      ? expunge(tx, PROPOSAL_WORDS, { proposal: what }, ground, by, hold)
      : expunge(tx, WORDS, { act: what, packet }, ground, by, hold);
  if (!left.ok) {
    const { code } = left;
    if (code === "nothing_to_expunge") return accept(true);
    if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
    throw new TypeError(`counsel-packets: an expunging was refused (${code})`);
  }
  const position = lastPosition(state) + 1;
  keep(tx, "position", position);
  const held = hold.stands === false ? "none" : hold.stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${REMOVED} (position, what, over, project, ground, reason, by_actor, at, hold) VALUES (${position}, ${what}, ${packet}, ${project}, ${ground.ground}, ${reason}, ${by}, ${state.instant()}, ${held})`,
  );
  return accept(true);
}
/** The last position given: as it is kept, or, in a copy put back, as the removals say. */
export const lastPosition = (state: State): number => {
  const [row] = state.rows(sql`SELECT max(position) AS last FROM ${REMOVED}`);
  return Math.max(Number(state.kept("position") ?? 0), Number(row?.last ?? 0));
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const packetsExpungedUnderHold: typeof C.packetsExpungedUnderHold = (handle, after, limit) => {
  const rows = State.of(handle).rows(
    sql`SELECT * FROM ${REMOVED} WHERE position > ${Number(after ?? 0)} AND hold <> 'none' ORDER BY position LIMIT ${limitOf(limit, 1000)}`,
  );
  const removed = rows.map(
    (row) =>
      ({
        over: row.over,
        project: row.project,
        ground: String(row.ground),
        by: String(row.by_actor),
        at: String(row.at) as Instant,
        hold: String(row.hold),
      }) as unknown as RemovedUnderHold,
  );
  const last = rows.at(-1);
  return { removed, next: last === undefined ? after : String(last.position) };
};
