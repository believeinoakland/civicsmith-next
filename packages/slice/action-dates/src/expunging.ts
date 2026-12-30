// Removing what may not be held: words of an action's dates and of what was proposed for it, here; words of the action
// and its letters, in the same commit, by `slice/action`; and the copies that packages above keep of those, by them.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { type CallContext } from "@civicsmith/kernel-ops";
import { forgetsWords } from "@civicsmith/kernel-passages";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import {
  append,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { type Uptake, type WordsForgetter, withoutFreeWords } from "@civicsmith/kernel-work";
import {
  ACTION_TEXT_MAX,
  type ActionId,
  actionOfAct,
  copiesEmptied,
  deedsOf,
  expungeActionWords,
} from "@civicsmith/slice-action";
import { ACTION_FREE_WORDS, PRODUCED_BY } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { type Audience, audienceOf, wentTo } from "./gone.ts";
import { SLOTS } from "./held.ts";
import { proposalsOfGone, saysWords, tellingTo } from "./proposals.ts";
import { actRefused, isSession, runIn, type State } from "./state.ts";
import { DEED, PROPOSAL, PROPOSED, UNDER_HOLD, WORDS } from "./tables.ts";
import { accept, inField, jsonOf, must, refuse } from "./values.ts";
import { did, put, wordsRefused } from "./write.ts";

type Named =
  | { readonly act: string }
  | { readonly proposal: string }
  | { readonly entry: string }
  | { readonly proposalsOfGone: string };
/** What is named of one action: acts on its dates, each with the date; proposals, each with what says who may be told
 *  that it went; and acts and entries of its own. */
type Of = {
  readonly dates: Map<string, string>;
  readonly proposals: Map<string, Audience>;
  readonly acts: Set<string>;
  readonly entries: Set<string>;
};
/** What is named, by its action, in the order named; or the first that names nothing the call may have removed. Words
 *  gone already are found by the act that wrote them, and passed over later. */
function located(eyes: Eyes, what: readonly Named[]): ReadonlyMap<string, Of> | { readonly nothing: string } {
  const { state, ctx } = eyes;
  const [telling, isGoneTo] = [tellingTo(state, ctx), wentTo(state, ctx)];
  const found = new Map<string, Of>();
  const of = (action: string): Of => {
    const held = found.get(action) ?? { dates: new Map(), proposals: new Map(), acts: new Set(), entries: new Set() };
    found.set(action, held);
    return held;
  };
  const seen = (action: unknown): string | null =>
    typeof action === "string" && eyes.sight(action) !== null ? action : null;
  for (const one of what) {
    if ("proposal" in one) {
      const [row] = state.rows(
        sql`SELECT p.*, d.content, d.why, d.made FROM ${PROPOSAL} p LEFT JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.proposal = ${one.proposal}`,
      );
      if (row === undefined) return { nothing: one.proposal };
      // One of which the call is told no word has none to remove, whether the machine gave none or it is kept from the call.
      const told = row.content === null ? null : telling(row);
      const isThere = row.content === null ? isGoneTo(row) : told !== null && saysWords(told);
      const action = isThere ? seen(row.action) : null;
      if (action === null) return { nothing: one.proposal };
      of(action).proposals.set(one.proposal, audienceOf(row));
    } else if ("proposalsOfGone" in one) {
      const action = seen(one.proposalsOfGone);
      const gone = action === null ? [] : proposalsOfGone(eyes, action);
      if (action === null || gone.length === 0) return { nothing: one.proposalsOfGone };
      for (const { proposal, audience } of gone) of(action).proposals.set(proposal, audience);
    } else if ("entry" in one) {
      const entry = eyes.entry(one.entry);
      if (entry === null) return { nothing: one.entry };
      of(entry.action).entries.add(one.entry);
    } else {
      const [row] = state.rows(sql`SELECT action, clock, did, wrote FROM ${DEED} WHERE act = ${one.act}`);
      if (row === undefined) {
        const theirs = actionOfAct(state.given.actions, ctx, one.act);
        if (theirs === null) return { nothing: one.act };
        of(theirs.action).acts.add(one.act);
        continue;
      }
      // Why something was expunged is kept for good, and an act that wrote nothing has nothing to remove.
      const action = row.wrote === null || row.did === "expunged" ? null : seen(row.action);
      if (action === null) return { nothing: one.act };
      of(action).dates.set(one.act, String(row.clock));
    }
  }
  return found;
}

/** Removes what is named of one action within an open transaction, all of it or nothing. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function removeIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  action: ActionId,
  { dates, proposals, acts, entries }: Of,
  { ground, reason }: { readonly ground: ExpungeGround; readonly reason: string },
  hold: HoldAnswer,
) {
  const refused = actRefused(state, ctx, action);
  if (refused === "action_unknown") return refuse("nothing_there");
  if (refused !== null) return refuse(refused);
  const { actions } = state.given;
  const latest = () => must(deedsOf(actions, ctx, action, null, 1), "an action's history")[0]?.act ?? null;
  const before = latest();
  if (acts.size + entries.size > 0) {
    const asked = { action, acts: [...acts], entries: [...entries], ground, reason };
    const theirs = expungeActionWords(actions, tx, ctx, asked, hold);
    if (!theirs.ok) return theirs;
  }
  const isToldThere = latest() !== before;

  const ofNone = { clock: null, project: null, proposal: null, asideBy: null };
  const from: { readonly [K in keyof typeof ofNone]: string | null }[] = [];
  for (const [table, key, of] of [
    ...[...dates].map(([act, clock]) => [WORDS, { act, action }, { ...ofNone, clock }] as const),
    ...[...proposals].map(
      ([proposal, { project, machine, asideBy }]) =>
        [PROPOSED, { proposal, action }, machine ? { ...ofNone, project, proposal, asideBy } : ofNone] as const,
    ),
  ]) {
    const gone = expunge(tx, table, key, ground, ctx.caller, hold);
    if (gone.ok) from.push(of);
    else if (gone.code === "hold_in_place" || gone.code === "hold_unknown" || gone.code === "ground_incomplete")
      return refuse(gone.code, { items: [action] });
    else if (gone.code !== "nothing_to_expunge")
      throw new TypeError(`action-dates: an expunging was refused (${gone.code})`);
  }
  // What was proposed about an entry goes with it, open, set aside or taken up; and of one set aside and taken up later
  // the words stand here still, and go with those it wrote on the action. No line tells of either, since that of those
  // words does.
  for (const { proposal } of state.rows(
    sql`SELECT p.proposal FROM ${PROPOSAL} p JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.action = ${action} AND (p.wrote IN (SELECT value FROM json_each(${JSON.stringify([...dates.keys(), ...acts])})) OR json_extract(d.content, '$.entry') IN (SELECT value FROM json_each(${JSON.stringify([...entries])})))`,
  )) {
    if (proposals.has(String(proposal))) continue;
    const gone = expunge(tx, PROPOSED, { proposal: String(proposal), action }, ground, ctx.caller, hold);
    if (!gone.ok) throw new TypeError(`action-dates: an expunging was refused (${gone.code})`);
  }
  // One line for each date that lost words, by which its readers are told; one for each proposal of a machine's, told by
  // what its run had read and was over, which no other line tells of; and where no date lost any, one for all that
  // members proposed.
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  const ofDates = from.filter((one) => one.clock !== null);
  const told = new Map(
    from
      .filter((one) => one.clock !== null || one.proposal !== null || ofDates.length === 0)
      .map((one) => [one.clock ?? one.proposal, one]),
  );
  const lines = [...told.values()].map((of) => {
    const act = did(state, tx, ctx, { action, ...of }, { did: "expunged", wrote: SLOTS.reason });
    put(tx, action, act, SLOTS.reason, { words: reason, drafted: null });
    return act;
  });
  const [act] = lines;
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  if (act !== undefined && hold.stands !== false && !isToldThere)
    must(
      append(tx, UNDER_HOLD, {
        ...{ act, action, project: new Eyes(state, ctx).action(action)?.project ?? null, ground: ground.ground },
        ...{ hold: hold.stands === null ? "unknown" : "in_place", by_actor: ctx.caller, at: state.instant() },
      }),
      "what was expunged under a hold",
    );
  return accept(true as const);
}

const blank = (ground: ExpungeGround): boolean =>
  (ground.ground === "court_order" && ground.order.trim() === "") ||
  (ground.ground === "lawful_demand" && ground.demand.trim() === "");

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export async function expungeRun(
  state: State,
  ctx: CallContext,
  asked: { readonly what: readonly Named[]; readonly ground: ExpungeGround; readonly reason: string },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const { what, ground, reason } = asked;
  const wrong = wordsRefused("reason", { words: reason, drafted: null }, ACTION_TEXT_MAX.long);
  if (wrong !== null) return wrong;
  if (beginsWithAddress(reason)) return refuse("text_malformed", inField("reason"));
  if (blank(ground)) return refuse("ground_incomplete", inField("ground"));
  if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted", inField("demand_kind"));
  const found = located(new Eyes(state, ctx), what);
  if ("nothing" in found) return refuse("nothing_there", { items: [found.nothing as ActionId] });
  if (found.size === 0) return refuse("nothing_there");

  const over = (action: string) => ({ form: "bundle", bundle: action as ActionId }) as const;
  // Every hold is asked before anything goes, so that a refusal leaves all of it where it was.
  for (const [action] of found) {
    const refused = actRefused(state, ctx, action);
    if (refused !== null) return refuse(refused === "action_unknown" ? "nothing_there" : refused);
    const stands = await askHold(state.given.store, over(action), (hold) => hold.stands);
    if (ground.ground === "confidential" && stands !== false)
      return refuse(stands === null ? "hold_unknown" : "hold_in_place", { items: [action as ActionId] });
  }
  for (const [id, of] of found) {
    const action = id as ActionId;
    const theirs = { action, acts: [...of.acts], entries: [...of.entries], ground, reason };
    // The copies go first, and those made between the two go after.
    const emptied = async () =>
      of.acts.size + of.entries.size === 0 ? accept(true) : copiesEmptied(state.given.actions, ctx, theirs);
    const copies = await emptied();
    if (!copies.ok) return copies;
    const gone = await askHold(state.given.store, over(action), (hold) =>
      state.transact(ctx, (tx) => removeIn(state, tx, ctx, action, of, asked, hold)),
    );
    if (!gone.ok) return gone;
    const since = await emptied();
    if (!since.ok) return since;
  }
  return accept({ expunged: true as const });
}

/** Removes the free words of what one run proposed, by the hold's answer for the whole team, since what they rest on is
 *  another thing than their action: of one open all of it, or why; of one decided on what a member didn't make their own,
 *  and why it was set aside. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetActionWords = (state: State): WordsForgetter =>
  forgetsWords({
    store: state.given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const row of runIn(
        tx,
        sql`SELECT * FROM ${PROPOSED} WHERE proposal IN (SELECT proposal FROM ${PROPOSAL} WHERE machine = 1 AND by_actor = ${by} AND at >= ${from})`,
      )) {
        const [key, held] = [{ proposal: String(row.proposal) }, jsonOf<JsonValue>(row.content)];
        const left = withoutFreeWords(
          ACTION_FREE_WORDS,
          held,
          row.made === null ? null : jsonOf<Uptake<JsonValue>>(row.made),
        );
        if (left === null) rows.take(PROPOSED, key);
        else if (left !== held || row.why !== null)
          rows.put(PROPOSED, key, row, { content: canonicalJson(left), why: null });
      }
    },
  });
