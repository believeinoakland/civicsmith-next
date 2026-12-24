// Who gave each arrival of a document: what capture says of how it came, what the inbox says of a knock pulled, and what
// members state. A file cut from an archive, a page's part and a redacted copy have the arrivals of what they came from.
import { type Arrived, arrivalsOf } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { SourcesState } from "./state.ts";
import { GIVER, ITEM } from "./tables.ts";
import { textOrNull } from "./values.ts";
import { governing } from "./view.ts";

/** Who gave one arrival: a source, no person, or a member has still to say. */
export type Gave = { readonly by: string } | "no_one" | "unstated";

/** One arrival that a document stands on: the document it is of, the arrival, who gave it, and for a knock the item it
 *  came as. */
export type Behind = {
  readonly document: string;
  readonly at: Instant;
  readonly broughtBy: string | null;
  readonly gave: Gave;
  /** Whether a member may state who gave it. */
  readonly statable: boolean;
  readonly item: Row | null;
  /** When its giver sent it, where it came through the inbox; else `null`, since when a member was given a thing is not
   *  known, only when they brought it in. */
  readonly sent: number | null;
};

/** What a document stands on: every document it was made from, at any depth, and the arrivals of those, or its own. */
export type Origin = { readonly origins: readonly string[]; readonly arrivals: readonly Behind[] };

/** The item an arrival was filed from, by the arrival's place among the document's: one member may pull two of the same
 *  bytes in one instant. */
const itemOf = (state: SourcesState, document: string, place: number): Row | null =>
  state.row(sql`SELECT * FROM ${ITEM} WHERE document = ${document} AND arrival = ${place}`);

const sentAt = (item: Row | null): number | null => (item === null ? null : Number(item.received_ms));

/** What the latest statement of an arrival says, or that there is none. */
export function statedOf(state: SourcesState, document: string, at: string, by: string | null): Gave {
  const row = state.row(
    sql`SELECT source FROM ${GIVER} WHERE document = ${document} AND arrived = ${at} AND brought_by IS ${by} ORDER BY write_order DESC LIMIT 1`,
  );
  if (row === null) return "unstated";
  return row.source === null ? "no_one" : { by: String(row.source) };
}

// canon:d5fzkw — Source and disclosure
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:hpw9ba — The capturing member is never recorded as the source
function behindOf(state: SourcesState, document: string, arrival: Arrived, place: number): Behind {
  const { at, by, came } = arrival;
  const item = came === "pulled" ? itemOf(state, document, place) : null;
  const knocker = item?.kind === "knock" ? textOrNull(item.source) : null;
  // What another package's kind of item brought names no source of its own, so its giver is stated as an upload's is.
  const statable = came === "given" || (came === "pulled" && knocker === null);
  const gave = knocker !== null ? { by: knocker } : statable ? statedOf(state, document, at, by) : "no_one";
  return { document, at, broughtBy: by, gave, statable, item: knocker === null ? null : item, sent: sentAt(item) };
}

/** What is still known here of who gave a document that is gone, when capture no longer says how it arrived. Where
 *  nothing is, it is still to be said, and never that no person gave it. */
function remembered(state: SourcesState, document: string, at: Instant): readonly Behind[] {
  const known = [
    ...state
      .rows(sql`SELECT * FROM ${ITEM} WHERE document = ${document} AND kind = 'knock' ORDER BY seq`)
      .map((item) => ({
        document,
        at: String(item.arrived) as Instant,
        broughtBy: textOrNull(item.filed_by),
        gave: { by: String(item.source) },
        statable: false,
        item,
        sent: sentAt(item),
      })),
    ...governing(state, { document }).map((row) => ({
      document,
      at: String(row.arrived) as Instant,
      broughtBy: textOrNull(row.brought_by),
      gave: row.source === null ? ("no_one" as const) : { by: String(row.source) },
      statable: true,
      item: null,
      sent: null,
    })),
  ];
  return known.length > 0
    ? known
    : [{ document, at, broughtBy: null, gave: "unstated", statable: false, item: null, sent: null }];
}

export function originOf(state: SourcesState, document: string): Origin {
  const arrivals: Behind[] = [];
  const followed = new Set<string>();
  const follow = (one: string, from: Arrived | null): void => {
    if (followed.has(one)) return;
    followed.add(one);
    const held = arrivalsOf(state.given.capturing, one as Id<string>);
    if (held.length === 0) {
      if (from !== null) arrivals.push(...remembered(state, one, from.at));
      return;
    }
    for (const [at, arrival] of held.entries())
      if (arrival.from === null) arrivals.push(behindOf(state, one, arrival, at + 1));
      else follow(arrival.from, arrival);
  };
  follow(document, null);
  return {
    origins: [...followed].slice(1),
    arrivals: arrivals.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)),
  };
}
