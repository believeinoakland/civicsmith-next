// A filing as it is held, and what a call may see and be told of it. Every read of a filing, by whomever, comes here.
import { INFORMATION_ID, type InformationId } from "@civicsmith/intake-capture";
import { type Id, type Instant, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, heldAndVisible, purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { docketEntryAt } from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { FILING_ID } from "./declare.ts";
import { enters, MOVES, type Move } from "./stands.ts";
import type { State } from "./state.ts";
import { ACT, FILING, PLACING, STATED, WORDS } from "./tables.ts";

// ---- who sees a document ----

/** Whether the call may see a document, or could as it last was; `null` where a purge left nothing by which to tell. */
export function seesDocument(state: State, ctx: CallContext, document: string): boolean | null {
  const { record } = state.given;
  const named = document as Id<string>;
  if (heldAndVisible(record, ctx, named).ok) return true;
  if (bundleHeld(record, named)) return false;
  const { projects, keptAway = [] } = ctx.sight;
  if (projects === "all") return true;
  if (purgedBundle(record, named)) return null;
  const only = wholeRestriction(record, named);
  if (only === null) return true;
  return only.some((one) => projects.includes(one)) && !only.some((one) => keptAway.includes(one));
}
/** Whether a document is held now, and the call sees it. */
export const holdsDocument = (state: State, ctx: CallContext, document: string): document is InformationId =>
  parseId(INFORMATION_ID, document).ok && heldAndVisible(state.given.record, ctx, document as Id<string>).ok;

// ---- a filing ----

/** What a filing states now, but for its words: which act stated it, and what outlives an expunging. */
export type StatedNow = {
  readonly act: number;
  readonly edition: number;
  readonly document: InformationId | null;
  readonly who: "subject" | "holder" | "other" | null;
  readonly received: string | null;
  readonly goesOn: "record_only" | "public" | "both" | null;
  readonly contests: boolean | null;
};
/** How a response came: by an arrival; by no person's, with the arrival where it was the only one; or it isn't told. */
export type Came = {
  readonly how: "arrival" | "no_one" | "not_told";
  readonly arrival: Id<"ARRV"> | null;
  readonly throughInbox: boolean;
  /** The local day it came into the record, `null` where no arrival is named. */
  readonly arrivedOn: string | null;
};
/** The newest act that moved the filing. */
type Moved = {
  readonly act: number;
  readonly did: Move;
  readonly by: Actor;
  readonly at: Instant;
  readonly entry: number | null;
  readonly day: string | null;
  readonly because: string | null;
};
export type Held = {
  /** Its place in the order they were filed. */
  readonly n: number;
  readonly filing: C.FilingId;
  readonly case: Id<"CASE">;
  readonly project: Id<string>;
  readonly kind: C.FilingKind;
  /** The document it was filed on. */
  readonly document: InformationId | null;
  readonly item: Id<"INBX"> | null;
  readonly found: C.FoundBy;
  readonly by: Actor;
  readonly at: Instant;
  readonly came: Came | null;
  readonly stated: StatedNow;
  readonly moved: Moved;
  /** How many acts were done on it. */
  readonly acts: number;
  readonly placing: Id<"DPLC"> | null;
  readonly seen: C.FilingSeen;
};

const textOr = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));
const MOVED = JSON.stringify(MOVES);
const numberOr = (value: unknown): number | null => (value === null || value === undefined ? null : Number(value));

