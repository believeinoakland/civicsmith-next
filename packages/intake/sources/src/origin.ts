// Who gave each arrival of a document: what capture says of how it came, what the inbox says of a knock pulled, and what
// members state, by the arrival's name. A file cut from an archive, a page's part and a redacted copy have the arrivals of what they came from.
import { type Arrived, arrivalNamed, arrivalsOf, arrivalsUntold } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { SourcesState } from "./state.ts";
import { GIVER, ITEM, MADE_FROM } from "./tables.ts";
import { isSet, textOrNull } from "./values.ts";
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

/** Whether a document leads to another only as what the team's redacted copy was made from, so that whoever sent the one
 *  never sent the other; `null` where that can't be told. */
export type ByCopy = boolean | null;

/** What a document stands on: every document it was made from, at any depth, and the arrivals of those, or its own;
 *  whether that is all, nothing on the way there having been expunged; and for it and each of those, whether it leads to
 *  the document only as what a redacted copy was made from. */
export type Origin = {
  readonly origins: readonly string[];
  readonly byCopy: ReadonlyMap<string, ByCopy>;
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
const madeOf = (
  state: SourcesState,
  document: string,
): readonly { readonly origin: string; readonly byCopy: boolean }[] =>
  state
    .rows(sql`SELECT origin, redacted FROM ${MADE_FROM} WHERE document = ${document}`)
    .map(({ origin, redacted }) => ({ origin: String(origin), byCopy: isSet(redacted) }));

/** How sure it is that a way goes by a redacted copy: one that surely doesn't is worth more than any that may. */
const sureness = (byCopy: ByCopy): number => (byCopy === false ? 0 : byCopy === null ? 1 : 2);

/** Whether files are known to have been cut or kept from a document, one expunged since included. */
const heldFiles = (state: SourcesState, document: string): boolean =>
  state.row(sql`SELECT 1 FROM ${MADE_FROM} WHERE origin = ${document} AND redacted = 0 LIMIT 1`) !== null;

/** What a document stands on. `untold` has it follow as well each document from which the bytes came though no arrival
 *  says so: only for an answer that tells of none the call may not see, since such a one is limited. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function originOf(state: SourcesState, document: string, { untold = false } = {}): Origin {
  const arrivals: Behind[] = [];
  const ways = new Map<string, ByCopy>();
  let whole = true;
  const follow = (one: string, from: Instant | null, byCopy: ByCopy): void => {
    const known = ways.get(one);
    // One met again by a surer way is followed again, for what lies behind it, and its arrivals are not taken twice.
    if (known !== undefined && sureness(known) <= sureness(byCopy)) return;
    ways.set(one, byCopy);
    const isNew = known === undefined;
    // What held files may have held the document's own bytes among them, beside what a copy was made from or in it: a
    // file the copy left as it was, or one a member brought as the copy. Capture says so of no document limited
    // otherwise, so past a copy it can't be told.
    const heldIn: ByCopy = byCopy === false ? false : null;
    const further = (origin: string, isRedacted: boolean): ByCopy => {
      if (!isRedacted) return heldIn;
      return (one === document || byCopy === true) && !heldFiles(state, origin) ? true : null;
    };
    if (untold)
      for (const other of arrivalsUntold(state.given.capturing, one as Id<string>)) {
        // One that is gone was an archive that held these bytes, or the original that a redacted copy took the place of.
        const isHeld = arrivalsOf(state.given.capturing, other).length > 0;
        follow(other, null, isHeld ? heldIn : null);
      }
    const held = arrivalsOf(state.given.capturing, one as Id<string>);
    if (held.length === 0) {
      whole = false;
      if (isNew && one !== document) arrivals.push(...remembered(state, one));
      // Others may have given it whose arrivals are forgotten: they are still to be said, and never left out, since
      // what is told of those that are known would then be told as though it were of all.
      // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
      if (isNew && from !== null)
        arrivals.push({
          document: one,
          arrival: null,
          at: from,
          broughtBy: null,
          gave: "unstated",
          statable: false,
          throughInbox: false,
          item: null,
        });
      for (const made of madeOf(state, one)) follow(made.origin, from, further(made.origin, made.byCopy));
      return;
    }
    for (const arrival of held)
      if (arrival.from !== null) follow(arrival.from, arrival.at, further(arrival.from, arrival.came === "redacted"));
      else if (isNew) arrivals.push(behindOf(state, one, arrival));
  };
  follow(document, null, false);
  return {
    origins: [...ways.keys()].slice(1),
    byCopy: ways,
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
