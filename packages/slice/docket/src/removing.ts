// Expunging what the docket holds.
import { heldDocuments } from "@civicsmith/intake-capture";
import type { InboxId } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type OneBundle,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
  type WholeStore,
} from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { type Submission, submissionOf } from "./door.ts";
import { actOn, callerOf, filingSeen, type Held, sawGone, sawOf } from "./filing.ts";
import { addressLeft, stopIn, takeAddressLeft } from "./placing.ts";
import { actRefused, addTo, maybe, type Run, type State } from "./state.ts";
import {
  ACT,
  CLAIM_REASON,
  DECIDED_WORDS,
  NOTE,
  REASON,
  STATED,
  SUGGESTED,
  UNDER_HOLD,
  VISIBLE_REASON,
} from "./tables.ts";
import { accept, refuse } from "./values.ts";

type What =
  | { readonly filing: C.FilingId }
  | { readonly suggestion: WorkProposalId }
  | { readonly placing: C.PlacingId }
  | { readonly claim: InboxId };
/** The rows of one place that hold words, each with the document it goes with; and the filing it is of. */
type Going = {
  readonly what: What;
  readonly rows: readonly { readonly table: TableDeclaration; readonly key: Row; readonly document: string | null }[];
  readonly of: { readonly one: Held; readonly part: "filing" | "pressure" } | null;
  readonly item: InboxId | null;
};

function suggested(state: State, proposal: string): Going["rows"] {
  return [SUGGESTED, DECIDED_WORDS].flatMap((table) =>
    state
      .rows(sql`SELECT document FROM ${table} WHERE proposal = ${proposal}`)
      .map(({ document }) => ({ table, key: { proposal }, document: maybe(document) })),
  );
}
/** Whether the call may see a suggestion: its document, and the project of the run it was made in, where that is hidden
 *  or was. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function seesSuggested(state: State, ctx: CallContext, proposal: string, document: Id<string>): boolean {
  const isSeen = heldDocuments(state.given.capturing, ctx, [document])[0] !== null || sawGone(state, ctx, document);
  const [row] = state.rows(sql`SELECT project, hidden FROM ${SUGGESTED} WHERE proposal = ${proposal}`);
  const project = maybe(row?.project) as Id<string> | null;
  if (!isSeen || project === null) return isSeen;
  const { projects } = ctx.sight;
  if (projects === "all" || projects.includes(project)) return true;
  return Number(row?.hidden) === 0 && state.given.hidden(project)?.hidden === false;
}

/** What is held at a place that the call may see; `null` for nothing. */
function goingAt(
  state: State,
  ctx: CallContext,
  place: C.ExpungedPlace,
  claims: ReadonlyMap<string, Submission>,
): Going | null {
  const some = (going: Going) => (going.rows.length === 0 ? null : going);
  if (place.at === "claim") {
    const item = claims.get(place.item)?.item;
    if (item === undefined) return null;
    const held = state.rows(sql`SELECT 1 FROM ${CLAIM_REASON} WHERE item = ${item}`);
    const rows = held.map(() => ({ table: CLAIM_REASON, key: { item }, document: null }));
    return some({ what: { claim: item }, rows, of: null, item });
  }
  if (place.at === "suggestion") {
    const rows = suggested(state, place.suggestion);
    const document = rows[0]?.document as Id<string> | undefined;
    if (document === undefined || !seesSuggested(state, ctx, place.suggestion, document)) return null;
    return { what: { suggestion: place.suggestion as WorkProposalId }, rows, of: null, item: null };
  }
  if (place.at === "address_left_visible") {
    const placing = place.placing as C.PlacingId;
    const left = addressLeft(state, placing);
    if (left === null || !sawOf(state, ctx, left.document)) return null;
    const rows = [{ table: VISIBLE_REASON, key: { placing }, document: left.document }];
    return { what: { placing }, rows, of: null, item: null };
  }
  const one = filingSeen(state, ctx, place.filing);
  if (one === null) return null;
  const { filing } = one;
  // Why something was expunged stays.
  const written = (table: TableDeclaration) =>
    state
      .rows(
        sql`SELECT place, document FROM ${table} WHERE filing = ${filing} AND place NOT IN (SELECT place FROM ${ACT} WHERE filing = ${filing} AND did = 'expunged')`,
      )
      .map((row) => ({ table, key: { filing, place: Number(row.place) }, document: maybe(row.document) }));
  const part = place.at;
  if (part === "pressure") return some({ what: { filing }, rows: written(NOTE), of: { one, part }, item: null });
  const its = one.suggestion === null ? [] : suggested(state, one.suggestion);
  const rows = [...written(STATED), ...written(REASON), ...its];
  return some({ what: { filing }, rows, of: { one, part }, item: one.item });
}
/** What the hold is asked of: the one document that all the rows go with, or else the whole store, as for a filing whose
 *  document a redacted copy took the place of. */
