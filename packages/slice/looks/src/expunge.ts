// Expunging the words kept beside the log: a lead's and its reasons for sharing, one look's, or those kept with every
// look withheld because it names something purged; and what was taken from a document, as that goes. The
// rows that say who looked, when and what was found stay.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  append,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldAsking,
  type HoldInPlace,
  type HoldUnknown,
  joinTransaction,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type {
  DemandKindUnlisted,
  LeadUnknown,
  LookUnknown,
  NothingToExpunge,
  WordsExpunged,
  WordsItem,
  WordsNotSaid,
} from "../contract.ts";
import { LOOKS_PAGE_MAX } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { lookOf, namedBy, rowOf } from "./rows.ts";
import { pageLimit, said } from "./shapes.ts";
import { sharedKeys } from "./shared.ts";
import { homesJudged, purgedNow, Viewer } from "./sight.ts";
import { add, LooksState, runIn } from "./state.ts";
import {
  FORGOTTEN,
  LEAD,
  LEAD_LOOK,
  LEAD_LOOK_WORDS,
  LEAD_SHARE,
  LEAD_WORDS,
  LOOK,
  LOOK_FOUND,
  LOOK_WORDS,
  MESSAGE_FOUND,
  REMOVED,
  SHARE_REASON,
  SHARED_LEAD,
} from "./tables.ts";

/** Words held in one row, by its key. */
type Held = { readonly table: TableDeclaration; readonly key: Row };

type Refused =
  LeadUnknown | LookUnknown | NothingToExpunge | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown;

/** How many looks with words are weighed at a time. */
const BATCH = 200;

/** Whether a ground names the order or the demand it rests on, where it needs one. */
const isComplete = (ground: ExpungeGround): boolean =>
  Object.entries(ground).every(([key, value]) => key === "ground" || said(value));

/** What is wrong with the ground by itself: it doesn't name the order or the demand it rests on, or no active profile
 *  lists a demand of its kind. Of a purged thing it is asked before anything is looked for, so that the answer to its
 *  id turns on the ground alone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: LooksState, ground: ExpungeGround): GroundIncomplete | DemandKindUnlisted | null {
  if (!isComplete(ground)) return "ground_incomplete";
  return ground.ground === "lawful_demand" && !state.demandKnown(ground.demandKind) ? "demand_kind_unlisted" : null;
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeWordsRun = (
  state: LooksState,
  ctx: CallContext,
  { item, ground }: { readonly item: WordsItem; readonly ground: ExpungeGround },
): Promise<Outcome<WordsExpunged | WordsNotSaid, Refused>> =>
  askHoldOf(state.store, askingOf(state, ctx, item, ground), (hold) => {
    const wrong = groundRefused(state, ground);
    if ("purged" in item) {
      if (wrong !== null) return refuse(wrong);
      removed(state, ctx, wordsNaming(state, item.purged), ground, hold);
      // Whatever was done or kept back, the answer is one.
      // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
      return accept({ expunged: "not_said" as const });
    }
    const held = "lead" in item ? leadWords(state, ctx, item.lead) : lookWords(state, ctx, item.look);
    if (!held.ok) return held;
    if (held.value.length === 0) return refuse("nothing_to_expunge");
    return wrong === null ? removed(state, ctx, held.value, ground, hold) : refuse(wrong);
  });

/** What the asking says, worked out at each: a lead that its author never shared is theirs alone. */
// canon:cntv9f — A lead is readable by its author and those it was shared with
const askingOf =
  (state: LooksState, { caller }: CallContext, item: WordsItem, { ground }: ExpungeGround) =>
  (): HoldAsking => {
    const asking = { over: { form: "whole" }, ground } as const;
    if (!("lead" in item)) return asking;
    const { lead } = item;
    const isOwn =
      state.rows(
        sql`SELECT 1 FROM ${LEAD} WHERE id = ${lead} AND author = ${caller} AND NOT EXISTS (SELECT 1 FROM ${LEAD_SHARE} WHERE lead = ${lead})`,
      ).length > 0;
    return isOwn ? { ...asking, own: { member: caller, thing: lead } } : asking;
  };

function leadWords(state: LooksState, ctx: CallContext, lead: string): Outcome<readonly Held[], LeadUnknown> {
  const viewer = new Viewer(state, ctx);
  const row = viewer.lead(lead);
  if (row === null) return refuse("lead_unknown");
  const reasons = state.rows(sql`SELECT project FROM ${SHARE_REASON} WHERE lead = ${lead}`);
  // Nothing the caller may read being left, a share they may not see is not told of, nor its reason removed unsaid.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  if (row.words === null && !reasons.some(({ project }) => viewer.project(String(project)))) return accept([]);
  return accept([
    ...(row.words === null ? [] : [{ table: LEAD_WORDS, key: { lead } }]),
    ...reasons.map(({ project = null }) => ({ table: SHARE_REASON, key: { lead, project } })),
  ]);
}

function lookWords(state: LooksState, ctx: CallContext, look: string): Outcome<readonly Held[], LookUnknown> {
  const row = rowOf(state, look);
  if (row === null || lookOf(new Viewer(state, ctx), row) === null) return refuse("look_unknown");
  const kept = state.rows(
    sql`SELECT 0 AS on_lead FROM ${LOOK_WORDS} WHERE look = ${look} AND json_extract(subject, '$.kind') IN ('described', 'reference') UNION ALL SELECT 1 FROM ${LEAD_LOOK_WORDS} WHERE look = ${look}`,
  );
  return accept(kept.map(({ on_lead }) => ({ table: on_lead === 1 ? LEAD_LOOK_WORDS : LOOK_WORDS, key: { look } })));
}

