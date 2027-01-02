// The act by which words that may not be held are taken out, and the feed of those made while a litigation hold stood.
// The words of a follow stand in the earlier versions of its document, in the reasons it was stopped for and in the
// proposals it was taken up from; those of a proposal in its row. What the follow says now is untouched. Here too is what
// removes an AI's words once something that its run had read is expunged.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, type VersionKey } from "@civicsmith/kernel-record";
import {
  type Actor,
  askHold,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { askedToForget, type LeftWordsTaker, type WordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { recordOf } from "./bundle.ts";
import { isResting, isToldToAll, isWordTold, leftBy, leftOf, readsAllOf, restFor, tellingTo } from "./free-words.ts";
import { type HeldProposal, heldIn, proposalSeen } from "./proposals.ts";
import { actRefused, enter, type KeptFollow, runIn, State, seenBy } from "./state.ts";
import { DECIDED, OPEN, REASON, UNDER_HOLD } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

const FEED_MAX = 500;

/** A removal in the name of a member (`by`). */
type Removing = {
  readonly state: State;
  readonly tx: Transaction;
  readonly by: Actor;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
};
/** The same by that member's own call. */
type Expunging = Removing & { readonly ctx: CallContext };

/** What an expunging of one kind of thing came to: whether anything was there, or why it is refused. */
const cameTo = (done: { readonly ok: boolean; readonly code?: string }, what: string) => {
  if (done.ok) return accept(true);
  const { code } = done;
  if (code === "nothing_to_expunge") return accept(false);
  if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
  throw new TypeError(`following: the expunging of ${what} was refused (${code})`);
};
const rowsGone = ({ tx, by, ground, hold }: Removing, table: TableDeclaration, key: Row) =>
  cameTo(expunge(tx, table, key, ground, by, hold), table.name);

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
function noteHold({ state, tx, by, ground, hold }: Removing, project: string | null, over: Id<string> | null): void {
  if (hold.stands === false) return;
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, project, asked_over, ground, by_actor, at, hold) SELECT max(ifnull(max(position), 0) + 1, ${state.given.clock.now()}), ${project}, ${over}, ${ground.ground}, ${by}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"} FROM ${UNDER_HOLD}`,
  );
}

/** What a hold is asked of for a follow: itself, or any in the team where it is for no project. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const heldBy = ({ id, project }: KeptFollow): Id<string> | null => (project === null ? null : id);
function followGone(of: Expunging, kept: KeptFollow) {
  const { id, project } = kept;
  const { state, tx, ctx, ground } = of;
  let isAny = false;
  for (const gone of [() => versionsGone(of, id), () => rowsGone(of, REASON, { followed: id })]) {
    const done = gone();
    if (!done.ok) return done;
    isAny ||= done.value;
  }
  // An AI's words that the caller isn't told go along with the follow's own, and are never all that there is to take.
  const beneath = state.rows(sql`SELECT * FROM ${DECIDED} WHERE bundle = ${id}`).map((row) => heldIn(row, false));
  if (!isAny && !isAnyTold(state, ctx, beneath)) return refuse("nothing_to_expunge");
  // What an AI wrote beneath of its own goes by itself (`restGone`), what a member made theirs of it here.
  let isTaken = isAny;
  for (const held of beneath) {
    const rest = held.machine ? restFor(state, ctx, held) : null;
    const isKept = rest !== null && isSame(rest, held);
    // One that keeps all it says is taken too and put back, where the caller isn't told why: the tombstone alone says then
    // whose act left it, should a hold keep it (`leftBy`).
    if (isKept && (!isResting(held) || readsAllOf(state, ctx, held))) continue;
    const from = replaced(of, held, rest);
    if (!from.ok) return from;
    isTaken ||= !isKept;
  }
  // To whoever was told no word of what went, a line of it would tell that some had stood there.
  if (isAny || beneath.some(isToldToAll)) enter(state, tx, id, "words_expunged", ctx.caller, { ground: ground.ground });
  if (isTaken) noteHold(of, project, heldBy(kept));
  const left = beneath.filter(isResting).map((held) => ({ id: held.id, isWhole: readsAllOf(state, ctx, held) }));
  return accept({ isTaken, left, remains: null });
}
const isSame = (one: HeldProposal, other: HeldProposal): boolean =>
  JSON.stringify([one.proposal, one.aside]) === JSON.stringify([other.proposal, other.aside]);
/** Takes a proposal's row, and puts it back with what is left of it, or not at all for `null`. */
function replaced(of: Removing, { id, isOpen }: HeldProposal, left: HeldProposal | null) {
  const table = isOpen ? OPEN : DECIDED;
  const [row] = runIn(of.tx, sql`SELECT * FROM ${table} WHERE proposal = ${id}`);
  const gone = rowsGone(of, table, { proposal: id });
  if (gone.ok && left !== null && row !== undefined) putBack(of.tx, row, left);
  return gone;
}
/** Whether a member names a follow that was taken up from an AI's words all of which they may be told. Where the answer
 *  for the whole team keeps those, as where the holds can't be read, what is confidential is barred then, so that nobody
 *  is told that words went which they can still read. One that names what they may not see, or whose words are shown to
 *  nobody any more, is as one not there. */
