// Removing for good what a member wrote: of the act that made a version, or of a proposed theory.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldAsking,
  type HoldInPlace,
  type HoldUnknown,
  type OneBundle,
  type Row,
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
import { type HeldProposal, isMembers, mayReadAis, proposalHeld, proposalSeen, saidBy } from "./theories.ts";
import { accept, limitOf, refuse, refuseOf, spelled } from "./values.ts";

type ExpungeRefused = typeof C.expungeFromPackets extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type Asked = { readonly act: string } | { readonly proposal: string };
/** What one of the things named comes to: its rows, and what the hold is asked of. A proposal belongs to no bundle until
 *  a packet takes it, and to that packet from then on; but an AI's own words rest on more than that packet, so of these
 *  the hold is asked for the whole team, whoever took them. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type Target = {
  readonly asked: Asked;
  readonly what: string;
  readonly packet: C.PacketId | null;
  readonly project: Id<string> | null;
  readonly over: OneBundle | WholeStore;
};

function targetOf(eyes: Eyes, asked: Asked): Target | null {
  if ("proposal" in asked) {
    const held = proposalSeen(eyes, asked.proposal);
    // Whoever isn't told an AI's words can't remove them, nor learn by asking whether any stood.
    // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
    if (held === null || (held.machine && !mayReadAis(eyes, held))) return null;
    const what = held.proposal;
    if (held.packet === null) return { asked, what, packet: null, project: held.project, over: { form: "whole" } };
    // To whoever may not know of the packet that took it, it is gone with it: a hold there would tell of it.
    // canon:yw3b6b — A hidden project answers as an id that names nothing
    const taker = eyes.packet(held.packet)?.packet ?? null;
    if (taker === null) return null;
    const said = saidBy(eyes.state, held.proposal);
    const isOwn = said === null ? !held.machine : isMembers(eyes.state, held, said);
    return { asked, what, ...within(taker), ...(isOwn ? {} : ({ over: { form: "whole" } } as const)) };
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
/** What is asked of one: an AI's own words go by the whole team, which a hold on their packet or project covers too. */
const askingOf = ({ over, packet, project }: Target, { ground }: ExpungeGround): HoldAsking => ({
  ...{ over, ground },
  about: [packet ?? project].flatMap((one) => one ?? []),
});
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
  for (const target of targets.value) {
    const stands = stopped(ground, await askHoldOf(store, askingOf(target, ground), (hold) => hold.stands));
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
  const removed = await askHoldOf(state.given.store, askingOf(target, ground), (hold) =>
    state.transact(ctx, (tx): Outcome<"done" | "taken", ExpungeRefused, OffendingItems> => {
      const still = targetsOf(state, ctx, [asked]);
      if (!still.ok) return still;
      const [now] = still.value;
      if (now?.packet !== target.packet || now.over.form !== target.over.form) return accept("taken");
      return removeWords(state, tx, target, ground, reason, ctx.caller, hold);
    }),
  );
  if (!removed.ok || !("act" in asked)) {
    return removed.ok && removed.value === "taken" ? removeOne(state, ctx, asked, ground, reason) : removed;
  }
  const left = takenBy(state, target.what).filter(({ proposal }) => saidBy(state, proposal) !== null);
  if (left.length === 0) return accept("done");
  try {
    return await removeAis(state, left, { ctx, project: target.project, ground, reason, by: ctx.caller });
  } finally {
    // What was refused, or a stop leaves, is the consumer's.
    await arm(state.given.scheduler);
  }
}
/** When removing an AI's own words that an act left was last refused (`leaving.ts`). */
export const TRIED = "left behind tried";
/** The expunging that left an AI's words: of which project its packet is, its ground, reason and member; and the call, or
 *  `null` for the consumer's own. */
