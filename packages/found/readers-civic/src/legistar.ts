// A Legistar Web API capture read into its own rows. The capture is the publishing system's own structured record:
// each row carries the system's identifiers at both ends, and every fact is read from its endpoint's closed list of
// fields, as the source states it. No date, holder, seat or vote is inferred, completed or corrected, and a row's
// absence is never read as a seat's or a meeting's absence.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import { type AddressGiven, type JsonValue, type Locality, localityReader } from "@civicsmith/found-jurisdictions";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  BodyName,
  LegistarAddress,
  LegistarAddressCode,
  LegistarCapture,
  LegistarCaptureCode,
  LegistarCaptureRefusal,
  LegistarEndpoint,
  LegistarJoined,
  LegistarPage,
  LegistarReading,
  LegistarRow,
  LegistarRowKind,
  MeetingMarker,
} from "../contract.ts";
import { canonical, compile, hits, isObj, type Obj, overLimit, utf8Length, vocabulary } from "./shared.ts";

// The decoder every runtime this foundation runs in provides; declared because a foundation compiles with no
// runtime's types.
declare const TextDecoder: new (label: string) => { decode(bytes: Uint8Array): string };

export const PAGE_SIZE = 1000 as const;
export const MAX_ROWS: number = readBounds.json.rows.standard;
const MAX_BYTES: number = readBounds.json.bytes.standard;

export const ENDPOINTS: Readonly<Record<LegistarEndpoint, { readonly id: string; readonly kind: LegistarRowKind }>> =
  Object.freeze({
    bodies: Object.freeze({ id: "BodyId", kind: "body" as const }),
    persons: Object.freeze({ id: "PersonId", kind: "person" as const }),
    officerecords: Object.freeze({ id: "OfficeRecordId", kind: "seat" as const }),
    events: Object.freeze({ id: "EventId", kind: "event" as const }),
    eventitems: Object.freeze({ id: "EventItemId", kind: "event_item" as const }),
    votes: Object.freeze({ id: "VoteId", kind: "vote" as const }),
    matters: Object.freeze({ id: "MatterId", kind: "matter" as const }),
  });
const isEndpoint = (s: string): s is LegistarEndpoint => Object.hasOwn(ENDPOINTS, s);

// The contact fields the API carries, named so a test can hold each one; any other field naming an e-mail, phone,
// fax, street or web address is refused by its name. Neither decides what is read (each endpoint's closed list does):
// they are the second guard, so a field added to a list by mistake is still dropped.
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
export const CONTACT_FIELDS: readonly string[] = Object.freeze([
  "PersonEmail",
  "PersonEmail2",
  "PersonPhone",
  "PersonPhone2",
  "PersonFax",
  "PersonAddress1",
  "PersonAddress2",
  "PersonCity1",
  "PersonCity2",
  "PersonState1",
  "PersonState2",
  "PersonZip1",
  "PersonZip2",
  "PersonWWW",
  "OfficeRecordEmail",
]);
const CONTACT_NAME = /e-?mail|phone|fax|address|street|city\d|state\d|zip|www|website/i;
export function isContactField(name: string): boolean {
  return CONTACT_FIELDS.includes(name) || CONTACT_NAME.test(String(name));
}

// ---- where a person's address is ----

