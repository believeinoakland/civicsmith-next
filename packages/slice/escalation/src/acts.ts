// The wrap of every member's act (rule: acts that meet): who may act, what the act is on, its reason and how it read are
// judged first, and once more in the transaction that writes, which waits for nothing; and the one way an act is kept.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Wording } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { type Did, EFFECTS } from "./effects.ts";
import { escalationSeen, type Reader, type Seen } from "./eyes.ts";
import { readsStill } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { ACT, LAST, WORDS } from "./tables.ts";
import { accept, refuse, wordingOf, written } from "./values.ts";
import { seenNow, whole } from "./whole.ts";

/** Why a call may not make a member's act: ops admit the class, and the package judges the session and capability. */
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
export function actorRefused(state: State, ctx: CallContext): NotASession | CapabilityMissing | null {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
/** Why a caller who reads what is of a project may not act on it: they have not joined. */
export const placeRefused = ({ acts }: Reader): NotASession | PositionCode | null => (acts.may ? null : acts.why);

type Asked<S extends string | null = string | null> = {
  readonly escalation: string;
  readonly seen: S;
  readonly reason: Wording | null;
};
type Judged = Seen & { readonly reason: Wording | null };
type JudgeRefused = NotASession | CapabilityMissing | PositionCode | C.EscalationUnknown | "text_malformed";
/** An act that says nothing of how it read is refused by nothing that moved since. */
type Moved<S> = S extends string ? C.EscalationMoved : never;
/** What every act on an escalation asks before its own. That it moved since it was read comes before how it stands. */
function judged(
  state: State,
  ctx: CallContext,
  asked: Asked,
  minds: "all" | "but_replies",
): Outcome<Judged, JudgeRefused | C.EscalationMoved, OffendingItems> {
  const barred = actorRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const one = escalationSeen(state, ctx, asked.escalation);
  if (one === null) return refuse("escalation_unknown");
  const outside = placeRefused(one.reader);
  if (outside !== null) return refuse(outside);
  const reason = asked.reason === null ? accept(null) : wordingOf(asked.reason);
  if (!reason.ok) return reason;
  const stale = asked.seen !== null && !readsStill(asked.seen, seenNow(state, one), minds);
  return stale ? refuse("escalation_moved") : accept({ ...one, reason: reason.value });
}

/** One act on an escalation. `read` is what of it has to be waited for, asked as the member's own reading; `write` judges
 *  all of the act's own by what stands in the commit, and writes. */
export async function actOn<P, K extends string, S extends string | null>(
  state: State,
  ctx: CallContext,
  asked: Asked<S>,
  work: {
    readonly minds?: "all" | "but_replies";
    readonly read: (one: Judged) => Promise<Outcome<P, K, OffendingItems>>;
    readonly write: (tx: Transaction, one: Judged, read: P) => Outcome<unknown, K, OffendingItems>;
  },
): Promise<Outcome<{ readonly escalation: C.EscalationShown }, K | JudgeRefused | Moved<S>, OffendingItems>> {
  type Refused = JudgeRefused | Moved<S>;
  const judge = () =>
    judged(state, ctx, asked, work.minds ?? "but_replies") as Outcome<Judged, Refused, OffendingItems>;
  const first = judge();
  if (!first.ok) return first;
  const read = await work.read(first.value);
  if (!read.ok) return read;
  const done = state.transact(ctx, (tx): Outcome<unknown, K | Refused, OffendingItems> => {
    const now = judge();
    return now.ok ? work.write(tx, now.value, read.value) : now;
  });
  return done.ok ? accept({ escalation: await shownAfter(state, ctx, asked.escalation) }) : done;
}
/** What an act needs to have waited for, where it needs nothing. */
export const nothing = async () => accept(null);

/** An escalation as whoever just acted on it sees it. */
export function shownAfter(state: State, ctx: CallContext, escalation: string): Promise<C.EscalationShown> {
  const one = escalationSeen(state, ctx, escalation);
  if (one === null) throw new TypeError("escalation: whoever acted on one can't see it");
  return whole(state, one);
}

/** Keeps an act, after every other, with its reason where it has one; and returns its id. */
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
export function keepAct(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { did, over, project, why }: Kept,
): C.EscalationActId {
  const act = `escalation-${state.drawn()}` as C.EscalationActId;
  const [last] = runIn(
    tx,
    sql`INSERT INTO ${LAST} (of, n) VALUES ('act', 1) ON CONFLICT (of) DO UPDATE SET n = n + 1 RETURNING n`,
  );
  const drafted = why?.drafted ? written(why.drafted) : null;
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (n, act, did, over_bundle, project, by_actor, at, drafted) VALUES (${Number(last?.n)}, ${act}, ${did}, ${over}, ${project}, ${ctx.caller}, ${state.instant()}, ${drafted})`,
  );
  if ((EFFECTS[did].why === "removable") !== (why !== null))
    throw new TypeError(`escalation: an act (${did}) is kept with a reason or without, against its table`);
  if (why !== null)
    runIn(tx, sql`INSERT INTO ${WORDS} (act, over_bundle, words) VALUES (${act}, ${over}, ${why.words})`);
  return act;
}
type Kept = {
  readonly did: Did;
  /** The escalation; or, for a decline to escalate, the determination. */
  readonly over: string;
  readonly project: string;
  readonly why: Wording | null;
};
