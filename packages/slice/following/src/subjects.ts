// Whether a subject may be followed as given: the one judge of it, for a member's act and for a proposal alike.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  covers,
  FOLLOW_LIMITS,
  type FollowPeriod,
  type FollowSubject,
  type SubjectCovered,
} from "@civicsmith/slice-follow-readings";
import { entityOf } from "@civicsmith/substrate-entities";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { askedBy, hostOf, isAddress, unescaped } from "./address.ts";
import type { State } from "./state.ts";
import { accept, isBlank, over, refuse, sizeOf } from "./values.ts";

type Judged<T> = Outcome<T, C.SubjectRefused, OffendingItems>;

/** What of an identifier or an address two spellings share: neither its escapes nor its letters' case. */
const folded = (words: string): string => unescaped(words).trim().toLowerCase();

/** Whether the identifier stands whole in what the address asks, never inside a longer number or word. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
function standsWhole(identifier: string, address: string): boolean {
  const { path, query } = askedBy(address);
  const looked = folded(identifier);
  // One written with a stroke stands over two parts of the path.
  return [path.join("/"), ...query].some((part) => {
    const read = part.toLowerCase();
    for (let at = read.indexOf(looked); at >= 0; at = read.indexOf(looked, at + 1)) {
      const [before = ""] = read.slice(0, at).match(/.$/su) ?? [];
      const [after = ""] = read.slice(at + looked.length).match(/^./su) ?? [];
      if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) return true;
    }
    return false;
  });
}

function identifierRefused(identifier: string, address: string): Judged<true> {
  const size = sizeOf(identifier.trim());
  if (size > FOLLOW_LIMITS.identifierChars)
    return refuse("identifier_unnamed", { facts: over(size, FOLLOW_LIMITS.identifierChars) });
  const isNamed = !isBlank(identifier) && /\p{Nd}/u.test(identifier) && standsWhole(identifier, address);
  return isNamed ? accept(true) : refuse("identifier_unnamed");
}
function keyRefused(key: string): Judged<true> {
  const size = sizeOf(key);
  if (size > FOLLOW_LIMITS.keyChars) return refuse("key_malformed", { facts: over(size, FOLLOW_LIMITS.keyChars) });
  return isBlank(key) ? refuse("key_malformed") : accept(true);
}
function portalRefused(listings: readonly string[], under: readonly string[]): Judged<true> {
  const lists = [
    { field: "listings", named: listings, bound: FOLLOW_LIMITS.listings, isOne: (named: string) => !isBlank(named) },
    { field: "under", named: under, bound: FOLLOW_LIMITS.prefixes, isOne: isAddress },
  ];
  for (const { field, named, bound, isOne } of lists) {
    const which = { name: "field", value: field };
    if (named.length > bound) return refuse("portal_malformed", { facts: [which, ...over(named.length, bound)] });
    if (named.length === 0 || !named.every(isOne)) return refuse("portal_malformed", { facts: [which] });
  }
  return new Set(listings.map(hostOf)).size === 1
    ? accept(true)
    : refuse("portal_malformed", { facts: [{ name: "field", value: "listings" }] });
}
const isPeriod = ({ from, until }: FollowPeriod): boolean =>
  isCalendarDate(from) && (until === null || (isCalendarDate(until) && from <= until));

function entityRefused(state: State, ctx: CallContext, id: string, kind: string | null): Judged<true> {
  const held = entityOf(state.given.entities, ctx, id);
  return held.ok && (kind === null || held.value.kind === kind) ? accept(true) : refuse("entity_unknown");
}
function standardRefused(state: State, ctx: CallContext, id: string): Judged<true> {
  const held = normOf(state.given.norms, ctx, id as NormId);
  return held.ok && held.value.kind === "standard" ? accept(true) : refuse("standard_unknown");
}

/** What a subject names beside an address. */
function partsRefused(state: State, ctx: CallContext, subject: FollowSubject): Judged<true> {
  switch (subject.of) {
    case "body": {
      const held = entityRefused(state, ctx, subject.body, "body");
      return held.ok && !isPeriod(subject.period) ? refuse("period_malformed") : held;
    }
    case "register": {
      const { about } = subject;
      if (about === null) return accept(true);
      return about.of === "standard"
        ? standardRefused(state, ctx, about.id)
        : entityRefused(state, ctx, about.id, about.of === "proceeding" ? "proceeding" : null);
    }
    case "register_query": {
      const held = subject.entity === null ? accept(true) : entityRefused(state, ctx, subject.entity, null);
      return held.ok ? identifierRefused(subject.identifier, subject.address) : held;
    }
    case "dataset":
      return keyRefused(subject.key);
    case "policy_portal":
      return portalRefused(subject.listings, subject.under);
  }
}

/** Judges a subject, and answers the addresses it covers and whether all of them are closed. `isByName` was asked
 *  before (`asksByName`), since only waiting answers it. */
export function judgeSubject(
  state: State,
  ctx: CallContext,
  subject: FollowSubject,
  isByName: boolean,
): Judged<SubjectCovered> {
  const parts = partsRefused(state, ctx, subject);
  if (!parts.ok) return parts;
  const covered = covers(state.given.readings, subject);
  if (!covered.ok) return covered;
  return isByName ? refuse("asks_by_name") : covered;
}

/** The one thing a subject is about, by its id: a body, a proceeding, a standard, or whatever else the registry holds. */
export const aboutOf = (subject: FollowSubject): string | null => {
  if (subject.of === "body") return subject.body;
  if (subject.of === "register") return subject.about?.id ?? null;
  return subject.of === "register_query" ? subject.entity : null;
};
