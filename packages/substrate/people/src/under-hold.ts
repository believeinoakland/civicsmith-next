// The feed of what was expunged here while a litigation hold stood, for the package that keeps the holds.
import { type Tombstone, tombstones } from "@civicsmith/kernel-store";
import type { People, PeopleExpungedDespiteHold, PeopleUnderHoldPosition } from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { PeopleState } from "./state.ts";
import { CONTACT, EXPUNGED, IDENTITY_CLAIM, PERSON_FACT, SOURCE_LINK } from "./tables.ts";

/** The most acts one read returns, and the most tombstones read at a time. */
const MOST = 1000;

/** The tables whose tombstones each stand for one act, a file's mark among them: those of the links a source link replaced
 *  and of their readings go with the link's. */
const ACTS: ReadonlySet<string> = new Set(
  [IDENTITY_CLAIM, PERSON_FACT, CONTACT, SOURCE_LINK, EXPUNGED.gaveWay].map(({ name }) => name),
);

/** Whether a tombstone is of an act of people's that went on while a hold stood, or could not be asked. An expunging of
 *  something confidential waits for the hold, so it never did: one that reads otherwise is in a copy put back, whose
 *  tombstones no longer say what was answered. */
const isUnderHold = ({ owner, table, ground, hold }: Tombstone): boolean =>
  owner === PACKAGE_NAME && ACTS.has(table) && hold.stands !== false && ground.ground !== "confidential";

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function peopleExpungedUnderHold(
  people: People,
  after: PeopleUnderHoldPosition | null,
  limit: number,
): { readonly expunged: readonly PeopleExpungedDespiteHold[]; readonly next: PeopleUnderHoldPosition | null } {
  const { store } = PeopleState.of(people).serve();
  const most = Number.isInteger(limit) ? Math.min(limit, MOST) : 0;
  const expunged: PeopleExpungedDespiteHold[] = [];
  let start = after ?? 0;
  while (expunged.length < most) {
    const page = tombstones(store, start, MOST);
    if (page.tombstones.length === 0) break;
    let read = 0;
    for (const [n, stone] of page.tombstones.entries()) {
      if (expunged.length === most || !isUnderHold(stone)) continue;
      // The store gives the position of a page's last alone, so an act's own is that of a page which ends with it.
      start = tombstones(store, start, n + 1 - read).next;
      read = n + 1;
      expunged.push({
        position: start as PeopleUnderHoldPosition,
        ...(stone.hold.over.form === "bundle" ? { over: stone.hold.over.bundle } : {}),
        ground: stone.ground.ground,
        by: stone.by,
        at: stone.at,
        hold: stone.hold.stands === null ? "unknown" : "in_place",
      });
    }
    start = page.next;
  }
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