type Leaving = {
  readonly ctx: CallContext | null;
  readonly project: Id<string> | null;
  readonly ground: ExpungeGround;
  readonly reason: string;
  readonly by: Actor;
};
/** Removes what is left of the proposals that an act's theories were taken from: the AI's own words, each by the hold's
 *  answer for the whole team: while one stands the store keeps a locked copy. Where a hold covers their packet, none
 *  can be read, or any stands before locks are registered, they stay, told to nobody (`isWaiting`), until the act is
 *  done again or the consumer can remove them. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function removeAis(
  state: State,
  left: readonly HeldProposal[],
  { ctx, project, ground, reason, by }: Leaving,
): Promise<Outcome<"done", ExpungeRefused, OffendingItems>> {
  const over = { form: "whole" } as const;
  for (const { proposal: what, packet } of left) {
    const target: Target = { asked: { proposal: what }, what, packet, project, over };
    const removed = await askHoldOf(state.given.store, askingOf(target, ground), (hold) =>
      state.transact(ctx, (tx) => {
        if (stopped(ground, hold.stands) === null) return removeWords(state, tx, target, ground, reason, by, hold);
        keep(tx, TRIED, state.instant());
        return accept("done" as const);
      }),
    );
    if (!removed.ok) return removed;
  }
  return accept("done");
}

/** Removes all that one act or one proposal holds, and with an act what each proposal said that a theory of its version
 *  was taken from, but for an AI's own words, a tombstone in the place of each; and keeps who did it, why, and what the
 *  hold's check answered. Where all of it is gone already nothing is done. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function removeWords(
  state: State,
  tx: Transaction,
  { asked, what, packet, project, over }: Target,
  ground: ExpungeGround,
  reason: string,
  by: Actor,
  hold: HoldAnswer,
): Outcome<"done", ExpungeRefused, OffendingItems> {
  const takes = (table: typeof WORDS, key: Row) => expunge(tx, table, { ...key, packet }, ground, by, hold);
  // Whose a proposal's words are is judged by those of the act, and so before these go. Why it was set aside is a
  // member's, whatever of the rest is the AI's.
  const from = ("proposal" in asked ? [] : takenBy(state, what)).map((held) => {
    const said = saidBy(state, held.proposal);
    const isOwn = said === null || isMembers(state, held, said);
    return { proposal: held.proposal, ...(isOwn ? {} : { slot: "reason" }) };
  });
  const went = wentOf(
    "proposal" in asked
      ? [takes(PROPOSAL_WORDS, { proposal: what })]
      : [takes(WORDS, { act: what }), ...from.map((key) => takes(PROPOSAL_WORDS, key))],
  );
  if (!went.ok) return went;
  if (went.value) keepRemoved(state, tx, { what, project, over }, ground, reason, by, hold);
  return accept("done");
}
/** Whether any of these removals took something, or by what one was kept. */
export function wentOf(
  lefts: readonly ReturnType<typeof expunge>[],
): Outcome<boolean, GroundIncomplete | HoldInPlace | HoldUnknown> {
  for (const left of lefts) {
    if (left.ok || left.code === "nothing_to_expunge") continue;
    const { code } = left;
    if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
    throw new TypeError(`counsel-packets: an expunging was refused (${code})`);
  }
  return accept(lefts.some(({ ok }) => ok));
}
/** Keeps that something went, for the feed of what went under a hold. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function keepRemoved(
  state: State,
  tx: Transaction,
  { what, project, over }: Pick<Target, "what" | "project" | "over">,
  ground: ExpungeGround,
  reason: string,
  by: Actor,
  hold: HoldAnswer,
): void {
  const packet = over.form === "bundle" ? over.bundle : null;
  const position = lastPosition(state) + 1;
  keep(tx, "position", position);
  const held = hold.stands === false ? "none" : hold.stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${REMOVED} (position, what, over, project, ground, reason, by_actor, at, hold) VALUES (${position}, ${what}, ${packet}, ${project}, ${ground.ground}, ${reason}, ${by}, ${state.instant()}, ${held})`,
  );
}
/** The proposals that the theories of an act's version were taken from, as far as they are held. */
const takenBy = (state: State, act: string): readonly HeldProposal[] =>
  state
    .rows(
      sql`SELECT DISTINCT t.proposal FROM ${THEORY} t JOIN ${VERSION} v ON v.packet = t.packet AND v.version = t.version WHERE v.act = ${act} AND t.proposal IS NOT NULL`,
    )
    .flatMap(({ proposal }) => proposalHeld(state, String(proposal)) ?? []);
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
