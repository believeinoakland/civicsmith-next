// The state, which the handle is: what the composition root gave, and the holds on the two kinds of inbox item. It holds
// nothing read from storage, so nothing outlives a request.
//
// What goes through states:
//
// 1. What somebody sent: the table of the contract's head, "what becomes of what somebody sent". Its states, and from
//    which of them each act here moves one, are data in `sent.ts`.
//
// 2. A suggestion. How one stands is told by where its row is: `suggestion` for an open one, `suggestion_decided` for
//    any other; and one set aside that was taken up since has a row of `suggestion_taken` too.
//
//    | It stands | By | Who may | It leaves by |
//    |---|---|---|---|
//    | open | `suggestResponse` | the assistant in a run, or a member's session | being taken up or set aside |
//    | taken up, how, and as which filing | `takeUpResponse`, in the filing's own commit | a member who holds contribute and sees its document | nothing |
//    | set aside, with or without a reason | `setResponseAside` | the same | being taken up, as an open one is, that it was set aside staying kept |
//    | gone, being expunged while it was open | `expungeFromDocketInbox` by whoever sees it, or the consumer with its document, or with the file of it that an AI had read, once that gave way | the same | nothing |
//
//    That the words of a decided one were expunged is no state: it stands as it stood. An open one is nothing but what
//    it says, so nothing is left of it to take up. From the moment the file gave way that an AI had read, its suggestion
//    is answered to nobody and nobody may decide on it. Once something else that the AI's run had read is expunged, one
//    that is the AI's own words goes too, and of any other these words alone (`forgetSuggestedWords`).
//
// Which one place answers each fact:
//
// | Fact | Answered by |
// |---|---|
// | how an item stands in the inbox, who sent it as what, by what name | `inboxItem` of `intake/inbox` |
// | what an item was filed as, and how that stands | `filingOfItem` of `slice/docket` |
// | that a claim was set aside, for what, by whom and when | `claim` |
// | why, in words | `claim_reason` |
// | whom an edition names | `subjectsNamed` of `slice/docket` |
// | who was given standing, and until when | `docketOf` and `endOfGrant` of `slice/public-docket` |
// | how many were sent, and whether a bound is reached | `boundOfKind` of `intake/inbox` |
// | whether a suggestion was made of a file that gave way since | `readBefore` of `kernel/passages`, by when it was made |
// | what a suggestion says | `suggestion` while it is open, `suggestion_words` after |
// | what of that a call is told, whose the words are, and what is left without the AI's | `free-words.ts` |
// | which filing a suggestion was taken up as | `suggestion_taken` for one that had been set aside, else `suggestion_decided` |
// | that words were expunged, on what ground, why, and whether a hold stood | `expunged` |
// | what an expunging named and that hasn't gone yet | `to_expunge` |
// | who may see a suggestion whose document is gone | `wholeRestriction` of `kernel/record` |
import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import { type Id, type Instant, instantAt, type Outcome, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  append,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { DOCKET_PAGE_MAX, type PositionMalformed } from "@civicsmith/slice-docket";
import { CASE_KIND, editionsOf, publishedEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import type { SentHolds } from "./sent.ts";
import { ACT_SESSION, KEPT } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("docket-inbox"), "the package's own name as an actor");

export class State {
  readonly given: C.DocketInboxStart;
  readonly sent: SentHolds;
  constructor(given: C.DocketInboxStart, sent: SentHolds) {
    this.given = given;
    this.sent = sent;
  }
  static of(handle: C.DocketInbox | State): State {
    if (!(handle instanceof State)) throw new TypeError("docket-inbox: the handle was not made by startDocketInbox");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  /** The secret positions are sealed under, drawn where none is held: at the first start, and in a copy put back. */
  secret(): string {
    const held = kept(this, "secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** A value kept by its name; `null` where none is. */
export const kept = (state: State, name: string): string | null => {
  const [held] = state.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
  return held === undefined ? null : String(held.value);
};
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
/** Adds a row to a table that is only added to. */
export const add = (tx: Transaction, table: TableDeclaration, row: Row): void =>
  void must(append(tx, table, row), `a row of ${table.name}`);
/** Keeps the session that delivered an act, by the act and what it was on. */
// canon:xx89t3 — Every authored act is attributed
export const keepSession = (
  tx: Transaction,
  { session }: Pick<CallContext, "session">,
  act: string,
  on: string,
): void => {
  if (session === null) throw new TypeError("docket-inbox: a member's act came through no session");
  add(tx, ACT_SESSION, { act, done_on: on, session });
};

// ---- who may do what ----

/** Whether the call is a member's own act, in a session of theirs. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
/** Why a call may not make an act of a member who holds contribute. */
export function actRefused(state: State, ctx: CallContext): NotASession | CapabilityMissing | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
/** Whether the caller owns the project. An administrator is none by that alone. */
export const owns = (state: State, ctx: CallContext, project: Id<string> | null): boolean =>
  project !== null && (state.given.owners(project)?.owners ?? []).includes(ctx.caller);

// ---- published cases ----

/** A published case and its editions' numbers, oldest first; `null` for one that isn't published. */
export function caseOf(
  state: State,
  asked: string,
): { readonly case: Id<"CASE">; readonly editions: readonly [number, ...number[]] } | null {
  const id = parseId(CASE_KIND, asked);
  if (!id.ok) return null;
  const [first, ...rest] = editionsOf(state.given.publication, id.value).map((one) => one.edition);
  return first === undefined ? null : { case: id.value, editions: [first, ...rest] };
}
/** The project whose case it is, the same in every edition; `null` for a case not published here. */
export function projectOf(state: State, of: Id<"CASE">): Id<string> | null {
  const published = caseOf(state, of);
  if (published === null) return null;
  const { publication } = state.given;
  return must(publishedEdition(publication, { case: of, edition: published.editions[0] }), "an edition").project;
}

// ---- pages ----

/** The most a page holds: a larger limit is read as the most, and one that is no positive whole number as one. */
export const limitOf = (limit: number): number =>
  Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, DOCKET_PAGE_MAX) : 1;

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of other lists. */
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, n).toString(16).padStart(12, "0")}`;
}
/** Reads back the order a position of that list stands for, `null` for the start. */
export function orderOf(
  state: State,
  list: string,
  position: string | null,
): Outcome<number | null, PositionMalformed> {
  if (position === null) return accept(null);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
