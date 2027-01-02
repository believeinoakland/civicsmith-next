// Removing what may not be held: words of an action's dates and of what was proposed for it, here; words of the action
// and its letters, in the same commit, by `slice/action`; and the copies that packages above keep of those, by them.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { type CallContext } from "@civicsmith/kernel-ops";
import { forgetsWords } from "@civicsmith/kernel-passages";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import {
  append,
  askHoldOf,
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
import { readingAll, wentTo } from "./gone.ts";
import { SLOTS } from "./held.ts";
import { proposalsOfGone, saysWords, tellingTo } from "./proposals.ts";
import { isResting, type Staying, stayingBy, takeWords } from "./resting.ts";
import { actRefused, isSession, runIn, type State } from "./state.ts";
import { DEED, PROPOSAL, PROPOSED, UNDER_HOLD, WORDS } from "./tables.ts";
import { accept, inField, jsonOf, must, refuse } from "./values.ts";
import { did, put, wordsRefused } from "./write.ts";

type Named =
  | { readonly act: string }
  | { readonly proposal: string }
  | { readonly entry: string }
  | { readonly proposalsOfGone: string };
/** What is named of one action: acts on its dates, each with the date; proposals; and acts and entries of its own. */
type Of = {
  readonly dates: Map<string, string>;
  readonly proposals: Set<string>;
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
    const held = found.get(action) ?? { dates: new Map(), proposals: new Set(), acts: new Set(), entries: new Set() };
    found.set(action, held);
    return held;
  };
  const seen = (action: unknown): string | null =>
    typeof action === "string" && eyes.sight(action) !== null ? action : null;
  for (const one of what) {
    if ("proposal" in one) {
      const [row] = state.rows(
        sql`SELECT p.*, d.content, d.why, d.made, d.is_left FROM ${PROPOSAL} p LEFT JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.proposal = ${one.proposal}`,
      );
      if (row === undefined) return { nothing: one.proposal };
      // One of which the call is told no word has none to remove, whether the machine gave none or it is kept from the call.
      const told = row.content === null ? null : telling(row);
      const isThere = told === null ? isGoneTo(row) : saysWords(told);
      const action = isThere ? seen(row.action) : null;
      if (action === null) return { nothing: one.proposal };
      of(action).proposals.add(one.proposal);
    } else if ("proposalsOfGone" in one) {
      const action = seen(one.proposalsOfGone);
      const gone = action === null ? [] : proposalsOfGone(eyes, action);
      if (action === null || gone.length === 0) return { nothing: one.proposalsOfGone };
      for (const proposal of gone) of(action).proposals.add(proposal);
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

/** The proposals whose words go with what is named of an action, though none names them. */
const besideOf = (state: State, action: string, { dates, acts, entries }: Omit<Of, "proposals">): readonly string[] =>
  state
    .rows(
      sql`SELECT p.proposal FROM ${PROPOSAL} p JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.action = ${action} AND (p.wrote IN (SELECT value FROM json_each(${JSON.stringify([...dates.keys(), ...acts])})) OR json_extract(d.content, '$.entry') IN (SELECT value FROM json_each(${JSON.stringify([...entries])})))`,
    )
    .map((row) => String(row.proposal));
/** Whether any of some proposals holds words that rest on what a machine's run had read, all of which the call is told
 *  where that is asked. */
function anyRests(state: State, ctx: CallContext | null, proposals: Iterable<string>): boolean {
  const readsAll = ctx === null ? () => true : readingAll(state, ctx);
  return state
    .rows(
      sql`SELECT p.*, d.content, d.why, d.made, d.is_left FROM ${PROPOSAL} p JOIN ${PROPOSED} d ON d.proposal = p.proposal WHERE p.proposal IN (SELECT value FROM json_each(${JSON.stringify([...proposals])}))`,
    )
    .some((row) => isResting(row) && readsAll(row));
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
  staying: Staying,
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
  for (const [act, clock] of dates) {
    const gone = expunge(tx, WORDS, { act, action }, ground, ctx.caller, hold);
    if (gone.ok) from.push({ ...ofNone, clock });
    else if (gone.code === "hold_in_place" || gone.code === "hold_unknown" || gone.code === "ground_incomplete")
      return refuse(gone.code, { items: [action] });
    else if (gone.code !== "nothing_to_expunge")
      throw new TypeError(`action-dates: an expunging was refused (${gone.code})`);
  }
  // What was proposed about an entry goes with it, open, set aside or taken up; and of one set aside and taken up later
  // the words stand here still, and go with those it wrote on the action. No line tells of either, since that of those
  // words does; nor of what a machine wrote and a hold elsewhere keeps, which the call isn't told.
  let isAnyTaken = false;
  const beside = besideOf(state, action, { dates, acts, entries }).filter((proposal) => !proposals.has(proposal));
  for (const proposal of [...proposals, ...beside]) {
    const isNamed = proposals.has(proposal);
    const gone = takeWords(state, tx, ctx, { proposal, action }, { ground, hold, staying }, isNamed);
    if (!gone.ok) return refuse(gone.code, { items: [action] });
    isAnyTaken ||= gone.value !== null;
    if (gone.value === null || !isNamed) continue;
    const { project, machine, asideBy } = gone.value;
    from.push(machine ? { ...ofNone, project, proposal, asideBy } : ofNone);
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
  // Of a proposal's words that went by the answer for the whole team the hold's placers are told from what they left.
  const isToldOfWords = isAnyTaken && hold.over.form === "whole";
  if (act !== undefined && hold.stands !== false && !isToldThere && !isToldOfWords)
    must(
      append(tx, UNDER_HOLD, {
        ...{ act, action, project: new Eyes(state, ctx).action(action)?.project ?? null, ground: ground.ground },
        ...{ hold: hold.stands === null ? "unknown" : "in_place", by_actor: ctx.caller, at: state.instant() },
      }),
      "what was expunged under a hold",
    );
  return accept(true as const);
}

/** Removes by the hold's answer for the whole team, which covers the action too: what is confidential, where no hold stands
 *  there, and on the other grounds whatever has words with it that rest on what a machine's run had read. Else by that for
 *  the action, and then such words stay, where they are confidential. */
async function underHold<T extends object>(
  state: State,
  action: ActionId,
  ground: ExpungeGround,
  removing: (staying: Staying) => (hold: HoldAnswer) => T,
  rests: () => boolean,
): Promise<T> {
  const { store } = state.given;
  const over = { form: "bundle", bundle: action } as const;
  const saying = { ground: ground.ground };
  if (ground.ground !== "confidential")
    return askHoldOf(store, { over: rests() ? { form: "whole" } : over, ...saying }, removing(null));
  const all = await askHoldOf(store, { over: { form: "whole" }, ...saying, about: [action] }, (hold) => {
    const staying = stayingBy(ground, hold.stands);
    return staying === null ? removing(null)(hold) : staying;
  });
  return typeof all === "string" ? askHoldOf(store, { over, ...saying }, removing(all)) : all;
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

  // Every hold is asked before anything goes, so that a refusal leaves all of it where it was.
  for (const [action] of found) {
    const refused = actRefused(state, ctx, action);
    if (refused !== null) return refuse(refused === "action_unknown" ? "nothing_there" : refused);
    const over = { form: "bundle", bundle: action as ActionId } as const;
    const stands = await askHoldOf(state.given.store, { over, ground: ground.ground }, (hold) => hold.stands);
    if (ground.ground === "confidential" && stands !== false)
      return refuse(stands === null ? "hold_unknown" : "hold_in_place", { items: [action as ActionId] });
  }
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  const staying = stayingBy(
    ground,
    await askHoldOf(state.given.store, { over: { form: "whole" } }, (hold) => hold.stands),
  );
  if (staying !== null)
    for (const [action, of] of found)
      if (anyRests(state, ctx, [...of.proposals, ...besideOf(state, action, of)]))
        return refuse(staying, { items: [action as ActionId] });
  for (const [id, of] of found) {
    const action = id as ActionId;
    const theirs = { action, acts: [...of.acts], entries: [...of.entries], ground, reason };
    // The copies go first, and those made between the two go after.
    const emptied = async () =>
      of.acts.size + of.entries.size === 0 ? accept(true) : copiesEmptied(state.given.actions, ctx, theirs);
    const copies = await emptied();
    if (!copies.ok) return copies;
    const removing = (stays: Staying) => (hold: HoldAnswer) =>
      state.transact(ctx, (tx) => removeIn(state, tx, ctx, action, of, asked, hold, stays));
    const gone = await underHold(state, action, ground, removing, () =>
      anyRests(state, null, [...of.proposals, ...besideOf(state, action, of)]),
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
        // Of one that is left all else was a member's, and went.
        if (left === null || Number(row.is_left) === 1) rows.take(PROPOSED, key);
        else if (left !== held || row.why !== null)
          rows.put(PROPOSED, key, row, { content: canonicalJson(left), why: null });
      }
    },
  });
