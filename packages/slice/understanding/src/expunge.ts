// Removing for good what may not be held: the words of acts and of proposals, by a member's act, leaving what was done,
// by whom and when; and the words that a document expunged leaves here, once it is heard of.
import { type CaptureFeedPosition, documentsGone } from "@civicsmith/intake-capture";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { ActRefused } from "./hypotheses.ts";
import { actSeen } from "./kept.ts";
import { DAY_MS, FEED_MOST, TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { proposalSeen } from "./proposals.ts";
import { Eyes } from "./sight.ts";
import { actRefused, nextPosition, runIn, setReached, UnderstandingState } from "./state.ts";
import {
  BEARING,
  CLOSED,
  EMPTIED,
  GONE,
  HYPOTHESIS_ACT,
  NAMED,
  PROPOSAL,
  PROPOSAL_DECIDED,
  PROPOSAL_WORDS,
  SAID,
  UNDER_HOLD,
  WORDS,
} from "./tables.ts";
import type { Under } from "./under.ts";
import { asData, bit, json, limitOf, sameWords, textOf } from "./values.ts";
import type { Of } from "./wording.ts";

type GroundRefused = GroundIncomplete | C.DemandKindUnlisted;
/** Why a ground is none the record knows. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: UnderstandingState, ground: ExpungeGround): GroundRefused | null {
  if (ground.ground === "court_order") return ground.order.trim() === "" ? "ground_incomplete" : null;
  if (ground.ground !== "lawful_demand") return null;
  if (ground.demand.trim() === "" || ground.demandKind.trim() === "") return "ground_incomplete";
  return state.given.demandKinds().includes(ground.demandKind) ? null : "demand_kind_unlisted";
}

type Clearing = {
  readonly state: UnderstandingState;
  readonly tx: Transaction;
  readonly by: Actor;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
};
type Held = HoldInPlace | HoldUnknown | GroundIncomplete;
/** Removes the rows of a key, a tombstone in their place; what is not there is gone already. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function clear({ tx, by, ground, hold }: Clearing, table: TableDeclaration, key: Row): Judged<true, Held> {
  const left = expunge(tx, table, key, ground, by, hold);
  if (left.ok || left.code === "nothing_to_expunge") return accept(true);
  const { code } = left;
  if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
  throw new TypeError(`understanding: an expunging was refused (${code})`);
}
/** Removes one text, leaving that its act gave one. */
function clearText(clearing: Clearing, { act = null, field = null, kind = null, thing = null, bundle = null }: Row) {
  const cleared = clear(clearing, WORDS, { act, field });
  if (cleared.ok)
    runIn(
      clearing.tx,
      sql`INSERT OR IGNORE INTO ${EMPTIED} (act, field, kind, thing, bundle) VALUES (${act}, ${field}, ${kind}, ${thing}, ${bundle})`,
    );
  return cleared;
}
/** Removes a proposal's words, with the reason it was set aside with; one still open closes. */
function clearProposal(clearing: Clearing, proposal: string) {
  const cleared = clear(clearing, PROPOSAL_WORDS, { proposal });
  if (cleared.ok) runIn(clearing.tx, sql`UPDATE ${PROPOSAL} SET gone = 1 WHERE proposal = ${proposal}`);
  return cleared;
}
/** Runs each of several removals, to the first that is refused. */
function all<T>(of: Iterable<T>, one: (each: T) => Judged<true, Held>): Judged<true, Held> {
  for (const each of of) {
    const done = one(each);
    if (!done.ok) return done;
  }
  return accept(true);
}
/** Keeps, for the package that keeps the holds, that something went while one stood or could not be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function keepHold({ state, tx, by, ground, hold }: Clearing): void {
  if (hold.stands === false) return;
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx, "under_hold")}, ${ground.ground}, ${by}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
  );
}

// ---- a member's act ----

const textsOf = (state: UnderstandingState, act: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${WORDS} WHERE act = ${act} ORDER BY field`);

/** The same words as those that go, wherever else they show: in another text on the same thing, in the proposal a
 *  hypothesis was taken from, and in every hypothesis taken from a proposal. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function alike(
  state: UnderstandingState,
  texts: readonly Row[],
  proposals: readonly string[],
): { readonly texts: readonly Row[]; readonly proposals: readonly string[] } {
  const statementOf = (proposal: string): string | null => {
    const row = state.row(sql`SELECT content FROM ${PROPOSAL_WORDS} WHERE proposal = ${proposal}`);
    return row === null ? null : json<C.HypothesisProposal>(row.content).statement;
  };
  const going = new Map(texts.map((row) => [`${row.act} ${row.field}`, row]));
  const from = new Set(proposals);
  const takeAlike = (thing: string, words: string): void => {
    for (const row of state.rows(sql`SELECT * FROM ${WORDS} WHERE thing = ${thing}`))
      if (sameWords(String(row.words), words)) going.set(`${row.act} ${row.field}`, row);
  };
  for (const { thing, words } of texts) {
    if (thing == null) continue;
    takeAlike(String(thing), String(words));
    for (const { proposal } of state.rows(
      sql`SELECT proposal FROM ${PROPOSAL_DECIDED} WHERE hypothesis = ${String(thing)}`,
    )) {
      const statement = statementOf(String(proposal));
      if (statement !== null && sameWords(statement, String(words))) from.add(String(proposal));
    }
  }
  for (const proposal of from) {
    const statement = statementOf(proposal);
    for (const { hypothesis } of state.rows(
      sql`SELECT hypothesis FROM ${PROPOSAL_DECIDED} WHERE proposal = ${proposal} AND hypothesis IS NOT NULL`,
    ))
      if (statement !== null) takeAlike(String(hypothesis), statement);
  }
  return { texts: [...going.values()], proposals: [...from] };
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly acts: readonly string[];
    readonly proposals: readonly string[];
    readonly ground: unknown;
    readonly reason: string;
  },
): Answer<
  { readonly expunged: true },
  ActRefused | C.NothingThere | GroundRefused | HoldInPlace | HoldUnknown | C.TextMalformed
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const ground = asData<ExpungeGround>(args.ground);
  const [acts, proposals] = [[...new Set(args.acts)], [...new Set(args.proposals)]];
  const eyes = new Eyes(state, ctx);
  const absent: string[] = [];
  for (const act of acts) {
    const [text] = textsOf(state, act);
    if (text === undefined || (await actSeen(eyes, String(text.kind) as Of["kind"], act)) === null) absent.push(act);
  }
  for (const proposal of proposals) {
    const row = proposalSeen(eyes, proposal);
    if (row === null || row.content == null || bit(row.gone)) absent.push(proposal);
  }
  if (absent.length > 0) return refuseOf("nothing_there", absent);
  // The reason is asked and not kept: no read shows it, and one nobody can read could never be expunged itself.
  if (textOf(args.reason, TEXT_MAX.reason) === null) return refuse("text_malformed");
  const barred = groundRefused(state, ground);
  if (barred !== null) return refuse(barred);
  return askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx): Awaited<ReturnType<typeof expungeRun>> => {
      const again = actRefused(state, ctx);
      if (again !== null) return refuse(again);
      const texts = acts.flatMap((act) => textsOf(state, act));
      const going = alike(state, texts, proposals);
      const clearing = { state, tx, by: ctx.caller, ground, hold };
      const cleared = all(going.texts, (row) => clearText(clearing, row));
      if (!cleared.ok) return cleared;
      const rest = all(going.proposals, (proposal) => clearProposal(clearing, proposal));
      if (!rest.ok) return rest;
      keepHold(clearing);
      return accept({ expunged: true });
    }),
  );
}

// ---- a document that goes ----

/** Reads on in capture's feed of documents expunged. This package lives in another scope than the act that removed one,
 *  so it hears of it here, and is asked meanwhile only what that document's absence already answers. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function hearGone(state: UnderstandingState, ctx: CallContext): boolean {
  const { gone, next } = goneAfter(state, 50);
  if (gone.length === 0 || next === null) return false;
  state.write(ctx, (tx) => {
    for (const { document, ground, by } of gone)
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${GONE} (document, ground, by_actor, due) VALUES (${document}, ${JSON.stringify(ground)}, ${by}, ${state.now()})`,
      );
    setReached(tx, "gone", next);
  });
  return true;
}
export const goneAfter = (state: UnderstandingState, limit: number, reader = "gone") =>
  documentsGone(state.given.capturing, state.reached(reader) as CaptureFeedPosition | null, limit);

/** When the next document's leavings are to be removed, in milliseconds since the epoch; `null` where none wait. */
export function goneDue(state: UnderstandingState): number | null {
  const due = state.row(sql`SELECT min(due) AS due FROM ${GONE}`)?.due;
  return due == null ? null : Number(due);
}

/** Removes the words one expunged document leaves here, on its ground and in its member's name; or, where a litigation
 *  hold placed since stops that, asks again a day later. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function forgetOne(state: UnderstandingState, ctx: CallContext): Promise<boolean> {
  const row = state.row(sql`SELECT * FROM ${GONE} WHERE due <= ${state.now()} ORDER BY due LIMIT 1`);
  if (row === null) return false;
  const document = String(row.document);
  const ground = json<ExpungeGround>(row.ground);
  const removed = await askHold(state.given.store, { form: "whole" }, (hold) =>
    state.transact(ctx, (tx) => forget({ state, tx, by: String(row.by_actor) as Actor, ground, hold }, document)),
  );
  if (removed.ok) return true;
  const again = state.now() + DAY_MS;
  state.write(ctx, (tx) => runIn(tx, sql`UPDATE ${GONE} SET due = ${again} WHERE document = ${document}`));
  return true;
}
function forget(clearing: Clearing, document: string): Judged<true, Held> {
  const { state, tx } = clearing;
  // What a decision said goes with this document where that, or something read from it, is held no longer. One that lost
  // something of which nobody can say what document it was of may repeat this one, and goes with it too, once no other
  // expunged document waits whose ground a hold may stop.
  const whole = new Eyes(state, state.given.whole());
  const isAlone = state.row(sql`SELECT 1 AS one FROM ${GONE} WHERE document <> ${document} LIMIT 1`) === null;
  const isOf = (documents: readonly string[]) => (documents.length === 0 ? isAlone : documents.includes(document));
  const lost = state
    .rows(sql`SELECT act, under FROM ${SAID}`)
    .filter(({ under }) => Object.entries(json<Under>(under)).some(([id, of]) => isOf(of) && !whole.held(id)))
    .map(({ act }) => String(act));
  const texts = runIn(
    tx,
    sql`SELECT * FROM ${WORDS} WHERE act IN (SELECT act FROM ${HYPOTHESIS_ACT} WHERE hypothesis IN (SELECT holder FROM ${NAMED} WHERE named = ${document})) OR act IN (SELECT act FROM ${BEARING} WHERE document = ${document} OR hypothesis IN (SELECT holder FROM ${NAMED} WHERE named = ${document})) OR act IN (SELECT act FROM ${CLOSED} WHERE document = ${document}) OR act IN (SELECT value FROM json_each(${JSON.stringify(lost)}))`,
  );
  const cleared = all(texts, (row) => clearText(clearing, row));
  if (!cleared.ok) return cleared;
  const proposals = runIn(
    tx,
    sql`SELECT proposal FROM ${PROPOSAL_WORDS} WHERE proposal IN (SELECT holder FROM ${NAMED} WHERE named = ${document})`,
  );
  const rest = all(proposals, ({ proposal }) => clearProposal(clearing, String(proposal)));
  if (!rest.ok) return rest;
  const said = all(lost, (act) => clear(clearing, SAID, { act }));
  if (!said.ok) return said;
  if (texts.length + proposals.length + lost.length > 0) keepHold(clearing);
  runIn(tx, sql`DELETE FROM ${GONE} WHERE document = ${document}`);
  return accept(true);
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function understandingExpungedUnderHold(
  understanding: C.Understanding,
  after: C.UnderstandingPosition | null,
  limit: number,
) {
  const rows = UnderstandingState.of(understanding).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.UnderstandingPosition,
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