function heldOf(state: State, row: Row): Held {
  const filing = String(row.filing);
  const [stated] = state.rows(sql`SELECT * FROM ${STATED} WHERE filing = ${filing} ORDER BY act DESC LIMIT 1`);
  const [moved] = state.rows(
    sql`SELECT * FROM ${ACT} WHERE filing = ${filing} AND did IN (SELECT value FROM json_each(${MOVED})) ORDER BY act DESC LIMIT 1`,
  );
  const [counted] = state.rows(sql`SELECT max(act) AS acts FROM ${ACT} WHERE filing = ${filing}`);
  const [placing] = state.rows(sql`SELECT placing, moves FROM ${PLACING} WHERE filing = ${filing}`);
  if (stated === undefined || moved === undefined) throw new Error(`docket: ${filing} was filed by no act`);
  const acts = Number(counted?.acts);
  const came = textOr(row.came);
  return {
    n: Number(row.write_order),
    filing,
    case: String(row.case_id),
    project: String(row.project),
    kind: String(row.kind),
    document: textOr(row.document),
    item: textOr(row.item),
    found: String(row.found),
    by: String(row.by_actor),
    at: String(row.at),
    came:
      came === null
        ? null
        : {
            how: came,
            arrival: textOr(row.arrival),
            throughInbox: row.through_inbox === 1,
            arrivedOn: textOr(row.arrived_on),
          },
    stated: {
      act: Number(stated.act),
      edition: Number(stated.edition),
      document: textOr(stated.document),
      who: textOr(stated.who),
      received: textOr(stated.received),
      goesOn: textOr(stated.goes_on),
      contests: stated.contests === null ? null : stated.contests === 1,
    },
    moved: {
      act: Number(moved.act),
      did: String(moved.did),
      by: String(moved.by_actor),
      at: String(moved.at),
      entry: numberOr(moved.entry),
      day: textOr(moved.day),
      because: textOr(moved.because),
    },
    acts,
    placing: textOr(placing?.placing),
    // Every act counts one more, and so does a placing's beginning or stopping, so none of these comes back. It is a
    // digest of nothing that anybody wrote.
    seen: sha256(`${state.secret()}\nseen\n${filing}\n${acts}\n${Number(placing?.moves ?? 0)}`),
  } as unknown as Held;
}
export function filingHeld(state: State, filing: string): Held | null {
  const [row] = state.rows(sql`SELECT *, write_order FROM ${FILING} WHERE filing = ${filing}`);
  return row === undefined ? null : heldOf(state, row);
}
/** The filing an item was first filed as, whoever may see it. */
export function filedAs(state: State, item: string): Held | null {
  const [row] = state.rows(sql`SELECT *, write_order FROM ${FILING} WHERE item = ${item} ORDER BY write_order LIMIT 1`);
  return row === undefined ? null : heldOf(state, row);
}
/** The filings on a case that rest on a document, or did before a copy took its place, in the order they were filed,
 *  whoever may see them. */
export const filingsOn = (state: State, of: string, document: string): readonly Held[] =>
  state
    .rows(
      sql`SELECT *, write_order FROM ${FILING} WHERE case_id = ${of} AND (document = ${document} OR filing IN (SELECT filing FROM ${STATED} WHERE document = ${document})) ORDER BY write_order`,
    )
    .map((row) => heldOf(state, row));

// ---- what a call sees of one ----

/** Whether the call may see a filing: by the document in force, or, where a purge took the copy that was, by the first.
 *  One that rests on none is seen by everybody. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function seesFiling(state: State, ctx: CallContext, held: Held): boolean {
  const now = held.stated.document;
  if (now === null) return true;
  const sees = seesDocument(state, ctx, now);
  if (sees !== null || held.document === null || held.document === now) return sees === true;
  return seesDocument(state, ctx, held.document) === true;
}
/** The only way to a filing for a call: one it may not see is not there for it. */
export function filingSeen(state: State, ctx: CallContext, asked: string): Held | null {
  const id = parseId(FILING_ID, asked);
  const held = id.ok ? filingHeld(state, id.value) : null;
  return held !== null && seesFiling(state, ctx, held) ? held : null;
}

/** The parts that an act's words are kept in. */
export type Part = "states" | "reason" | "pressure" | "expunged";
/** The words of one part of an act, `null` where there are none, where they were expunged, and where the call may not see
 *  the document they were said on, nor could. */
export function wordsTold(state: State, ctx: CallContext, filing: string, act: number, part: Part): string | null {
  const [row] = state.rows(
    sql`SELECT document, words FROM ${WORDS} WHERE filing = ${filing} AND act = ${act} AND part = ${part}`,
  );
  if (row === undefined) return null;
  const { document } = row;
  return document === null || seesDocument(state, ctx, String(document)) === true ? String(row.words) : null;
}

