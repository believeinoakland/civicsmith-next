// Removing for good what is said in words here: by a member's act; with a filing that was taken up from a suggestion; and
// with a document, or with a file of one that gave way (`consumer.ts`). Each leaves what was done, and a row that says that the words went.
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldAsking,
  joinTransaction,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { askedToForget, type WordsForgetter } from "@civicsmith/kernel-work";
import { DOCKET_TEXT_MAX, type FilingExpunged } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import type { ArgsOf, Result } from "./declare.ts";
import { isResting, leftOf, ofTheAi, readsAll } from "./free-words.ts";
import { actRefused, add, caseOf, keepSession, projectOf, runIn, State } from "./state.ts";
import { heldOf, holdOpen, isWordTold, suggestedBy } from "./suggestions.ts";
import {
  BUT_SOME,
  CLAIM_REASON,
  DECIDED,
  DECIDED_WORDS,
  EXPUNGED,
  SUGGESTION,
  TAKEN,
  TO_EXPUNGE,
  WENT,
} from "./tables.ts";
import { accept, naming, refuse, textRefused, wrongField } from "./values.ts";

/** Something whose words are held: its id; when it was suggested, for a suggestion; the bundle its rows go with, of which
 *  the hold is asked; the project of its case; the one table its words are in; and what of them stays, as its row there, `null`
 *  where all go. `rests` where words in it rest on what an AI's run had read, so that the hold is asked of the whole team.
 *  `but` where such words lie beneath what whoever removes it is told: they stay as the rest goes, with why it was set
 *  aside unless `reason`, and then go by themselves. */
type Held = {
  readonly what: "suggestion" | "claim";
  readonly thing: string;
  readonly suggested: string | null;
  readonly bundle: Id<string>;
  readonly project: string;
  readonly words: typeof SUGGESTION;
  readonly stays: Row | null;
} & Beneath;
type Beneath = { readonly rests?: true; readonly but?: { readonly reason: boolean } };
/** By what act words go. `session` is the one that delivered a member's act on them, `null` where they go with something
 *  else. */
type Removal = {
  readonly ground: ExpungeGround;
  readonly reason: string | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly session: CallContext["session"];
  /** That whoever removes it doesn't see the project it belongs to, kept for what goes after their act. */
  readonly unseen?: boolean;
} & Beneath;
/** What the hold is asked of, of one thing: what rests on what an AI's run had read by the whole team, which a hold on its
 *  document covers too. Whoever sees the docket sees why a filing was claimed, and may not see its case's project: no
 *  hold on that is told them. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const askingOf = (
  { bundle, rests }: Pick<Held, "bundle" | "rests">,
  { ground }: ExpungeGround,
  unseen: boolean,
): HoldAsking => ({
  over: rests === true ? { form: "whole" } : { form: "bundle", bundle },
  ground,
  about: [bundle],
  unseen,
});
/** Whether a thing is of a project that the call doesn't see. */
const isUnseen = ({ what, bundle }: Pick<Held, "what" | "bundle">, { sight }: CallContext): boolean =>
  what === "claim" && sight.projects !== "all" && !sight.projects.includes(bundle);

// ---- what is held ----

/** The suggestions a statement finds, open or decided, whose words are held. */
const suggestionsHeld = (state: State, words: typeof SUGGESTION, rows: readonly Row[]): readonly Held[] =>
  rows.map((row) => {
    const published = caseOf(state, String(row.case_id));
    const project = published === null ? null : projectOf(state, published.case);
    if (project === null) throw new TypeError("docket-inbox: a suggestion is of a case that isn't published");
    const bundle = String(row.document) as Id<string>;
    const suggested = String(row.at);
    const { suggestion = null, document = null, stays: reason = null } = row;
    const stays = reason === null ? null : { suggestion, document, from_name: WENT, why: WENT, summary: null, reason };
    return { what: "suggestion", thing: String(row.suggestion), suggested, bundle, project, words, stays };
  });