/** Reads where each address of a person stands, by the jurisdiction. The source gives a person two addresses and does
 *  not say whether either is their home, so each is taken for one: nothing of the street leaves here. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
function localitiesBy(jurisdiction: Jurisdiction): (person: Obj) => readonly Locality[] {
  let where: ((address: AddressGiven) => Locality) | null = null;
  const said = (v: unknown): string | null =>
    typeof v === "string" || typeof v === "number" ? String(v).trim() || null : null;
  return (o) =>
    ["1", "2"].flatMap((n) => {
      const [street = null, town = null, region = null, postalCode = null] = [
        o[`PersonAddress${n}`],
        o[`PersonCity${n}`],
        o[`PersonState${n}`],
        o[`PersonZip${n}`],
      ].map(said);
      if (!street && !town && !postalCode) return [];
      where ??= localityReader(jurisdiction.view);
      const read = where({ street, town, region, postalCode });
      return read.town === null && read.postalCode === null ? [] : [read];
    });
}

// ---- the address ----

const ADDRESS = /^(?:https?:\/\/)?webapi\.legistar\.com\/v1\/([^/?#]+)\/([^?#]*?)\/?(?:\?([^#]*))?(?:#.*)?$/i;
type AddressRefusal = { readonly ok: false; readonly code: LegistarAddressCode };

export function readAddress(locator: unknown): LegistarAddress | AddressRefusal {
  const no = (code: LegistarAddressCode): AddressRefusal => ({ ok: false, code });
  if (typeof locator !== "string" || !locator) return no("no_address");
  const m = ADDRESS.exec(locator.trim());
  if (!m) return no("not_legistar_address");
  const segs = (m[2] ?? "").split("/").filter(Boolean);
  const last = segs[segs.length - 1];
  if (last === undefined) return no("no_endpoint");
  let record: number | null = null;
  let name = last.toLowerCase();
  if (/^\d+$/.test(last)) {
    const before = segs[segs.length - 2];
    if (before === undefined) return no("record_without_endpoint");
    record = Number(last);
    name = before.toLowerCase();
  }
  if (!isEndpoint(name)) return no("endpoint_unread");
  let client = m[1] ?? "";
  try {
    client = decodeURIComponent(client);
  } catch {
    // A client whose escapes do not decode is held as written.
  }
  return { ok: true, client, endpoint: name, record, query: m[3] ?? null };
}

// One query parameter's value as written, its name compared after decoding (`%24skip` is `$skip`).
function queryParam(query: string | null, name: string): string | null {
  if (!query) return null;
  for (const part of query.split("&")) {
    const i = part.indexOf("=");
    const k = i < 0 ? part : part.slice(0, i);
    let dk = k;
    try {
      dk = decodeURIComponent(k.replace(/\+/g, " "));
    } catch {
      dk = k;
    }
    if (dk.toLowerCase() === name) return i < 0 ? "" : part.slice(i + 1);
  }
  return null;
}

// ---- the bytes ----

type Captured = LegistarAddress & { readonly objects: readonly Obj[] };

// A capture read into its endpoint and its objects, or the refusal: the address must name an endpoint read here, and
// the bytes must parse as a JSON array of objects each carrying that endpoint's id field, or, at a one-record address,
// as one such object.
function capture(c: LegistarCapture): Captured | LegistarCaptureRefusal {
  const addr = readAddress(c?.locator);
  if (!addr.ok) return addr;
  const raw = c?.text;
  let text: string;
  if (typeof raw === "string") {
    const size = utf8Length(raw);
    if (size > MAX_BYTES) return overLimit("limit.json.bytes", MAX_BYTES, size);
    text = raw;
  } else if (raw instanceof Uint8Array) {
    if (raw.byteLength > MAX_BYTES) return overLimit("limit.json.bytes", MAX_BYTES, raw.byteLength);
    text = new TextDecoder("utf-8").decode(raw);
  } else return { ok: false, code: "no_text" };
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, code: "not_json" };
  }
  const { id } = ENDPOINTS[addr.endpoint];
  let objects: readonly unknown[];
  if (Array.isArray(json)) objects = json;
  else if (addr.record !== null && isObj(json)) objects = [json];
  else return { ok: false, code: addr.record !== null ? "not_object" : "not_array" };
  if (objects.length > MAX_ROWS) return overLimit("limit.json.rows", MAX_ROWS, objects.length);
  for (let i = 0; i < objects.length; i++) {
    const o = objects[i];
    if (!isObj(o)) return { ok: false, code: "entry_not_object", entry: i };
    if (!Number.isInteger(o[id])) return { ok: false, code: "entry_without_id", entry: i };
  }
  // At a one-record address every entry is that record: an entry with another id is refused, never read as a row.
  if (addr.record !== null) {
    const other = objects.findIndex((o) => (o as Obj)[id] !== addr.record);
    if (other >= 0) return { ok: false, code: "record_mismatch" satisfies LegistarCaptureCode, entry: other };
  }
  return { ...addr, objects: objects as readonly Obj[] };
}

export function detect(c: LegistarCapture) {
  const r = capture(c);
  if ("objects" in r)
    return {
      match: true as const,
      confidence: "certain" as const,
      client: r.client,
      endpoint: r.endpoint,
      rows: r.objects.length,
    };
  return { match: false as const, ...r };
}

// ---- the jurisdiction's words ----

const MARKERS: readonly MeetingMarker[] = ["cancelled", "special", "concurrent"];

// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export function readBodyName(name: unknown, jurisdiction: Jurisdiction): BodyName {
  const words = typeof name === "string" ? name : "";
  const found = new Set<MeetingMarker>();
  let base = words;
  for (const e of vocabulary(jurisdiction, "meeting_markers")) {
    const marker = MARKERS.find((m) => m === e.marker);
    const re = marker ? compile(e.pattern, null, "g") : null;
    if (!marker || !re || !hits(re, words)) continue;
    found.add(marker);
    base = base.replace(re, " ");
  }
  base = base
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\s*[-–—,:;]+$/u, "")
    .replace(/^[-–—,:;]+\s*/u, "")
    .trim();
  let organization: string | null = null;
  for (const e of vocabulary(jurisdiction, "body_variants")) {
    // `organisation` is the profile's own key, as `found/jurisdictions` spells it.
    if (typeof e.organisation !== "string" || !e.organisation) continue;
    const re = compile(e.pattern);
    if (re && hits(re, words)) {
      organization = e.organisation;
      break;
    }
  }
  return {
    base: found.size ? base : words.replace(/\s+/g, " ").trim(),
    markers: MARKERS.filter((m) => found.has(m)),
    status: found.has("cancelled") ? "cancelled" : null,
    meetingKind: found.has("special") ? "special" : found.has("concurrent") ? "concurrent" : null,
    organization,
  };
}

