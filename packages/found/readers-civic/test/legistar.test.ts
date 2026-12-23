// The Legistar Web API reader, through the contract. The captured fixtures are keyless reads of one city's Web API,
// contact fields dropped before they were written. The local words a reading needs come from views built here for a
// made-up place, whose clerk writes "CALLED OFF" for a cancelled meeting, and whose harbor board meets under two names.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  compareLegistar,
  detectLegistar,
  isLegistarContactField,
  joinLegistarPages,
  LEGISTAR_ENDPOINTS,
  LEGISTAR_MAX_ROWS,
  type LegistarCapture,
  type LegistarReading,
  nextLegistarPage,
  readBodyName,
  readLegistar,
  readLegistarAddress,
} from "../contract.ts";
import { FIXTURES, fixture, heldJurisdiction, jurisdictionOf, untouched } from "./support.ts";

const PORT = jurisdictionOf({
  vocabulary: {
    meeting_markers: [
      { marker: "cancelled", pattern: { re: "CALLED OFF", flags: "i" }, basis: "TEST" },
      { marker: "special", pattern: { re: "\\bExtraordinary\\b", flags: "i" }, basis: "TEST" },
      { marker: "concurrent", pattern: { re: "\\bJoint\\b", flags: "i" }, basis: "TEST" },
    ],
    body_variants: [
      {
        pattern: { re: "Harbou?r (?:Board|Commission)", flags: "i" },
        organisation: "port-ellery-harbour-board",
        basis: "TEST",
      },
    ],
  },
});
// For the captured events, the one marker the gold set's cancelled rows need, written here as test data.
const CAPTURED = jurisdictionOf({
  vocabulary: {
    meeting_markers: [{ marker: "cancelled", pattern: { re: "CANCELL(?:ED|ATION)", flags: "i" }, basis: "TEST" }],
  },
});
const EMPTY = jurisdictionOf({ vocabulary: {} });

const PE = "https://webapi.legistar.com/v1/portellery";
const load = (name: string) => fixture(`legistar/${name}.json`);
const ctxOf = (locator: string, body: unknown, at?: string): LegistarCapture => ({
  locator,
  text: JSON.stringify(body),
  at: at ?? null,
});
const fixCtx = (name: string): LegistarCapture => {
  const f = load(name);
  return { locator: f.locator, text: JSON.stringify(f.body), at: f.captured_at };
};
const CAPTURES = [
  "bodies",
  "persons",
  "officerecords-0",
  "officerecords-1",
  "events-3y",
  "eventitems-9451",
  "votes-232591",
  "votes-232594",
  "votes-232608",
  "matters-2025-06",
];

function read(c: LegistarCapture, j = PORT): LegistarReading {
  const r = readLegistar(c, j);
  assert.equal(r.ok, true, JSON.stringify(r));
  return r as LegistarReading;
}
const readFix = (name: string) => read(fixCtx(name), CAPTURED);
const facts = (r: { facts: unknown }) => r.facts as Record<string, any>;

// canon:v4vvtc — What is followed, and how each is read
test("every captured endpoint and every single-record capture is matched certain at its own address", () => {
  for (const name of CAPTURES) {
    const d = detectLegistar(fixCtx(name));
    assert.equal(d.match, true, name);
    assert.equal(d.match && d.confidence, "certain");
  }
  for (const id of load("gold").events.map((e: { EventId: number }) => e.EventId))
    assert.equal(detectLegistar(fixCtx(`gold/${id}`)).match, true);
  for (const [endpoint, { id }] of Object.entries(LEGISTAR_ENDPOINTS)) {
    const d = detectLegistar(ctxOf(`${PE}/${endpoint}`, [{ [id]: 7 }]));
    assert.deepEqual(d, { match: true, confidence: "certain", client: "portellery", endpoint, rows: 1 });
  }
});

// canon:v4vvtc — What is followed, and how each is read
test("anything else is not matched, each with the code saying which kind of no", () => {
  const no = (c: LegistarCapture, code: string, entry?: number) => {
    const d = detectLegistar(c);
    assert.equal(d.match, false);
    assert.equal(!d.match && d.code, code, JSON.stringify(c).slice(0, 80));
    if (entry !== undefined) assert.equal(!d.match && "entry" in d && d.entry, entry);
  };
  no(ctxOf("https://example.org/v1/portellery/events", [{ EventId: 1 }]), "not_legistar_address");
  no(ctxOf("https://portellery.legistar.com/Calendar.aspx", [{ EventId: 1 }]), "not_legistar_address");
  no(ctxOf(`${PE}/actions`, [{ ActionId: 1 }]), "endpoint_unread");
  no(ctxOf(`${PE}/`, []), "no_endpoint");
  no({ locator: `${PE}/events`, text: '[{"EventId": 1,' }, "not_json");
  no({ locator: `${PE}/events`, text: "<html></html>" }, "not_json");
  no({ locator: `${PE}/events` } as LegistarCapture, "no_text");
  no({ text: "[]" } as LegistarCapture, "no_address");
  no(ctxOf(`${PE}/events`, { EventId: 1 }), "not_array");
  no(ctxOf(`${PE}/events`, [{ EventId: 1 }, { BodyId: 2 }]), "entry_without_id", 1);
  no(ctxOf(`${PE}/events`, [{ EventId: "1" }]), "entry_without_id", 0);
  no(ctxOf(`${PE}/events`, [1, 2]), "entry_not_object", 0);
  no(ctxOf(`${PE}/persons`, [{ EventId: 1 }]), "entry_without_id", 0);
  no(ctxOf(`${PE}/events/12`, { EventId: 13 }), "record_mismatch");
  no(ctxOf(`${PE}/matters/5`, [{ MatterId: 6 }, { MatterId: 7 }]), "record_mismatch", 0);
  no(ctxOf(`${PE}/matters/5`, [{ MatterId: 5 }, { MatterId: 7 }]), "record_mismatch", 1);
  no(ctxOf(`${PE}/events/12`, "x"), "not_object");
  assert.deepEqual(readLegistarAddress(`${PE}/meetings/12`), { ok: false, code: "endpoint_unread" });
  assert.deepEqual(readLegistarAddress("https://webapi.legistar.com/v1/x/12"), {
    ok: false,
    code: "record_without_endpoint",
  });
  assert.deepEqual(readLegistarAddress(null), { ok: false, code: "no_address" });
});

