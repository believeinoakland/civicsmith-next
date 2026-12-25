// What may be followed: the key of a subject, the addresses it is read at, and which address a thing followed covers. One
// table of addresses says it, here, to the op that asks before a follow is made, to fetch, and to every look.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { type LegislativeSystem, legislativeSystems } from "@civicsmith/found-jurisdictions";
import { readLegistarAddress } from "@civicsmith/found-readers-civic";
import { fenceOf, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { addressClosed, addressKey } from "@civicsmith/slice-standing-acts";
import { entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { State } from "./state.ts";
import { ADDRESS } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** An identifier as two of them are compared: trimmed, unescaped and with its letters folded. */
export function identifierKey(identifier: string): string {
  const unescaped = (text: string): string => {
    try {
      return decodeURIComponent(text);
    } catch {
      // A percent sign that escapes nothing stands for itself.
      return text;
    }
  };
  return unescaped(identifier.trim()).trim().normalize("NFC").toLowerCase();
}

export const subjectKey: typeof C.subjectKey = (subject) => {
  switch (subject.of) {
    case "body":
      return `body\n${subject.body}`;
    case "register":
    case "dataset":
      return `${subject.of}\n${addressKey(subject.address)}`;
    case "register_query":
      return `register_query\n${addressKey(subject.address)}\n${identifierKey(subject.identifier)}`;
    case "policy_portal":
      return `policy_portal\n${addressKey(subject.listings[0] ?? "")}`;
  }
};

// ---- a body, in the legislative system that publishes its records ----

/** A context by which the registry is asked for an entity's identifiers where no call asks: of nobody, who sees no
 *  project and no document. It is used for that alone, and leaves this file by no function. */
const NOBODY = Object.freeze({
  caller: "follow-readings",
  class: "scheduler",
  sight: Object.freeze({ projects: Object.freeze([]), skeleton: Object.freeze([]), administers: false }),
  session: null,
  source: null,
  run: null,
  browser: null,
  browserHints: Object.freeze([]),
  country: null,
  away: false,
}) as unknown as CallContext;

/** How a body's records are asked for: the client its system knows the publisher by, and the body's numbers there; with
 *  the system itself, as the profiles have it. */
export type BodySystem = {
  readonly client: string;
  readonly numbers: readonly number[];
  readonly system: LegislativeSystem;
};

/** The system that a body's records are read from, or `null` where it has no identifier there. An identifier's space
 *  names no system, so where two systems of the profiles write bodies in one space, whose it is can't be told. */
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export function systemOf(state: State, body: string): BodySystem | null {
  const held = entityOf(state.given.entities, NOBODY, body);
  if (!held.ok) return null;
  const systems = legislativeSystems(state.given.view()).flatMap((system) =>
    system.schemes.filter((scheme) => scheme.entityKinds.includes("body")).map(({ space }) => ({ system, space })),
  );
  const found = systems.flatMap(({ system, space }) => {
    // The interface numbers its bodies; the profile's normal form may write more round that number.
    const numbers = held.value.identifiers
      .filter((one) => one.space === space)
      .flatMap(({ value }) => (value.match(/\d+/g)?.length === 1 ? [Number(value.match(/\d+/)?.[0])] : []));
    return numbers.length === 0
      ? []
      : [{ client: system.client, numbers: [...new Set(numbers)].sort((a, b) => a - b), system }];
  });
  const [one] = found;
  return one !== undefined && found.every(({ client }) => client === one.client) ? one : null;
}

/** An identifier that a legislative system issues to a person or an office, as the registry holds it: the number its
 *  records name them by, written in the normal form of the scheme's profile; `null` where no form of it takes that
 *  number. */
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export function identifierOf(
  state: State,
  { schemes }: LegislativeSystem,
  kind: "person" | "office",
  number: number,
): { readonly space: string; readonly value: string } | null {
  const scheme = schemes.find(({ entityKinds }) => entityKinds.includes(kind));
  if (scheme === undefined) return null;
  type Form = {
    readonly form: string;
    readonly pattern: { readonly re: string; readonly flags?: string };
    readonly normal: readonly (string | object)[];
  };
  const spaces = state.given.view().spaces as
    | Readonly<Record<string, { readonly forms?: readonly Form[] }>>
    | undefined;
  for (const { form, pattern, normal } of spaces?.[scheme.space]?.forms ?? []) {
    if (scheme.form !== null && form !== scheme.form) continue;
    const fits = new RegExp(pattern.re, pattern.flags);
    // The form may write more round the number, and noughts before it.
    for (let digits = String(number).length; digits <= 9; digits += 1) {
      const written = String(number).padStart(digits, "0");
      const value = normal.map((part) => (typeof part === "string" ? part : written)).join("");
      if (fits.test(value)) return { space: scheme.space, value };
    }
  }
  return null;
}

const dayAfter = (day: string): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/** The lists a body's reading begins at: its meetings and its matters of the days followed, and its seats. */
// canon:v4vvtc — What is followed, and how each is read
export const bodyLists = ({ client, numbers }: BodySystem, period: C.FollowPeriod): readonly string[] =>
  numbers.flatMap((number) => {
    const list = (endpoint: string, body: string, day: string | null, order: string): string => {
      const { from, until } = period;
      const within = day === null ? [] : [`${day} ge datetime'${from}'`];
      if (day !== null && until !== null && isCalendarDate(until))
        within.push(`${day} lt datetime'${dayAfter(until)}'`);
      const filter = [`${body} eq ${number}`, ...within].join(" and ").replaceAll(" ", "%20").replaceAll("'", "%27");
      return `https://webapi.legistar.com/v1/${client}/${endpoint}?$filter=${filter}&$orderby=${order}`;
    };
    return [
      list("events", "EventBodyId", "EventDate", "EventId"),
      list("matters", "MatterBodyId", "MatterIntroDate", "MatterId"),
      list("officerecords", "OfficeRecordBodyId", null, "OfficeRecordId"),
    ];
  });

/** A list's address without the page it begins at, so that each page of a list counts as the list. */
const listOf = (address: string): string =>
  address.replace(/([?&])(?:\$|%24)skip=\d+(&|$)/i, (_, before, after) => (after === "" ? "" : before));

// ---- the addresses ----

/** The addresses that what is followed is read at, or that a body isn't read here. The one place that names them. */
export function addressesOf(state: State, reads: C.Followed["reads"]): readonly string[] | C.BodyUnread {
  switch (reads.of) {
    case "body": {
      const system = systemOf(state, reads.body);
      return system === null ? "body_unread" : bodyLists(system, reads.period);
    }
    case "policy_portal":
      return reads.listings;
    default:
      return [reads.address];
  }
}

const allClosed = (state: State, addresses: readonly string[]): boolean =>
  addresses.length > 0 && addresses.every((address) => addressClosed(state.given.acts, address));

export const covers: typeof C.covers = (handle, subject) => {
  const state = State.of(handle);
  const addresses = addressesOf(state, subject);
  if (typeof addresses === "string") return refuse(addresses);
  const fence = fenceOf(state.given.fetching);
  for (const address of addresses) {
    const read = readPublicAddress(address);
    if (!read.ok) return refuse(read.code);
    if (!fence(read.value)) return refuse("own_host");
  }
  const [first, ...others] = addresses;
  // A portal of no listing page names nothing that is fetched.
  if (first === undefined) return refuse("address_malformed");
  return accept({ addresses: [first, ...others], closed: allClosed(state, addresses) });
};

/** Why nothing followed can be read by its addresses as they stand: a body unread, or every address closed. */
export function unreadable(state: State, one: C.Followed): "body_unread" | "address_closed" | null {
  const addresses = addressesOf(state, one.reads);
  if (typeof addresses === "string") return addresses;
  return allClosed(state, addresses) ? "address_closed" : null;
}

/** The host of an address, as `addressKey` writes it. */
const hostOf = (address: string): string => /^[a-z]+:\/\/([^/?#:]+)/.exec(addressKey(address))?.[1] ?? "";

/** Whether an address is one of those a body's lists gave, of the same client. */
function isRecordOf(state: State, one: C.Followed, begins: readonly string[], address: string): boolean {
  const asked = readLegistarAddress(address);
  const first = readLegistarAddress(begins[0] ?? null);
  if (!asked.ok || !first.ok || asked.client !== first.client) return false;
  const form = addressKey(listOf(address));
  return (
    state.rows(sql`SELECT n FROM ${ADDRESS} WHERE followed = ${one.followed} AND form = ${form} AND role = 'record'`)
      .length > 0
  );
}

/** Whether something followed covers an address, asked for itself or reached by a redirect. A closed one it never does. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function coversAddress(
  state: State,
  one: C.Followed,
  address: string,
  reached: "asked" | "by_redirect",
): boolean {
  if (addressClosed(state.given.acts, address)) return false;
  const begins = addressesOf(state, one.reads);
  if (typeof begins === "string") return false;
  if (reached === "by_redirect")
    return one.reads.of === "policy" || begins.some((begin) => hostOf(begin) === hostOf(address));
  const isList = one.reads.of === "body";
  const form = addressKey(isList ? listOf(address) : address);
  return begins.some((begin) => addressKey(begin) === form) || (isList && isRecordOf(state, one, begins, address));
}

/** The one of several addresses that a body's list, or any other address followed, is kept under in `address`. */
export const formOf = (one: C.Followed, address: string): string =>
  addressKey(one.reads.of === "body" ? listOf(address) : address);

/** Tells whether an address, in the form it is compared in, is one of the policies that a portal lists: one that lies
 *  under a prefix it names, and is none of its own pages. */
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export function isPolicyOf({
  listings,
  under,
}: Extract<C.FollowSubject, { of: "policy_portal" }>): (form: string) => boolean {
  const pages = new Set(listings.map(addressKey));
  const prefixes = under.map(addressKey);
  return (form) => !pages.has(form) && prefixes.some((prefix) => form.startsWith(prefix));
}

/** The things followed that name an address now. */
export function followingAddress(state: State, address: string): readonly Id<string>[] {
  return state
    .rows(sql`SELECT DISTINCT followed FROM ${ADDRESS} WHERE form = ${addressKey(address)} AND role = 'named'`)
    .map((row) => String(row.followed) as Id<string>);
}