// ---- each endpoint's closed list of fields ----

// A field's value as given, read as JSON; a value that is no JSON (absent) is null.
const given = (v: unknown): JsonValue => (v === undefined ? null : (v as JsonValue));
const DAY = /^(\d{4}-\d{2}-\d{2})(?:T00:00:00(?:\.0+)?)?$/;
// A date as the source gives it: its day when it is a midnight timestamp, else the value as written; never shifted to
// a zone.
export function dayOf(v: unknown): JsonValue {
  if (typeof v !== "string") return given(v);
  const m = DAY.exec(v.trim());
  return m?.[1] ?? v;
}
const STAMP = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]00:?00)?$/;
// A `…UTC` field as the UTC instant its name says it is, though its value carries no `Z`.
export function utcOf(v: unknown): JsonValue {
  if (typeof v !== "string" || !v.trim()) return null;
  const m = STAMP.exec(v.trim());
  return m ? `${m[1]}Z` : v;
}
const flag = (v: unknown): JsonValue => (v === 1 || v === true ? true : v === 0 || v === false ? false : given(v));

interface Read {
  readonly ids: Record<string, JsonValue>;
  readonly label: JsonValue;
  readonly facts: Record<string, JsonValue>;
  readonly extra?: Partial<Pick<LegistarRow, "markers" | "endPlanned" | "endPlannedWhy" | "upperBound" | "localities">>;
}

