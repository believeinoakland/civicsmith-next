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
import { inSession, keep, type PacketRow, runIn, State } from "./state.ts";
import { PROPOSAL_WORDS, REMOVED, THEORY, VERSION, WORDS } from "./tables.ts";
import { proposalSeen } from "./theories.ts";
import { accept, limitOf, refuse, refuseOf, spelled } from "./values.ts";

type ExpungeRefused = typeof C.expungeFromPackets extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type Asked = { readonly act: string } | { readonly proposal: string };
/** What one of the things named comes to: its rows, and what the hold is asked of. A proposal belongs to no bundle until
 *  a packet takes it, and to that packet from then on. */
type Target = {
  readonly asked: Asked;
  readonly what: string;
  readonly packet: C.PacketId | null;
  readonly project: Id<string> | null;
  readonly over: OneBundle | WholeStore;
};

function targetOf(eyes: Eyes, asked: Asked): Target | null {
  if ("proposal" in asked) {
    const held = proposalSeen(eyes, asked.proposal);
    if (held === null) return null;
    const what = held.proposal;
    if (held.packet === null) return { asked, what, packet: null, project: held.project, over: { form: "whole" } };
    // To whoever may not know of the packet that took it, it is gone with it: a hold there would tell of it.
    // canon:yw3b6b — A hidden project answers as an id that names nothing
    const taker = eyes.packet(held.packet)?.packet ?? null;
    return taker === null ? null : { asked, what, ...within(taker) };
  }
  const made = eyes.state.versionOfAct(asked.act);
  const known = made === null ? null : eyes.packet(made.packet);
  if (made === null || known === null) return null;
  return { asked, what: made.act, ...within(known.packet) };
}
const within = ({ packet, project }: PacketRow) =>
  ({ packet, project, over: { form: "bundle", bundle: packet } }) as const;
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
  for (const { asked: one } of targets.value) {
    const removed = await removeOne(state, ctx, one, ground, reason.value);
    if (!removed.ok) return removed;
  }
  return accept({ expunged: true });
}
/** Removes one of the things named, asked of the hold that it stands under as it goes: where a packet took a proposal
 *  while that was asked, it is asked again of the packet's, and that once at most, since it is taken once. */
async function removeOne(
  state: State,
  ctx: CallContext,
  asked: Asked,
  ground: ExpungeGround,
  reason: string,
): Promise<Outcome<"done" | "taken", ExpungeRefused, OffendingItems>> {
  const targets = targetsOf(state, ctx, [asked]);
  if (!targets.ok) return targets;
  const [target] = targets.value;
  if (target === undefined) return accept("done");
  const removed = await askHold(state.given.store, target.over, (hold) =>
    state.transact(ctx, (tx): Outcome<"done" | "taken", ExpungeRefused, OffendingItems> => {
      const still = targetsOf(state, ctx, [asked]);
      if (!still.ok) return still;
      if (still.value[0]?.packet !== target.packet) return accept("taken");
      return removeWords(state, tx, target, ground, reason, ctx.caller, hold);
    }),
  );
  return removed.ok && removed.value === "taken" ? removeOne(state, ctx, asked, ground, reason) : removed;
}

/** Removes all that one act or one proposal holds, and with an act what each proposal said that a theory of its version
 *  was taken from, a tombstone in the place of each; and keeps who did it, why, and what the hold's check answered. Where
 *  all of it is gone already nothing is done. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function removeWords(
  state: State,
  tx: Transaction,
  { asked, what, packet, project }: Target,
  ground: ExpungeGround,
  reason: string,
  by: Actor,
  hold: HoldAnswer,
): Outcome<"done", ExpungeRefused, OffendingItems> {
  const lefts =
    "proposal" in asked
      ? [expunge(tx, PROPOSAL_WORDS, { proposal: what, packet }, ground, by, hold)]
      : [
          expunge(tx, WORDS, { act: what, packet }, ground, by, hold),
          ...proposalsOf(state, what).map((proposal) =>
            expunge(tx, PROPOSAL_WORDS, { proposal, packet }, ground, by, hold),
          ),
        ];
  let isLeft = false;
  for (const left of lefts) {
    if (left.ok) isLeft = true;
    else if (left.code !== "nothing_to_expunge") {
      const { code } = left;
      if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
      throw new TypeError(`counsel-packets: an expunging was refused (${code})`);
    }
  }
  if (!isLeft) return accept("done");
  const position = lastPosition(state) + 1;
  keep(tx, "position", position);
  const held = hold.stands === false ? "none" : hold.stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${REMOVED} (position, what, over, project, ground, reason, by_actor, at, hold) VALUES (${position}, ${what}, ${packet}, ${project}, ${ground.ground}, ${reason}, ${by}, ${state.instant()}, ${held})`,
  );
  return accept("done");
}
/** The proposals that the theories of an act's version were taken from. */
const proposalsOf = (state: State, act: string): readonly string[] =>
  state
    .rows(
      sql`SELECT DISTINCT t.proposal FROM ${THEORY} t JOIN ${VERSION} v ON v.packet = t.packet AND v.version = t.version WHERE v.act = ${act} AND t.proposal IS NOT NULL`,
    )
    .map(({ proposal }) => String(proposal));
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