/** A document; or, with `until`, a file of one that stays, which gave way at that instant. */
export type Suggested = { readonly document: Id<string>; readonly until: Instant | null };
/** What was suggested of a document, whoever may see it; of a file that gave way, what an AI suggested up to then and is
 *  held still, why a member set it aside staying. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const suggestedOf = (state: State, { document, until }: Suggested): readonly Held[] => {
  const goes = (row: Row) =>
    until === null || (row.machine === 1 && row.from_name !== WENT && Date.parse(String(row.at)) <= Date.parse(until));
  const open = state.rows(sql`SELECT * FROM ${SUGGESTION} WHERE document = ${document}`);
  const decided = state.rows(
    sql`SELECT d.*, w.from_name, CASE WHEN ${until} IS NULL THEN NULL ELSE w.reason END AS stays FROM ${DECIDED} d JOIN ${DECIDED_WORDS} w ON w.suggestion = d.suggestion WHERE w.document = ${document}`,
  );
  return [
    ...suggestionsHeld(state, SUGGESTION, open.filter(goes)),
    ...suggestionsHeld(state, DECIDED_WORDS, decided.filter(goes)),
  ];
};

/** What stands at a place, as the call may see it, or, for no call, whoever may; `null` where no words are held there. */
const heldAt = (state: State, ctx: CallContext | null, place: C.DocketInboxPlace): Held | null => {
  if (place.at === "claim") {
    const [row] = state.rows(sql`SELECT * FROM ${CLAIM_REASON} WHERE item = ${place.item}`);
    if (row === undefined) return null;
    const project = String(row.project);
    return {
      what: "claim",
      thing: place.item,
      suggested: null,
      bundle: project as Id<string>,
      project,
      words: CLAIM_REASON,
      stays: null,
    };
  }
  const { suggestion } = place;
  const open = state.rows(sql`SELECT * FROM ${SUGGESTION} WHERE suggestion = ${suggestion}`);
  const decided = state.rows(
    sql`SELECT d.* FROM ${DECIDED} d JOIN ${DECIDED_WORDS} w ON w.suggestion = d.suggestion WHERE d.suggestion = ${suggestion}`,
  );
  if (ctx !== null && !isWordTold(state, ctx, suggestion)) return null;
  const [one] = [...suggestionsHeld(state, SUGGESTION, open), ...suggestionsHeld(state, DECIDED_WORDS, decided)];
  const its = ctx === null || one === undefined ? undefined : heldOf(state, suggestion);
  if (one === undefined || ctx === null || its === undefined || !isResting(its)) return one ?? null;
  if (readsAll(state, ctx, its)) return { ...one, rests: true };
  return withStays(state, { ...one, but: { reason: its.aside?.by === ctx.caller } });
};
/** The same with what stays of it as the rest goes (`but`); without, where nothing does. */
const withStays = (state: State, { but, ...one }: Held): Held => {
  const stays = but === undefined ? null : beneathOf(state, one, but.reason);
  return stays === null || but === undefined ? one : { ...one, but, stays };
};
/** What stays of a suggestion for the answer of the whole team, as its row, where the rest goes: what the AI wrote that no
 *  member made theirs, and why it was set aside, but where that goes too; `null` where nothing does. */
function beneathOf(state: State, { thing, words }: Held, isReasonGone: boolean): Row | null {
  const its = heldOf(state, thing);
  if (its === undefined) return null;
  const { name, why, summary } = ofTheAi(its);
  const reason = isReasonGone ? null : (its.aside?.reason ?? null);
  if (name === null && (why ?? WENT) === WENT && summary === null && reason === null) return null;
  const [row = {}] = state.rows(sql`SELECT * FROM ${words} WHERE suggestion = ${thing}`);
  const { write_order: _, ...kept } = row;
  const left = { ...kept, why: why ?? WENT, summary };
  if (words !== SUGGESTION) return { ...left, from_name: name ?? WENT, reason };
  return { ...left, from_json: JSON.stringify({ ...its.proposal.from, name: name ?? WENT }) };
}
const idAt = (place: C.DocketInboxPlace): string => (place.at === "claim" ? place.item : place.suggestion);

// ---- removing ----

/** Says that something's words went, in the commit in which they go. */
const tell = (
  tx: Transaction,
  { thing, what, suggested, project, stays }: Held,
  { ground, reason, by, at }: Removal,
  hold: "none" | "in_place" | "unknown" | "with_filing",
  over: string | null,
): void => {
  // What stays may go later by an act of its own, which has the row of the suggestion's id.
  const but = `${thing}${BUT_SOME}`;
  const [before] =
    stays === null
      ? []
      : runIn(tx, sql`SELECT count(*) AS n FROM ${EXPUNGED} WHERE substr(thing, 1, ${but.length}) = ${but}`);
  add(tx, EXPUNGED, {
    thing: stays === null ? thing : `${but}${Number(before?.n)}`,
    what,
    suggested_at: suggested,
    project,
    over,
    ground_json: JSON.stringify(ground),
    reason,
    by_actor: by,
    at,
    hold,
  });
  if (stays === null) runIn(tx, sql`DELETE FROM ${TO_EXPUNGE} WHERE thing = ${thing}`);
};

