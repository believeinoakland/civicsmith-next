// What ties tells of what it read in a letter whose file gave way since, or in a document that is gone itself: that a connection went, on each of its ends and
// on the entity it runs through, a mention that a member chose at an end, or a member's placement in a theme, and the day. `kernel/passages` judges who is told
// and says it; here is where each is noted. A connection joins two things, a person or an organisation among them, so
// it is told of as on a party; a theme is neither.
import type { RelationshipsRemovedAsk } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type KeepsNotes,
  keepRemovedNote,
  type NotePlace,
  type ReadThen,
  type RemovedNote,
  removedNotes,
} from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { proposalsTold } from "@civicsmith/kernel-work";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { mentionGone } from "./connections.ts";
import { THEME_FREE_WORDS } from "./declare.ts";
import { isGivenAll } from "./kept.ts";
import { seesProject } from "./placed.ts";
import { placedAt, type TiesState, text } from "./state.ts";
import { CHOICE, CONNECTION, EXPUNGED, PLACEMENT, THEME } from "./tables.ts";

/** The letters of which a file ever gave way, as JSON, by which only what rests on them is read; `null` for none. */
function gaveWayIn({ record }: TiesState, ctx: CallContext): string | null {
  const gaveWay = bundlesGaveWay(record, ctx);
  return gaveWay.size === 0 ? null : canonicalJson([...gaveWay]);
}

/** What a machine's run had read by the instant at which it proposed a hunch, as what it takes to see a note: who proposed
 *  it and when, which stay with the run though the hunch's row goes. No id begins as it does. */
const readBy = (row: Row): Id<string> => canonicalJson([text(row.proposed_by), text(row.proposed_at)]) as Id<string>;
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
const seesRead = (state: TiesState, ctx: CallContext, read: string): boolean => {
  const [by, at] = JSON.parse(read) as readonly [string, Instant];
  return (
    proposalsTold(state.work, ctx, THEME_FREE_WORDS)({ by, machine: true, at }, { proposal: { note: "" } }) !== null
  );
};

/** An end may be anything the record or the registry holds, so ties' own sight judges it; or it is the project of a hunch
 *  that was set aside, or what its run had read. */
const keeps = (state: TiesState): KeepsNotes => ({
  store: state.store,
  record: state.record,
  tables: EXPUNGED,
  sees: (ctx, id) => (id.startsWith("[") ? seesRead(state, ctx, id) : seesProject(ctx, id) || state.sees(ctx, id)),
});

const connectionsNoted = (of: unknown): NotePlace => ({ of: text(of) as Id<string>, field: "connections" });

/** What a held connection that no longer stands was read in: each document of which what it rests on went, or none for
 *  one that stands. Its ends, and what else it cites, are what it takes to see it. */
function connectionRead(state: TiesState): (row: Row) => readonly ReadThen[] {
  const stands = state.standing();
  return (row) => {
    const at = text(row.made_at) as Instant;
    const cites = JSON.parse(text(row.cites)) as readonly CitedPassage[];
    const isGone =
      row.kind === "mentioned_together"
        ? [row.from_id, row.to_id].filter((_, end) => mentionGone(row, end === 0 ? "from" : "to", stands))
        : cites.filter((one) => one.extent === undefined || !stands(one.document, at)).map((one) => one.document);
    const readIn = [...new Set(isGone.map(text))] as Id<string>[];
    if (readIn.length === 0) return [];
    const others = [row.from_id, row.to_id, ...cites.map((one) => one.document)].map(text) as Id<string>[];
    return [{ readIn, seenBy: [...new Set(others)].filter((id) => !readIn.includes(id)), at }];
  };
}

/** What the call is told went from the connections of an entity or a document. A caller that something may be kept from is
 *  told nothing, as it is always told that a connection may be left out: what went may have rested on such a text, which
 *  nothing says any more. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function connectionsRemoved(state: TiesState, ctx: CallContext, node: string): readonly RemovedNote[] {
  const letters = isGivenAll(ctx) ? gaveWayIn(state, ctx) : null;
  if (letters === null) return [];
  const rows = state.rows(
    sql`SELECT * FROM ${CONNECTION} WHERE withdrawn_at IS NULL AND (from_id = ${node} OR to_id = ${node} OR through = ${node}) AND EXISTS (SELECT 1 FROM json_each(${letters}) g WHERE g.value IN (from_id, to_id) OR g.value IN (SELECT json_extract(c.value, '$.document') FROM json_each(cites) c))`,
  );
  const rests = rows.flatMap(connectionRead(state));
  return removedNotes(keeps(state), ctx, connectionsNoted(node), { holds: "several", rests, about: "party" });
}

/** What the call is told went of the relationships at a node, of the kinds a walk asks: its connections, or, of a
 *  theme, what was placed in it. Which kind a derived one was is kept by nobody, so it is told of whichever is asked. */
