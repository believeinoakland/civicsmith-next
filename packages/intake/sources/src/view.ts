// What one call may see of sources and of what they gave, and the same rows as they stand whoever looks. Every read and act
// asks a `View`, so that what a refusal, a count or a rung rests on is what its caller sees; what other packages are told
// without sight, and what is flagged, asks the view of everything.
import { INFORMATION, INFORMATION_ID } from "@civicsmith/intake-capture";
import type { SourceId } from "@civicsmith/intake-inbox";
import { type ItemKnown, itemSeen, itemsKnown, type Sender, senderOf } from "@civicsmith/intake-inbox";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Sources } from "../contract.ts";
import { idOf, SourcesState } from "./state.ts";
import { CONSENT, DETAIL, ENTRY, GIVER, KNOWING, LEARNED_FROM, READER } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** Whether the call is a member's own signed-in session, the member active now. */
// canon:y34vs4 — Only an authenticated member's act writes record state
export const ownSession = (state: SourcesState, ctx: CallContext): boolean =>
  ctx.class === "interface" && !ctx.away && ctx.session !== null && state.given.activeMember(ctx.caller) === true;

/** Whether the call may see a document that is held now. */
export function seesHeld(state: SourcesState, ctx: CallContext, document: string): boolean {
  if (!parseId(INFORMATION_ID, document).ok) return false;
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle" && held.value.type === INFORMATION.name;
}

/** One thing a source gave: a knock, by its item, and the document it became; or an arrival a member states they
 *  gave. */
export type Given = {
  readonly item: ItemKnown | null;
  readonly document: string | null;
  readonly arrived: string | null;
  readonly at: string;
};

/** What an entry was learned from where all that every member could see of the source had been cleared by then. */
export const OPENLY = "openly";

/** The item a call names, whoever may see it, or `null`. */
export const itemOf = (state: SourcesState, item: string): ItemKnown | null =>
  itemsKnown(state.given.inbox, { item: item as Id<string> })[0] ?? null;

/** The items whose file became a document, whoever may see them. */
export const itemsOfDocument = (state: SourcesState, document: string): readonly ItemKnown[] =>
  itemsKnown(state.given.inbox, { document: document as Id<string> });

/** The item whose file came in by an arrival, whoever may see it, or `null`. */
export const itemOfArrival = (state: SourcesState, arrival: string): ItemKnown | null =>
  itemsKnown(state.given.inbox, { arrival: arrival as Id<string> })[0] ?? null;

/** That a source is held, with their pseudonym, or `null`: the inbox alone keeps it. */
export const senderHeld = (state: SourcesState, source: string): Sender | null =>
  senderOf(state.given.inbox, source as Id<string>);

/** The statements that govern now: of each arrival the one made last, whichever was written first. */
export const governing = (state: SourcesState, of: { readonly source: string } | { readonly document: string }) =>
  "source" in of
    ? state
        .rows(
          sql`SELECT * FROM ${GIVER} g WHERE g.source = ${of.source} AND NOT EXISTS (SELECT 1 FROM ${GIVER} l WHERE l.arrival = g.arrival AND (l.at > g.at OR (l.at = g.at AND l.seq > g.seq))) ORDER BY g.at, g.seq`,
        )
        // Whatever was stated of a knock's arrival while the knock wasn't known here, its sender gave it.
        // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
        .filter(({ arrival }) => itemOfArrival(state, String(arrival))?.kind !== "knock")
    : state.rows(
        sql`SELECT * FROM ${GIVER} g WHERE g.document = ${of.document} AND NOT EXISTS (SELECT 1 FROM ${GIVER} l WHERE l.arrival = g.arrival AND (l.at > g.at OR (l.at = g.at AND l.seq > g.seq))) ORDER BY g.at, g.seq`,
      );

/** Everything a source gave that is held still, whoever may see it, the first first: what came with the same secret
 *  under another id too. */
export function givenOf(state: SourcesState, source: string): readonly Given[] {
  const knocks = itemsKnown(state.given.inbox, { source: source as Id<string> })
    .filter(({ kind }) => kind === "knock")
    .map((item) => ({
      item,
      document: item.filed?.document ?? null,
      arrived: item.filed?.arrived ?? null,
      at: item.received,
    }));
  const stated = governing(state, { source }).map((row) => ({
    item: null,
    document: String(row.document),
    arrived: String(row.arrived),
    at: String(row.arrived),
  }));
  return [...knocks, ...stated].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
}

export const entryRow = (state: SourcesState, entry: string): Row | null =>
  state.row(sql`SELECT * FROM ${ENTRY} WHERE entry = ${entry}`);

