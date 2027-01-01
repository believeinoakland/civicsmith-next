// What the call may see said of acts, and how each part of one stands by it. The rows of many acts are read at once; a
// row counts for a call only where it sees the document and what was read there still stands (`Sight`), and every read and
// act asks that here.
import { readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type RemovedNote, removedNotes } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage, Unchecked } from "@civicsmith/substrate-entities";
import {
  type EventId,
  eventDocuments,
  eventKnownAs,
  eventListed,
  knownBy,
  type Time,
} from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { parseRead } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { actAsked, json, TERMS, text } from "./shapes.ts";
import { ActsState } from "./state.ts";
import { EXPUNGED, PROPOSAL, SAID } from "./tables.ts";
import { type Act, actsHeld, actsThere } from "./there.ts";
import { proposedIn } from "./told.ts";

/** The most acts that `readOfficeActs` takes, and `saidOfActs`. */
const ASKED_MAX = 200;
const HELD_MAX = 5000;

/** Whether the call is given what is kept inside the team: a member's own session, or a member who is away, and nobody
 *  else, the assistant and the scheduler's own call among them. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away === true || (is === "interface" && session !== null);

/** Whether an event was never joined to another, so that whoever sees it knew it by the id it has. */
const isAlone = (time: Time, ctx: CallContext, event: Id<string>): boolean =>
  eventListed(time, ctx, event)?.aliases.some((one) => one.startsWith("EVT-")) === false;

/** What a call sees of the documents that things were read in, each asked of once. */
export type Sight = {
  /** Whether the call sees the document, and what was read of it at that instant still stands. */
  readonly shows: (document: string, at: Instant) => boolean;
  /** Whether the call knew an event by the id that something kept of it at that instant names it by, before any joining or
   *  by then; of an event that none was joined into, whoever sees it did; told `as` of the event of an act, only what is of that
   *  one to the call. Nothing is asked where no event is named. */
  readonly knew: (event: unknown, at: Instant, as?: EventId | null) => boolean;
  /** The id that the call knows an event by. */
  readonly called: (event: EventId) => EventId;
  /** Whether a passage lies in a text kept inside the team. */
  readonly isKept: (passage: CitedPassage) => boolean;
  /** Whether the call is given the words of a passage. */
  readonly gives: (passage: CitedPassage) => boolean;
};

// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function sightOf(state: ActsState, ctx: CallContext): Sight {
  const seen = new Map<string, boolean>();
  const standing = new Map<string, boolean>();
  const alone = new Map<string, boolean>();
  const known = new Map<string, boolean>();
  const { time } = state.given;
  const once = (memo: Map<string, boolean>, key: string, ask: () => boolean): boolean => {
    const answer = memo.get(key) ?? ask();
    memo.set(key, answer);
    return answer;
  };
  // While the slot is empty nothing says which texts are kept, so all are.
  const kept: ReturnType<C.KeptReader> = state.kept?.(ctx) ?? (() => () => true);
  const isKept = ({ document, extent }: CitedPassage): boolean => {
    const inTeam = kept(document);
    if (inTeam === null) return false;
    const place = readExtent(extent);
    return !place.ok || inTeam(place.extent);
  };
  return {
    shows: (document, at) =>
      once(seen, document, () => state.document(ctx, document) !== null) &&
      once(standing, `${document} ${at}`, () => state.stands(document, at)),
    knew: (named, at, as) => {
      if (named === null) return true;
      const event = text(named) as Id<string>;
      return (
        once(alone, event, () => isAlone(time, ctx, event)) ||
        once(known, `${event} ${at} ${as}`, () => knownBy(time, ctx, event, at, as ?? event).length > 0)
      );
    },
    called: (event) => eventKnownAs(time, ctx, event),
    isKept,
    gives: (passage) => isGivenAll(ctx) || !isKept(passage),
  };
}

