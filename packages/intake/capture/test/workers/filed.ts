// Files a text as a route files it, for the cases that begin with what is held.

import { type Instant } from "@civicsmith/kernel-grammar";
import type { Observation } from "@civicsmith/kernel-provenance";
import { actor, at, bytesOf, value, type Who, type World } from "@civicsmith/world";
import type { InformationId } from "../../contract.ts";
import { type FetchedHow, type Filing, file } from "../../src/filing.ts";
import { kindOf, putWhole } from "../../src/keep.ts";
import { stateOf } from "./world.ts";

/** Files a text as given to the member who calls, at letter B, unless stated otherwise. */
export async function filed(w: World, who: Who, text: string, over: Partial<Filing> = {}): Promise<InformationId> {
  const state = stateOf(w);
  const ctx = await w.as(who);
  const kept = value(await putWhole(state, bytesOf(text)));
  const by = over.by === undefined ? ctx.caller : over.by;
  // Two arrivals of one document are never at one instant.
  w.clock.advance(1);
  const filing: Filing = {
    kept,
    kind: value(await kindOf(state, kept, null, null)),
    name: "minutes.txt",
    mediaType: null,
    by,
    receivedBy: by,
    limitedTo: null,
    observed: {
      route: "upload",
      locator: { locator: "in_hand", custody: "a clerk" },
      source: { source: "stated", giver: "a clerk" },
    },
    evidence: null,
    letter: { letter: "B", by: ctx.caller },
    fetched: null,
    weighing: null,
    askedFor: [],
    asked: null,
    ownAct: true,
    archiveSave: "declined",
    place: null,
    ...over,
  };
  return value(state.transact(ctx, (tx) => file(state, tx, ctx, filing))).document;
}

/** What a fetch of the system's states of an address, by an archive that took it at an instant where one is given. */
export function served(w: World, address: string, by: string, archivedAt: Instant | null = null): Partial<Filing> {
  const made = {
    retrievedFrom: address,
    onBehalfOf: actor(by),
    directedBy: { directed: "none" },
    signedInAs: null,
  } as const;
  const locator = { locator: "address", address } as const;
  const observed: Observation =
    archivedAt === null
      ? { route: "direct", locator, fetch: made, servedBy: new URL(address).host, hostAlone: true, otherOrigins: [] }
      : { route: "archive", locator, fetch: made, archive: "Internet Archive", archivedAt };
  const through = { route: archivedAt === null ? "publisher" : "archive" } as FetchedHow["transport"]["through"];
  const seen = { sent: [], presented: false, redirects: [], servedFrom: address, status: 200, headers: [] };
  const transport = { ...seen, through, at: at(w.clock.now() + 1) };
  const validators = { etag: null, lastModified: null } as never;
  return { by: actor(by), observed, letter: null, fetched: { transport, validators, unprotected: false } };
}
/** What a member states who brings a file in and says where it was published. */
export const stated = (address: string): Partial<Filing> => ({
  observed: {
    route: "upload",
    locator: { locator: "address", address },
    source: { source: "stated", giver: "a clerk" },
  },
});