/** Which field of a ground says what the ground needs. */
const GROUND_FIELD = { court_order: "order", lawful_demand: "demand" } as const;
/** Expunges the words of each, as the hold's check answered of them, or refuses, and the transaction then keeps nothing. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function removeWords(tx: Transaction, all: readonly Held[], removal: Removal, hold: HoldAnswer) {
  for (const one of all) {
    const key = one.what === "claim" ? { item: one.thing } : { suggestion: one.thing };
    const left = expunge(tx, one.words, key, removal.ground, removal.by, hold);
    if (!left.ok) {
      const { code } = left;
      // All are of the one bundle that the hold was asked of.
      if (code === "hold_in_place" || code === "hold_unknown")
        return refuse(code, naming(...all.map(({ thing }) => thing)));
      const { ground } = removal.ground;
      if (code === "ground_incomplete" && (ground === "court_order" || ground === "lawful_demand"))
        return refuse(code, { facts: [wrongField(GROUND_FIELD[ground])] });
      throw new TypeError(`docket-inbox: an expunging was refused (${code})`);
    }
    if (one.stays !== null && one.words === SUGGESTION) holdOpen(tx, one.stays);
    else if (one.stays !== null) add(tx, one.words, one.stays);
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    const { over, stands } = hold;
    const stood = stands === null ? "unknown" : stands ? "in_place" : "none";
    tell(tx, one, removal, stood, over.form === "bundle" ? over.bundle : null);
    if (removal.session !== null) keepSession(tx, removal, "expunge_from_docket_inbox", one.thing);
  }
  return accept(true);
}

/** What the docket calls as it expunges a filing: the words of the suggestion it was taken up from go in that commit, by
 *  the hold's answer that the filing goes by. That was asked of the suggestion's own document, on which the filing was
 *  filed, or of the whole store. What rests in it on what an AI's run had read is kept for the answer of the whole team,
 *  where that wasn't asked and the ground is confidentiality: the consumer then removes it, and while a hold stands the
 *  store keeps a locked copy; before locks are registered it waits until none stands. Of one whose words went before
 *  nothing is said again. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const filingExpunged =
  (state: State): FilingExpunged =>
  (open, { filing, ground, by, at, hold }) => {
    const tx = joinTransaction(open, state.given.store);
    const rows = state.rows(
      sql`SELECT d.* FROM ${DECIDED} d JOIN ${DECIDED_WORDS} w ON w.suggestion = d.suggestion WHERE d.filing = ${filing} OR d.suggestion IN (SELECT suggestion FROM ${TAKEN} WHERE filing = ${filing})`,
    );
    for (const held of suggestionsHeld(state, DECIDED_WORDS, rows)) {
      const its = heldOf(state, held.thing);
      const isKept = ground.ground === "confidential" && hold.over.form === "bundle" && its !== undefined;
      const one = { ...held, stays: isKept && isResting(its) ? beneathOf(state, held, false) : null };
      const removal: Removal = { ground, reason: null, by, at, session: null };
      if (one.stays !== null) keepToExpunge(tx, one, { ...removal, rests: true }, at);
      const left = expunge(tx, DECIDED_WORDS, { suggestion: one.thing }, ground, by, hold);
      // The docket judged the ground and the hold; what the store refuses all the same undoes the whole act.
      if (!left.ok) throw new TypeError(`docket-inbox: an expunging with a filing was refused (${left.code})`);
      if (one.stays !== null) add(tx, DECIDED_WORDS, one.stays);
      tell(tx, one, removal, "with_filing", null);
    }
  };

/** Removes for good the words of an AI's of all that one run suggested from an instant on, but for what a member made
 *  theirs, by the hold's answer for the whole team, since what they rest on is another thing than the document: of one
 *  open all of it, or why; of one decided on what is left of it here, and why it was set aside. That it was decided, by
 *  whom and when stays, and what a filing states. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetSuggestedWords =
  (state: State): WordsForgetter =>
  ({ by, from }, on) => {
    const { ground, by: member } = on;
    return askHoldOf(state.given.store, askedToForget(on), (hold) =>
      state.transact(null, (tx) => {
        const { open, decided } = suggestedBy(state, by, from);
        const going = [...open, ...decided].flatMap((one): readonly Held[] => {
          const left = leftOf(one);
          if (left === one.proposal && (one.aside?.reason ?? null) === null) return [];
          const isOpen = one.aside === null && one.taken === null;
          const words = isOpen ? SUGGESTION : DECIDED_WORDS;
          const [row = {}] = state.rows(sql`SELECT * FROM ${words} WHERE suggestion = ${one.id}`);
          const { write_order: _, ...kept } = row;
          // Of one that had lost all else already nothing is left once why it was set aside goes.
          const said =
            left === null || left.from.name === WENT ? null : { ...kept, why: left.why, summary: left.summary };
          const stays = said === null || isOpen ? said : { ...said, reason: null };
          const its = { suggestion: one.id, case_id: one.proposal.case, document: one.document, at: one.at };
          return suggestionsHeld(state, words, [its]).map((held) => ({ ...held, stays }));
        });
        const removal: Removal = { ground, reason: null, by: member, at: state.instant(), session: null };
        const removed = removeWords(tx, going, removal, hold);
        return removed.ok ? accept(going.length > 0) : removed;
      }),
    );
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
  /** All that is named, held and in the call's sight; asked again in the commit that begins it. */
  const judge = () => {
    const barred = actRefused(state, ctx);
    if (barred !== null) return refuse(barred);
    const held = named.map((place) => ({ place, one: heldAt(state, ctx, place) }));
    const missing = held.filter(({ one }) => one === null).map(({ place }) => idAt(place));
    if (missing.length > 0) return refuse("nothing_there", naming(...missing));
    return accept(held.flatMap(({ one }) => (one === null ? [] : [one])));
  };
  const first = judge();
  if (!first.ok) return first;
  const malformed = textRefused("reason", reason, DOCKET_TEXT_MAX.reason, "prose");
  if (malformed !== null) return malformed;
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  if (beginsWithAddress(reason)) return refuse("text_malformed", { facts: [wrongField("reason")] });
  if (ground.ground === "lawful_demand" && !demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted", { facts: [wrongField("demand_kind")] });

  const kept = ground.ground === "confidential" ? await keptByHold(state, ctx, ground, first.value) : null;
  if (kept !== null) return kept;
  const [begins] = first.value;
  if (begins === undefined) throw new TypeError("docket-inbox: an expunging names nothing");
  const at = state.instant();
  const removal: Removal = { ground, reason, by: ctx.caller, at, session: ctx.session };
  // No answer of the hold's check covers two bundles, but one of the whole store, which tells nothing of either. So the
  // first goes in a commit that also keeps what is still to go, and from there on the act stands: nothing is judged
  // again but the hold. What an AI wrote beneath words that the member is told is of what is still to go, by the answer
  // of the whole team, and nothing says where it stays.
  const begun = await askHoldOf(store, askingOf(begins, ground, isUnseen(begins, ctx)), (hold) =>
    state.transact(ctx, (tx): Result<typeof C.expungeFromDocketInbox> => {
      const now = judge();
      if (!now.ok) return now;
      const isFirst = isWith(begins);
      const removed = removeWords(tx, now.value.filter(isFirst), removal, hold);
      if (!removed.ok) return removed;
      for (const one of now.value) {
        const { rests, but } = one;
        const unseen = isUnseen(one, ctx);
        if (!isFirst(one))
          keepToExpunge(tx, one, { ...removal, unseen, ...(rests && { rests }), ...(but && { but }) }, at);
        else if (but !== undefined) keepToExpunge(tx, one, { ...removal, session: null, rests: true }, at);
      }
      return accept({ at });
    }),
  );
  if (!begun.ok) return begun;
  const rest = first.value.filter((one) => !isWith(begins)(one) || one.but !== undefined);
  let gone = 0;
  try {
    for (const one of rest) if (await expungeLeft(state, one)) gone += 1;
  } finally {
    if (gone < rest.length) await arm(state.given.scheduler);
  }
  return begun;
}