test("a capture over the JSON size limit is refused with the limit's code, never half-read", () => {
  const big = `[${" ".repeat(100 * 1024 * 1024)}]`;
  const r = readLegistar({ locator: `${PE}/events`, text: big }, PORT);
  assert.equal(r.ok, false);
  assert.equal(!r.ok && r.code, "over_limit");
  assert.equal(!r.ok && "key" in r && r.key, "limit.json.bytes");
  const rows = readLegistar(
    {
      locator: `${PE}/events`,
      text: `[${Array(LEGISTAR_MAX_ROWS + 1)
        .fill("{}")
        .join(",")}]`,
    },
    PORT,
  );
  assert.deepEqual(rows, {
    ok: false,
    code: "over_limit",
    key: "limit.json.rows",
    limit: LEGISTAR_MAX_ROWS,
    size: LEGISTAR_MAX_ROWS + 1,
  });
  const bytes = readLegistar({ locator: `${PE}/events`, text: new TextEncoder().encode('[{"EventId":3}]') }, PORT);
  assert.equal(bytes.ok && bytes.rows.length, 1);
});

// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
test("a reading gives endpoint, client and rows, each with its kind, key, the source's ids, facts, index and the system's assertion", () => {
  for (const name of CAPTURES) {
    const f = load(name);
    const p = readFix(name);
    const addr = readLegistarAddress(f.locator);
    assert.ok(addr.ok);
    const spec = LEGISTAR_ENDPOINTS[addr.endpoint];
    assert.equal(p.endpoint, addr.endpoint);
    assert.equal(p.client, "oakland");
    assert.equal(p.rows.length, f.body.length, name);
    assert.ok(p.page && Number.isInteger(p.page.skip));
    p.rows.forEach((r, i) => {
      const o = f.body[i];
      assert.equal(r.kind, spec.kind);
      assert.equal(r.key, `legistar:${spec.kind}:${o[spec.id]}`);
      assert.equal(r.source, i);
      assert.equal(r.assertion, "system");
      assert.equal(r.ids[spec.id], o[spec.id]);
    });
  }
  const seat = readFix("officerecords-1").rows[0];
  const o = load("officerecords-1").body[0];
  assert.deepEqual(seat?.ids, {
    OfficeRecordId: o.OfficeRecordId,
    PersonId: o.OfficeRecordPersonId,
    BodyId: o.OfficeRecordBodyId,
  });
  const one = readFix("gold/9016");
  assert.equal(one.rows.length, 1);
  assert.equal(one.page, null);
  assert.equal(one.record, 9016);
});

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
test("of each address of a person, its town, postal code, neighborhood and district are kept, and nothing of the street", () => {
  const ada = {
    PersonId: 1,
    PersonFullName: "Ada Quill",
    PersonAddress1: "12 Quay St",
    PersonCity1: "Port Ellery",
    PersonState1: "QX",
    PersonZip1: "04999-1234",
    PersonAddress2: "5 Oak Lane",
    PersonCity2: "San Marlow",
    PersonZip2: "04001",
  };
  const bare = {
    PersonId: 2,
    PersonFullName: "Bo Reed",
    PersonAddress1: "5 Oak Lane",
    PersonCity1: "",
    PersonZip1: null,
  };
  const people = (...rows: object[]) =>
    untouched(() => read(ctxOf(`${PE}/persons`, rows), heldJurisdiction("test-port-ellery")));
  const was = people(ada, bare);
  const at = (name: string, title: string, publisher: string) => ({
    name,
    map: { title, publisher },
    basis: ["TEST", "TEST"],
  });
  const ropewalk = at("Ropewalk", "Wards of Port Ellery", "Port Ellery Historical Society");
  const second = at("District 2", "District Map", "Town of Port Ellery");
  const untold = { undetermined: "not_held" };
  assert.deepEqual(was.rows[0]?.localities, [
    { town: "Port Ellery", postalCode: "04999", neighborhood: ropewalk, district: second },
    { town: "San Marlow", postalCode: "04001", neighborhood: untold, district: untold },
  ]);
  assert.equal(was.rows[1]?.localities, undefined);
  const elsewhere = people({ ...ada, PersonState1: "TX" }).rows[0]?.localities?.[0];
  assert.deepEqual(elsewhere, { town: "Port Ellery", postalCode: "04999", neighborhood: untold, district: untold });
  for (const PersonCity1 of ["Apt B", "Broadway", "plee@x.example"])
    assert.equal(people({ ...ada, PersonCity1 }).rows[0]?.localities?.[0]?.town, null, PersonCity1);
  assert.ok(!/quay|oak lane|1234/i.test(JSON.stringify(was)));
  const compared = compareLegistar(was, people({ ...ada, PersonCity1: "San Marlow" }, bare));
  assert.deepEqual(compared.ok && compared.changes, []);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
test("no row carries a contact field: every named field and any field naming an e-mail, phone, fax, street or web address", () => {
  const values = new Map<string, string>();
  let n = 0;
  const v = (field: string) => {
    const s = `contact-${field}-${++n}-zz9@example.invalid`;
    values.set(field, s);
    return s;
  };
  const person: Record<string, unknown> = { PersonId: 1, PersonFullName: "Ada Quill", PersonActiveFlag: 1 };
  for (const k of [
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
    "PersonHomeAddress",
    "PersonMobilePhone",
    "PersonWebsite",
    "PersonStreet",
    "PersonFaxNumber",
    "PersonEMail3",
  ])
    person[k] = v(k);
  const seat = {
    OfficeRecordId: 2,
    OfficeRecordPersonId: 1,
    OfficeRecordBodyId: 3,
    OfficeRecordMemberType: "Member",
    OfficeRecordStartDate: "2020-01-01T00:00:00",
    OfficeRecordEndDate: null,
    OfficeRecordEmail: v("OfficeRecordEmail"),
    OfficeRecordTitle: v("OfficeRecordTitle"),
    OfficeRecordDistrict: v("OfficeRecordDistrict"),
    OfficeRecordPhone: v("OfficeRecordPhone"),
  };
  const body = {
    BodyId: 3,
    BodyName: "Harbour Board",
    BodyTypeName: "Board",
    BodyContactEmail: v("BodyContactEmail"),
    BodyContactPhone: v("BodyContactPhone"),
    BodyContactAddress: v("BodyContactAddress"),
  };
  const out = JSON.stringify([
    read(ctxOf(`${PE}/persons`, [person])),
    read(ctxOf(`${PE}/officerecords`, [seat])),
    read(ctxOf(`${PE}/bodies`, [body])),
  ]);
  for (const [field, s] of values) assert.equal(out.includes(s), false, `${field}'s value reached the output`);
  assert.ok(!out.includes("localities"), "nothing of these reads as a place");
  for (const f of [
    "PersonEmail",
    "PersonPhone",
    "PersonFax",
    "PersonAddress1",
    "PersonWWW",
    "OfficeRecordEmail",
    "BodyContactPhone",
  ])
    assert.equal(isLegistarContactField(f), true, f);
  const walk = (x: unknown, path: string): void => {
    if (Array.isArray(x)) return x.forEach((y, i) => walk(y, `${path}.${i}`));
    if (!x || typeof x !== "object") return;
    for (const [k, y] of Object.entries(x)) {
      assert.equal(isLegistarContactField(k), false, `${path}.${k}`);
      walk(y, `${path}.${k}`);
    }
  };
  for (const name of CAPTURES) walk(readFix(name).rows, name);
});

// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
test("bodies: the jurisdiction's markers give the base body, status and kind of meeting, and its variant map the organization", () => {
  const rows = read(
    ctxOf(`${PE}/bodies`, [
      { BodyId: 10, BodyName: "Harbour Board", BodyTypeName: "Board" },
      { BodyId: 11, BodyName: "Harbour Board - CALLED OFF", BodyTypeName: "Board" },
      { BodyId: 12, BodyName: "Extraordinary Meeting of the Harbour Commission", BodyTypeName: "Special Meeting" },
      { BodyId: 13, BodyName: "Joint Meeting of the Town Council and the Harbour Board", BodyTypeName: "Council" },
      { BodyId: 14, BodyName: "Town Council", BodyTypeName: "Council" },
    ]),
  ).rows;
  const f = (i: number) => facts(rows[i] as { facts: unknown });
  assert.deepEqual([f(0).BodyId, f(0).name, f(0).type], [10, "Harbour Board", "Board"]);
  assert.deepEqual(
    [f(0).status, f(0).meeting_kind, f(0).organization, f(0).base],
    [null, null, "port-ellery-harbour-board", "Harbour Board"],
  );
  assert.deepEqual(
    [f(1).BodyId, f(1).status, f(1).base, f(1).organization],
    [11, "cancelled", "Harbour Board", "port-ellery-harbour-board"],
  );
  assert.deepEqual(rows[1]?.markers, ["cancelled"]);
  assert.deepEqual(
    [f(2).BodyId, f(2).meeting_kind, f(2).status, f(2).base],
    [12, "special", null, "Meeting of the Harbour Commission"],
  );
  assert.deepEqual([f(3).meeting_kind, f(3).base], ["concurrent", "Meeting of the Town Council and the Harbour Board"]);
  assert.deepEqual([f(4).organization, f(4).meeting_kind, f(4).status], [null, null, null]);
  assert.deepEqual(readBodyName("Harbour Board - CALLED OFF", PORT), {
    base: "Harbour Board",
    markers: ["cancelled"],
    status: "cancelled",
    meetingKind: null,
    organization: "port-ellery-harbour-board",
  });
  const captured = load("bodies").body;
  readFix("bodies").rows.forEach((r, i) => {
    assert.equal(facts(r).BodyId, captured[i].BodyId);
    assert.equal(facts(r).name, captured[i].BodyName);
    assert.equal(facts(r).type, captured[i].BodyTypeName);
    assert.equal(facts(r).status, /CANCELL(?:ED|ATION)/i.test(captured[i].BodyName) ? "cancelled" : null);
  });
});

// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
test("persons: one folded name under two ids gives two rows, each naming the other; nothing merges", () => {
  const captured = load("persons").body;
  const rows = readFix("persons").rows;
  const folded = new Map<string, number[]>();
  rows.forEach((r, i) => {
    const o = captured[i];
    assert.deepEqual(Object.keys(r.facts).sort(), ["PersonId", "active", "name", "name_normal"]);
    assert.equal(facts(r).name, o.PersonFullName);
    assert.equal(facts(r).name_normal, o.PersonFullName.replace(/\s+/g, " ").trim());
    assert.equal(facts(r).active, o.PersonActiveFlag === 1);
    folded.set(facts(r).name_normal, [...(folded.get(facts(r).name_normal) ?? []), facts(r).PersonId]);
  });
  let pairs = 0;
  for (const r of rows) {
    const same = (folded.get(facts(r).name_normal) ?? []).filter((id) => id !== facts(r).PersonId);
    if (same.length) {
      pairs++;
      assert.deepEqual(r.sameNameAs, same);
    } else assert.equal(r.sameNameAs, undefined);
  }
  assert.ok(pairs >= 2, "the measured double-spaced duplicate is among the captured persons");
  const two = read(
    ctxOf(`${PE}/persons`, [
      { PersonId: 5, PersonFullName: "Mara  Okafor", PersonActiveFlag: 1 },
      { PersonId: 6, PersonFullName: "Mara Okafor", PersonActiveFlag: 0 },
    ]),
  ).rows;
  assert.equal(two.length, 2);
  assert.deepEqual(two[0]?.sameNameAs, [6]);
  assert.deepEqual(two[1]?.sameNameAs, [5]);
  assert.equal(facts(two[0] as { facts: unknown }).name, "Mara  Okafor");
});

// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
test("office records: seats only; an absent end is null, and an end is planned when it falls after the capture's day", () => {
  for (const name of ["officerecords-0", "officerecords-1"]) {
    const f = load(name);
    const day = f.captured_at.slice(0, 10);
    readFix(name).rows.forEach((r, i) => {
      const o = f.body[i];
      assert.deepEqual(Object.keys(r.facts).sort(), ["BodyId", "OfficeRecordId", "PersonId", "end", "role", "start"]);
      assert.equal(facts(r).role, o.OfficeRecordMemberType);
      assert.equal(facts(r).start, o.OfficeRecordStartDate.slice(0, 10));
      assert.equal(facts(r).end, o.OfficeRecordEndDate ? o.OfficeRecordEndDate.slice(0, 10) : null);
      assert.equal(r.endPlanned, facts(r).end !== null && facts(r).end > day);
    });
  }
  const seat = {
    OfficeRecordId: 1,
    OfficeRecordPersonId: 2,
    OfficeRecordBodyId: 3,
    OfficeRecordMemberType: "Chair",
    OfficeRecordTitle: "Vice Mayor",
    OfficeRecordDistrict: "District 4",
    OfficeRecordFullName: "Ada Quill",
    OfficeRecordStartDate: "2025-01-06T00:00:00",
    OfficeRecordEndDate: "2029-01-01T00:00:00",
  };
  const r = read(ctxOf(`${PE}/officerecords`, [seat], "2026-10-05T12:00:00Z")).rows[0];
  assert.equal(facts(r as { facts: unknown }).end, "2029-01-01");
  assert.equal(r?.endPlanned, true);
  assert.equal(JSON.stringify(r).includes("Vice Mayor") || JSON.stringify(r).includes("District 4"), false);
  const u = read(ctxOf(`${PE}/officerecords`, [seat])).rows[0];
  assert.equal(u?.endPlanned, null);
  assert.equal(u?.endPlannedWhy, "capture_date_unknown");
  const open = read(ctxOf(`${PE}/officerecords`, [{ ...seat, OfficeRecordEndDate: undefined }], "2026-10-05")).rows[0];
  assert.equal(facts(open as { facts: unknown }).end, null);
  assert.equal(open?.endPlanned, false);
});

const EVENT_FACTS = [
  "BodyId",
  "EventId",
  "agenda_file",
  "agenda_last_published",
  "agenda_status",
  "body",
  "date",
  "in_site",
  "meeting_kind",
  "minutes_file",
  "minutes_last_published",
  "minutes_status",
  "organization",
  "status",
  "time",
].sort();

// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
test("events: each field as given, the date the EventDate's day and the time as written, never joined; a cancelled body marks its event", () => {
  const f = load("events-3y");
  const rows = readFix("events-3y").rows;
  assert.equal(rows.length, f.body.length);
  let cancelled = 0;
  rows.forEach((r, i) => {
    const o = f.body[i];
    const x = facts(r);
    assert.deepEqual(Object.keys(r.facts).sort(), EVENT_FACTS);
    assert.deepEqual(
      [x.EventId, x.BodyId, x.body, x.date, x.time],
      [o.EventId, o.EventBodyId, o.EventBodyName, o.EventDate.slice(0, 10), o.EventTime],
    );
    assert.deepEqual(
      [x.agenda_status, x.minutes_status, x.agenda_file, x.minutes_file, x.in_site],
      [o.EventAgendaStatusName, o.EventMinutesStatusName, o.EventAgendaFile, o.EventMinutesFile, o.EventInSiteURL],
    );
    const c = /CANCELL(?:ED|ATION)/i.test(o.EventBodyName);
    assert.equal(x.status, c ? "cancelled" : null);
    if (c) cancelled++;
  });
  assert.ok(cancelled > 0);
  const one = read(
    ctxOf(`${PE}/events`, [
      {
        EventId: 1,
        EventBodyId: 11,
        EventBodyName: "Harbour Board - CALLED OFF",
        EventDate: "2026-02-03T00:00:00",
        EventTime: "6:00 PM",
      },
    ]),
  ).rows;
  assert.equal(one.length, 1);
  const x = facts(one[0] as { facts: unknown });
  assert.deepEqual(
    [x.status, x.date, x.time, x.organization],
    ["cancelled", "2026-02-03", "6:00 PM", "port-ellery-harbour-board"],
  );
});

test("the last-published times are UTC instants, each named as an upper bound", () => {
  const f = load("events-3y");
  readFix("events-3y").rows.forEach((r, i) => {
    const o = f.body[i];
    for (const [k, src] of [
      ["agenda_last_published", "EventAgendaLastPublishedUTC"],
      ["minutes_last_published", "EventMinutesLastPublishedUTC"],
    ] as const) {
      if (o[src] == null) {
        assert.equal(facts(r)[k], null);
        continue;
      }
      assert.equal(facts(r)[k], `${o[src]}Z`);
      assert.ok(!Number.isNaN(Date.parse(facts(r)[k])));
    }
    assert.deepEqual(r.upperBound, ["agenda_last_published", "minutes_last_published"]);
  });
});

test("event items and votes as the source names them", () => {
  const items = load("eventitems-9451").body;
  readFix("eventitems-9451").rows.forEach((r, i) => {
    const o = items[i];
    const x = facts(r);
    assert.deepEqual(Object.keys(r.facts).sort(), [
      "EventId",
      "EventItemId",
      "MatterFile",
      "MatterId",
      "action",
      "agenda_number",
      "mover",
      "passed",
      "seconder",
      "title",
    ]);
    assert.deepEqual(
      [x.EventItemId, x.EventId, x.agenda_number, x.MatterId, x.MatterFile, x.title, x.action],
      [
        o.EventItemId,
        o.EventItemEventId,
        o.EventItemAgendaNumber,
        o.EventItemMatterId,
        o.EventItemMatterFile,
        o.EventItemTitle,
        o.EventItemActionName,
      ],
    );
    assert.equal(x.passed, o.EventItemPassedFlag === null ? null : o.EventItemPassedFlag === 1);
    for (const [k, id, nm] of [
      ["mover", "EventItemMoverId", "EventItemMover"],
      ["seconder", "EventItemSeconderId", "EventItemSeconder"],
    ])
      assert.deepEqual(
        x[k as string],
        o[id as string] != null ? { PersonId: o[id as string] } : o[nm as string] ? { name: o[nm as string] } : null,
      );
  });
  const named = facts(
    read(
      ctxOf(`${PE}/eventitems`, [
        {
          EventItemId: 9,
          EventItemEventId: 1,
          EventItemMoverId: null,
          EventItemMover: "Councilmember Quill",
          EventItemSeconderId: 44,
          EventItemSeconder: "Okafor",
          EventItemPassedFlag: 0,
        },
      ]),
    ).rows[0] as { facts: unknown },
  );
  assert.deepEqual(named.mover, { name: "Councilmember Quill" });
  assert.deepEqual(named.seconder, { PersonId: 44 });
  assert.equal(named.passed, false);
  for (const name of ["votes-232594", "votes-232608"]) {
    const votes = load(name).body;
    assert.ok(votes.length > 0);
    readFix(name).rows.forEach((r, i) => {
      const o = votes[i];
      assert.deepEqual(r.facts, {
        VoteId: o.VoteId,
        EventItemId: o.VoteEventItemId,
        PersonId: o.VotePersonId,
        value: o.VoteValueName,
        result: o.VoteResult,
      });
    });
  }
});

test("matters' enactment fields as given; a null enactment date stays null, never filled from the passed date", () => {
  const ms = load("matters-2025-06").body;
  let unfilled = 0;
  readFix("matters-2025-06").rows.forEach((r, i) => {
    const o = ms[i];
    const day = (v: string | null) => (v == null ? null : v.slice(0, 10));
    assert.deepEqual(r.facts, {
      MatterId: o.MatterId,
      MatterFile: o.MatterFile,
      type: o.MatterTypeName,
      status: o.MatterStatusName,
      intro_date: day(o.MatterIntroDate),
      passed_date: day(o.MatterPassedDate),
      enactment_number: o.MatterEnactmentNumber,
      enactment_date: day(o.MatterEnactmentDate),
    });
    if (o.MatterEnactmentDate == null && o.MatterPassedDate != null) {
      unfilled++;
      assert.equal(facts(r).enactment_date, null);
    }
  });
  assert.ok(unfilled > 0, "the capture holds a passed matter with no enactment date");
});

test("a full page may continue and names the next; a short page does not; pages join by key with conflicts and other lists reported", () => {
  const p0 = readFix("officerecords-0");
  const p1 = readFix("officerecords-1");
  assert.equal(p0.rows.length, 1000);
  assert.deepEqual([p0.page?.skip, p0.page?.top, p0.page?.mayContinue], [0, 1000, true]);
  assert.equal(p0.page?.next, "https://webapi.legistar.com/v1/oakland/officerecords?$top=1000&$skip=1000");
  assert.equal(nextLegistarPage(load("officerecords-0").locator, p0.page), p0.page?.next);
  assert.deepEqual([p1.page?.skip, p1.page?.top, p1.page?.mayContinue, p1.page?.next], [1000, 1000, false, null]);
  assert.equal(nextLegistarPage(load("officerecords-1").locator, p1.page), null);
  assert.equal(nextLegistarPage(`${PE}/persons`), `${PE}/persons?$skip=1000`);
  const ev = load("events-3y").locator;
  assert.equal(nextLegistarPage(ev), `${ev}&$skip=1000`);
  assert.equal(nextLegistarPage(`${PE}/events?$skip=2000&$filter=x`), `${PE}/events?$skip=3000&$filter=x`);
  assert.equal(nextLegistarPage(`${PE}/events/12`), null);
  assert.equal(nextLegistarPage("https://example.org/x"), null);
  const all = joinLegistarPages([p0, p1]);
  assert.equal(all.rows.length, 1262);
  assert.equal(new Set(all.rows.map((r) => r.key)).size, 1262);
  assert.deepEqual([all.pages, all.complete, all.conflicts.length], [2, true, 0]);
  assert.equal(joinLegistarPages([p0]).complete, false);
  const a = read(
    ctxOf(`${PE}/persons`, [
      { PersonId: 1, PersonFullName: "Ada Quill" },
      { PersonId: 2, PersonFullName: "B" },
    ]),
  );
  const b = read(
    ctxOf(`${PE}/persons?$skip=1000`, [
      { PersonId: 1, PersonFullName: "Ada Quill-Okafor" },
      { PersonId: 2, PersonFullName: "B" },
    ]),
  );
  const j = joinLegistarPages([a, b]);
  assert.equal(j.rows.length, 2);
  assert.equal(j.conflicts.length, 1);
  assert.equal(j.conflicts[0]?.key, "legistar:person:1");
  assert.equal(facts(j.rows[0] as { facts: unknown }).name, "Ada Quill");
  const other = joinLegistarPages([a, read(ctxOf(`${PE}/bodies`, [{ BodyId: 1, BodyName: "X" }]))]);
  assert.equal(other.rows.length, 2);
  assert.deepEqual(other.refused, [{ client: "portellery", endpoint: "bodies" }]);
});

const ev = (o: Record<string, unknown> = {}) => ({
  EventId: 1,
  EventBodyId: 10,
  EventBodyName: "Harbour Board",
  EventDate: "2026-02-03T00:00:00",
  EventTime: "6:00 PM",
  EventAgendaStatusName: "FINAL",
  EventMinutesStatusName: null,
  EventAgendaFile: null,
  EventMinutesFile: null,
  EventAgendaLastPublishedUTC: null,
  EventMinutesLastPublishedUTC: null,
  EventInSiteURL: "https://portellery.legistar.com/M.aspx?ID=1",
  ...o,
});
const two = (endpoint: string, before: unknown[], after: unknown[]) =>
  compareLegistar(read(ctxOf(`${PE}/${endpoint}`, before)), read(ctxOf(`${PE}/${endpoint}`, after)));
const kinds = (r: ReturnType<typeof compareLegistar>) => (r.ok ? r.changes.map((c) => c.change).sort() : r.code);

// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:e7asd4 — How a follow's reads are taken and handed on
test("a comparison names each kind of change by code, and key order and white space give nothing", () => {
  assert.deepEqual(kinds(two("events", [ev(), ev({ EventId: 2 })], [ev()])), ["delisted"]);
  assert.deepEqual(kinds(two("events", [ev()], [ev(), ev({ EventId: 2 })])), ["scheduled"]);
  assert.deepEqual(
    kinds(
      two(
        "persons",
        [{ PersonId: 1, PersonFullName: "A" }],
        [
          { PersonId: 1, PersonFullName: "A" },
          { PersonId: 2, PersonFullName: "B" },
        ],
      ),
    ),
    ["item_added"],
  );
  assert.ok(
    (kinds(two("events", [ev()], [ev({ EventBodyName: "Harbour Board - CALLED OFF" })])) as string[]).includes(
      "cancelled",
    ),
  );
  assert.deepEqual(kinds(two("events", [ev()], [ev({ EventDate: "2026-02-10T00:00:00" })])), ["rescheduled"]);
  assert.deepEqual(kinds(two("events", [ev()], [ev({ EventTime: "5:00 PM" })])), ["rescheduled"]);
  assert.deepEqual(kinds(two("events", [ev()], [ev({ EventAgendaLastPublishedUTC: "2026-01-30T19:00:00" })])), [
    "agenda_published",
  ]);
  assert.deepEqual(
    kinds(
      two(
        "events",
        [ev({ EventMinutesLastPublishedUTC: "2026-02-10T19:00:00" })],
        [ev({ EventMinutesLastPublishedUTC: "2026-02-12T19:00:00" })],
      ),
    ),
    ["minutes_published"],
  );
  const vote = (v: string) => [{ VoteId: 1, VoteEventItemId: 2, VotePersonId: 3, VoteValueName: v, VoteResult: 1 }];
  assert.deepEqual(kinds(two("votes", vote("Aye"), vote("No"))), ["outcome_changed"]);
  const item = (p: number) => [{ EventItemId: 1, EventItemEventId: 1, EventItemPassedFlag: p, EventItemTitle: "T" }];
  assert.deepEqual(kinds(two("eventitems", item(1), item(0))), ["outcome_changed"]);
  assert.ok(
    (
      kinds(
        two("bodies", [{ BodyId: 1, BodyName: "Harbour Board" }], [{ BodyId: 1, BodyName: "Harbour Commission" }]),
      ) as string[]
    ).includes("renamed"),
  );
  assert.ok(
    (
      kinds(
        two("persons", [{ PersonId: 1, PersonFullName: "A" }], [{ PersonId: 1, PersonFullName: "A B" }]),
      ) as string[]
    ).includes("renamed"),
  );
  assert.deepEqual(kinds(two("events", [ev()], [ev({ EventAgendaStatusName: "SUPPLEMENTAL" })])), ["item_changed"]);
  assert.deepEqual(
    kinds(
      two("matters", [{ MatterId: 1, MatterStatusName: "Pending" }], [{ MatterId: 1, MatterStatusName: "Passed" }]),
    ),
    ["item_changed"],
  );
  const f = load("events-3y");
  const reordered = f.body.map((o: object) => Object.fromEntries(Object.entries(o).reverse()));
  const same = compareLegistar(
    readFix("events-3y"),
    read({ locator: f.locator, text: JSON.stringify(reordered, null, 3), at: f.captured_at }, CAPTURED),
  );
  assert.ok(same.ok);
  assert.deepEqual(same.changes, []);
  assert.equal(same.unchanged, f.body.length);
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("a reading holding nothing, or of another list, is refused, never read as a mass delisting", () => {
  assert.deepEqual(two("events", [ev()], []), { ok: false, code: "reading_empty" });
  assert.deepEqual(compareLegistar(read(ctxOf(`${PE}/events`, [ev()])), read(ctxOf(`${PE}/bodies`, [{ BodyId: 1 }]))), {
    ok: false,
    code: "readings_differ",
  });
  // One record's reading is not the list's, though both are of one endpoint.
  const list = read(ctxOf(`${PE}/matters`, [{ MatterId: 5 }, { MatterId: 6 }]));
  const one = read(ctxOf(`${PE}/matters/5`, { MatterId: 5 }));
  assert.deepEqual(compareLegistar(one, list), { ok: false, code: "readings_differ" });
  assert.deepEqual(compareLegistar(list, one), { ok: false, code: "readings_differ" });
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("a row gone is delisted only when both readings hold the whole list; otherwise it is possibly delisted", () => {
  const full = (ids: number[], skip = 0) =>
    read(
      ctxOf(
        `${PE}/matters?$top=2&$skip=${skip}`,
        ids.map((MatterId) => ({ MatterId })),
      ),
    );
  const gone = (a: Parameters<typeof compareLegistar>[0], b: Parameters<typeof compareLegistar>[1]) => {
    const r = compareLegistar(a, b);
    assert.ok(r.ok);
    return r.changes.filter((c) => c.key === "legistar:matter:1").map((c) => c.change);
  };
  // Two full pages: a further page may hold the row.
  assert.deepEqual(gone(full([1, 2]), full([2, 3])), ["possibly_delisted"]);
  // A short page that is not the first: the earlier pages are not held.
  assert.deepEqual(gone(full([1], 2), full([3], 2)), ["possibly_delisted"]);
  // Joined pages with no short page, against a whole list.
  const joined = joinLegistarPages([full([1, 2])]);
  assert.equal(joined.complete, false);
  assert.deepEqual(gone(joined, full([2])), ["possibly_delisted"]);
  // Both whole: a first page that is short, and joined pages ending in a short one.
  assert.deepEqual(gone(full([1]), full([2])), ["delisted"]);
  assert.deepEqual(gone(joinLegistarPages([full([1, 2]), full([3], 2)]), full([2])), ["delisted"]);
});

// canon:6dcx6m — Foundations: pure packages with no storage, no clock and no words
test("pure: no network and no clock is touched, and the same input gives the same answer", () => {
  untouched(() => {
    const c = fixCtx("events-3y");
    const a = read(c, CAPTURED);
    const b = read({ ...c }, CAPTURED);
    assert.deepEqual(a, b);
    assert.equal(detectLegistar(c).match, true);
    const cmp = compareLegistar(a, b);
    assert.ok(cmp.ok && cmp.changes.length === 0);
    joinLegistarPages([a, b]);
    nextLegistarPage(c.locator, a.page);
  });
});

// canon:ytteas — Every local fact the judgment needs comes from a jurisdiction profile, never from code
test("no place in code: any client is read from the address, and every marker and variant comes from the jurisdiction", () => {
  for (const client of ["portellery", "xyzzy-town", "a"])
    assert.equal(
      read({ locator: `https://webapi.legistar.com/v1/${client}/events`, text: JSON.stringify([ev()]) }).client,
      client,
    );
  const called = [ev({ EventBodyName: "Harbour Board - CALLED OFF" })];
  const none = facts(
    read({ locator: `${PE}/events`, text: JSON.stringify(called) }, EMPTY).rows[0] as { facts: unknown },
  );
  assert.deepEqual([none.status, none.organization], [null, null]);
  assert.equal(facts(read(ctxOf(`${PE}/events`, called)).rows[0] as { facts: unknown }).status, "cancelled");
  const oak = facts(
    read(ctxOf(`${PE}/events`, [ev({ EventBodyName: "*Public Safety Committee - CANCELLED" })])).rows[0] as {
      facts: unknown;
    },
  );
  assert.equal(oak.status, null);
});

// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
test("every row is what the source states: nothing inferred, completed or corrected", () => {
  const p = facts(
    read(
      ctxOf(`${PE}/events`, [{ EventId: 4, EventBodyId: null, EventBodyName: null, EventDate: null, EventTime: null }]),
    ).rows[0] as { facts: unknown },
  );
  assert.deepEqual([p.date, p.time, p.BodyId, p.status], [null, null, null, null]);
  const odd = facts(
    read(ctxOf(`${PE}/events`, [ev({ EventDate: "2026-02-03T19:30:00", EventTime: "7:30PM ish" })])).rows[0] as {
      facts: unknown;
    },
  );
  assert.deepEqual([odd.date, odd.time], ["2026-02-03", "7:30PM ish"]);
  const seat = facts(
    read(ctxOf(`${PE}/officerecords`, [{ OfficeRecordId: 1, OfficeRecordStartDate: "1999", OfficeRecordEndDate: "" }]))
      .rows[0] as { facts: unknown },
  );
  assert.deepEqual([seat.start, seat.end, seat.PersonId, seat.role], ["1999", null, null, null]);
  assert.deepEqual(read(ctxOf(`${PE}/votes`, [{ VoteId: 1 }])).rows[0]?.facts, {
    VoteId: 1,
    EventItemId: null,
    PersonId: null,
    value: null,
    result: null,
  });
  const items = facts(read(ctxOf(`${PE}/eventitems`, [{ EventItemId: 1 }])).rows[0] as { facts: unknown });
  assert.deepEqual([items.mover, items.seconder, items.passed], [null, null, null]);
  assert.deepEqual(read(ctxOf(`${PE}/votes`, [])).rows, []);
});

const to24 = (t: string) => {
  const m = /^(\d{1,2}):(\d{2})\s*([AP])M$/i.exec(t.trim());
  assert.ok(m);
  let h = Number(m[1]) % 12;
  if ((m[3] ?? "").toUpperCase() === "P") h += 12;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
};

test("the 50 gold events' date, time and cancellation agree with the gold set, and no fixture holds a contact field", () => {
  const gold = load("gold").events;
  assert.equal(gold.length, 50);
  let cancelled = 0;
  for (const g of gold) {
    const r = facts(readFix(`gold/${g.EventId}`).rows[0] as { facts: unknown });
    assert.equal(r.EventId, g.EventId);
    assert.equal(r.date, g.start.slice(0, 10), String(g.EventId));
    assert.equal(to24(r.time), g.start.slice(11, 16), String(g.EventId));
    assert.equal(r.status === "cancelled", g.kind === "cancelled", String(g.EventId));
    if (g.kind === "cancelled") cancelled++;
  }
  assert.equal(cancelled, 14);
  assert.equal(readFix("officerecords-0").rows.length + readFix("officerecords-1").rows.length, 1262);
  const days = readFix("events-3y")
    .rows.map((r) => facts(r).date as string)
    .sort();
  assert.ok(
    (days[0] ?? "") >= "2023-10-01" && (days[0] ?? "") < "2023-11-01" && (days[days.length - 1] ?? "") > "2026-09-01",
  );
  const dir = join(FIXTURES, "legistar");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""))
    .concat(readdirSync(join(dir, "gold")).map((f) => `gold/${f.replace(/\.json$/, "")}`));
  const walk = (x: unknown, where: string): void => {
    if (Array.isArray(x)) return x.forEach((y) => walk(y, where));
    if (!x || typeof x !== "object") return;
    for (const [k, y] of Object.entries(x)) {
      assert.equal(isLegistarContactField(k), false, `${where}: ${k}`);
      walk(y, where);
    }
  };
  for (const f of files) walk(load(f), f);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
test("a fact nested as deep as JSON allows is read and compared, its contact fields dropped at every depth, never a stack overflow", () => {
  const depth = 100000;
  const nested = `${'{"a":'.repeat(depth)}{"PersonEmail":"x@y.z","k":1}${"}".repeat(depth)}`;
  const text = `[{"MatterId":1,"MatterTypeName":${nested}}]`;
  const a = readLegistar({ locator: `${PE}/matters`, text }, PORT);
  assert.ok(a.ok);
  let v = facts(a.rows[0] as { facts: unknown }).type as Record<string, unknown>;
  for (let i = 0; i < depth; i++) v = v.a as Record<string, unknown>;
  assert.deepEqual(v, { k: 1 });
  const b = readLegistar({ locator: `${PE}/matters`, text: text.replace('"k":1', '"k":2') }, PORT);
  assert.ok(b.ok);
  const c = compareLegistar(a, b);
  assert.deepEqual(c.ok && c.changes.map((x) => [x.change, x.field]), [["item_changed", "type"]]);
  assert.deepEqual(joinLegistarPages([a, b]).conflicts.length, 1);
});
