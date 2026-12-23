// What one call may see of the inbox and of sources, and the same rows as they stand whoever looks. Every read and act
// asks a `View`, so that what a refusal, a count or a rung rests on is what its caller sees; what other packages are told
// without sight, and what is flagged, asks the view of everything.
import { INFORMATION, INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { SourceId, Sources } from "../contract.ts";
import { idOf, SourcesState } from "./state.ts";
import { CONSENT, CONTENT, DETAIL, ENTRY, GIVER, ITEM, KNOWING, LEARNED_FROM, READER, SOURCE } from "./tables.ts";
import { isSet, textOrNull } from "./values.ts";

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
  readonly item: Row | null;
  readonly document: string | null;
  readonly arrived: string | null;
  readonly at: string;
};

/** What an entry was learned from where all that every member could see of the source had been cleared by then. */
export const OPENLY = "openly";

/** The statements that govern now: the latest of each arrival. */
export const governing = (state: SourcesState, of: { readonly source: string } | { readonly document: string }) =>
  "source" in of
    ? state.rows(
        sql`SELECT * FROM ${GIVER} g WHERE g.source = ${of.source} AND NOT EXISTS (SELECT 1 FROM ${GIVER} l WHERE l.document = g.document AND l.arrived = g.arrived AND l.brought_by IS g.brought_by AND l.write_order > g.write_order) ORDER BY g.write_order`,
      )
    : state.rows(
        sql`SELECT * FROM ${GIVER} g WHERE g.document = ${of.document} AND NOT EXISTS (SELECT 1 FROM ${GIVER} l WHERE l.document = g.document AND l.arrived = g.arrived AND l.brought_by IS g.brought_by AND l.write_order > g.write_order) ORDER BY g.write_order`,
      );

/** Everything a source gave that is held still, whoever may see it, the first first. */
export function givenOf(state: SourcesState, source: string): readonly Given[] {
  const knocks = state
    .rows(sql`SELECT * FROM ${ITEM} WHERE source = ${source} AND kind = 'knock' ORDER BY seq`)
    .map((item) => ({
      item,
      document: textOrNull(item.document),
      arrived: textOrNull(item.arrived),
      at: String(item.received),
    }));
  const stated = governing(state, { source }).map((row) => ({
    item: null,
    document: String(row.document),
    arrived: String(row.arrived),
    at: String(row.arrived),
  }));
  return [...knocks, ...stated].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
}

export const sourceRow = (state: SourcesState, source: string): Row | null =>
  state.row(sql`SELECT * FROM ${SOURCE} WHERE source = ${source}`);

export const itemRow = (state: SourcesState, item: string): Row | null =>
  state.row(sql`SELECT * FROM ${ITEM} WHERE item = ${item}`);

export const entryRow = (state: SourcesState, entry: string): Row | null =>
  state.row(sql`SELECT * FROM ${ENTRY} WHERE entry = ${entry}`);

export const contentOf = (state: SourcesState, item: string): Row | null =>
  state.row(sql`SELECT * FROM ${CONTENT} WHERE item = ${item}`);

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
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  document(document: string): boolean {
    const { ctx, state } = this;
    if (ctx === null) return true;
    return this.#once(`document ${document}`, () => {
      if (seesHeld(state, ctx, document)) return true;
      if (!parseId(INFORMATION_ID, document).ok) return false;
      return bundleHistory(state.given.record, ctx, document as Id<string>, 0, 1).ok;
    });
  }

  /** Whether the call sees a project in full. */
  project(project: string): boolean {
    const projects = this.ctx?.sight.projects ?? "all";
    return projects === "all" || projects.includes(project as Id<string>);
  }

  // canon:zs2kg2 — Inbox
  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
  item(row: Row): boolean {
    const { ctx, state } = this;
    if (ctx === null) return true;
    const document = textOrNull(row.document);
    if (document !== null && !this.document(document)) return false;
    if (row.kind === "knock") return true;
    return this.#once(`item ${row.item}`, () => {
      if (row.kind === "answer") {
        const entry = textOrNull(row.answer_entry);
        return this.source(String(row.source)) && (entry === null || this.entryOf(entry));
      }
      const kind = state.kinds.get(String(row.kind));
      try {
        return kind?.seen(ctx, String(row.about)) === true;
      } catch {
        return false;
      }
    });
  }

  /** Whether the call may see that a source is held. */
  // canon:m3nb22 — A count is a disclosure
  source(source: string): boolean {
    const { ctx, state } = this;
    return this.#once(`source ${source}`, () => {
      const row = sourceRow(state, source);
      if (row === null) return false;
      if (ctx === null || isSet(row.gave_openly)) return true;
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
   *  every member could see. */
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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
    const item = itemRow(this.state, given);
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