/** What tells whether a thing goes in the commit in which that one does. */
const isWith =
  ({ bundle, rests }: Held) =>
  (one: Held): boolean =>
    one.bundle === bundle && one.rests === rests;

/** Refuses, by those of what is named that a hold covers or may cover; `null` where none does. */
async function keptByHold(state: State, ctx: CallContext, ground: ExpungeGround, all: readonly Held[]) {
  const stood = new Map<string, boolean | null>();
  const asking = (one: Held) => askingOf(one, ground, isUnseen(one, ctx));
  const asked = (one: Held) => JSON.stringify(asking(one));
  for (const one of new Map(all.map((each) => [asked(each), each])).values())
    stood.set(asked(one), await askHoldOf(state.given.store, asking(one), (hold) => hold.stands));
  for (const [stands, code] of [[true, "hold_in_place"] as const, [null, "hold_unknown"] as const]) {
    const covered = all.filter((one) => stood.get(asked(one)) === stands);
    if (covered.length > 0) return refuse(code, naming(...covered.map(({ thing }) => thing)));
  }
  return null;
}

// ---- what an act that has begun still has to remove ----

/** Nothing tells this package that a hold ended, so what one refuses is tried once a day. */
const AGAIN_AFTER = 24 * 60 * 60_000;
export const againAt = (state: State): Instant => instantAt(state.given.clock.now() + AGAIN_AFTER, "millisecond");

