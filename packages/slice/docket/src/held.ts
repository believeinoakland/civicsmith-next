// A filing as it is held, and what a call may see and be told of it. Every read of a filing, by whomever, comes here.
import { INFORMATION_ID, type InformationId } from "@civicsmith/intake-capture";
import type { Removed } from "@civicsmith/intake-inbox";
import { type Id, type Instant, parseId, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, joinedOf } from "@civicsmith/kernel-ops";
import { bundleHeld, heldAndVisible, purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql, type Tombstone, tombstonesFor } from "@civicsmith/kernel-store";
import type { ContactSaid, HomeDetailsPrinted } from "@civicsmith/slice-docket-documents";
import { takenBackBy } from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { FILING_ID } from "./declare.ts";
import { enters, MOVES, type Move } from "./stands.ts";
import type { State } from "./state.ts";
import { ACT, FILING, PLACING, STATED, WORDS } from "./tables.ts";
import { must } from "./values.ts";

// ---- who sees a document ----

/** Whether the call may see a document, or could as it last was, by a project that the caller has joined; `null` where a
 *  purge left nothing by which to tell. */
export function seesDocument(state: State, ctx: CallContext, document: string): boolean | null {
  const { record } = state.given;
  const named = document as Id<string>;
  if (heldAndVisible(record, ctx, named).ok) return true;
  if (bundleHeld(record, named)) return false;
  const joined = joinedOf(ctx.sight);
  const { keptAway = [] } = ctx.sight;
  if (joined === "all") return true;
  if (purgedBundle(record, named)) return null;
  const only = wholeRestriction(record, named);
  if (only === null) return true;
  return only.some((one) => joined.includes(one)) && !only.some((one) => keptAway.includes(one));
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

const statedOf = (row: Row): StatedNow =>
  ({
    act: Number(row.act),
    edition: Number(row.edition),
    document: textOr(row.document),
    who: textOr(row.who),
    received: textOr(row.received),
    goesOn: textOr(row.goes_on),
    contests: row.contests === null ? null : row.contests === 1,
  }) as StatedNow;
/** What a filing stated last by an act of an instant that counts, `null` where none does. */
export function statedAsOf(state: State, filing: string, counts: (at: Instant) => boolean): StatedNow | null {
  const rows = state.rows(
    sql`SELECT s.*, a.at FROM ${STATED} s JOIN ${ACT} a ON a.filing = s.filing AND a.act = s.act WHERE s.filing = ${filing} ORDER BY s.act DESC`,
  );
  const row = rows.find(({ at }) => counts(String(at) as Instant));
  return row === undefined ? null : statedOf(row);
}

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
    stated: statedOf(stated),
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

/** The filings on a case, or on every one for `null`, that were filed before a place in their order, the newest first,
 *  whoever may see them. */
export const filingsBefore = (state: State, of: string | null, before: number, most: number): readonly Held[] =>
  state
    .rows(
      sql`SELECT *, write_order FROM ${FILING} WHERE write_order < ${before} AND (${of} IS NULL OR case_id = ${of}) ORDER BY write_order DESC LIMIT ${most}`,
    )
    .map((row) => heldOf(state, row));

/** The filings on a case that were filed after a place in their order, the first first, whoever may see them. */
export const filingsAfter = (state: State, of: string, after: number, most: number): readonly Held[] =>
  state
    .rows(
      sql`SELECT *, write_order FROM ${FILING} WHERE case_id = ${of} AND write_order > ${after} ORDER BY write_order LIMIT ${most}`,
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

/** The document in force as anybody is told of it: `null` too for one that a purge took, which is named to nobody. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const documentTold = (state: State, { stated: { document } }: Held): InformationId | null =>
  document !== null && purgedBundle(state.given.record, document) ? null : document;

/** The document that words given now are said on: the one in force, or the first where a purge took the copy that was,
 *  since nobody would be told what is said on that. */
export const saidOn = (state: State, { stated, document }: Held): InformationId | null =>
  stated.document !== null && purgedBundle(state.given.record, stated.document) ? document : stated.document;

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
  readonly printed?: HomeDetailsPrinted | null;
  readonly looked?: readonly ContactSaid[];
};

/** Parts what is stated in two: what outlives an expunging, and the words that go with one. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function parted(states: C.FilingStated): {
  readonly kept: Pick<StatedNow, "edition" | "who" | "received" | "goesOn" | "contests">;
  readonly words: StatedWords;
} {
  const { edition, reason } = states;
  const looked = states.kind === "reaction" || states.looked === undefined ? {} : { looked: states.looked };
  if (states.kind === "outcome") {
    const { outcome, on, says, drafted, origin, printed } = states;
    const words = { reason, outcome, on, says, drafted, origin, printed, ...looked };
    return { kept: { edition, who: null, received: null, goesOn: null, contests: null }, words };
  }
  if (states.kind === "disclosure") {
    const { says, drafted, origin, printed } = states;
    const words = { reason, says, drafted, origin, printed, ...looked };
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
      ...looked,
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

/** Who said that anybody can get the document of a filing that states it: the first of those who said so with the same
 *  place, over all that restated the rest since, what is said of homes in it among that, and over a redacted copy that
 *  took its place. `null` where it isn't stated. It reads words that the call may not be told, and gives none of them:
 *  that somebody restated the filing its history tells anyhow. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export function publicSaid(state: State, { filing }: Held, says: C.FilingStated): Actor | null {
  if (!("printed" in says) || says.printed?.is !== "public") return null;
  const place = JSON.stringify(says.printed.where);
  let member: Actor | null = null;
  for (const { by_actor, words } of state.rows(
    sql`SELECT a.by_actor, w.words FROM ${STATED} s JOIN ${ACT} a ON a.filing = s.filing AND a.act = s.act LEFT JOIN ${WORDS} w ON w.filing = s.filing AND w.act = s.act AND w.part = ${"states"} WHERE s.filing = ${filing} ORDER BY s.act DESC`,
  )) {
    const printed = words === null ? null : ((JSON.parse(String(words)) as StatedWords).printed ?? null);
    if (printed?.is !== "public" || JSON.stringify(printed.where) !== place) break;
    member = String(by_actor) as Actor;
  }
  return member;
}

/** What a filing states as a call is shown it: `statedTo`, a filing in place of which it stands that the call may not see
 *  being `null`. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function statedShown(state: State, ctx: CallContext, held: Held): C.FilingStated | null {
  const states = statedTo(state, ctx, held);
  if (states?.kind !== "response" || states.inPlaceOf === null) return states;
  return filingSeen(state, ctx, states.inPlaceOf) === null ? { ...states, inPlaceOf: null } : states;
}
/** That a filing was expunged since it was last stated: on what ground, by whom and when; `null` where it wasn't. The act
 *  says that it was, since a purge may have taken the newest statement before, of which no tombstone then tells. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function removedFrom(state: State, { filing, stated }: Held): Removed | null {
  const [expunged] = state.rows(
    sql`SELECT act FROM ${ACT} WHERE filing = ${filing} AND act > ${stated.act} AND expunged = ${"filing"} ORDER BY act DESC LIMIT 1`,
  );
  if (expunged === undefined) return null;
  // It took every word given before it, so of what was said before it the last tombstone is its own.
  let last: Tombstone | null = null;
  for (let after = 0; ; ) {
    const page = must(tombstonesFor(state.given.store, WORDS, { filing }, after, 200), "the tombstones of a filing");
    last = page.tombstones.findLast(({ key }) => Number(key.act) < Number(expunged.act)) ?? last;
    if (page.tombstones.length < 200) break;
    after = page.next;
  }
  if (last === null) throw new Error(`docket: ${filing} was expunged and left no tombstone`);
  return { ground: last.ground, by: last.by, at: last.at };
}

/** Where each act's own why is kept: of a filing it is the reason stated, and of a mark its note. */
const WHY: Readonly<Record<C.FilingAct["did"], Part | null>> = {
  filed: "states",
  restated: "reason",
  marked_pressure: "pressure",
  unmarked_pressure: "pressure",
  declined: "reason",
  taken_back: "reason",
  placed: null,
  received: null,
  withdrawal_listed: null,
  expunged: "expunged",
};
/** Why an act was done, as the call is told it. */
export function whyOf(
  state: State,
  ctx: CallContext,
  filing: string,
  act: number,
  did: C.FilingAct["did"],
): string | null {
  const part = WHY[did];
  const words = part === null ? null : wordsTold(state, ctx, filing, act, part);
  return words === null || part !== "states" ? words : (JSON.parse(words) as StatedWords).reason;
}

type Mark = Omit<C.Pressure, "kind"> & { readonly kind: C.PressureKind | null };
/** Every mark of pressure put on a filing or taken off it, the latest first, so that the first says how it stands. That
 *  the filing was taken back takes off a mark that stood, and one put on it since stands. */
// canon:2ch1t7 — Pressure is evidence
export function marksOn(state: State, ctx: CallContext, filing: C.FilingId): readonly Mark[] {
  const rows = state.rows(
    sql`SELECT act, did, by_actor, at, pressure FROM ${ACT} WHERE filing = ${filing} AND (did IN (${"marked_pressure"}, ${"unmarked_pressure"}) OR (did = ${"taken_back"} AND pressure IS NOT NULL)) ORDER BY act DESC`,
  );
  return rows.map((row) => {
    const did = String(row.did) as C.FilingAct["did"];
    return {
      kind: did === "marked_pressure" ? (String(row.pressure) as C.PressureKind) : null,
      note: whyOf(state, ctx, filing, Number(row.act), did),
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
    };
  });
}
/** The mark of pressure that stands on a filing. */
export function pressureNow(state: State, ctx: CallContext, filing: C.FilingId): C.Pressure | null {
  const [one] = marksOn(state, ctx, filing);
  return one === undefined || one.kind === null ? null : { ...one, kind: one.kind };
}

/** How a filing stands now (`stands.ts`), its reasons as the call is told them; for `null`, where no call asks, as told
 *  to nobody. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function standing(state: State, ctx: CallContext | null, held: Held): C.FilingStands {
  if (held.placing !== null) return { is: "placing", placing: held.placing };
  const { did, act, by, at, entry, day, because } = held.moved;
  const reason = () => (ctx === null ? null : wordsTold(state, ctx, held.filing, act, "reason"));
  switch (did) {
    case "filed":
    case "restated":
      return { is: enters(held.stated.goesOn) };
    case "declined":
      return { is: "declined", because: because as C.DeclinedFor, reason: reason(), by, at };
    case "taken_back":
      return { is: "taken_back", reason: reason(), by, at };
    default: {
      // Of an entry that a copy put back lacks too, which one held here may take back.
      const back = takenBackBy(state.given.docket, { case: held.case, entry: entry as number });
      const its = { entry: entry as number, takenBackBy: back?.by ?? null };
      return did === "withdrawal_listed" ? { is: did, ...its, day: day as string } : { is: did, ...its };
    }
  }
}
