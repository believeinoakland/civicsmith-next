// What the exported rows name; what is done over the tables once a copy is put back; what a packet is for; and what
// here rests on documents.
import type { Id } from "@civicsmith/kernel-grammar";
import { dependentsOf } from "@civicsmith/kernel-record";
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import { type NormId, normHeld } from "@civicsmith/substrate-norms";
import { eventDocuments } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { type Pin, pinOf, projectsOf } from "./eyes.ts";
import { lastPosition } from "./remove.ts";
import { keep, State } from "./state.ts";
import { KEPT, PIN, TABLES } from "./tables.ts";
import { accept, must } from "./values.ts";

export const COUNSEL_PACKETS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map(({ name }) => [name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Only the feed's last position is given again, from the removals that came back. What a version pins is found by the
 *  index of its own table, which is made as the rows are written. */
export const counselPacketsRebuild: typeof C.counselPacketsRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [KEPT.name],
    rebuild: () => {
      state.transact(null, (tx) => accept(keep(tx, "position", lastPosition(state))));
      return null;
    },
  };
};

export const actionOfPacket: typeof C.actionOfPacket = (handle, bundle) =>
  State.of(handle).packet(bundle)?.action ?? null;

/** Whether somebody who sees none of some projects may know of a packet: neither its project nor any thing it is about
 *  is of those alone. */
function isKnownOutside(state: State, packet: C.PacketId, within: readonly Id<string>[]): boolean {
  const project = state.packet(packet)?.project ?? null;
  if (project !== null && within.includes(project)) return false;
  const bars = state
    .rows(
      sql`SELECT DISTINCT why, NULL AS under, thing, named, was, '' AS stood FROM ${PIN} WHERE packet = ${packet} AND why IN ('action', 'matter', 'challenged', 'pressure')`,
    )
    .map(pinOf);
  const isWithin = ({ named, was }: Pin) => {
    const projects = projectsOf(state, named) ?? (typeof was === "string" ? [] : was);
    return projects.length > 0 && projects.every((one) => within.includes(one));
  };
  return !bars.some(isWithin);
}

/** A packet pins the pieces it shows, and besides them norms, events, questions and determinations that may cite a
 *  document by themselves, whether or not a piece of it is shown. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const packetsResting: typeof C.packetsResting = (handle) => (documents, within) => {
  const state = State.of(handle);
  const { record, norms, time, whole } = state.given;
  const today = state.instant().slice(0, 10);
  const pinned = (why: "norm" | "event") =>
    state.rows(sql`SELECT DISTINCT thing FROM ${PIN} WHERE why = ${why}`).map(({ thing }) => String(thing));
  const isOne = (found: readonly string[]) => found.some((document) => documents.includes(document as Id<string>));
  const resting = new Set<string>(documents);
  for (const document of documents)
    for (const { from } of must(dependentsOf(record, whole(), document), "what cites a document")) resting.add(from);
  for (const norm of pinned("norm"))
    if (isOne(normHeld(norms, norm as NormId, today)?.documents ?? [])) resting.add(norm);
  for (const event of pinned("event")) {
    const cited = eventDocuments(time, whole(), event);
    if (cited.ok && isOne(cited.value)) resting.add(event);
  }
  const packets = new Set(
    [...resting].flatMap((thing) =>
      state.rows(sql`SELECT DISTINCT packet FROM ${PIN} WHERE thing = ${thing}`).map(({ packet }) => String(packet)),
    ),
  );
  return [...packets].filter((packet) => isKnownOutside(state, packet as C.PacketId, within)) as Id<string>[];
};