/** Whether any of a document's text is kept inside the team, whoever asks: which part it is isn't told. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const keepsSome = (state: ActsState, ctx: CallContext, document: string): boolean =>
  (state.kept?.(ctx) ?? (() => () => true))(document) !== null;

/** Every row said of some acts, for each act its own, oldest first, whoever may see it: one that emptied by a removal
 *  included. It is one read of storage however many acts. */
export function rowsOf(state: ActsState, acts: readonly Act[]): (act: Act) => readonly Row[] {
  const events = new Set(acts.flatMap((act) => [...act.events]));
  const keys = new Set(
    acts.flatMap(({ held }) => ("occurrence" in held && held.startedBy === null ? [held.occurrence] : [])),
  );
  const byEvent = new Map<string, Row[]>();
  const byKey = new Map<string, Row[]>();
  if (events.size + keys.size > 0)
    for (const row of state.rows(
      sql`SELECT s.*, p.project AS proposed_for, p.proposal AS proposed, p.made_at AS proposed_at FROM ${SAID} s LEFT JOIN ${PROPOSAL} p ON p.id = s.proposal WHERE s.event IN (SELECT value FROM json_each(${canonicalJson([...events])})) OR (s.event IS NULL AND s.occurrence IN (SELECT value FROM json_each(${canonicalJson([...keys])}))) ORDER BY s.seq`,
    )) {
      const [among, key] = row.event === null ? [byKey, text(row.occurrence)] : [byEvent, text(row.event)];
      among.set(key, [...(among.get(key) ?? []), row]);
    }
  const isSame = state.sameOffice();
  return ({ held, events: ids }) => {
    if ("office" in held)
      return inOrder([...ids].flatMap((id) => byEvent.get(id) ?? [])).filter(
        (row) => row.obligation === null && isSame(text(row.office), held.office),
      );
    const rows = held.startedBy === null ? byKey.get(held.occurrence) : [...ids].flatMap((id) => byEvent.get(id) ?? []);
    return inOrder(rows ?? []).filter((row) => row.obligation === held.obligation);
  };
}

const inOrder = (rows: readonly Row[]): readonly Row[] => [...rows].sort((a, b) => Number(a.seq) - Number(b.seq));

const eventIn = (held: C.ActHeld): EventId | null => ("office" in held ? held.event : held.startedBy);

/** Whether a row of an act counts for the call: it still says something, the call knew the event by the id it was said of, and sees
 *  what it was read in. */
export const isShown = (sight: Sight, row: Row, held: C.ActHeld): boolean =>
  row.says !== null &&
  sight.knew(row.event, text(row.at) as Instant, eventIn(held)) &&
  sight.shows(text(row.document), text(row.at) as Instant);

/** A row as the call reads it. */
export function saidFrom(ctx: CallContext, sight: Sight, act: C.ActHeld, row: Row): C.Statement | C.NoneStated {
  const { id, by, at } = { id: row.id as C.StatementId, by: row.by as C.Statement["by"], at: row.at as Instant };
  const document = row.document as C.NoneStated["document"];
  if (row.says === "none") return { id, act, part: row.part as C.ActPart, document, by, at };
  const cites = json<CitedPassage>(row.cites);
  const membersOnly = sight.isKept(cites) ? { membersOnly: true as const } : {};
  const words: C.SourceWords = sight.gives(cites)
    ? {
        words: text(row.words),
        cites,
        inText: row.in_text === null ? null : Number(row.in_text) === 1,
        ...membersOnly,
        ...(row.unchecked === null ? {} : { unchecked: json<Required<Unchecked>["unchecked"]>(row.unchecked) }),
      }
    : { words: null, cites: null, document, membersOnly: true };
  const proposal = isProposalTold(ctx, sight, row) ? (row.proposal as C.Statement["proposal"]) : null;
  return { ...statedPartOf(row), ...words, id, act, said: row.said_by as C.SaidBy, by, at, proposal };
}