const READERS: Readonly<Record<LegistarEndpoint, (o: Obj, j: Jurisdiction, day: string | null) => Read>> = {
  bodies(o, j) {
    const n = readBodyName(o.BodyName, j);
    return {
      ids: { BodyId: given(o.BodyId) },
      label: given(o.BodyName),
      facts: {
        BodyId: given(o.BodyId),
        name: given(o.BodyName),
        type: given(o.BodyTypeName),
        base: n.base,
        status: n.status,
        meeting_kind: n.meetingKind,
        organization: n.organization,
      },
      extra: { markers: n.markers },
    };
  },
  persons(o) {
    const name = given(o.PersonFullName);
    return {
      ids: { PersonId: given(o.PersonId) },
      label: name,
      facts: {
        PersonId: given(o.PersonId),
        name,
        name_normal: typeof name === "string" ? name.replace(/\s+/g, " ").trim() : name,
        active: flag(o.PersonActiveFlag),
      },
    };
  },
  officerecords(o, _j, day) {
    const end = o.OfficeRecordEndDate == null || o.OfficeRecordEndDate === "" ? null : dayOf(o.OfficeRecordEndDate);
    const planned =
      end === null
        ? false
        : day === null || typeof end !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(end)
          ? null
          : end > day;
    return {
      ids: {
        OfficeRecordId: given(o.OfficeRecordId),
        PersonId: given(o.OfficeRecordPersonId),
        BodyId: given(o.OfficeRecordBodyId),
      },
      label: null,
      facts: {
        OfficeRecordId: given(o.OfficeRecordId),
        PersonId: given(o.OfficeRecordPersonId),
        BodyId: given(o.OfficeRecordBodyId),
        role: given(o.OfficeRecordMemberType),
        start: dayOf(o.OfficeRecordStartDate),
        end,
      },
      extra: planned === null ? { endPlanned: null, endPlannedWhy: "capture_date_unknown" } : { endPlanned: planned },
    };
  },
  events(o, j) {
    const n = readBodyName(o.EventBodyName, j);
    return {
      ids: { EventId: given(o.EventId), BodyId: given(o.EventBodyId) },
      label: given(o.EventBodyName),
      facts: {
        EventId: given(o.EventId),
        BodyId: given(o.EventBodyId),
        body: given(o.EventBodyName),
        date: typeof o.EventDate === "string" ? o.EventDate.trim().slice(0, 10) : given(o.EventDate),
        time: given(o.EventTime),
        status: n.status,
        meeting_kind: n.meetingKind,
        organization: n.organization,
        agenda_status: given(o.EventAgendaStatusName),
        minutes_status: given(o.EventMinutesStatusName),
        agenda_file: given(o.EventAgendaFile),
        minutes_file: given(o.EventMinutesFile),
        agenda_last_published: utcOf(o.EventAgendaLastPublishedUTC),
        minutes_last_published: utcOf(o.EventMinutesLastPublishedUTC),
        in_site: given(o.EventInSiteURL),
      },
      extra: { upperBound: ["agenda_last_published", "minutes_last_published"] },
    };
  },
  eventitems(o) {
    const named = (id: unknown, name: unknown): JsonValue =>
      Number.isInteger(id) ? { PersonId: id as number } : name == null || name === "" ? null : { name: given(name) };
    return {
      ids: {
        EventItemId: given(o.EventItemId),
        EventId: given(o.EventItemEventId),
        MatterId: given(o.EventItemMatterId),
      },
      label: given(o.EventItemTitle),
      facts: {
        EventItemId: given(o.EventItemId),
        EventId: given(o.EventItemEventId),
        agenda_number: given(o.EventItemAgendaNumber),
        MatterId: given(o.EventItemMatterId),
        MatterFile: given(o.EventItemMatterFile),
        title: given(o.EventItemTitle),
        action: given(o.EventItemActionName),
        passed: flag(o.EventItemPassedFlag),
        mover: named(o.EventItemMoverId, o.EventItemMover),
        seconder: named(o.EventItemSeconderId, o.EventItemSeconder),
      },
    };
  },
  votes(o) {
    return {
      ids: { VoteId: given(o.VoteId), EventItemId: given(o.VoteEventItemId), PersonId: given(o.VotePersonId) },
      label: null,
      facts: {
        VoteId: given(o.VoteId),
        EventItemId: given(o.VoteEventItemId),
        PersonId: given(o.VotePersonId),
        value: given(o.VoteValueName),
        result: given(o.VoteResult),
      },
    };
  },
  matters(o) {
    return {
      ids: { MatterId: given(o.MatterId) },
      label: given(o.MatterFile),
      facts: {
        MatterId: given(o.MatterId),
        MatterFile: given(o.MatterFile),
        type: given(o.MatterTypeName),
        status: given(o.MatterStatusName),
        intro_date: dayOf(o.MatterIntroDate),
        passed_date: dayOf(o.MatterPassedDate),
        enactment_number: given(o.MatterEnactmentNumber),
        enactment_date: dayOf(o.MatterEnactmentDate),
      },
    };
  },
};