export class View {
  readonly state: SourcesState;
  /** The call whose view it is, or `null` for the view of everything. */
  readonly ctx: CallContext | null;
  readonly #answered = new Map<string, boolean>();

  constructor(state: SourcesState, ctx: CallContext | null) {
    this.state = state;
    this.ctx = ctx;
  }

  /** Answers once for each thing in a call. */
  #once(key: string, judge: () => boolean): boolean {
    const known = this.#answered.get(key);
    if (known !== undefined) return known;
    const answer = judge();
    this.#answered.set(key, answer);
    return answer;
  }

  /** Whether the call may see a document, or could see it last where it was expunged. */
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  document(document: string): boolean {
    const { ctx, state } = this;
    if (ctx === null) return true;
    return this.#once(`document ${document}`, () => {
      if (seesHeld(state, ctx, document)) return true;
      if (!parseId(INFORMATION_ID, document).ok) return false;
      return bundleHistory(state.given.record, ctx, document as Id<string>, 0, 1).ok;
    });
  }

  // canon:zs2kg2 — Inbox
  item({ item }: Pick<ItemKnown, "item">): boolean {
    const { ctx, state } = this;
    return ctx === null || this.#once(`item ${item}`, () => itemSeen(state.given.inbox, ctx, item));
  }

  /** Whether the call may see that a source is held. */
  // canon:m3nb22 — A count is a disclosure
  source(source: string): boolean {
    const { ctx, state } = this;
    return this.#once(`source ${source}`, () => {
      const sender = senderHeld(state, source);
      if (sender === null) return false;
      if (ctx === null || sender.openly) return true;
      const by = ctx.caller;
      const named = state.row(
        sql`SELECT 1 AS named FROM ${ENTRY} e WHERE e.source = ${source} AND (e.by_member = ${by} OR EXISTS (SELECT 1 FROM ${READER} r WHERE r.entry = e.entry AND r.member = ${by})) UNION ALL SELECT 1 FROM ${CONSENT} WHERE source = ${source} AND by_member = ${by} UNION ALL SELECT 1 FROM ${GIVER} WHERE source = ${source} AND by_member = ${by} UNION ALL SELECT 1 FROM ${KNOWING} WHERE source = ${source} AND by_member = ${by} LIMIT 1`,
      );
      return named !== null || givenOf(state, source).some((given) => this.given(given));
    });
  }

  given({ item, document }: Given): boolean {
    return item === null ? document !== null && this.document(document) : this.item(item);
  }

  entryOf(entry: string): boolean {
    const row = entryRow(this.state, entry);
    return row !== null && this.entry(row);
  }

  /** Whether the call may see an entry. What it was learned from is seen as it is now: an item cleared since was one
   *  every member could see. One put back whose reader saw it otherwise names nothing it was learned from. */
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  entry(row: Row): boolean {
    const { ctx, state } = this;
    if (ctx === null) return true;
    const entry = String(row.entry);
    return this.#once(`entry ${entry}`, () => {
      if (row.kind === "mistaken") return this.entryOf(String(row.supersedes));
      const isOwn = row.by_member === ctx.caller || this.reads(entry);
      if (row.kind === "link") {
        const to = textOrNull(state.row(sql`SELECT link_to FROM ${DETAIL} WHERE entry = ${entry}`)?.link_to);
        // Once expunged, whom it linked can't be told, nor so whether everyone else could have seen it.
        if (to === null) return isOwn;
        if (!this.source(to)) return false;
      }
      if (isOwn) return true;
      const learned = state.rows(sql`SELECT given FROM ${LEARNED_FROM} WHERE entry = ${entry}`);
      return learned.length > 0 && learned.every(({ given }) => this.#learned(String(given)));
    });
  }

  #learned(given: string): boolean {
    if (given === OPENLY) return true;
    if (!given.startsWith("INBX-")) return this.document(given);
    const item = itemOf(this.state, given);
    return item === null || this.item(item);
  }

  /** Whether the caller is named to read an entry. */
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  reads(entry: string): boolean {
    const { ctx, state } = this;
    return (
      ctx !== null &&
      state.row(sql`SELECT 1 AS reads FROM ${READER} WHERE entry = ${entry} AND member = ${ctx.caller}`) !== null
    );
  }

  /** A source's id, where the call may see it, else `null`. */
  sourceId(source: string): SourceId | null {
    return this.source(source) ? idOf<"SRC">(source) : null;
  }
}

/** The reader of whether a source is held and a member's own session may see it. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export function sourceReader(sources: Sources): (ctx: CallContext, source: Id<string>) => boolean {
  const state = SourcesState.of(sources);
  return (ctx, source) => ownSession(state, ctx) && new View(state, ctx).source(source);
}