/** Whether the call may see the proposal that a statement was taken up from, while that stands. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
const isProposalTold = (ctx: CallContext, sight: Sight, row: Row): boolean =>
  row.proposal !== null &&
  proposedIn(ctx, sight, { project: row.proposed_for, proposal: row.proposed, made_at: row.proposed_at } as Row) !==
    null;

function statedPartOf(row: Row): C.StatedPart {
  const part = row.part as C.ActPart;
  if (part === "decision") return { part, decided: row.decided as C.Decided };
  if (part === "expiry") return { part, on: row.until_day === null ? null : json(row.until_day) };
  return { part };
}

const isStatement = (one: C.Statement | C.NoneStated): one is C.Statement => "said" in one;

/** How a part stands by what the call sees of it: the table in the contract's head. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
export function partRead<P extends C.ActPart>(part: P, said: readonly (C.Statement | C.NoneStated)[]): C.PartRead<P> {
  const of = said.filter((one) => one.part === part);
  const statements = of.filter(isStatement);
  if (statements.length > 0) return { is: "stated", statements } as unknown as C.PartRead<P>;
  const read = of.filter((one) => !isStatement(one)) as readonly C.NoneStated[];
  return read.length > 0 ? { is: "none_stated", read } : { is: "not_looked_for" };
}

/** What every statement of a decision gives, `differ` where two give another, and `null` where none is stated. */
export function decidedBy(read: C.PartRead<"decision">): C.Decided | "differ" | null {
  if (read.is !== "stated") return null;
  const [first, ...others] = new Set(read.statements.map(({ decided }) => decided));
  return first === undefined ? null : others.length > 0 ? "differ" : first;
}

/** Leaves out that a document states none of a use's part where no attestation of its event cites it any longer, as after
 *  a split that moved it to another event: nothing says then that it has to do with this act. */
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
function ofTheAct(state: ActsState, ctx: CallContext, held: C.ActHeld, rows: readonly Row[]): readonly Row[] {
  if (!("office" in held) || !rows.some(({ says }) => says === "none")) return rows;
  const attesting = eventDocuments(state.given.time, ctx, held.event);
  const cited = new Set<unknown>(attesting.ok ? attesting.value : []);
  return rows.filter(({ says, document }) => says !== "none" || cited.has(document));
}

/** What was said of an act, as the call may see it. */
function actRead(state: ActsState, ctx: CallContext, sight: Sight, act: Act, rows: readonly Row[]): C.ActRead {
  const { held, kind } = act;
  const shown = rows.filter((row) => isShown(sight, row, held));
  const stands = shown.filter((row) => row.withdrawn_at === null);
  const standing = ofTheAct(state, ctx, held, stands).map((row) => saidFrom(ctx, sight, held, row));
  const withdrawn = shown
    .filter((row) => row.withdrawn_at !== null)
    .sort(
      (a, b) => Date.parse(text(b.withdrawn_at)) - Date.parse(text(a.withdrawn_at)) || Number(b.seq) - Number(a.seq),
    )
    .map((row) => ({ statement: saidFrom(ctx, sight, held, row), withdrawn: withdrawalOf(row) }));
  const isUse = "office" in held;
  const decision = partRead("decision", standing);
  const hasTerms = isUse && (kind === "waiver" || standing.some(({ part }) => TERMS.has(part)));
  return {
    act: held,
    reason: partRead("reason", standing),
    decision: isUse ? { ...decision, decided: decidedBy(decision) } : null,
    terms: hasTerms
      ? {
          scope: partRead("scope", standing),
          conditions: partRead("conditions", standing),
          expiry: partRead("expiry", standing),
        }
      : null,
    withdrawn,
    removed: removedFrom(
      state,
      ctx,
      held,
      rows.filter((row) => sight.knew(row.event, text(row.at) as Instant, eventIn(held))),
    ),
  };
}

const withdrawalOf = (row: Row): C.Withdrawal => ({
  by: row.withdrawn_by as C.Withdrawal["by"],
  at: row.withdrawn_at as Instant,
  reason: text(row.withdrawn_reason),
});