const keepToExpunge = (tx: Transaction, { thing, what, bundle }: Held, removal: Removal, again: Instant): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${TO_EXPUNGE} (thing, what, bundle, removal_json, again) VALUES (${thing}, ${what}, ${bundle}, ${JSON.stringify(removal)}, ${again}) ON CONFLICT (thing) DO UPDATE SET removal_json = excluded.removal_json, again = excluded.again`,
  );
type Left = Pick<Held, "what" | "thing" | "bundle">;
/** What is still to go, the one tried soonest first. */
export const leftToExpunge = (state: State, limit: number): readonly (Left & { readonly again: Instant })[] =>
  state.rows(sql`SELECT * FROM ${TO_EXPUNGE} ORDER BY again, thing LIMIT ${limit}`).map((row) => ({
    what: row.what === "claim" ? "claim" : "suggestion",
    thing: String(row.thing),
    bundle: String(row.bundle) as Id<string>,
    again: String(row.again) as Instant,
  }));
/** Removes one that an act named and left, as that act said, or has it wait while a hold refuses it; answers whether it
 *  is gone. Another run may have removed it meanwhile. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function expungeLeft(state: State, { what, thing, bundle }: Left): Promise<boolean> {
  const removal = (): Removal | null => {
    const [row] = state.rows(sql`SELECT removal_json FROM ${TO_EXPUNGE} WHERE thing = ${thing}`);
    return row === undefined ? null : (JSON.parse(String(row.removal_json)) as Removal);
  };
  const begun = removal();
  // Another run removed it.
  if (begun === null) return true;
  const { rests, ground, unseen = false } = begun;
  let isLeft = false;
  const isDone = await askHoldOf(
    state.given.store,
    askingOf({ bundle, ...(rests && { rests }) }, ground, unseen),
    (hold) => {
      const done = state.transact(null, (tx) => {
        const its = removal();
        // What another run made of it since is of another answer of the hold's, which is asked next.
        if (its !== null && its.rests !== rests) isLeft = true;
        if (its === null || its.rests !== rests) return accept(true);
        const place: C.DocketInboxPlace =
          what === "claim" ? { at: "claim", item: thing } : { at: "suggestion", suggestion: thing };
        const held = heldAt(state, null, place);
        if (held === null) {
          runIn(tx, sql`DELETE FROM ${TO_EXPUNGE} WHERE thing = ${thing}`);
          return accept(true);
        }
        const { but, ...rest } = its;
        const one = withStays(state, { ...held, ...(but && { but }) });
        const removed = removeWords(tx, [one], rest, hold);
        if (!removed.ok || one.stays === null) return removed;
        isLeft = true;
        keepToExpunge(tx, one, { ...rest, session: null, rests: true }, state.instant());
        return removed;
      });
      if (!done.ok)
        state.transact(null, (tx) => {
          runIn(tx, sql`UPDATE ${TO_EXPUNGE} SET again = ${againAt(state)} WHERE thing = ${thing}`);
          return accept(true);
        });
      return done.ok;
    },
  );
  return isDone && isLeft ? expungeLeft(state, { what, thing, bundle }) : isDone;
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
      what: row.what === "claim" ? { claim: String(row.thing) } : { suggestion: String(row.thing).replace(/ .*$/, "") },
      project: String(row.project),
      over: row.over === null ? null : String(row.over),
      ground: (JSON.parse(String(row.ground_json)) as ExpungeGround).ground,
      by: String(row.by_actor),
      at: String(row.at),
      hold: String(row.hold),
    })) as unknown as Told["expunged"];
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
