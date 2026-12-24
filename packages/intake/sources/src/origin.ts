// Who gave each arrival of a document: what capture says of how it came, what the inbox says of a knock pulled, and what
// members state, by the arrival's name. A file cut from an archive, a page's part and a redacted copy have the arrivals of what they came from.
import { type Arrived, arrivalNamed, arrivalsOf } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { SourcesState } from "./state.ts";
import { GIVER, ITEM, MADE_FROM } from "./tables.ts";
import { textOrNull } from "./values.ts";
import { governing } from "./view.ts";

/** Who gave one arrival: a source, no person, or a member has still to say. */
export type Gave = { readonly by: string } | "no_one" | "unstated";

/** One arrival that a document stands on: the document it is of; its name, `null` for one that may have been and of which
 *  nothing is kept; who gave it; whether it came through the inbox, and the item it came as. */
export type Behind = {
  readonly document: string;
  readonly arrival: string | null;
  readonly at: Instant;
  readonly broughtBy: string | null;
  readonly gave: Gave;
  /** Whether a member may state who gave it. */
  readonly statable: boolean;
  readonly throughInbox: boolean;
  /** `null` for one that came no such way, and in a team's copy put back, which carries no item, for one that did. */
  readonly item: Row | null;
};

/** What a document stands on: every document it was made from, at any depth, and the arrivals of those, or its own; and
 *  whether that is all, nothing on the way there having been expunged. */
export type Origin = {
  readonly origins: readonly string[];
  readonly arrivals: readonly Behind[];
  readonly whole: boolean;
};

/** What the latest statement of an arrival says, or that there is none. */
function statedOf(state: SourcesState, arrival: string): Gave {
  const row = state.row(sql`SELECT source FROM ${GIVER} WHERE arrival = ${arrival} ORDER BY write_order DESC LIMIT 1`);
  if (row === null) return "unstated";
  return row.source === null ? "no_one" : { by: String(row.source) };
}

/** Who gave what came as an item: a knock's sender for good. What another package's kind of item brought names no source
 *  of its own, so its giver is stated as an upload's is. */
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
const gaveAs = (state: SourcesState, arrival: string, item: Row | null): Pick<Behind, "gave" | "statable"> =>
  item?.kind === "knock"
    ? { gave: { by: String(item.source) }, statable: false }
    : { gave: statedOf(state, arrival), statable: true };

// canon:d5fzkw — Source and disclosure
// canon:hpw9ba — The capturing member is never recorded as the source
function behindOf(state: SourcesState, document: string, { arrival, at, by, came }: Arrived): Behind {
  const one = { document, arrival, at, broughtBy: by, throughInbox: came === "pulled" };
  if (came !== "given" && came !== "pulled") return { ...one, gave: "no_one", statable: false, item: null };
  const item = state.row(sql`SELECT * FROM ${ITEM} WHERE arrival = ${arrival}`);
  return { ...one, ...gaveAs(state, arrival, item), item };
}

/** The arrivals still known here of a document that is gone, when capture no longer says how it arrived: those that
 *  came through the inbox, and those whose giver was stated. */
function remembered(state: SourcesState, document: string): readonly Behind[] {
  const items = state.rows(sql`SELECT * FROM ${ITEM} WHERE document = ${document} ORDER BY seq`).map((item) => ({
    document,
    arrival: String(item.arrival),
    at: String(item.arrived) as Instant,
    broughtBy: textOrNull(item.filed_by),
    throughInbox: true,
    ...gaveAs(state, String(item.arrival), item),
    item,
  }));
  const stated = governing(state, { document }).map((row) => ({
    document,
    arrival: String(row.arrival),
    at: String(row.arrived) as Instant,
    broughtBy: textOrNull(row.brought_by),
    throughInbox: false,
    ...gaveAs(state, String(row.arrival), null),
    item: null,
  }));
  return [...items, ...stated.filter((one) => items.every(({ arrival }) => arrival !== one.arrival))];
}

/** What a document that is gone was made from, as it was read while it was held: capture forgets it with the document. */
const madeOf = (state: SourcesState, document: string): readonly string[] =>
  state.rows(sql`SELECT origin FROM ${MADE_FROM} WHERE document = ${document}`).map(({ origin }) => String(origin));

export function originOf(state: SourcesState, document: string): Origin {
  const arrivals: Behind[] = [];
  const followed = new Set<string>();
  let whole = true;
  const follow = (one: string, from: Instant | null): void => {
    if (followed.has(one)) return;
    followed.add(one);
    const held = arrivalsOf(state.given.capturing, one as Id<string>);
    if (held.length === 0) {
      whole = false;
      // Others may have given it whose arrivals are forgotten: they are still to be said, and never left out, since
      // what is told of those that are known would then be told as though it were of all.
      // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
      if (from !== null)
        arrivals.push(...remembered(state, one), {
          document: one,
          arrival: null,
          at: from,
          broughtBy: null,
          gave: "unstated",
          statable: false,
          throughInbox: false,
          item: null,
        });
      for (const origin of madeOf(state, one)) follow(origin, from);
      return;
    }
    for (const arrival of held)
      if (arrival.from === null) arrivals.push(behindOf(state, one, arrival));
      else follow(arrival.from, arrival.at);
  };
  follow(document, null);
  return {
    origins: [...followed].slice(1),
    arrivals: arrivals.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)),
    whole,
  };
}

/** The arrival of a name: the document it is of, and what is known of it, `null` where that document is expunged and
 *  nothing is kept here of who gave it. `null` alone for a name that is no arrival's, or that of a document's being made
 *  from another, which is no sending. */
export function arrivalBy(
  state: SourcesState,
  name: string,
): { readonly document: string; readonly behind: Behind | null } | null {
  const named = arrivalNamed(state.given.capturing, name as Id<string>);
  if (named === null) return null;
  const { document, arrived } = named;
  if (arrived === null)
    return { document, behind: remembered(state, document).find(({ arrival }) => arrival === name) ?? null };
  return arrived.from === null ? { document, behind: behindOf(state, document, arrived) } : null;
}
