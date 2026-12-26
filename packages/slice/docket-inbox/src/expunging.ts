// Removing for good what is said in words here: by a member's act; with a filing that was taken up from a suggestion; and
// with a document (`consumer.ts`). Each leaves what was done, and a row that says that the words went.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  joinTransaction,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { DOCKET_TEXT_MAX, type FilingExpunged } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import type { ArgsOf, Result } from "./declare.ts";
import { actRefused, add, caseOf, keepSession, projectOf, runIn, State } from "./state.ts";
import { suggestionsSeen } from "./suggestions.ts";
import { CLAIM_REASON, DECIDED, DECIDED_OVER, DECIDED_WORDS, EXPUNGED, SUGGESTION } from "./tables.ts";
import { accept, naming, refuse, textRefused, wrongField } from "./values.ts";

/** Something whose words are held: its id; the bundle its rows go with, of which the hold is asked; the project of its
 *  case; and the one table its words are in. */
type Held = {
  readonly what: "suggestion" | "claim";
  readonly thing: string;
  readonly bundle: Id<string>;
  readonly project: string;
  readonly words: typeof SUGGESTION;
};
type Removal = {
  readonly ground: ExpungeGround;
  readonly reason: string | null;
  readonly by: Actor;
  readonly at: string;
};

// ---- what is held ----

/** The suggestions a statement finds, open or decided, whose words are held. */
const suggestionsHeld = (state: State, words: typeof SUGGESTION, rows: readonly Row[]): readonly Held[] =>
  rows.map((row) => {
    const published = caseOf(state, String(row.case_id));
    const project = published === null ? null : projectOf(state, published.case);
    if (project === null) throw new TypeError("docket-inbox: a suggestion is of a case that isn't published");
    const bundle = String(row.document) as Id<string>;
    return { what: "suggestion", thing: String(row.suggestion), bundle, project, words };
  });
/** What was suggested of a document, whoever may see it. */
export const suggestedOf = (state: State, document: string): readonly Held[] => [
  ...suggestionsHeld(state, SUGGESTION, state.rows(sql`SELECT * FROM ${SUGGESTION} WHERE document = ${document}`)),
  ...suggestionsHeld(
    state,
    DECIDED_WORDS,
    state.rows(
      sql`SELECT d.* FROM ${DECIDED} d JOIN ${DECIDED_WORDS} w ON w.suggestion = d.suggestion WHERE w.document = ${document}`,
    ),
  ),
];

/** What stands at a place, as the call may see it; `null` where no words are held there. */
const heldAt = (state: State, ctx: CallContext, place: C.DocketInboxPlace): Held | null => {
  if (place.at === "claim") {
    const [row] = state.rows(sql`SELECT * FROM ${CLAIM_REASON} WHERE item = ${place.item}`);
    if (row === undefined) return null;
    const project = String(row.project);
    return { what: "claim", thing: place.item, bundle: project as Id<string>, project, words: CLAIM_REASON };
  }
  const { suggestion } = place;
  const open = state.rows(sql`SELECT * FROM ${SUGGESTION} WHERE suggestion = ${suggestion}`);
  const decided = state.rows(
    sql`SELECT d.*, o.project AS over FROM ${DECIDED} d JOIN ${DECIDED_WORDS} w ON w.suggestion = d.suggestion LEFT JOIN ${DECIDED_OVER} o ON o.suggestion = d.suggestion WHERE d.suggestion = ${suggestion}`,
  );
  const seen = (rows: readonly Row[]) =>
    suggestionsSeen(
      state,
      ctx,
      rows.map((row) => ({
        row,
        document: String(row.document) as Id<string>,
        over: row.over === null ? null : String(row.over),
      })),
    ).map(({ row }) => row);
  const [one] = [
    ...suggestionsHeld(state, SUGGESTION, seen(open)),
    ...suggestionsHeld(state, DECIDED_WORDS, seen(decided)),
  ];
  return one ?? null;
};
const idAt = (place: C.DocketInboxPlace): string => (place.at === "claim" ? place.item : place.suggestion);

// ---- removing ----

/** Says that something's words went, in the commit in which they go. */
const tell = (
  tx: Transaction,
  { thing, what, project }: Held,
  { ground, reason, by, at }: Removal,
  hold: "none" | "in_place" | "unknown" | "with_filing",
  over: string | null,
): void =>
  add(tx, EXPUNGED, {
    thing,
    what,
    project,
    over,
    ground_json: JSON.stringify(ground),
    reason,
    by_actor: by,
    at,
    hold,
  });

/** Expunges the words of each, as the hold's check answered of them, or refuses, and the transaction then keeps nothing. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function removeWords(tx: Transaction, all: readonly Held[], removal: Removal, hold: HoldAnswer) {
  for (const one of all) {
    const key = one.what === "claim" ? { item: one.thing } : { suggestion: one.thing };
    const left = expunge(tx, one.words, key, removal.ground, removal.by, hold);
    if (!left.ok) {
      const { code } = left;
      if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
      throw new TypeError(`docket-inbox: an expunging was refused (${code})`);
    }
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    const { over, stands } = hold;
    const stood = stands === null ? "unknown" : stands ? "in_place" : "none";
    tell(tx, one, removal, stood, over.form === "bundle" ? over.bundle : null);
  }
  return accept(true);
}

/** What the docket calls as it expunges a filing: the words of the suggestion it was taken up from go in that commit. The
 *  docket judged the hold, but hands its answer on to nobody, and the store expunges by nothing else: so the row is
 *  deleted, and `EXPUNGED` alone says that it went. Of one whose words went before nothing is said again. */
