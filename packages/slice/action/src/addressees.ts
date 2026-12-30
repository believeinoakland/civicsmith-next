// Whom an action speaks to, whom it copies and who acts with the team: each named by its entity, of a kind its place
// takes. And the offices that the record says keep or answer for something.

import { validAt } from "@civicsmith/found-civil-time";
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { ActionSays as Says } from "@civicsmith/slice-action-keeping";
import { type EntityId, type EntityKind, type EntityUnknown, entityOf } from "@civicsmith/substrate-entities";
import { linesConcerning, officeReadAs } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { type State, today } from "./state.ts";
import {
  accept,
  atField,
  type Field,
  idsOf,
  listRefused,
  type Refusal,
  refuse,
  roleOf,
  TEXT_MAX,
  wordingOf,
} from "./values.ts";

/** An organisation, by the kinds the registry has of one. */
const ORGANISATIONS: readonly EntityKind[] = Object.freeze(["institution", "body", "movement"]);
/** The kinds of entity that each place takes. A person stands in none. */
// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:gp7765 — Partners on a joint action are organizations by role
const TAKES = Object.freeze({
  office: ["office"],
  // An outlet is registered as whoever runs it, or as the source it is to the team.
  outlet: [...ORGANISATIONS, "source"],
  organisation: ORGANISATIONS,
} satisfies Record<string, readonly EntityKind[]>);

type NamedRefused = EntityUnknown | C.AddresseeRefused;
function entityIn(
  state: State,
  ctx: CallContext,
  id: string,
  place: keyof typeof TAKES,
  field: Field,
): Outcome<EntityId, NamedRefused, OffendingItems> {
  const held = entityOf(state.given.entities, ctx, id);
  if (!held.ok) return refuse("entity_unknown", atField(field, id));
  return (TAKES[place] as readonly EntityKind[]).includes(held.value.kind)
    ? accept(held.value.id)
    : refuse("addressee_refused", atField(field, id));
}
/** An office as the record reads it now, so that a corrected one and the one in its place are the same. */
export const officeNow = (state: State, office: EntityId): EntityId => officeReadAs(state.given.organisations, office);

/** An addressee as it is kept, or why it can't be one. */
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
// canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
export function addresseeOf(
  state: State,
  ctx: CallContext,
  to: C.AddresseeAsked,
): Outcome<Says["to"], NamedRefused | C.TextMalformed, OffendingItems> {
  switch (to.is) {
    case "office": {
      const office = entityIn(state, ctx, to.office, "office", "to");
      return office.ok ? accept({ is: "office", office: office.value }) : office;
    }
    case "press": {
      const role = roleOf(to.role);
      if (!role.ok) return role;
      const name = to.name === null ? accept(null) : roleOf(to.name, "holder");
      if (!name.ok) return name;
      const outlet = entityIn(state, ctx, to.outlet, "outlet", "to");
      return outlet.ok ? accept({ is: "press", role: role.value, outlet: outlet.value, name: name.value }) : outlet;
    }
    case "organization":
    case "civic_team": {
      const role = roleOf(to.role);
      if (!role.ok) return role;
      const of = entityIn(state, ctx, to.of, "organisation", "to");
      return of.ok ? accept({ is: to.is, role: role.value, of: of.value }) : of;
    }
    case "audience": {
      const described = wordingOf(to.described, "described", TEXT_MAX.note);
      return described.ok ? accept({ is: "audience", described: described.value }) : described;
    }
    case "undetermined": {
      const why = wordingOf(to.why, "why", TEXT_MAX.long);
      return why.ok ? accept({ is: "undetermined", why: why.value }) : why;
    }
  }
}
export function judgeAddressee(
  state: State,
  ctx: CallContext,
  to: C.AddresseeAsked,
): Outcome<true, NamedRefused | C.TextMalformed, OffendingItems> {
  const judged = addresseeOf(state, ctx, to);
  return judged.ok ? accept(true) : judged;
}