const isBeneathTold = (state: State, ctx: CallContext, item: C.FollowWordsItem): boolean =>
  "follow" in item &&
  seenBy(state, ctx, item.follow) !== null &&
  state
    .rows(sql`SELECT * FROM ${DECIDED} WHERE bundle = ${item.follow}`)
    .map((row) => heldIn(row, false))
    .some((held) => isResting(held) && readsAllOf(state, ctx, held) && proposalSeen(state, ctx, held.id) !== null);
/** What is left of proposals to go by the hold's answer for the whole team, since it rests on what an AI's run had read:
 *  the row whole where the member may be told all of it, and else the words alone. Whoever isn't told them then finds the
 *  same whether they went or a hold keeps them. */
type Left = { readonly id: string; readonly isWhole: boolean };
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const restGone = (state: State, by: Actor, ground: ExpungeGround, all: readonly Left[]) =>
  askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(null, (tx) => {
      const of: Removing = { state, tx, by, ground, hold };
      let isAny = false;
      for (const { id, isWhole } of all) {
        const [row] = state.rows(sql`SELECT * FROM ${DECIDED} WHERE proposal = ${id}`);
        const held = row === undefined ? null : heldIn(row, false);
        if (held === null || !isResting(held)) continue;
        const gone = replaced(of, held, isWhole ? null : leftOf(held));
        if (!gone.ok) return gone;
        isAny = true;
      }
      if (isAny) noteHold(of, null, null);
      return accept(true);
    }),
  );
/** Takes for good what a hold kept of an AI's words as somebody removed the rest, once no hold stands, in the name of
 *  whoever did and on their ground, as `restGone` would have. What a member made theirs since stays. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const takeLeftWords =
  (state: State): LeftWordsTaker =>
  (hold, most) => {
    const left = state
      .rows(sql`SELECT * FROM ${DECIDED} WHERE machine = 1 ORDER BY n`)
      .flatMap((row) => {
        const held = heldIn(row, false);
        const whose = leftBy(state, held);
        return whose === null ? [] : [{ held, whose }];
      })
      .slice(0, most);
    if (left.length === 0) return 0;
    state.transact(null, (tx) => {
      for (const { held, whose } of left)
        must(replaced({ state, tx, ...whose, hold }, held, leftOf(held)), "what a hold had kept");
      return accept(true);
    });
    return left.length;
  };
/** Whether the call is told any word of what a follow was taken up from. */
const isAnyTold = (state: State, ctx: CallContext, beneath: readonly HeldProposal[]): boolean => {
  const tells = tellingTo(state, ctx);
  return beneath.some((held) => {
    const told = tells(held);
    return told !== null && isWordTold(told);
  });
};
function proposalGone(of: Expunging, held: HeldProposal) {
  const { id, isOpen, over, followed } = held;
  const { project } = held.proposal;
  const run = isAsRun(of.state, of.ctx, held);
  if (run === "beneath") {
    const done = replaced(of, held, restFor(of.state, of.ctx, held));
    if (!done.ok) return done;
    noteHold(of, project, over);
    return accept({ isTaken: true, left: [{ id, isWhole: false }], remains: followed });
  }
  const done = rowsGone(of, isOpen ? OPEN : DECIDED, { proposal: id });
  if (!done.ok) return done;
  if (!done.value) return refuse("nothing_to_expunge");
  if (run === "told") noteHold(of, null, null);
  else noteHold(of, project, over);
  return accept({ isTaken: true, left: [], remains: followed });
}
/** Whether an AI's own words stand in a proposal of which the call may be told all, or may lie beneath what it is told;
 *  whether they do is told to nobody. */
const isAsRun = (state: State, ctx: CallContext, held: HeldProposal): "told" | "beneath" | null =>
  !held.machine ? null : !readsAllOf(state, ctx, held) ? "beneath" : isResting(held) ? "told" : null;

/** What the call names, as it stands now, with what the hold is asked of: a follow, or what else its rows go with;
 *  `null` where any hold in the team covers it. */
function wordsAt(state: State, ctx: CallContext, item: C.FollowWordsItem) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  if ("proposal" in item) {
    const seen = proposalSeen(state, ctx, item.proposal);
    if (seen === null || !isWordTold(seen.told)) return refuse("nothing_to_expunge");
    const { held } = seen;
    const over = isAsRun(state, ctx, held) === "told" ? null : held.over;
    return accept({ over, gone: (of: Expunging) => proposalGone(of, held) });
  }
  const kept = seenBy(state, ctx, item.follow);
  if (kept === null) return refuse("follow_unknown");
  if (kept.kind === "policy") return refuse("nothing_to_expunge");
  return accept({ over: heldBy(kept), gone: (of: Expunging) => followGone(of, kept) });
}