/** Whether a row names something purged by the id or digest given. A capture is purged when every document that was its
 *  home at the look is, and is named by the id of any of them as well as by its own digest. By its digest, one that had
 *  no home then and has none now is reached too: nobody is shown such a look, and it may have had one in between. */
function namesAsPurged(state: LooksState, row: Row, purged: string): boolean {
  const { ids, records, act, captures } = namedBy(row);
  if (([...ids, ...records].includes(purged) || act === purged) && purgedNow(state, purged)) return true;
  return captures.some(({ capture, homes }) =>
    homes.length === 0
      ? capture === purged && homesJudged(state, capture, homes).length === 0
      : (capture === purged || homes.includes(purged)) && homes.every((home) => purgedNow(state, home)),
  );
}

/** The words kept with every look that names the thing given and that is purged since. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
function wordsNaming(state: LooksState, purged: string): readonly Held[] {
  const found: Held[] = [];
  for (const [table, words] of [
    [LOOK, LOOK_WORDS],
    [LEAD_LOOK, LEAD_LOOK_WORDS],
  ] as const) {
    for (let after = 0; ; ) {
      // An address kept beside its row is no words: it goes with its source alone.
      const rows = state.rows(
        sql`SELECT l.* FROM ${words} AS w JOIN ${table} AS l ON l.id = w.look WHERE l.write_order > ${after} AND json_extract(l.subject, '$.kind') NOT IN ('address', 'cut_address') AND instr(l.authority || l.subject || coalesce(l.result, '') || l.homes, ${JSON.stringify(purged)}) > 0 ORDER BY l.write_order LIMIT ${BATCH}`,
      );
      for (const row of rows)
        if (namesAsPurged(state, row, purged)) found.push({ table: words, key: { look: row.id ?? null } });
      if (rows.length < BATCH) break;
      after = Number(rows.at(-1)?.write_order);
    }
  }
  return found;
}

/** The same words where they stand a second time, of leads shared with a project. */
const heldAgain = (tx: Transaction, held: readonly Held[]): readonly Held[] =>
  held.flatMap(({ table, key }) => sharedKeys(tx, table, key).map((again) => ({ table: SHARED_LEAD, key: again })));

/** Removes the words through the store, all or none, leaving a tombstone for each. */
function removed(
  state: LooksState,
  ctx: CallContext,
  held: readonly Held[],
  ground: ExpungeGround,
  hold: HoldAnswer,
): Outcome<WordsExpunged, GroundIncomplete | HoldInPlace | HoldUnknown> {
  return state.act(ctx.caller, (tx) => {
    // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
    for (const { table, key } of [...held, ...heldAgain(tx, held)]) {
      const done = expunge(tx, table, key, ground, ctx.caller, hold);
      if (done.ok) continue;
      if (done.code === "ground_incomplete" || done.code === "hold_in_place" || done.code === "hold_unknown")
        return refuse(done.code);
      throw new TypeError(`looks: an expunging was refused (${done.code})`);
    }
    if (held.length > 0 && hold.stands !== false) tellOfHold(state, tx, ctx, ground, hold.stands);
    return accept({ expunged: true as const });
  });
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetLookWords: typeof C.forgetLookWords = (looks, tx, source, ground, by, hold) => {
  const state = LooksState.of(looks);
  const own = joinTransaction(tx, state.store);
  // Judged before anything is looked for: the store judges neither where it holds nothing, and the source is forgotten
  // all the same.
  if (!isComplete(ground)) return refuse("ground_incomplete");
  if (ground.ground === "confidential" && hold.stands !== false)
    return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
  for (const table of [LOOK_WORDS, LOOK_FOUND, MESSAGE_FOUND]) {
    const done = expunge(own, table, { source }, ground, by, hold);
    if (done.ok || done.code === "nothing_to_expunge") continue;
    throw new TypeError(`looks: an expunging was refused (${done.code})`);
  }
  // One forgotten before holds its key already.
  if (!append(own, FORGOTTEN, { source }).ok) throw new TypeError("looks: a source forgotten was not kept");
  return accept(true);
};

/** Keeps that an act went on under a hold, once whatever it removed, for the feed below. */
function tellOfHold(
  state: LooksState,
  tx: Transaction,
  { caller }: CallContext,
  { ground }: ExpungeGround,
  stands: true | null,
): void {
  const [last] = runIn(tx, sql`SELECT max(position) AS position FROM ${REMOVED}`);
  const position = Math.max(Number(last?.position ?? 0) + 1, state.nowMs());
  const hold = stands === null ? "unknown" : "in_place";
  add(tx, REMOVED, { position, ground, removed_by: caller, at: state.now(), hold });
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const wordsExpungedUnderHold: typeof C.wordsExpungedUnderHold = (looks, after, limit) => {
  const expunged = LooksState.of(looks)
    .rows(
      sql`SELECT * FROM ${REMOVED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${pageLimit(limit, LOOKS_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.LookWordsExpungedPosition,
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.removed_by) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