/** What the call is told went of what was said of an act it sees. Each row keeps its document and its instant once its
 *  words are taken out, so the rows themselves are handed over; one that was withdrawn is missed by nobody. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function removedFrom(
  { given: { store, record } }: ActsState,
  ctx: CallContext,
  held: C.ActHeld,
  rows: readonly Row[],
): readonly RemovedNote[] {
  if (rows.length === 0) return [];
  const gaveWay = bundlesGaveWay(record, ctx);
  const rests = rows
    .filter((row) => row.withdrawn_at === null && gaveWay.has(row.document as Id<string>))
    .map((row) => ({ readIn: [row.document as Id<string>], seenBy: [], at: row.at as Instant }));
  if (rests.length === 0) return [];
  const of = ("office" in held ? held.event : held.obligation) as Id<string>;
  const keeps = { store, record, tables: EXPUNGED };
  return removedNotes(keeps, ctx, { of, field: "said" }, { holds: "several", rests, about: "other" });
}

/** Of each act, in the order given, what was said of it. */
function actsRead(state: ActsState, ctx: CallContext, acts: readonly Act[]): (act: Act) => C.ActRead {
  const rows = rowsOf(state, acts);
  const sight = sightOf(state, ctx);
  return (act) => actRead(state, ctx, sight, act, rows(act));
}

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function readRun(
  state: ActsState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    { readonly acts: readonly (C.ActRead | { readonly unread: true } | null)[] },
    "arguments_malformed" | C.ActsOver,
    OffendingItems
  >
> {
  const args = parseRead(given);
  if (!args.ok) return args;
  if (args.value.acts.length > ASKED_MAX) return refuse("acts_over");
  const asked = args.value.acts.map(actAsked);
  if (asked.some((one) => one === null)) return refuse("arguments_malformed");
  const there = actsThere(state, ctx);
  const found = await Promise.all(asked.map((one) => there(one as C.ActAsked)));
  const read = actsRead(
    state,
    ctx,
    found.filter((one) => typeof one !== "string"),
  );
  return accept({
    acts: found.map((one) =>
      one === "act_unread" ? { unread: true as const } : one === "act_unknown" ? null : read(one),
    ),
  });
}

export function saidOfActs(acts: C.OfficeActs, ctx: CallContext, of: readonly C.ActHeld[]): readonly C.ActRead[] {
  const state = ActsState.of(acts).serve();
  if (of.length > HELD_MAX) throw new RangeError(`office-acts: ${of.length} acts were asked of at once`);
  const heldBy = actsHeld(state, ctx);
  const found = of.map((held) => ({ held, act: heldBy(held) }));
  const read = actsRead(
    state,
    ctx,
    found.flatMap(({ act }) => (act === null ? [] : [act])),
  );
  const none = { events: new Set<string>(), kind: null };
  return found.map(({ held, act }) => (act === null ? read({ held, ...none }) : read(act)));
}

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function statementKnownBy(
  acts: C.OfficeActs,
  ctx: CallContext,
  ids: readonly C.StatementId[],
): ReadonlyMap<C.StatementId, readonly (readonly Id<string>[])[]> {
  const state = ActsState.of(acts).serve();
  const { time } = state.given;
  const alone = new Map<string, boolean>();
  const rows = state.rows(
    sql`SELECT id, event, at FROM ${SAID} WHERE event IS NOT NULL AND id IN (SELECT value FROM json_each(${canonicalJson([...new Set(ids)])}))`,
  );
  return new Map(
    rows.flatMap((row) => {
      const event = text(row.event) as Id<string>;
      const is = alone.get(event) ?? isAlone(time, ctx, event);
      alone.set(event, is);
      return is ? [] : [[row.id as C.StatementId, knownBy(time, ctx, event, text(row.at) as Instant)] as const];
    }),
  );
}