// canon:tnxf4b — The removal of cited material is never silent
export function relationshipsRemoved(
  state: TiesState,
  ctx: CallContext,
  { node, kinds }: RelationshipsRemovedAsk,
): readonly RemovedNote[] {
  const { theme_member: member, theme_hunch: hunch } = state.names();
  const isAsked = (test: (kind: string) => boolean) => kinds === null || kinds.some(test);
  return [
    ...(isAsked((kind) => kind === member) ? membersRemoved(state, ctx, node) : []),
    ...(isAsked((kind) => kind !== member && kind !== hunch) ? connectionsRemoved(state, ctx, node) : []),
  ];
}

/** Marks that a derived connection goes, given its row: the row of any other stays, and tells it. */
export function keepConnectionNote(state: TiesState, tx: Transaction, row: Row): void {
  const rests = connectionRead(state)(row);
  for (const place of [row.from_id, row.to_id, row.through])
    if (place !== null) keepRemovedNote(tx, keeps(state), connectionsNoted(place), rests);
}

/** What the call is told went from what a member chose at an end of a derived connection, given its row: the mention that
 *  the latest choice there names, till another is chosen. The choice stays without its reference, and says itself when it
 *  was made. A caller that something may be kept from is told nothing, as of a connection. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function choiceRemoved(
  state: TiesState,
  ctx: CallContext,
  row: Row,
  end: "from" | "to",
): readonly RemovedNote[] {
  if (!isGivenAll(ctx) || row.pair_key === null || gaveWayIn(state, ctx) === null) return [];
  const [here, there] = [row[`${end}_id`], end === "from" ? row.to_id : row.from_id].map(text) as [
    Id<string>,
    Id<string>,
  ];
  const rests = state
    .rows(
      sql`SELECT made_at FROM ${CHOICE} WHERE pair_key = ${text(row.pair_key)} AND side = ${end} AND superseded_at IS NULL`,
    )
    .map(({ made_at }): ReadThen => ({ readIn: [here], seenBy: [there], at: text(made_at) as Instant }));
  const place: NotePlace = { of: text(row.id) as Id<string>, field: "choice" };
  return removedNotes(keeps(state), ctx, place, { holds: "one", rests, about: "party" });
}

const membersNoted = (theme: unknown): NotePlace => ({ of: text(theme) as Id<string>, field: "members" });
/** A hunch that a member rejected is told of to those alone who were told of it. */
const placementRead = (row: Row): ReadThen => {
  const isHunch = row.standing !== "member";
  return {
    readIn: [text(row.document) as Id<string>],
    seenBy: [
      // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
      ...(isHunch && row.project !== null ? [text(row.project) as Id<string>] : []),
      ...(isHunch && row.ended === "rejected" && Number(row.machine) === 1 ? [readBy(row)] : []),
    ],
    at: placedAt(row),
  };
};

/** What the call is told went from what members placed in a theme, or took out of it, which `readTheme` lists too. A hunch
 *  that nobody took up or rejected goes untold. */
// canon:tnxf4b — The removal of cited material is never silent
export function membersRemoved(state: TiesState, ctx: CallContext, theme: string): readonly RemovedNote[] {
  const letters = gaveWayIn(state, ctx);
  if (letters === null) return [];
  const rows = state.rows(
    sql`SELECT * FROM ${PLACEMENT} WHERE theme = ${theme} AND document IN (SELECT value FROM json_each(${letters})) AND (standing = 'member' OR ended = 'rejected' OR aside IS NOT NULL)`,
  );
  const rests = rows.map(placementRead);
  return removedNotes(keeps(state), ctx, membersNoted(theme), { holds: "several", rests, about: "other" });
}

/** The themes that something placed of a document went from, as `membersRemoved` tells the call of each. */
// canon:tnxf4b — The removal of cited material is never silent
export function themesLeft(state: TiesState, ctx: CallContext, document: string): readonly string[] {
  if (!bundlesGaveWay(state.record, ctx).has(document as Id<string>)) return [];
  return state
    .rows(sql`SELECT id FROM ${THEME} ORDER BY id`)
    .map(({ id }) => text(id))
    .filter((theme) => membersRemoved(state, ctx, theme).some((one) => one.document === document));
}

/** Marks that a placement goes, given its row; a hunch that nobody took up or rejected was missed by nobody. */
export function keepMemberNote(state: TiesState, tx: Transaction, row: Row): void {
  if (row.standing === "member" || row.ended === "rejected" || row.aside !== null)
    keepRemovedNote(tx, keeps(state), membersNoted(row.theme), [placementRead(row)]);
}