/** That no hold could be told, with the project that it was asked over, where the call may name that: a member's answer
 *  whether it bears on a dispute goes by it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const unknown = ({ sight: { projects } }: CallContext, project: string | null) =>
  refuse(
    "hold_unknown",
    project !== null && (projects === "all" || (projects as readonly string[]).includes(project))
      ? { items: [project as Id<string>] }
      : {},
  );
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
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    if (ground.ground === "confidential" && isBeneathTold(state, ctx, item)) {
      const asking = { over: { form: "whole" }, ground: ground.ground } as const;
      const stands = await askHoldOf(state.given.store, asking, (hold) => hold.stands);
      if (stands !== false) return refuse(stands === null ? "hold_unknown" : "hold_in_place");
    }
    const done = await askHoldOf(
      state.given.store,
      { over: over === null ? { form: "whole" } : { form: "bundle", bundle: over }, ground: ground.ground },
      (hold) =>
        state.transact(ctx, (tx) => {
          const now = wordsAt(state, ctx, item);
          if (!now.ok) return now;
          // Taken up while the hold was asked, a proposal goes with its follow, of which the hold is to be asked anew.
          if (now.value.over !== over) return refuse("asked_of_another");
          return now.value.gone({ state, tx, ctx, by: ctx.caller, ground, hold });
        }),
    );
    if (done.ok) {
      const { isTaken, left, remains } = done.value;
      const rest = left.length === 0 ? done : await restGone(state, ctx.caller, ground, left);
      // Whoever is told an AI's words was refused above; to any other nothing says that they stay.
      if (!rest.ok && !isTaken) return rest;
      return accept({ expunged: true as const, remains });
    }
    const { code } = done;
    if (code === "hold_unknown") return unknown(ctx, over);
    if (code !== "asked_of_another") return { ...done, code };
  }
}

// ---- an AI's words, once something its run had read is gone ----

/** Puts a proposal back with what is left of it, its place in the lists the same. */
function putBack(tx: Transaction, row: Row, { aside, isOpen, proposal, taken }: HeldProposal): void {
  const { n = null, request = null, project = null, by_actor = null, machine = null, at = null } = row;
  const proposed = JSON.stringify(proposal);
  if (isOpen) {
    runIn(
      tx,
      sql`INSERT INTO ${OPEN} (n, proposal, request, project, proposed, by_actor, machine, at) VALUES (${n}, ${row.proposal ?? null}, ${request}, ${project}, ${proposed}, ${by_actor}, ${machine}, ${at})`,
    );
    return;
  }
  const { decided_by = null, decided_at = null, uptake = null, theirs = null, followed = null, bundle = null } = row;
  const before = taken === null || aside === null ? null : JSON.stringify(aside);
  runIn(
    tx,
    sql`INSERT INTO ${DECIDED} (n, proposal, request, project, proposed, by_actor, machine, at, decided_by, decided_at, uptake, theirs, reason, followed, bundle, aside) VALUES (${n}, ${row.proposal ?? null}, ${request}, ${project}, ${proposed}, ${by_actor}, ${machine}, ${at}, ${decided_by}, ${decided_at}, ${uptake}, ${theirs}, ${taken === null ? (aside?.reason ?? null) : null}, ${followed}, ${bundle}, ${before})`,
  );
}
/** Removes for good the words of an AI's of all that one run proposed from an instant on, but for what a member made
 *  theirs, and why each was set aside, by the hold's answer for the whole team, since what they rest on is another thing.
 *  One that was those words goes whole; of any other, that it was proposed and decided, by whom and when stays, and what
 *  is followed by it. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetProposedWords =
  (state: State): WordsForgetter =>
  ({ by: proposer, from }, on) => {
    const { ground, by } = on;
    return askHoldOf(state.given.store, askedToForget(on), (hold) =>
      state.transact(null, (tx) => {
        const of: Removing = { state, tx, by, ground, hold };
        let went = false;
        for (const table of [OPEN, DECIDED])
          for (const row of state.rows(
            sql`SELECT * FROM ${table} WHERE machine = 1 AND by_actor = ${proposer} AND at >= ${from} ORDER BY n`,
          )) {
            const held = heldIn(row, table === OPEN);
            const left = leftOf(held);
            if (left === held) continue;
            const gone = rowsGone(of, table, { proposal: held.id });
            if (!gone.ok) return gone;
            if (left !== null) putBack(tx, row, left);
            went = true;
          }
        if (went) noteHold(of, null, null);
        return accept(went);
      }),
    );
  };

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
