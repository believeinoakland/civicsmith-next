// Local facts: the profiles' holidays, office hours and zones, which members confirm, correct or dispute on this copy.
// Each fact is named by one path; its status and the value that governs here are read from the members' acts and the
// active profiles on every read, and a confirmation lapses at its horizon on the profile's local day.
import {
  type CalendarFact,
  evaluateRule,
  type FactOf,
  type FactStatus,
  isCalendarDate,
  type Jurisdiction,
  localDay,
} from "@civicsmith/found-civil-time";
import { canonicalJson, type Instant, instantAt, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { LocalFact, LocalFactAct, LocalFactPath } from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { parseActOnLocalFact, parseLocalFact } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { asJson, isObject, json, memberReason, text } from "./shapes.ts";
import { type CalendarState, runIn } from "./state.ts";
import { FACT_ACT } from "./tables.ts";

type Loose = { readonly [key: string]: unknown };

/** A fact's parts, as its path names them. */
export type FactParts =
  | { readonly profile: string; readonly fact: "time_zone"; readonly office: Office | null }
  | {
      readonly profile: string;
      readonly fact: "holidays";
      readonly year: number;
      readonly list: string | null;
      readonly offices: readonly (string | { readonly venue: string })[] | null;
    }
  | { readonly profile: string; readonly fact: "hours"; readonly office: Office };

/** An office as the profiles name one: a counterparty by role and body, or a kind's venue. */
type Office = { readonly role: string; readonly body: string } | { readonly venue: string };

/** How long a confirmation lasts: a holiday year's until that year ends; an office's hours and a zone 183 days. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:1v432c — A holiday year's confirmation lasts to the year's end and is due from 1 November before; hours and zone lapse after 183 days
const LAPSE_DAYS = 183;

/** The month and day of the year before from which a coming year's holidays are due for confirmation. */
// canon:1v432c — A holiday year's confirmation lasts to the year's end and is due from 1 November before; hours and zone lapse after 183 days
const COMING_YEAR_DUE_FROM = "11-01";

const PROFILE = /^[a-z0-9][a-z0-9-]*$/;
const LIST = /^[a-z][a-z0-9_]*$/;
const enc = encodeURIComponent;
const dec = (s: string): string | null => {
  try {
    return decodeURIComponent(s);
  } catch {
    return null;
  }
};
const named = (s: unknown): s is string => typeof s === "string" && s.trim() !== "" && s === s.trim();

const officeSegment = (office: Office): string =>
  "venue" in office ? `venue=${enc(office.venue)}` : `role=${enc(office.role)},body=${enc(office.body)}`;

function parseOfficeSegment(segment: string): Office | null {
  const pair = /^role=([^,]+),body=([^,]+)$/.exec(segment);
  if (pair !== null) {
    const role = dec(pair[1] ?? "");
    const body = dec(pair[2] ?? "");
    return named(role) && named(body) ? { role, body } : null;
  }
  const venue = /^venue=([^,]+)$/.exec(segment);
  const kind = venue === null ? null : dec(venue[1] ?? "");
  return named(kind) ? { venue: kind } : null;
}

const officeToken = (o: string | { readonly venue: string }): string =>
  typeof o === "string" ? `role=${enc(o)}` : `venue=${enc(o.venue)}`;

/** The token of a holiday entry's offices: "" for every office, else each office sorted and joined by commas. */
function officesToken(offices: unknown): string | null {
  if (offices === undefined || offices === null) return "";
  if (!Array.isArray(offices) || offices.length === 0) return null;
  const tokens: string[] = [];
  for (const o of offices) {
    if (named(o)) tokens.push(officeToken(o));
    else if (isObject(o) && Object.keys(o).length === 1 && named(o.venue)) tokens.push(officeToken({ venue: o.venue }));
    else return null;
  }
  return [...new Set(tokens)].sort().join(",");
}

/** The one path of a fact: `<profile>/time_zone`, `<profile>/time_zone/<office>`, `<profile>/hours/<office>`, or
 *  `<profile>/holidays/<year>`, with `/list=<name>` for a named closure list and `/<offices>` for an entry naming
 *  offices. Every name is percent-encoded, so no name forges a separator. */
// canon:68nb65 — Local fact
export function pathOf(parts: FactParts): LocalFactPath {
  if (parts.fact === "time_zone")
    return `${parts.profile}/time_zone${parts.office === null ? "" : `/${officeSegment(parts.office)}`}` as LocalFactPath;
  if (parts.fact === "hours") return `${parts.profile}/hours/${officeSegment(parts.office)}` as LocalFactPath;
  const offices = officesToken(parts.offices);
  return `${parts.profile}/holidays/${parts.year}${parts.list === null ? "" : `/list=${parts.list}`}${offices ? `/${offices}` : ""}` as LocalFactPath;
}

/** The parts a path names, or `null` where it is not a path `pathOf` writes. */
export function partsOf(path: string): FactParts | null {
  if (path.length === 0 || path.length > 1000) return null;
  const [profile, fact, ...rest] = path.split("/");
  if (profile === undefined || !PROFILE.test(profile)) return null;
  let parts: FactParts | null = null;
  if (fact === "time_zone" && rest.length <= 1) {
    const office = rest[0] === undefined ? null : parseOfficeSegment(rest[0]);
    if (rest[0] !== undefined && office === null) return null;
    parts = { profile, fact, office };
  } else if (fact === "hours" && rest.length === 1) {
    const office = parseOfficeSegment(rest[0] ?? "");
    if (office === null) return null;
    parts = { profile, fact, office };
  } else if (fact === "holidays" && rest.length >= 1 && rest.length <= 3) {
    const [year, ...more] = rest;
    if (year === undefined || !/^\d{4}$/.test(year)) return null;
    let list: string | null = null;
    if (more[0]?.startsWith("list=")) {
      list = more.shift()?.slice(5) ?? null;
      if (list === null || !LIST.test(list)) return null;
    }
    if (more.length > 1) return null;
    let offices: (string | { venue: string })[] | null = null;
    if (more[0] !== undefined) {
      offices = [];
      for (const token of more[0].split(",")) {
        const m = /^(role|venue)=(.+)$/.exec(token);
        const v = m === null ? null : dec(m[2] ?? "");
        if (m === null || !named(v)) return null;
        offices.push(m[1] === "role" ? v : { venue: v });
      }
    }
    parts = { profile, fact, year: Number(year), list, offices };
  }
  return parts !== null && pathOf(parts) === path ? parts : null;
}

/** Whether a fact of the combined view was given by the profile. */
export function givenBy(fact: Loose, profile: string): boolean {
  if (fact.profile === profile) return true;
  return Array.isArray(fact.bases) && fact.bases.some((b) => isObject(b) && b.profile === profile);
}

/** The object holding an office's own facts in the view: a counterparty, or a kind's venue. */
function officeIn(view: Loose, office: Office): Loose | null {
  if ("venue" in office) {
    const kinds = Array.isArray(view.action_kinds) ? view.action_kinds : [];
    const kind = kinds.find((k) => isObject(k) && k.kind === office.venue);
    return isObject(kind) && isObject(kind.venue) ? kind.venue : null;
  }
  const parties = Array.isArray(view.counterparties) ? view.counterparties : [];
  const party = parties.find((c) => isObject(c) && c.role === office.role && c.body === office.body);
  return isObject(party) ? party : null;
}

/** The fact a path names in the view, as `{value, entry}`, or `null` where the active profiles hold none. */
export function factIn(view: Loose, parts: FactParts): { readonly value: JsonValue; readonly entry: Loose } | null {
  if (parts.fact === "time_zone") {
    const holder = parts.office === null ? view : officeIn(view, parts.office);
    const zone = holder === null ? null : holder.time_zone;
    return isObject(zone) && typeof zone.value === "string" && givenBy(zone, parts.profile)
      ? { value: zone.value, entry: zone }
      : null;
  }
  if (parts.fact === "hours") {
    const holder = officeIn(view, parts.office);
    const hours = holder === null ? null : holder.hours;
    return isObject(hours) && givenBy(hours, parts.profile)
      ? { value: { weekly: (asJson(hours.weekly) ?? null) as JsonValue }, entry: hours }
      : null;
  }
  const holidays = Array.isArray(view.holidays) ? view.holidays : [];
  const token = officesToken(parts.offices);
  const entry = holidays.find(
    (h) =>
      isObject(h) &&
      Number(h.year) === parts.year &&
      (typeof h.list === "string" ? h.list : null) === parts.list &&
      officesToken(h.offices) === token &&
      givenBy(h, parts.profile),
  );
  if (!isObject(entry)) return null;
  const days = (Array.isArray(entry.days) ? entry.days : [])
    .filter(isObject)
    .map((d) => ({ date: String(d.date), name: String(d.name ?? "") }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return { value: days, entry };
}

/** The path of a holiday entry of the view, as the profile that first gave it names it. */
export function entryPath(entry: JsonValue): LocalFactPath | null {
  if (!isObject(entry) || typeof entry.profile !== "string" || typeof entry.year !== "number") return null;
  const offices = entry.offices === undefined ? null : (entry.offices as (string | { venue: string })[]);
  const list = typeof entry.list === "string" ? entry.list : null;
  const parts: FactParts = { profile: entry.profile, fact: "holidays", year: entry.year, list, offices };
  return partsOf(pathOf(parts)) === null ? null : pathOf(parts);
}

/** The members' acts on a path, in the order made. */
function actsOn(state: CalendarState, path: string): readonly LocalFactAct[] {
  return state
    .rows(sql`SELECT act, value, how, author, made_at FROM ${FACT_ACT} WHERE path = ${path} ORDER BY seq`)
    .map((row) => ({
      act: text(row.act) as LocalFactAct["act"],
      value: json<JsonValue>(row.value),
      how: text(row.how),
      by: text(row.author) as Actor,
      at: text(row.made_at) as Instant,
    }));
}

/** The view with a fact's corrected value in place of the profiles', or as it is where they hold no such fact. */
function corrected(view: Loose, parts: FactParts, value: JsonValue): Loose {
  if (parts.fact === "holidays" || factIn(view, parts) === null) return view;
  const given = parts.fact === "hours" && isObject(value) ? { weekly: value.weekly } : { value };
  const put = (holder: Loose): Loose => ({ ...holder, [parts.fact]: { ...(holder[parts.fact] as Loose), ...given } });
  if (parts.office === null) return put(view);
  const holder = officeIn(view, parts.office);
  const list = (held: unknown): readonly unknown[] => (Array.isArray(held) ? held : []);
  if (!("venue" in parts.office))
    return {
      ...view,
      counterparties: list(view.counterparties).map((one) => (one === holder ? put(one as Loose) : one)),
    };
  const at = (one: unknown) => (isObject(one) && one.venue === holder ? { ...one, venue: put(holder as Loose) } : one);
  return { ...view, action_kinds: list(view.action_kinds).map(at) };
}

/** The jurisdiction every count here is made on: as the active profiles give it, with each zone and each office's
 *  hours as members last corrected them. A year's holidays are corrected by `factReader`, which the engine asks. */
// canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
// canon:cgwq62 — A profile's holidays, office hours, weekend and zone are researched facts
export function jurisdictionGoverned(state: CalendarState): Jurisdiction {
  const given = state.jurisdiction();
  const view = state
    .rows(
      sql`SELECT path, value FROM ${FACT_ACT} WHERE seq IN (SELECT max(seq) FROM ${FACT_ACT} WHERE act = ${"correct"} GROUP BY path) ORDER BY seq`,
    )
    .reduce(
      (held: Loose, row) => {
        const parts = partsOf(text(row.path));
        return parts === null ? held : corrected(held, parts, json<JsonValue>(row.value));
      },
      given.view as unknown as Loose,
    );
  return { ...given, view: view as unknown as Jurisdiction["view"] };
}

const LONGEST = 366 * 50;
/** Every day from one to another, both among them. */
function daysFrom(from: string, to: string): readonly string[] {
  const days: string[] = [];
  for (
    let at = Date.parse(`${from}T00:00:00Z`);
    at <= Date.parse(`${to}T00:00:00Z`) && days.length < LONGEST;
    at += 86_400_000
  )
    days.push(new Date(at).toISOString().slice(0, 10));
  return days;
}
/** The days on which what a member corrected last says otherwise than the profile: of a year's holidays, each day that
 *  one of the two holds and the other doesn't; of a zone or an office's hours, every day. */
export function correctedDaysOf(state: CalendarState, profile: string, from: string, to: string): readonly string[] {
  const view = state.jurisdiction().view as unknown as Loose;
  const dates = (value: JsonValue | undefined): readonly string[] =>
    (Array.isArray(value) ? value : []).filter(isObject).map((one) => String(one.date));
  const rows = state.rows(
    sql`SELECT path, value FROM ${FACT_ACT} WHERE seq IN (SELECT max(seq) FROM ${FACT_ACT} WHERE act = ${"correct"} GROUP BY path) ORDER BY seq`,
  );
  const days = rows.flatMap((row): readonly string[] => {
    const parts = partsOf(text(row.path));
    if (parts === null || parts.profile !== profile) return [];
    const [now, held] = [json<JsonValue>(row.value), factIn(view, parts)?.value];
    if (held !== undefined && canonicalJson(now) === canonicalJson(held)) return [];
    if (parts.fact !== "holidays") return daysFrom(from, to);
    const [ours, theirs] = [dates(now), dates(held)];
    return [...ours.filter((one) => !theirs.includes(one)), ...theirs.filter((one) => !ours.includes(one))];
  });
  return [...new Set(days)].filter((day) => day >= from && day <= to).sort();
}

/** The zone that governs on this copy, or `null` where the profiles hold none. */
// canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
export function zoneGoverned(state: CalendarState): string | null {
  const zone = (jurisdictionGoverned(state).view as unknown as Loose).time_zone;
  return isObject(zone) && typeof zone.value === "string" ? zone.value : null;
}

/** The local day a number of calendar days after the day, counted by `found/civil-time`, or `null` where it cannot. */
// canon:wp5k15 — One engine does every day computation
function daysAfter(state: CalendarState, day: string, zone: string, amount: number): string | null {
  const counted = evaluateRule({
    rule: { units: "days", amount, count: "calendar", direction: "forward" },
    anchor: { value: day, precision: "day", zone },
    jurisdiction: jurisdictionGoverned(state),
    level: "unknown",
  });
  return "due" in counted && "value" in counted.due ? counted.due.value : null;
}

/** The local day of an instant in the zone, or `null` where the zone is not one the engine knows. */
const dayIn = (instant: string, zone: string | null): string | null => {
  if (zone === null) return null;
  const day = localDay(instant.replace(/\.\d+Z$/, "Z"), zone);
  return typeof day === "string" ? day : null;
};

/** The local day now, or `null` where the zone that governs is not one the engine knows. */
export const localToday = (state: CalendarState): string | null =>
  dayIn(instantAt(state.nowMs(), "second"), zoneGoverned(state));

/** Whether a year's holidays are due for confirmation on the local day: from 1 November of the year before. */
// canon:1v432c — A holiday year's confirmation lasts to the year's end and is due from 1 November before; hours and zone lapse after 183 days
export const yearDueOn = (year: number, today: string): boolean => today >= `${year - 1}-${COMING_YEAR_DUE_FROM}`;

/** A fact's status, the value governing here, the acts and the day its confirmation lapses: absent where the active
 *  profiles hold none; disputed, corrected or confirmed by the latest act; unconfirmed with no act, where the value
 *  confirmed no longer governs, or where the confirmation lapsed on the profile's local day. */
// canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
// canon:rhp9m3 — Confirmation, of a local fact
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:1v432c — A holiday year's confirmation lasts to the year's end and is due from 1 November before; hours and zone lapse after 183 days
export function localFactOf(state: CalendarState, path: LocalFactPath, parts: FactParts): LocalFact {
  const view = state.jurisdiction().view as unknown as Loose;
  const held = factIn(view, parts);
  const acts = actsOn(state, path);
  const correction = [...acts].reverse().find((act) => act.act === "correct");
  const governing = correction?.value ?? held?.value ?? null;
  const out = (status: FactStatus, lapses: string | null = null): LocalFact => ({
    path,
    status,
    governing,
    acts,
    lapses,
  });
  if (held === null) return out("absent");
  const latest = acts[acts.length - 1];
  if (latest === undefined) return out("unconfirmed");
  if (latest.act === "dispute") return out("disputed");
  if (latest.act === "correct") return out("corrected");
  if (canonicalJson(latest.value) !== canonicalJson(governing)) return out("unconfirmed");
  const zone = zoneGoverned(state);
  const today = dayIn(instantAt(state.nowMs(), "second"), zone);
  const confirmed = dayIn(latest.at, zone);
  if (zone === null || today === null || confirmed === null) return out("unconfirmed");
  const lapses = parts.fact === "holidays" ? `${parts.year + 1}-01-01` : daysAfter(state, confirmed, zone, LAPSE_DAYS);
  return lapses === null || today >= lapses ? out("unconfirmed") : out("confirmed", lapses);
}

/** The calendar reader `found/civil-time` counts with: each holiday entry's status on this copy, and the correction
 *  that governs it, read from the members' acts; every entry read is told to `seen` when given. */
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
export function factReader(state: CalendarState, seen: ((path: LocalFactPath) => void) | null = null): FactOf {
  return (entry) => {
    const path = entryPath(entry);
    if (path === null) return null;
    const parts = partsOf(path);
    if (parts === null) return null;
    seen?.(path);
    const fact = localFactOf(state, path, parts);
    const correction = [...fact.acts].reverse().find((act) => act.act === "correct");
    const read: CalendarFact = { status: fact.status };
    return correction === undefined || fact.status === "absent"
      ? read
      : { ...read, corrected: true, value: correction.value, by: correction.by, at: correction.at };
  };
}

/** Whether a corrected value is of the fact's form: a zone the engine knows, the year's days, or the weekly hours. */
function valueOk(parts: FactParts, value: JsonValue): boolean {
  if (parts.fact === "time_zone")
    return typeof value === "string" && typeof localDay("2026-01-01T00:00:00Z", value) === "string";
  if (parts.fact === "holidays")
    return (
      Array.isArray(value) &&
      value.every(
        (d) =>
          isObject(d) &&
          Object.keys(d).every((k) => k === "date" || k === "name") &&
          isCalendarDate(d.date) &&
          String(d.date).startsWith(String(parts.year)) &&
          typeof d.name === "string",
      )
    );
  if (!isObject(value) || Object.keys(value).join() !== "weekly" || !Array.isArray(value.weekly)) return false;
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  return value.weekly.every(
    (w) =>
      isObject(w) &&
      ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].includes(String(w.day)) &&
      time.test(String(w.open)) &&
      time.test(String(w.close)) &&
      String(w.open) < String(w.close),
  );
}

/** Records a member's confirmation, correction or dispute of a local fact: a confirmation or a dispute is about the
 *  value that governs now; a correction gives the value that governs on this copy. */
// canon:c5aw5h — Each member's confirmation, correction or dispute of a local fact is recorded, and only a member confirms
// canon:cgwq62 — A profile's holidays, office hours, weekend and zone are researched facts
export async function actOnLocalFactRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    LocalFact,
    "arguments_malformed" | "not_a_member" | "fact_unknown" | "fact_value_refused" | "text_malformed",
    OffendingItems
  >
> {
  const args = parseActOnLocalFact(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const { act } = args.value;
  if (act !== "confirm" && act !== "correct" && act !== "dispute") return refuse("arguments_malformed");
  const path = args.value.path;
  const parts = partsOf(path);
  if (parts === null) return refuse("fact_unknown");
  const before = localFactOf(state, path as LocalFactPath, parts);
  if (before.status === "absent") return refuse("fact_unknown");
  const value = asJson(args.value.value);
  if (value === undefined) return refuse("arguments_malformed");
  if (act === "correct" && !valueOk(parts, value)) return refuse("fact_value_refused");
  // How the member checked is the reason of the act.
  const how = memberReason(args.value.how, 500);
  if (how === null) return refuse("text_malformed");
  const kept = act === "correct" ? value : act === "confirm" ? before.governing : null;
  const done = inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${FACT_ACT} (path, act, value, how, author, made_at) VALUES (${path}, ${act}, ${canonicalJson(kept)}, ${how}, ${ctx.caller}, ${state.now()})`,
    );
    return accept(true);
  });
  return done.ok ? accept(localFactOf(state, path as LocalFactPath, parts)) : done;
}

export async function localFactRun(
  state: CalendarState,
  _ctx: CallContext,
  given: unknown,
): Promise<Outcome<LocalFact, "arguments_malformed" | "fact_unknown", OffendingItems>> {
  const args = parseLocalFact(given);
  if (!args.ok) return args;
  const parts = partsOf(args.value.path);
  if (parts === null) return refuse("fact_unknown");
  const fact = localFactOf(state, args.value.path as LocalFactPath, parts);
  return fact.status === "absent" ? refuse("fact_unknown") : accept(fact);
}
