// What may be followed: each kind of subject judged as given, what tells one subject from another, and what it is over.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { fenceOf, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { AddressClosed } from "@civicsmith/slice-standing-acts";
import { type Entity, entitiesListed, entityOf } from "@civicsmith/substrate-entities";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import type { FollowSubject, RegisterAbout, SubjectRefused } from "../contract.ts";
import { decoded, hostOf, isClosed, keyOf } from "./address.ts";
import { asksByName, asksOf, wordsOf } from "./by-name.ts";
import { bodyAt } from "./legislative.ts";
import { accept, refuse } from "./outcome.ts";
import { addressesOf } from "./schedule.ts";
import type { FollowingState } from "./state.ts";
import { FOLLOW_LIMITS as MOST, said } from "./values.ts";

/** What tells one subject of a kind from another. */
export function subjectKey(subject: FollowSubject): string {
  switch (subject.of) {
    case "body":
      return subject.body;
    case "register_query":
      return `${keyOf(subject.address)} ${subject.identifier.trim().toLowerCase()}`;
    case "policy_portal":
      return keyOf(subject.listings[0] ?? "");
    default:
      return keyOf(subject.address);
  }
}

/** The entry of the registry or the norms core a subject is over, or `null` where it names none. */
export function aboutOf(subject: FollowSubject): string | null {
  switch (subject.of) {
    case "body":
      return subject.body;
    case "register":
      return subject.about?.id ?? null;
    case "register_query":
      return subject.entity;
    default:
      return null;
  }
}

const entityHeld = (state: FollowingState, ctx: CallContext, id: string): Entity | null => {
  const held = entityOf(state.given.entities, ctx, id);
  return held.ok ? held.value : null;
};

/** The names the registry holds for people, each as its words. */
function* peoplesNames(state: FollowingState, ctx: CallContext): Generator<readonly string[]> {
  for (let after: string | null = null; ; ) {
    const page = entitiesListed(state.given.entities, ctx, after, 1000);
    if (!page.ok) return;
    for (const { kind, label, aliases } of page.value.items)
      if (kind === "person") for (const name of [label, ...aliases]) yield wordsOf(name);
    if (page.value.next === null) return;
    after = page.value.next;
  }
}

// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
// canon:008bcy — There is never an unattended crawl of, or search for, a person
function anyAsksByName(
  state: FollowingState,
  ctx: CallContext,
  addresses: readonly string[],
  besideIdentifier: boolean,
): boolean {
  const asks = addresses.map(asksOf);
  for (const name of peoplesNames(state, ctx))
    if (asks.some((one) => asksByName(one, name, besideIdentifier))) return true;
  return false;
}

/** Whether an identifier stands whole in what an address asks for: in its path or its query, with no letter or number
 *  going on from it, so that one number is not taken for another that holds it. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
function namesWhole(address: string, identifier: string): boolean {
  const [, asks = ""] = /^[a-z]+:\/\/[^/?#]*([^#]*)/i.exec(address) ?? [];
  const one = identifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}])${one}(?![\\p{L}\\p{N}])`, "iu").test(decoded(asks));
}

/** Whether an address may be fetched at all, or why not. */
function addressFault(state: FollowingState, address: string): SubjectRefused | null {
  const read = readPublicAddress(address);
  if (!read.ok) return read.code;
  return fenceOf(state.given.fetching)(read.value) ? null : "own_host";
}

function aboutFault(state: FollowingState, ctx: CallContext, about: RegisterAbout): SubjectRefused | null {
  if (about.of === "standard") {
    // canon:32zv2z — A standard's new editions are told by following the page or register that lists them
    const norm = normOf(state.given.norms, ctx, about.id as NormId);
    return norm.ok && norm.value.kind === "standard" ? null : "standard_unknown";
  }
  const entity = entityHeld(state, ctx, about.id);
  return entity === null || (about.of === "proceeding" && entity.kind !== "proceeding") ? "entity_unknown" : null;
}

/** What is wrong with a subject, apart from its addresses. */
function ownFault(state: FollowingState, ctx: CallContext, subject: FollowSubject): SubjectRefused | null {
  switch (subject.of) {
    case "body": {
      if (entityHeld(state, ctx, subject.body)?.kind !== "body") return "entity_unknown";
      if (bodyAt(state, ctx, subject.body) === null) return "body_unread";
      const { from, until } = subject.period;
      const isDay = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day) && isCalendarDate(day);
      return isDay(from) && (until === null || (isDay(until) && until >= from)) ? null : "period_malformed";
    }
    case "register":
      return subject.about === null ? null : aboutFault(state, ctx, subject.about);
    case "register_query": {
      const identifier = subject.identifier.trim();
      // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
      if (!said(identifier, MOST.identifierChars) || !/\p{N}/u.test(identifier)) return "identifier_unnamed";
      if (!namesWhole(subject.address, identifier)) return "identifier_unnamed";
      return subject.entity !== null && entityHeld(state, ctx, subject.entity) === null ? "entity_unknown" : null;
    }
    case "dataset":
      return said(subject.key, MOST.keyChars) ? null : "key_malformed";
    case "policy_portal": {
      const { listings, under } = subject;
      const isWithin = (list: readonly string[], most: number) => list.length > 0 && list.length <= most;
      if (!isWithin(listings, MOST.listings) || !isWithin(under, MOST.prefixes)) return "portal_malformed";
      if (new Set(listings.map(keyOf)).size !== listings.length) return "portal_malformed";
      return new Set(listings.map(hostOf)).size === 1 ? null : "portal_malformed";
    }
  }
}

/** Judges what is to be followed. */
export function judgeSubject(
  state: FollowingState,
  ctx: CallContext,
  subject: FollowSubject,
): Outcome<FollowSubject, SubjectRefused> {
  const addresses = addressesOf(subject);
  for (const address of subject.of === "policy_portal" ? [...addresses, ...subject.under] : addresses) {
    const fault = addressFault(state, address);
    if (fault !== null) return refuse(fault);
  }
  const fault = ownFault(state, ctx, subject);
  if (fault !== null) return refuse(fault);
  if (addresses.length > 0 && anyAsksByName(state, ctx, addresses, subject.of === "register_query"))
    return refuse("asks_by_name");
  return accept(subject);
}

/** Whether every address of a subject is closed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const closedFault = (state: FollowingState, subject: FollowSubject): AddressClosed | null => {
  const addresses = addressesOf(subject);
  return addresses.length > 0 && addresses.every((address) => isClosed(state, address)) ? "address_closed" : null;
};
