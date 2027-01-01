// Who gave each arrival of a document: what capture says of how it came, what the inbox says of a knock pulled, and what
// members state, by the arrival's name. A file cut from an archive, a page's part and a redacted copy have the arrivals of what they came from.
import { type Arrived, arrivalNamed, arrivalsOf, arrivalsUntold } from "@civicsmith/intake-capture";
import type { ItemKnown } from "@civicsmith/intake-inbox";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { arrivalStated, isOfficeName } from "@civicsmith/kernel-provenance";
import { parseActor, sql } from "@civicsmith/kernel-store";
import { idOf, type SourcesState } from "./state.ts";
import { GIVER, MADE_FROM } from "./tables.ts";
import { isSet, msOf, textOrNull } from "./values.ts";
import { governing, itemOfArrival, itemsOfDocument } from "./view.ts";

/** Who gave one arrival: a source; an office or a public body, which is no person and so no source; nobody; or a member
 *  has still to say. */
// canon:d5fzkw — Source and disclosure
export type Gave = { readonly by: string } | { readonly office: string } | "no_one" | "unstated";
/** The source that gave an arrival, or `null`. */
export const sourceOf = (gave: Gave): string | null => (typeof gave === "object" && "by" in gave ? gave.by : null);
/** The office that gave an arrival, or `null`. */
export const officeOf = (gave: Gave): string | null =>
  typeof gave === "object" && "office" in gave ? gave.office : null;
/** Whether an arrival came from no person: an office gave it, or nobody did. */
export const isNoPerson = (gave: Gave): boolean => gave === "no_one" || officeOf(gave) !== null;

/** One arrival that a document stands on: the document it is of; its name, `null` for one that may have been and of which
 *  nothing is kept; who gave it; whether it came through the inbox, and the item it came as. */
