// Removing for good what may not be held of a filing: its words, which all stand in `WORDS`, each part of an act by
// itself. The rest of a filing holds none (`tables.ts`), so what is left needs no second look.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import type { InboxId } from "@civicsmith/intake-inbox";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import {
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldAsking,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { writeAct } from "./filing.ts";
import { filingSeen, type Held, type Part, seesDocument } from "./held.ts";
import { actRefused, add, State } from "./state.ts";
import { UNDER_HOLD, WORDS } from "./tables.ts";
import { accept, lastingRefused, must, refuse } from "./values.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _K, infer _N> ? A : never;
type CodesOf<O> = O extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type Args = ArgsOf<typeof C.expungeFromDocket>;
type Answer = Outcome<
  { readonly stillInInbox: readonly InboxId[] },
  CodesOf<typeof C.expungeFromDocket>,
  OffendingItems
>;

export const registerFilingExpunged: typeof C.registerFilingExpunged = (docket, expunged) => {
  const state = State.of(docket);
  if (state.expunged !== null) return refuse("filing_expunged_registered");
  state.expunged = expunged;
  return accept(true);
};

/** The parts that a place takes, each of every act: of a filing all but why something was expunged. */
const TAKES: Readonly<Record<C.ExpungedPlace["at"], readonly Part[]>> = {
  filing: ["states", "reason", "pressure"],
  pressure: ["pressure"],
};
type Words = { readonly act: number; readonly part: string; readonly document: string | null };
/** The words held at a place, whether or not the call is told them. */
function wordsAt(state: State, held: Held, at: C.ExpungedPlace["at"]): readonly Words[] {
  const rows = state.rows(
    sql`SELECT act, part, document FROM ${WORDS} WHERE filing = ${held.filing} AND part IN (SELECT value FROM json_each(${JSON.stringify(TAKES[at])})) ORDER BY act, part`,
  );
  return rows.map(({ act, part, document }) => ({
    act: Number(act),
    part: String(part),
    document: document === null ? null : String(document),
  }));
}

/** Refuses a ground that isn't whole, that no profile lists, or that a litigation hold stands against. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function groundRefused(state: State, ground: ExpungeGround, hold: HoldAnswer) {
  if (!Object.values(ground).every((one) => String(one).trim() !== "")) return refuse("ground_incomplete");
  if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted");
  if (ground.ground !== "confidential" || hold.stands === false) return null;
  return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");
}

/** Takes the words at a place of one filing, and what else was made of them, and writes that it was done, and why. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function take(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { filing, project, acts, placing, found }: Held,
  at: C.ExpungedPlace["at"],
  words: readonly Words[],
  { ground: given, reason }: Args,
  hold: HoldAnswer,
): void {
  const ground = given as ExpungeGround;
  const isFiling = at === "filing";
  if (isFiling && found === "assistant" && state.expunged === null)
    throw new Error("docket: nothing is registered that takes the suggestion this filing was taken up from");
  if (isFiling && placing !== null && state.stop === null)
    throw new Error("docket: nothing is registered that stops the placing under way");
  for (const { act, part } of words)
    must(expunge(tx, WORDS, { filing, act, part }, ground, ctx.caller, hold), "the expunging of a filing's words");
  const act = acts + 1;
  // Why it was done is told to whoever may read the filing, so it is said on no document.
  writeAct(state, tx, ctx, filing, act, {
    did: "expunged",
    document: null,
    words: { expunged: reason },
    expunged: at,
  });
  const by = ctx.caller;
  const when = state.instant();
  if (hold.stands !== false)
    add(tx, UNDER_HOLD, {
      filing,
      act,
      project,
      over: hold.over.form === "bundle" ? hold.over.bundle : null,
      ground: ground.ground,
      by_actor: by,
      at: when,
      hold: hold.stands === null ? "unknown" : "in_place",
    });
  if (!isFiling) return;
  state.stop?.(tx, filing);
  state.expunged?.(tx, { filing, ground, by, at: when, hold });
}

function expunged(state: State, tx: Transaction, ctx: CallContext, args: Args, hold: HoldAnswer): Answer {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const named = new Map<string, { readonly held: Held; readonly at: Set<C.ExpungedPlace["at"]> }>();
  for (const { at, filing } of args.places) {
    const held = named.get(filing)?.held ?? filingSeen(state, ctx, filing);
    if (held === null || wordsAt(state, held, at).length === 0)
      return refuse("nothing_there", { items: [filing as C.FilingId] });
    named.set(filing, { held, at: (named.get(filing)?.at ?? new Set()).add(at) });
  }
  const unfit = groundRefused(state, args.ground as ExpungeGround, hold) ?? lastingRefused(args.reason);
  if (unfit !== null) return unfit;
  const stillInInbox: InboxId[] = [];
  for (const { held, at } of named.values()) {
    // A filing's words are its marks' notes too.
    const place = at.has("filing") ? "filing" : "pressure";
    take(state, tx, ctx, held, place, wordsAt(state, held, place), args, hold);
    if (place === "filing" && held.item !== null) stillInInbox.push(held.item);
  }
  return accept({ stillInInbox });
}

/** What the hold is asked of: the document that the filings named were filed on, where every word that is to go was said on
 *  it and the call sees it; else the whole store, whose answer alone covers words said on several or on none, and which a
 *  hold on any of these that the call sees covers too. What was said on none everybody reads who sees the case, and of a
 *  document that the call doesn't see it tells nothing: in place of either stands the published case, so that the words are
 *  never taken for those of one member's own matter. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:yw3b6b — A hidden project answers as an id that names nothing
function askingOf(state: State, ctx: CallContext, { places, ground }: Args): HoldAsking {
  const on = places.flatMap(({ at, filing }) => {
    const held = filingSeen(state, ctx, filing);
    if (held === null) return [];
    const all = [held.document, ...wordsAt(state, held, at).map(({ document }) => document)];
    return all.map((one) => (one !== null && seesDocument(state, ctx, one) === true ? one : held.case));
  });
  const about = [...new Set<string>(on)] as Id<string>[];
  const [one, ...more] = about;
  const isOne = one !== undefined && more.length === 0 && parseId(INFORMATION_ID, one).ok;
  return {
    over: isOne ? { form: "bundle", bundle: one } : { form: "whole" },
    ground: (ground as ExpungeGround).ground,
    about,
  };
}
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(state: State, ctx: CallContext, args: Args): Promise<Answer> {
  // A filing may be restated onto another document while the hold is asked, which is then asked anew.
  for (;;) {
    const asking = askingOf(state, ctx, args);
    const isStill = (): boolean => JSON.stringify(askingOf(state, ctx, args)) === JSON.stringify(asking);
    const answer = await askHoldOf(state.given.store, asking, (hold) =>
      isStill() ? state.transact(ctx, (tx) => expunged(state, tx, ctx, args, hold)) : null,
    );
    if (answer !== null) return answer;
  }
}