// The second guard: a fact, or a part of one, named as a contact field never leaves. Copied with a stack of its own,
// not by recursion, so a value nested as deep as JSON.parse accepts is copied, never a stack overflow.
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
function scrub(v: JsonValue): JsonValue {
  const copy = (x: JsonValue): JsonValue => (x === null || typeof x !== "object" ? x : Array.isArray(x) ? [] : {});
  const root = copy(v);
  const work: [JsonValue, JsonValue][] = [[v, root]];
  for (let item = work.pop(); item !== undefined; item = work.pop()) {
    const [from, to] = item;
    if (Array.isArray(from)) {
      const out = to as JsonValue[];
      for (const x of from) {
        const c = copy(x);
        out.push(c);
        if (c !== x) work.push([x, c]);
      }
    } else if (from !== null && typeof from === "object") {
      const out = to as Record<string, JsonValue>;
      for (const [k, x] of Object.entries(from as Record<string, JsonValue>)) {
        if (isContactField(k)) continue;
        const c = copy(x);
        out[k] = c;
        if (c !== x) work.push([x, c]);
      }
    }
  }
  return root;
}
const scrubbed = (o: Record<string, JsonValue>): Record<string, JsonValue> => scrub(o) as Record<string, JsonValue>;

// ---- paging ----

function pageOf(addr: LegistarAddress, count: number): Omit<LegistarPage, "next"> | null {
  if (addr.record !== null) return null;
  const skipRaw = queryParam(addr.query, "$skip");
  const topRaw = queryParam(addr.query, "$top");
  const skip = skipRaw !== null && /^\d+$/.test(skipRaw) ? Number(skipRaw) : 0;
  const asked = topRaw !== null && /^\d+$/.test(topRaw) ? Number(topRaw) : null;
  const top = asked !== null && asked > 0 && asked < PAGE_SIZE ? asked : PAGE_SIZE;
  return { skip, top, mayContinue: count >= top };
}

function splitQuery(s: string): [string, string | null] {
  const h = s.indexOf("#");
  const t = h < 0 ? s : s.slice(0, h);
  const q = t.indexOf("?");
  return q < 0 ? [t, null] : [t.slice(0, q), t.slice(q + 1)];
}

export function nextPage(locator: string, page?: LegistarPage | null): string | null {
  const addr = readAddress(locator);
  if (!addr.ok || addr.record !== null) return null;
  if (page && page.mayContinue === false) return null;
  const p =
    page && Number.isInteger(page.skip) && Number.isInteger(page.top)
      ? page
      : (pageOf(addr, Number.POSITIVE_INFINITY) as Omit<LegistarPage, "next">);
  const next = p.skip + p.top;
  const [head, rest] = splitQuery(locator.trim());
  const parts = rest === null || rest === "" ? [] : rest.split("&");
  let set = false;
  const out = parts.map((part) => {
    const i = part.indexOf("=");
    const k = i < 0 ? part : part.slice(0, i);
    let dk = k;
    try {
      dk = decodeURIComponent(k);
    } catch {
      dk = k;
    }
    if (dk.toLowerCase() !== "$skip") return part;
    set = true;
    return `${k}=${next}`;
  });
  if (!set) out.push(`$skip=${next}`);
  return `${head}?${out.join("&")}`;
}