export type Behind = {
  readonly document: string;
  readonly arrival: string | null;
  readonly at: Instant;
  /** The instant of the receipt that states it, `null` for none. */
  readonly stated: Instant | null;
  readonly broughtBy: string | null;
  readonly gave: Gave;
  /** The other sources that an opened part of a team's copy says gave it, whose giver was stated here before that part
   *  was opened and not since: what they took back counts too, and they are no independent givers. */
  readonly beside: readonly string[];
  /** Whether a member may state who gave it. */
  readonly statable: boolean;
  readonly throughInbox: boolean;
  /** `null` for one that came no such way, and in a team's copy put back, for one that did and whose item is in no part
   *  opened yet. */
  readonly item: ItemKnown | null;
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

type Stated = Pick<Behind, "gave" | "beside">;

/** Whether words name a member of the team, who never gave what a member brought in. */
// canon:hpw9ba — The capturing member is never recorded as the source
export function isMember(state: SourcesState, words: string, broughtBy: string | null): boolean {
  const name = words.trim().replace(/^@\s*/, "").toLowerCase();
  if (name === broughtBy?.toLowerCase()) return true;
  const actor = parseActor(name);
  return actor.ok && state.given.activeMember(actor.value);
}

/** What the receipt of an arrival says of it, `null` for one that no receipt states, of which another's says nothing. */
// canon:170x29 — An upload requires the member's statement of where the file came from
export const receiptSays = (state: SourcesState, { document, stated }: Pick<Came, "document" | "stated">) =>
  stated === null ? null : arrivalStated(state.given.provenance, idOf(document), stated);

/** Who gave an arrival by what its member said as they brought it in, where nobody has stated it since: an office, or
 *  nobody. That a person did makes no source, so a member has still to say who, and it reads as not said. So does one
 *  that came before the copy was put back here: what was stated of it since may stand in a part that isn't opened. */
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function gaveAtFirst(state: SourcesState, came: Came): Gave {
  const { at, by } = came;
  const source = state.hadHere(at) ? receiptSays(state, came)?.source : null;
  if (source?.source !== "stated") return "unstated";
  if (source.gave === "no_one") return "no_one";
  const isOffice = source.gave === "office" && isOfficeName(source.giver) && !isMember(state, source.giver, by);
  return isOffice ? { office: source.giver.trim() } : "unstated";
}

/** Whether the member who brought an arrival in said then that a person gave it. */
// canon:170x29 — An upload requires the member's statement of where the file came from
export function saidPerson(state: SourcesState, came: Pick<Came, "document" | "stated">): boolean {
  const source = receiptSays(state, came)?.source;
  return source != null && "gave" in source && source.gave === "person";
}

/** One arrival as its receipt is found by. */
type Came = {
  readonly document: string;
  readonly arrival: string;
  readonly at: Instant;
  readonly stated: Instant | null;
  readonly by: string | null;
};

/** What the statement of an arrival made last says, or else what its receipt does; and what a part opened after it says
 *  besides. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function statedOf(state: SourcesState, came: Came): Stated {
  const stated = state.rows(
    sql`SELECT source, office, at, opened FROM ${GIVER} WHERE arrival = ${came.arrival} ORDER BY at DESC, seq DESC`,
  );
  const [governs] = stated;
  if (governs === undefined) return { gave: gaveAtFirst(state, came), beside: [] };
  const by = textOrNull(governs.source);
  const office = textOrNull(governs.office);
  // Of what came with parts, the statement made last alone says who gave it there.
  const there = governs.opened === null ? stated.find(({ opened }) => opened !== null) : undefined;
  const other =
    there !== undefined && msOf(String(governs.at)) <= msOf(String(there.opened)) ? textOrNull(there.source) : null;
  const gave = by !== null ? { by } : office !== null ? { office } : "no_one";
  return { gave, beside: other === null || other === by ? [] : [other] };
}

/** Who gave what came as an item: a knock's sender for good. What another package's kind of item brought names no source
 *  of its own, so its giver is stated as an upload's is. */
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
const gaveAs = (state: SourcesState, came: Came, item: ItemKnown | null): Stated & Pick<Behind, "statable"> =>
  item?.kind === "knock"
    ? { gave: { by: String(item.source) }, beside: [], statable: false }
    : { ...statedOf(state, came), statable: true };

// canon:d5fzkw — Source and disclosure
// canon:hpw9ba — The capturing member is never recorded as the source
function behindOf(state: SourcesState, document: string, { arrival, at, stated, by, came }: Arrived): Behind {
  const one = { document, arrival, at, stated, broughtBy: by, throughInbox: came === "pulled" };
  if (came !== "given" && came !== "pulled") return { ...one, gave: "no_one", beside: [], statable: false, item: null };
  const item = itemOfArrival(state, arrival);
  return { ...one, ...gaveAs(state, { document, arrival, at, stated, by }, item), item };
}

/** The arrivals still known here of a document that is gone, when capture no longer says how it arrived: those that
 *  came through the inbox, and those whose giver was stated. */
function remembered(state: SourcesState, document: string): readonly Behind[] {
  const items = itemsOfDocument(state, document).flatMap((item) =>
    item.filed === null
      ? []
      : [
          {
            document,
            arrival: String(item.filed.arrival),
            at: item.filed.arrived,
            stated: null,
            broughtBy: item.filed.by,
            throughInbox: true,
            ...gaveAs(state, { ...item.filed, document, at: item.filed.arrived, stated: null }, item),
            item,
          },
        ],
  );
  const stated = governing(state, { document }).map((row) => {
    const arrival = String(row.arrival);
    const at = String(row.arrived) as Instant;
    const by = textOrNull(row.brought_by);
    const throughInbox = isSet(row.pulled);
    const given = gaveAs(state, { document, arrival, at, stated: null, by }, null);
    return { document, arrival, at, stated: null, broughtBy: by, throughInbox, ...given, item: null };
  });
  return [...items, ...stated.filter((one) => items.every(({ arrival }) => arrival !== one.arrival))];
}

/** What a document that is gone was made from, as it was read while it was held: capture forgets it with the document. */
export const madeOf = (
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
 *  says so: only for an answer that tells of none the call may not see, since such a one is limited. `seen` has it
 *  follow those alone of which it holds, as though nothing else lay behind the document. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function originOf(
  state: SourcesState,
  document: string,
  { untold = false, seen = () => true }: { readonly untold?: boolean; readonly seen?: (one: string) => boolean } = {},
): Origin {
  const arrivals: Behind[] = [];
  const ways = new Map<string, ByCopy>();
  let whole = true;
  const follow = (one: string, from: Instant | null, byCopy: ByCopy): void => {
    if (one !== document && !seen(one)) return;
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
          stated: null,
          broughtBy: null,
          gave: "unstated",
          beside: [],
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
