// The act by which words that may not be held are taken out, and the feed of those made while a litigation hold stood.
// The words of a follow stand in the earlier versions of its document, in the reasons it was stopped for and in the
// proposals it was taken up from; those of a proposal in its row. What the follow says now is untouched.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, type VersionKey } from "@civicsmith/kernel-record";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { recordOf } from "./bundle.ts";
import { type HeldProposal, proposalSeen } from "./proposals.ts";
import { actRefused, enter, type KeptFollow, runIn, State, seenBy } from "./state.ts";
import { DECIDED, OPEN, REASON, UNDER_HOLD } from "./tables.ts";
import { accept, refuse } from "./values.ts";

const FEED_MAX = 500;

type Expunging = {
  readonly state: State;
  readonly tx: Transaction;
  readonly ctx: CallContext;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
};

/** What an expunging of one kind of thing came to: whether anything was there, or why it is refused. */
const cameTo = (done: { readonly ok: boolean; readonly code?: string }, what: string) => {
  if (done.ok) return accept(true);
  const { code } = done;
  if (code === "nothing_to_expunge") return accept(false);
  if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
  throw new TypeError(`following: the expunging of ${what} was refused (${code})`);
};
const rowsGone = ({ tx, ctx, ground, hold }: Expunging, table: TableDeclaration, key: Row) =>
  cameTo(expunge(tx, table, key, ground, ctx.caller, hold), table.name);

/** Takes out every version of a follow's document but the one that stands. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function versionsGone({ state, tx, ctx, ground, hold }: Expunging, follow: Id<string>) {
  const { record } = state.given;
  const live = recordOf(state, ctx, follow)?.version;
  const versions = new Set<VersionKey>();
  for (let after: number | null = 0; after !== null; ) {
    const page = bundleHistory(record, ctx, follow, after, 200);
    if (!page.ok) throw new TypeError(`following: a follow's history was refused (${page.code})`);
    const { revisions, next } = page.value;
    for (const { version } of revisions) if (version !== live) versions.add(version);
    after = revisions.length === 0 || next === after || next === 0 ? null : next;
  }
  if (versions.size === 0) return accept(false);
  return cameTo(
    expungeHistory(record, tx, ctx, { bundle: follow, versions: [...versions], ground, hold }),
    "a follow's earlier versions",
  );
}

/** Keeps that an act went ahead though a hold stood, or couldn't be asked. `over` is `null` where any hold in the team
 *  covers what was expunged. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function noteHold({ state, tx, ctx, ground, hold }: Expunging, project: string | null, over: Id<string> | null): void {
  if (hold.stands === false) return;
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, project, asked_over, ground, by_actor, at, hold) SELECT max(ifnull(max(position), 0) + 1, ${state.given.clock.now()}), ${project}, ${over}, ${ground.ground}, ${ctx.caller}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"} FROM ${UNDER_HOLD}`,
  );
}

/** What a hold is asked of for a follow: itself, or any in the team where it is for no project. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const heldBy = ({ id, project }: KeptFollow): Id<string> | null => (project === null ? null : id);
function followGone(of: Expunging, kept: KeptFollow) {
  const { id, project } = kept;
  let isAny = false;
  for (const gone of [
    () => versionsGone(of, id),
    () => rowsGone(of, REASON, { followed: id }),
    () => rowsGone(of, DECIDED, { bundle: id }),
  ]) {
    const done = gone();
    if (!done.ok) return done;
    isAny ||= done.value;
  }
  if (!isAny) return refuse("nothing_to_expunge");
  const { state, tx, ctx, ground } = of;
  enter(state, tx, id, "words_expunged", ctx.caller, { ground: ground.ground });
  noteHold(of, project, heldBy(kept));
  return accept({ expunged: true as const, remains: null });
}
function proposalGone(of: Expunging, { id, isOpen, over, followed, proposal: { project } }: HeldProposal) {
  const done = rowsGone(of, isOpen ? OPEN : DECIDED, { proposal: id });
  if (!done.ok) return done;
  if (!done.value) return refuse("nothing_to_expunge");
  noteHold(of, project, over);
  return accept({ expunged: true as const, remains: followed });
}

/** What the call names, as it stands now, with what the hold is asked of: a follow, or what else its rows go with;
 *  `null` where any hold in the team covers it. */
function wordsAt(state: State, ctx: CallContext, item: C.FollowWordsItem) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  if ("proposal" in item) {
    const held = proposalSeen(state, ctx, item.proposal);
    if (held === null) return refuse("nothing_to_expunge");
    return accept({ over: held.over, gone: (of: Expunging) => proposalGone(of, held) });
  }
  const kept = seenBy(state, ctx, item.follow);
  if (kept === null) return refuse("follow_unknown");
  if (kept.kind === "policy") return refuse("nothing_to_expunge");
  return accept({ over: heldBy(kept), gone: (of: Expunging) => followGone(of, kept) });
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(
  state: State,
  ctx: CallContext,
  { item, ground }: { readonly item: C.FollowWordsItem; readonly ground: ExpungeGround },
) {
  for (;;) {
    const asked = wordsAt(state, ctx, item);
    if (!asked.ok) return asked;
    if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind))
      return refuse("demand_kind_unlisted");
    const { over } = asked.value;
    const done = await askHold(
      state.given.store,
      over === null ? { form: "whole" } : { form: "bundle", bundle: over },
      (hold) =>
        state.transact(ctx, (tx) => {
          const now = wordsAt(state, ctx, item);
          if (!now.ok) return now;
          // Taken up while the hold was asked, a proposal goes with its follow, of which the hold is to be asked anew.
          if (now.value.over !== over) return refuse("asked_of_another");
          return now.value.gone({ state, tx, ctx, ground, hold });
        }),
    );
    if (done.ok) return done;
    const { code } = done;
    if (code !== "asked_of_another") return { ...done, code };
  }
}

export const followWordsExpungedUnderHold: typeof C.followWordsExpungedUnderHold = (following, after, limit) => {
  const state = State.of(following);
  const most = Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, FEED_MAX) : 1;
  const expunged = state
    .rows(sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${most}`)
    .map((row) => ({
      position: Number(row.position) as C.FollowWordsPosition,
      project: row.project as Id<string> | null,
      over: row.asked_over as Id<string> | null,
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