/** The words of what is stated, beside what `stated` keeps: every field of `FilingStated` that an expunging takes. */
export type StatedWords = {
  readonly reason: string;
  readonly name?: string;
  readonly grant?: number;
  readonly origin?: string | null;
  readonly note?: string;
  readonly namesPrivatePerson?: boolean;
  readonly inPlaceOf?: C.FilingId | null;
  readonly homeDetails?: C.HomeDetails;
  readonly summary?: Extract<C.FilingStated, { kind: "reaction" }>["summary"];
  readonly outcome?: Extract<C.FilingStated, { kind: "outcome" }>["outcome"];
  readonly on?: string;
  readonly says?: string;
  readonly drafted?: Extract<C.FilingStated, { kind: "outcome" }>["drafted"];
  readonly printed?: C.HomeDetailsPrinted | null;
};

/** Parts what is stated in two: what outlives an expunging, and the words that go with one. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function parted(states: C.FilingStated): {
  readonly kept: Pick<StatedNow, "edition" | "who" | "received" | "goesOn" | "contests">;
  readonly words: StatedWords;
} {
  const { edition, reason } = states;
  if (states.kind === "outcome") {
    const { outcome, on, says, drafted, origin, printed } = states;
    const words = { reason, outcome, on, says, drafted, origin, printed };
    return { kept: { edition, who: null, received: null, goesOn: null, contests: null }, words };
  }
  if (states.kind === "disclosure") {
    const { says, drafted, origin, printed } = states;
    const words = { reason, says, drafted, origin, printed };
    return { kept: { edition, who: null, received: null, goesOn: null, contests: null }, words };
  }
  const { from, received, origin, contests, namesPrivatePerson, where } = states;
  return {
    kept: { edition, who: from.who, received, goesOn: where.on, contests },
    words: {
      reason,
      name: from.name,
      ...(from.who === "holder" ? { grant: from.grant } : {}),
      origin,
      namesPrivatePerson,
      ...(where.on === "both" ? { note: where.note } : {}),
      ...(states.kind === "response" ? { inPlaceOf: states.inPlaceOf } : {}),
      ...(states.kind === "reaction" ? { summary: states.summary } : { homeDetails: states.homeDetails }),
    },
  };
}
/** What a filing states, put together again; `null` where its words were expunged, or the call isn't told them. The
 *  filing it stands in place of is given as it is kept: `null` in its place, for a call that may not see that one, is
 *  the reader's to put. */
export function statedTo(state: State, ctx: CallContext, held: Held): C.FilingStated | null {
  const text = wordsTold(state, ctx, held.filing, held.stated.act, "states");
  if (text === null) return null;
  const words = JSON.parse(text) as StatedWords;
  const { edition, who, received, goesOn, contests } = held.stated;
  const { name, grant, note, ...rest } = words;
  const head = { case: held.case, kind: held.kind, edition };
  if (who === null) return { ...head, ...rest } as C.FilingStated;
  const from = { who, name, ...(who === "holder" ? { grant } : {}) };
  const where = { on: goesOn, ...(goesOn === "both" ? { note } : {}) };
  return { ...head, ...rest, from, received, contests, where } as C.FilingStated;
}

/** How a filing stands now (`stands.ts`), its reasons as the call is told them. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function standing(state: State, ctx: CallContext, held: Held): C.FilingStands {
  if (held.placing !== null) return { is: "placing", placing: held.placing };
  const { did, act, by, at, entry, day, because } = held.moved;
  switch (did) {
    case "filed":
    case "restated":
      return { is: enters(held.stated.goesOn) };
    case "declined": {
      const reason = wordsTold(state, ctx, held.filing, act, "reason");
      return { is: "declined", because: because as C.DeclinedFor, reason, by, at };
    }
    case "taken_back":
      return { is: "taken_back", reason: wordsTold(state, ctx, held.filing, act, "reason"), by, at };
    default: {
      const placed = docketEntryAt(state.given.docket, held.case, entry as number);
      const its = { entry: entry as number, takenBackBy: placed.ok ? (placed.value.takenBack?.by ?? null) : null };
      return did === "withdrawal_listed" ? { is: did, ...its, day: day as string } : { is: did, ...its };
    }
  }
}