function overOf(going: readonly Going[]): OneBundle | WholeStore {
  const [document, ...others] = new Set(
    going.flatMap(({ rows, of }) => [...rows, ...(of?.one.acts ?? [])].map((one) => one.document)),
  );
  return others.length > 0 || document === null || document === undefined
    ? { form: "whole" }
    : { form: "bundle", bundle: document as Id<string> };
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const expungeFromDocketRun: Run<typeof C.expungeFromDocket> = async (state, ctx, asked) => {
  const ground = asked.ground as ExpungeGround;
  const places = [
    ...new Map(asked.places.map((place) => [JSON.stringify(Object.entries(place).sort()), place])).values(),
  ];
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const claims = new Map<string, Submission>();
  for (const place of places) {
    const sent = place.at === "claim" ? await submissionOf(state, ctx, place.item) : null;
    if (place.at === "claim" && sent !== null) claims.set(place.item, sent);
  }

  const judged = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const going = places.flatMap((place) => goingAt(state, ctx, place, claims) ?? []);
    if (going.length < places.length) return refuse("nothing_there");
    if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
      return refuse("demand_kind_unlisted");
    const reason = state.words(asked.reason, "reason");
    return reason === null ? refuse("text_malformed") : accept({ going, reason });
  };
  const remove = (hold: HoldAnswer, going: readonly Going[], reason: string) =>
    state.transact(ctx, (tx) => {
      for (const { what, rows, of } of going) {
        const placing = of?.part === "filing" && of.one.going?.stopped === false ? of.one.going.placing : null;
        if (placing !== null) stopIn(state, tx, placing, "filing_barred");
        if ("placing" in what) takeAddressLeft(state, tx, what.placing);
        for (const { table, key } of rows) {
          const left = expunge(tx, table, key, ground, ctx.caller, hold);
          // A suggestion may be named beside the filing it was taken up in.
          if (left.ok || left.code === "nothing_to_expunge") continue;
          const { code } = left;
          if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
          throw new TypeError(`docket: an expunging was refused (${code})`);
        }
        underHoldIn(state, tx, what, ground.ground, ctx.caller, hold);
        if (of !== null) actOn(state, tx, of.one, callerOf(ctx), { did: "expunged", of: of.part, ground, reason });
      }
      return accept(going);
    });

  for (;;) {
    const first = judged();
    if (!first.ok) return first;
    const over = overOf(first.value.going);
    const done = await askHold(state.given.store, over, (hold) => {
      const now = judged();
      if (!now.ok) return now;
      // An answer about one document covers no row that has come to go with another meanwhile: it is asked again.
      if (JSON.stringify(overOf(now.value.going)) !== JSON.stringify(over)) return null;
      return remove(hold, now.value.going, now.value.reason);
    });
    if (done === null) continue;
    if (!done.ok) return done;
    // What was put of a stopped placing's file is dropped by its consumer.
    await arm(state.given.scheduler);
    const items = [...new Set(done.value.flatMap(({ item }) => item ?? []))];
    const stillInInbox: InboxId[] = [];
    for (const item of items) {
      const sent = await submissionOf(state, ctx, item);
      if (sent !== null && (sent.file !== null || sent.name !== null)) stillInInbox.push(item);
    }
    return accept({ stillInInbox });
  }
};

/** Keeps that something was expunged, or deleted from the published record, while a hold stood or couldn't be told. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function underHoldIn(
  state: State,
  tx: Transaction,
  what: What,
  ground: ExpungeGround["ground"],
  by: Actor,
  hold: HoldAnswer,
): void {
  if (hold.stands === false) return;
  addTo(tx, UNDER_HOLD, {
    what: JSON.stringify(what),
    ground,
    by_actor: by,
    at: state.instant(),
    hold: hold.stands === null ? "unknown" : "in_place",
  });
}