export const filingExpunged =
  (state: State): FilingExpunged =>
  (open, { filing, ground, by, at }) => {
    const tx = joinTransaction(open, state.given.store);
    const rows = state.rows(
      sql`SELECT d.* FROM ${DECIDED} d JOIN ${DECIDED_WORDS} w ON w.suggestion = d.suggestion WHERE d.filing = ${filing}`,
    );
    for (const one of suggestionsHeld(state, DECIDED_WORDS, rows)) {
      runIn(tx, sql`DELETE FROM ${DECIDED_WORDS} WHERE suggestion = ${one.thing}`);
      tell(tx, one, { ground, reason: null, by, at }, "with_filing", null);
    }
  };

// ---- a member's act ----

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export async function expungeRun(
  state: State,
  ctx: CallContext,
  { places, ground: stated, reason }: ArgsOf<typeof C.expungeFromDocketInbox>,
): Promise<Result<typeof C.expungeFromDocketInbox>> {
  const { store, demandKinds } = state.given;
  const ground = stated as ExpungeGround;
  const named = [...new Map(places.map((one) => [`${one.at} ${idAt(one)}`, one])).values()];
  /** All that is named, held and in the call's sight; asked again in each commit. */
  const judge = (of: readonly C.DocketInboxPlace[]) => {
    const barred = actRefused(state, ctx);
    if (barred !== null) return refuse(barred);
    const held = of.map((place) => ({ place, one: heldAt(state, ctx, place) }));
    const missing = held.filter(({ one }) => one === null).map(({ place }) => idAt(place));
    if (missing.length > 0) return refuse("nothing_there", naming(...missing));
    return accept(held.flatMap(({ place, one }) => (one === null ? [] : [{ place, one }])));
  };
  const first = judge(named);
  if (!first.ok) return first;
  const malformed = textRefused("reason", reason, DOCKET_TEXT_MAX.reason, "prose");
  if (malformed !== null) return malformed;
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  if (beginsWithAddress(reason)) return refuse("text_malformed", { facts: [wrongField("reason")] });
  if (ground.ground === "lawful_demand" && !demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted");

  const at = state.instant();
  const commit = (of: readonly C.DocketInboxPlace[], hold: HoldAnswer) =>
    state.transact(ctx, (tx): Result<typeof C.expungeFromDocketInbox> => {
      const now = judge(of);
      if (!now.ok) return now;
      const all = now.value.map(({ one }) => one);
      const removed = removeWords(tx, all, { ground, reason, by: ctx.caller, at }, hold);
      if (!removed.ok) return removed;
      for (const { thing } of all) keepSession(tx, ctx, "expunge_from_docket_inbox", thing);
      return accept({ at });
    });
  const parts = new Map<Id<string>, C.DocketInboxPlace[]>();
  for (const { place, one } of first.value) parts.set(one.bundle, [...(parts.get(one.bundle) ?? []), place]);
  const overOf = (bundle: Id<string>) => ({ form: "bundle", bundle }) as const;
  if (parts.size > 1) {
    // No answer covers two bundles but one of the whole store. Where no hold stands at all, everything goes in one commit.
    const whole = await askHold(store, { form: "whole" }, (hold) =>
      hold.stands === false ? commit(named, hold) : null,
    );
    if (whole !== null) return whole;
    // Otherwise each bundle is asked of alone, so that a hold on one stops nothing of another and is told of nothing it
    // doesn't cover; and what a hold stops is refused before anything of the act is written.
    if (ground.ground === "confidential")
      for (const bundle of parts.keys()) {
        const stands = await askHold(store, overOf(bundle), (hold) => hold.stands);
        if (stands !== false) return refuse(stands === null ? "hold_unknown" : "hold_in_place");
      }
  }
  for (const [bundle, of] of parts) {
    const done = await askHold(store, overOf(bundle), (hold) => commit(of, hold));
    if (!done.ok) return done;
  }
  return accept({ at });
}

// ---- for the package that keeps the holds ----

type Told = ReturnType<typeof C.docketInboxExpungedUnderHold>;
const FEED_MAX = 200;
export const docketInboxExpungedUnderHold: typeof C.docketInboxExpungedUnderHold = (handle, after, limit) => {
  const most = Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, FEED_MAX) : 1;
  const expunged = State.of(handle)
    .rows(
      sql`SELECT * FROM ${EXPUNGED} WHERE hold IN ('in_place', 'unknown') AND write_order > ${after ?? 0} ORDER BY write_order LIMIT ${most}`,
    )
    .map((row) => ({
      position: Number(row.write_order),
      what: row.what === "claim" ? { claim: String(row.thing) } : { suggestion: String(row.thing) },
      project: String(row.project),
      over: row.over === null ? null : String(row.over),
      ground: (JSON.parse(String(row.ground_json)) as ExpungeGround).ground,
      by: String(row.by_actor),
      at: String(row.at),
      hold: String(row.hold),
    })) as unknown as Told["expunged"];
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