/** Whether an office is copied on what is addressed to it already. */
// canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
export function copiesAddressee(
  state: State,
  to: Says["to"],
  copied: readonly EntityId[],
): Refusal<C.AddresseeRefused> | null {
  if (to.is !== "office") return null;
  const office = officeNow(state, to.office);
  const same = copied.find((one) => officeNow(state, one) === office);
  return same === undefined ? null : refuse("addressee_refused", atField("copied", same));
}
export function copiedOf(
  state: State,
  ctx: CallContext,
  given: readonly string[],
  bound: number,
): Outcome<readonly EntityId[], NamedRefused | C.TooMany, OffendingItems> {
  const over = listRefused("copied", given, bound);
  if (over !== null) return over;
  const offices: EntityId[] = [];
  for (const one of given) {
    const office = entityIn(state, ctx, one, "office", "copied");
    if (!office.ok) return office;
    offices.push(office.value);
  }
  const twice = listRefused(
    "copied",
    offices.map((one) => officeNow(state, one)),
    bound,
  );
  return twice ?? accept(offices);
}
// canon:gp7765 — Partners on a joint action are organizations by role
export function partnersOf(
  state: State,
  ctx: CallContext,
  given: readonly { readonly role: string; readonly of: string }[],
  bound: number,
): Outcome<Says["partners"], NamedRefused | C.TextMalformed | C.TooMany, OffendingItems> {
  const over = listRefused(
    "partners",
    given.map((one) => one.of),
    bound,
  );
  if (over !== null) return over;
  const partners: Says["partners"][number][] = [];
  for (const one of given) {
    const role = roleOf(one.role);
    if (!role.ok) return role;
    const of = entityIn(state, ctx, one.of, "organisation", "partners");
    if (!of.ok) return of;
    partners.push({ role: role.value, of: of.value });
  }
  return accept(partners);
}

// ---- the offices that keep or answer for something ----

/** The most lines one read answers. */
const LINES = 500;
const KEEPS = ["custodian_of", "responsible_for"] as const;
/** A line whose days are over, or not come, tells of nobody today. One whose end nobody stated is given: it is a
 *  suggestion, with the line that a member can read. */
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export async function suggestOfficesRun(
  state: State,
  ctx: CallContext,
  { about }: { readonly about: string },
): Promise<
  Outcome<
    { readonly offices: readonly C.OfficeSuggested[]; readonly removed: readonly RemovedNote[] },
    ArgumentsMalformed | EntityUnknown,
    OffendingItems
  >
> {
  const { entities, organisations, record } = state.given;
  const thing = entityOf(entities, ctx, about);
  if (!thing.ok && !heldAndVisible(record, ctx, about as Id<string>).ok)
    return refuse("entity_unknown", { items: idsOf(about) });
  const offices = new Map<string, C.OfficeSuggested>();
  const suggest = (office: EntityId, because: C.OfficeSuggested["because"], line: Id<string> | null) => {
    const now = officeNow(state, office);
    const key = `${now} ${because}`;
    if (!offices.has(key)) offices.set(key, { office: now, because, line });
  };
  if (thing.ok && thing.value.kind === "office") suggest(thing.value.id, "itself", null);
  const jurisdiction = state.given.jurisdiction();
  const { first, last, zone } = today(state);
  const isOver = (valid: Parameters<typeof validAt>[0]) =>
    [first, last].every(
      (value) => validAt(valid, { value, precision: "day", zone: zone ?? "Etc/UTC" }, { jurisdiction }) === "out",
    );
  // canon:tnxf4b — The removal of cited material is never silent
  const removed: RemovedNote[] = [];
  let after: string | null = null;
  do {
    const read = linesConcerning(organisations, ctx, about as Id<string>, KEEPS, "to", after, LINES);
    if (!read.ok) break;
    const { lines, more } = read.value;
    // The first page alone tells of any.
    removed.push(...read.value.removed);
    for (const { id, kind, from, valid } of lines) {
      if (!("entity" in from) || isOver(valid as Parameters<typeof validAt>[0])) continue;
      const by = entityOf(entities, ctx, from.entity);
      if (by.ok && by.value.kind === "office") suggest(by.value.id, kind as (typeof KEEPS)[number], id);
    }
    after = more ? (lines.at(-1)?.id ?? null) : null;
  } while (after !== null);
  return accept({ offices: [...offices.values()], removed });
}