// ---- reading ----

// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export function read(c: LegistarCapture, jurisdiction: Jurisdiction): LegistarReading | LegistarCaptureRefusal {
  const r = capture(c);
  if (!("objects" in r)) return r;
  const spec = ENDPOINTS[r.endpoint];
  const reader = READERS[r.endpoint];
  const at = typeof c.at === "string" ? c.at : null;
  const day = at !== null && /^\d{4}-\d{2}-\d{2}/.test(at) ? at.slice(0, 10) : null;
  const localitiesOf = r.endpoint === "persons" ? localitiesBy(jurisdiction) : () => [];
  const rows: LegistarRow[] = r.objects.map((o, i) => {
    const x = reader(o, jurisdiction, day);
    const localities = localitiesOf(o);
    const label = typeof x.label === "string" ? x.label : null;
    return {
      kind: spec.kind,
      key: `legistar:${spec.kind}:${String(o[spec.id])}`,
      label,
      ids: scrubbed(x.ids),
      facts: scrubbed(x.facts),
      source: i,
      assertion: "system",
      ...(x.extra ?? {}),
      ...(localities.length > 0 ? { localities } : {}),
    };
  });
  const out = r.endpoint === "persons" ? sameNames(rows) : rows;
  const p = pageOf(r, out.length);
  return {
    ok: true,
    client: r.client,
    endpoint: r.endpoint,
    record: r.record,
    rows: out,
    page: p ? { ...p, next: p.mayContinue ? nextPage(c.locator, { ...p, next: null }) : null } : null,
    at,
  };
}

// Two persons whose names fold to one are both read, each naming the other; nothing merges.
function sameNames(rows: LegistarRow[]): LegistarRow[] {
  const by = new Map<string, LegistarRow[]>();
  for (const r of rows) {
    const n = r.facts.name_normal;
    if (typeof n !== "string" || !n) continue;
    const g = by.get(n) ?? [];
    g.push(r);
    by.set(n, g);
  }
  const named = new Map<LegistarRow, number[]>();
  for (const g of by.values()) {
    if (g.length < 2) continue;
    for (const r of g)
      named.set(
        r,
        g.filter((x) => x !== r).map((x) => x.ids.PersonId as number),
      );
  }
  return rows.map((r) => {
    const others = named.get(r);
    return others ? { ...r, sameNameAs: others } : r;
  });
}

export function joinPages(readings: readonly LegistarReading[]): LegistarJoined {
  const list = Array.isArray(readings) ? readings.filter((p) => p && Array.isArray(p.rows)) : [];
  const first = list[0];
  if (!first) return { client: null, endpoint: null, rows: [], conflicts: [], refused: [], pages: 0, complete: false };
  const { endpoint, client } = first;
  const rows: LegistarRow[] = [];
  const byKey = new Map<string, LegistarRow>();
  const conflicts: LegistarJoined["conflicts"][number][] = [];
  const refused: { client: string; endpoint: LegistarEndpoint }[] = [];
  let pages = 0;
  let complete = false;
  for (const p of list) {
    if (p.endpoint !== endpoint || p.client !== client) {
      refused.push({ client: p.client, endpoint: p.endpoint });
      continue;
    }
    pages++;
    if (!p.page || p.page.mayContinue === false) complete = true;
    for (const r of p.rows) {
      const was = byKey.get(r.key);
      if (!was) {
        byKey.set(r.key, r);
        rows.push(r);
        continue;
      }
      if (canonical(was.facts) !== canonical(r.facts)) conflicts.push({ key: r.key, kept: was.facts, other: r.facts });
    }
  }
  return { client, endpoint, rows, conflicts, refused, pages, complete };
}
