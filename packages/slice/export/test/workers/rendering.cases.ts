// An export rendered in open standards, over the dimensions that hold events, people and money; and that same record
// taken whole.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { parseStoreName, purge, putFile } from "@civicsmith/kernel-store";
import { declareTie, withdrawLine } from "@civicsmith/substrate-organisations";
import { addParticipant } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  exportLog,
  exportProgress,
  RENDERING_FORMATS,
  RENDERING_RECORDS,
  type RenderingFormat,
  type RenderingPart,
  readingsUnready,
  takeRendering,
  verifyExport,
} from "../../contract.ts";
import {
  document,
  entity,
  event,
  type FullWorld,
  fact,
  fullWorld,
  line,
  onPage,
  payment,
  READINGS,
  side,
} from "./full.ts";
import { act, bytesOf, forged, Holder, looked, refusedWith, value, wrote } from "./support.ts";

const FORMATS = Object.keys(RENDERING_FORMATS) as RenderingFormat[];

// A body is read as whoever takes the rendering reads it: by its fields, whatever they hold.
type Body = any;

async function rendered(w: FullWorld, id: string, format: RenderingFormat, after: string | null = null) {
  const part: RenderingPart = await wrote(w, takeRendering, { export: id, format, after });
  assert.equal(sha256(part.body), part.fingerprint);
  return { ...part, json: JSON.parse(part.body) as Body };
}

/** A record with one of everything a rendering meets, and what may be a home among it. */
async function scene(w: FullWorld) {
  const [doc, letter] = [document(w), document(w)];
  const ada = await entity(w, "person", "Ada Lane", ["A. Lane"]);
  const ben = await entity(w, "person", "Ben Roe");
  const board = await entity(w, "institution", "Harbor Board");
  const vendor = await entity(w, "institution", "Dredge Works");
  const master = await entity(w, "office", "Harbor Master");
  const contract = await entity(w, "contract", "Dredging contract");
  const parcel = await entity(w, "parcel", "12 Elm Row");
  const facts = {
    name: await fact(w, ada, "name", "Ada Quay", doc),
    birth: await fact(w, ada, "birth", "1970-05-01", doc),
    contact: await fact(w, ada, "contact", "ada@quay.example", doc),
    town: await fact(w, ada, "locality", "Elmhurst quarter", doc),
  };
  const lines = {
    holds: await line(w, "holds", ada, master, { capacity: "appointed", title: "Master of the Harbor" }),
    postIn: await line(w, "post_in", master, board),
    kin: await line(w, "related_to", ada, ben, { title: "sister" }),
    owns: await line(w, "owns_interest_in", ben, parcel),
    gone: await line(w, "belongs_to", ben, board),
  };
  value(await act(w, withdrawLine, { line: lines.gone, reason: "Read wrong." }, "member"));
  const tie = { entity: board, kind: "holds", capacity: "employee", note: "Ann worked there.", attribution: "name" };
  const tied = value(await act(w, declareTie, tie, "member"));
  const meeting = await event(w, "meeting", "2026-03-04", { where: { entity: board }, concerns: [contract] }, doc);
  const attestation = meeting.attestations[0]?.id;
  for (const [who, role] of [
    [ada, "speaker"],
    [board, "organizer"],
  ])
    value(await act(w, addParticipant, { event: meeting.id, entity: who, role, attestation, vote: null }, "member"));
  const visit = await event(w, "inspection", null, { where: { stated: "at 12 Elm Row" }, concerns: [parcel] });
  const words = { stated: true, asWritten: "J. Doe, Oak House" };
  const money = {
    paid: await payment(w, letter, side(board), side(vendor), {
      concerns: [contract],
      standing: { standing: "preliminary", words: "Preliminary, subject to audit", passage: onPage(letter, 2) },
    }),
    toWords: await payment(w, letter, side(board), words),
    unstated: await payment(w, letter, { stated: false }, side(vendor)),
    planned: await payment(w, letter, side(board), side(vendor), {
      kind: "expenditure",
      phase: "adopted",
      stage: null,
      concerns: [contract],
      figure: "$2-3 million",
      standing: { standing: "amended", words: "As amended by Resolution 1201", passage: onPage(letter, 3) },
      buys: { what: "rooms at 12 Elm Row", quantity: null },
    }),
  };
  return {
    ada,
    ben,
    board,
    vendor,
    master,
    contract,
    parcel,
    doc,
    letter,
    facts,
    lines,
    meeting,
    visit,
    money,
    tie: (tied as { written: { line: string } }).written.line,
  };
}

const byRecord = (a: { readonly record: string }, b: { readonly record: string }): number =>
  a.record < b.record ? -1 : 1;

const purgeOne = async (w: FullWorld, bundle: string): Promise<void> => {
  value(
    await purge(w.database, value(parseStoreName("harbor-team")), { form: "bundle", bundle: bundle as Id<string> }),
  );
};

const items = (json: Body): Body[] =>
  [
    json.entities,
    json.events,
    json.objects,
    json.persons,
    json.organizations,
    json.posts,
    json.memberships,
    json.releases,
    ...(json.resources ?? []).map((one: Body) => one.data),
  ].flatMap((one) => one ?? []);

export const Cases = casesObject({
  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  "an event put off is given no day in a standard's own fields, and says so beside the day it held": async (s, env) => {
    const w = await fullWorld(s, env);
    const off = await event(w, "meeting", "2026-03-04", { status: "postponed" });
    const on = await event(w, "meeting", "2026-03-05");
    const { export: id } = await Holder.begin(w);
    const [ftm, ocel] = [(await rendered(w, id, "ftm_events")).json, (await rendered(w, id, "ocel")).json];
    const entityOf = (record: string) => ftm.entities.find((one: Body) => one.id === record);
    const loggedOf = (record: string) => ocel.events.find((one: Body) => one.id === record);
    assert.deepEqual([entityOf(on.id).properties.date, loggedOf(on.id).time], [["2026-03-05"], "2026-03-05"]);
    assert.deepEqual([entityOf(off.id).properties.date, loggedOf(off.id).time], [undefined, undefined]);
    const { putOff, when, status } = entityOf(off.id).civicsmith;
    assert.deepEqual([putOff, when.value, status], [true, "2026-03-04", "postponed"]);
    assert.ok(JSON.stringify(loggedOf(off.id)).includes("putOff"));
  },

  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  "every item of every format carries the record it comes from and its citation, and no member's name or words": async (
    s,
    env,
  ) => {
    const w = await fullWorld(s, env);
    const r = await scene(w);
    const { export: id } = await Holder.begin(w);
    for (const format of FORMATS) {
      const part = await rendered(w, id, format);
      const all = items(part.json);
      assert.deepEqual([part.format, part.part, part.after, part.items], [format, 0, null, all.length]);
      assert.ok(all.length > 0, format);
      for (const item of all) {
        const { record, citation } = item.civicsmith ?? item;
        assert.match(record, /^(?:ENT|EVT|LIN|MNY)-/, format);
        const cited = typeof citation === "string" ? JSON.parse(citation) : citation;
        assert.ok(cited.length > 0, `${format} ${record}`);
      }
      for (const said of ["Ann ", '"ann"', r.tie, r.lines.gone])
        assert.ok(!part.body.includes(said), `${format} ${said}`);
      assert.deepEqual(
        [part.json.civicsmith.export, part.json.civicsmith.part, part.json.civicsmith.more],
        [id, 0, false],
      );
    }
    const [visit] = (await rendered(w, id, "ocel")).json.events.filter((one: Body) => one.id === r.visit.id);
    assert.deepEqual(visit.civicsmith.citation, [{ testimony: r.visit.attestations[0]?.id }]);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  // canon:6cneqw — A party the source does not state reads "not stated in this source"
  "nothing that may be a home is rendered, and each party, place, parcel and word on a standing withheld is named by its record and code":
    async (s, env) => {
      const w = await fullWorld(s, env);
      const r = await scene(w);
      const { export: id } = await Holder.begin(w);
      const homes = [
        "Elm",
        "Oak",
        "quay.example",
        "J. Doe",
        r.parcel,
        r.facts.contact,
        r.facts.town,
        "Resolution 1201",
      ];
      const withheld: Record<string, unknown> = {};
      for (const format of FORMATS) {
        const part = await rendered(w, id, format);
        for (const home of homes) assert.ok(!part.body.includes(home), `${format} ${home}`);
        assert.deepEqual(part.json.civicsmith.withheld, part.withheld);
        assert.deepEqual(part.json.civicsmith.neverRendered, [
          "person_contact",
          "person_locality",
          "purchase_in_words",
        ]);
        withheld[format] = [...part.withheld].sort(byRecord);
      }
      const place = [
        { record: r.visit.id, what: "place_in_words" },
        { record: r.visit.id, what: "parcel" },
      ];
      const party = { record: r.money.toWords, what: "party_in_words" };
      const standing = { record: r.money.planned, what: "standing_in_words" };
      assert.deepEqual(withheld, {
        ftm_events: place,
        ocel: place,
        popolo: [],
        ftm_people: [{ record: r.lines.owns, what: "parcel" }],
        ftm_money: [party],
        ocds: [standing],
        fiscal_data_package: [party, standing].sort(byRecord),
      });
      const payments = (await rendered(w, id, "ftm_money")).json.entities;
      const unstated = payments.find((one: Body) => one.id === r.money.unstated);
      assert.equal("payer" in unstated.properties, false, "a party not stated is left out and not said to be withheld");
    },

  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a line's title that may hold an address or a phone number is withheld, and named by its line": async (s, env) => {
    const w = await fullWorld(s, env);
    const [ada, ben] = [await entity(w, "person", "Ada Lane"), await entity(w, "person", "Ben Roe")];
    const board = await entity(w, "institution", "Harbor Board");
    const told = await line(w, "holds", ada, board, {
      capacity: "employee",
      title: "Tenant, 12 Elm Row",
    });
    const kin = await line(w, "related_to", ada, ben, { title: "aunt, \u0665\u0665\u0665-\u0660\u0661" });
    const plain = await line(w, "holds", ben, board, { capacity: "employee", title: "Clerk of the Board" });
    const { export: id } = await Holder.begin(w);
    const title = (record: string) => ({ record, what: "title_in_words" });
    const popolo = await rendered(w, id, "popolo");
    const people = await rendered(w, id, "ftm_people");
    for (const part of [popolo, people])
      for (const said of ["Elm Row", "aunt"]) assert.ok(!part.body.includes(said), `${part.format} ${said}`);
    assert.deepEqual(popolo.withheld, [title(told)]);
    assert.deepEqual([...people.withheld].sort(byRecord), [title(told), title(kin)].sort(byRecord));
    const memberships = new Map(popolo.json.memberships.map((one: Body) => [one.id, one.label]));
    assert.deepEqual([memberships.get(told), memberships.get(plain)], [undefined, "Clerk of the Board"]);
    const family = people.json.entities.find((one: Body) => one.id === kin);
    assert.deepEqual([family.schema, "relationship" in family.properties], ["Family", false]);
  },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  // canon:0c6kn6 — Purge
  "a rendering taken before a row was removed is told as to be destroyed, until it is taken again from its first part":
    async (s, env) => {
      const w = await fullWorld(s, env);
      await scene(w);
      const { export: id } = await Holder.begin(w);
      const renderings = async () =>
        (await looked(w, exportProgress, { export: id })).renderings.map((one) => [one.format, one.removed]);
      assert.deepEqual(await renderings(), []);
      await rendered(w, id, "popolo");
      assert.deepEqual(await renderings(), [["popolo", false]]);
      await purgeOne(w, document(w));
      assert.deepEqual(await renderings(), [["popolo", true]]);
      await rendered(w, id, "ocel");
      assert.deepEqual(await renderings(), [
        ["ocel", false],
        ["popolo", true],
      ]);
      await rendered(w, id, "popolo");
      assert.deepEqual(await renderings(), [
        ["ocel", false],
        ["popolo", false],
      ]);
    },

  "events are rendered with who took part, when and where, and an undated one has no date": async (s, env) => {
    const w = await fullWorld(s, env);
    const r = await scene(w);
    const { export: id } = await Holder.begin(w);
    const ftm = (await rendered(w, id, "ftm_events")).json.entities;
    const byId = new Map<string, Body>(ftm.map((one: Body) => [one.id, one]));
    assert.deepEqual(byId.get(r.meeting.id).properties, {
      summary: ["meeting"],
      date: ["2026-03-04"],
      organizer: [r.board],
      involved: [r.ada],
    });
    assert.deepEqual(byId.get(r.visit.id).properties, { summary: ["inspection"] });
    assert.deepEqual([byId.get(r.ada).schema, byId.get(r.contract).schema], ["Person", "Contract"]);
    const ocel = (await rendered(w, id, "ocel")).json;
    const [meeting, visit] = [r.meeting.id, r.visit.id].map((one) => ocel.events.find((each: Body) => each.id === one));
    assert.deepEqual([meeting.type, meeting.time], ["meeting", "2026-03-04"]);
    assert.deepEqual(meeting.relationships, [
      { objectId: r.ada, qualifier: "speaker" },
      { objectId: r.board, qualifier: "organizer" },
      { objectId: r.board, qualifier: "where" },
      { objectId: r.contract, qualifier: "concerns" },
    ]);
    assert.equal("time" in visit, false);
    const objects = new Set(ocel.objects.map((one: Body) => one.id));
    for (const one of ocel.events) for (const to of one.relationships ?? []) assert.ok(objects.has(to.objectId));
    assert.deepEqual(
      ocel.eventTypes.map((one: Body) => one.name),
      ["inspection", "meeting"],
    );
  },

  // canon:7bexns — Structure and people are exported in Popolo and in FollowTheMoney
  "people are rendered with their stated names and birth, their posts and organisations, and what a standard has no form for is listed":
    async (s, env) => {
      const w = await fullWorld(s, env);
      const r = await scene(w);
      const { export: id } = await Holder.begin(w);
      const popolo = (await rendered(w, id, "popolo")).json;
      const [ada, ben] = [r.ada, r.ben].map((one) => popolo.persons.find((each: Body) => each.id === one));
      assert.deepEqual(
        [ada.name, ada.birth_date, ada.other_names],
        ["Ada Lane", "1970-05-01", [{ name: "A. Lane" }, { name: "Ada Quay" }]],
      );
      assert.deepEqual(["birth_date" in ben, "death_date" in ada], [false, false]);
      const [post] = popolo.posts;
      assert.deepEqual([post.id, post.label, post.organization_id], [r.master, "Harbor Master", r.board]);
      const [{ civicsmith: _, ...membership }, ...others] = popolo.memberships;
      assert.deepEqual(membership, {
        id: r.lines.holds,
        label: "Master of the Harbor",
        role: "appointed",
        person_id: r.ada,
        post_id: r.master,
        start_date: "2020-01-01",
      });
      assert.equal(others.length, 0);
      assert.deepEqual(popolo.civicsmith.notInStandard.sort(), [r.lines.kin, r.lines.owns].sort());
      const ftm = new Map<string, Body>(
        (await rendered(w, id, "ftm_people")).json.entities.map((one: Body) => [one.id, one]),
      );
      assert.deepEqual(ftm.get(r.master).properties, { name: ["Harbor Master"], organization: [r.board] });
      assert.deepEqual(
        [ftm.get(r.lines.kin).schema, ftm.get(r.lines.kin).properties],
        ["Family", { person: [r.ada], relative: [r.ben], relationship: ["sister"], startDate: ["2020-01-01"] }],
      );
      assert.deepEqual(ftm.get(r.lines.owns).properties, { owner: [r.ben], startDate: ["2020-01-01"] });
      assert.deepEqual(ftm.get(r.lines.holds).schema, "Occupancy");
    },

  // canon:qfmd7w — An amount is an exact decimal with a currency; no floating-point arithmetic on money
  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  "money is rendered by its exact digits and how settled its source says it is; only money that moved is a payment, and only a contract's is a release":
    async (s, env) => {
      const w = await fullWorld(s, env);
      const r = await scene(w);
      const { export: id } = await Holder.begin(w);
      const ftm = (await rendered(w, id, "ftm_money")).json;
      const [audited, amended] = [onPage(r.letter, 2), onPage(r.letter, 3)];
      const preliminary = { standing: "preliminary", words: "Preliminary, subject to audit", passage: audited };
      const unread = { standing: "undetermined", why: "not_read" };
      const paid = ftm.entities.find((one: Body) => one.id === r.money.paid);
      assert.deepEqual(paid.properties, {
        amount: ["1000.10"],
        currency: ["USD"],
        payer: [r.board],
        beneficiary: [r.vendor],
        contract: [r.contract],
        purpose: ["payment"],
        date: ["2026-03-01"],
      });
      assert.deepEqual(paid.civicsmith.standing, preliminary);
      const unstated = ftm.entities.find((one: Body) => one.id === r.money.unstated);
      assert.deepEqual(unstated.civicsmith.standing, unread);
      assert.deepEqual(ftm.civicsmith.notInStandard, [r.money.planned]);
      const ocds = (await rendered(w, id, "ocds")).json;
      const [release, plan] = [r.money.paid, r.money.planned].map((one) =>
        ocds.releases.find((each: Body) => each.id === one),
      );
      assert.deepEqual(
        [ocds.version, ocds.publisher, release.ocid],
        ["1.1", { name: "harbor-team" }, `civicsmith-${r.contract}`],
      );
      const [{ value: amount, payer, payee }] = release.contracts[0].implementation.transactions;
      assert.deepEqual([amount, payer.id, payee.name], [{ amount: 1000.1, currency: "USD" }, r.board, "Dredge Works"]);
      assert.deepEqual(
        [release, plan].map((one) => one.civicsmith.standing),
        [preliminary, { standing: "amended", passage: amended }],
      );
      assert.deepEqual([plan.tag, plan.planning], [["planning"], { budget: { description: "adopted" } }]);
      assert.deepEqual([plan.civicsmith.figure.low, plan.civicsmith.figure.high], ["2000000", "3000000"]);
      assert.deepEqual(ocds.civicsmith.notInStandard.sort(), [r.money.toWords, r.money.unstated].sort());
      const fiscal = (await rendered(w, id, "fiscal_data_package")).json;
      const [resource, ...others] = fiscal.resources;
      assert.equal(others.length, 0);
      const rows = new Map<string, Body>(resource.data.map((one: Body) => [one.id, one]));
      assert.equal(rows.size, 4);
      assert.deepEqual(
        [rows.get(r.money.paid).amount, rows.get(r.money.planned).amount_low, "amount" in rows.get(r.money.planned)],
        ["1000.10", "2000000", false],
      );
      const standingIn = (record: string) => {
        const { standing, standing_why: why, standing_words: words, standing_passage: passage } = rows.get(record);
        return [standing, why, words, passage === undefined ? undefined : JSON.parse(passage)];
      };
      assert.deepEqual([r.money.paid, r.money.planned, r.money.unstated].map(standingIn), [
        ["preliminary", undefined, "Preliminary, subject to audit", audited],
        ["amended", undefined, undefined, amended],
        ["undetermined", "not_read", undefined, undefined],
      ]);
      assert.deepEqual(fiscal.model.measures, {
        amount_usd: { source: "amount", resource: resource.name, currency: "USD" },
      });
      const fields = new Set(resource.schema.fields.map((one: Body) => one.name));
      for (const row of rows.values()) for (const name of Object.keys(row)) assert.ok(fields.has(name), name);
    },

  // canon:pg8wrt — Every full export is recorded and every administrator is told
  "a rendering is refused in no known format, from a position no answer gave, and is in the log by its format": async (
    s,
    env,
  ) => {
    const w = await fullWorld(s, env);
    const { export: id } = await Holder.begin(w);
    const asked = (format: string, after: string | null = null) => act(w, takeRendering, { export: id, format, after });
    refusedWith(await asked("csv"), "format_unknown");
    refusedWith(await asked("toString"), "format_unknown");
    refusedWith(await asked("popolo", "1"), "position_unknown");
    const list = ["export_rendering", id, "popolo"];
    for (const after of [
      "",
      "x",
      "null",
      '{"after":null,"list":0}',
      '{"after":null,"list":2,"part":1}',
      '{"after":null,"list":0,"part":-1}',
      '{"after":7,"list":0,"part":1}',
      '{"after":"nowhere","list":0,"part":1}',
      '{"after":"nowhere","list":1,"part":1}',
    ])
      refusedWith(await asked("popolo", forged(list, after)), "position_unknown", after);
    const logged = async () => (await looked(w, exportLog, { after: null }, "admin")).entries[0];
    assert.deepEqual([(await logged())?.rendered, (await logged())?.taken.lastAt], [[], null]);
    for (const format of ["popolo", "ocel", "popolo"] as const) await rendered(w, id, format);
    const entry = await logged();
    assert.deepEqual(entry?.rendered, ["popolo", "ocel"]);
    assert.notEqual(entry?.taken.lastAt, null);
  },

  "a rendering of more records than a part holds goes on in the next, each record in one, those it names by id resolved":
    async (s, env) => {
      const w = await fullWorld(s, env);
      const board = await entity(w, "institution", "Harbor Board");
      const master = await entity(w, "office", "Harbor Master");
      const doc = document(w);
      const people: string[] = [];
      for (let n = 0; n < RENDERING_RECORDS; n += 1) people.push(await entity(w, "person", `Person ${n}`));
      const last = people.at(-1) as string;
      const born = await fact(w, last, "birth", "1980-01-02", doc);
      const holds = await line(w, "holds", last, master, { capacity: "employee" });
      const placed = await line(w, "post_in", master, board);
      const { export: id } = await Holder.begin(w);
      for (const format of ["popolo", "ftm_people"] as const) {
        const first = await rendered(w, id, format);
        assert.deepEqual([first.part, first.json.civicsmith.more], [0, true]);
        assert.ok(first.items <= RENDERING_RECORDS);
        refusedWith(
          await act(w, takeRendering, { export: id, format: "ocel", after: first.after }),
          "position_unknown",
        );
        await purgeOne(w, document(w));
        const second = await rendered(w, id, format, first.after);
        const told = (await looked(w, exportProgress, { export: id })).renderings.find((one) => one.format === format);
        assert.equal(told?.removed, true, "a later part does not make good the first");
        assert.deepEqual([second.part, second.after, second.json.civicsmith.more], [1, null, false]);
        const all = [...items(first.json), ...items(second.json)].map((one) => one.id);
        assert.deepEqual([...all].sort(), [board, master, ...people, holds].sort(), format);
        const bodies = first.body + second.body;
        for (const named of [born, placed]) assert.ok(bodies.includes(named), `${format} ${named}`);
      }
    },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "the record of the kernel and the dimensions is taken whole and verified by their own readings, and holds no declared tie":
    async (s, env) => {
      const w = await fullWorld(s, env);
      assert.deepEqual(readingsUnready(w.exporting), []);
      const r = await scene(w);
      const bytes = bytesOf("The minutes, as captured.");
      document(w, bytes);
      value(await putFile(w.start.captured, sha256(bytes), bytes));
      const holder = await (await Holder.begin(w)).everything();
      const fingerprint = await holder.make();
      const given = { copy: holder.copy(), readings: READINGS, expects: holder.tables, fingerprint };
      const verdict = value(await verifyExport(given));
      assert.deepEqual("findings" in verdict ? verdict.findings.listed : [], []);
      // The scene's documents name captures no one stored, which is said and is no fault of the copy.
      assert.equal(verdict.verdict, "verified_with_remarks");
      assert.equal("counts" in verdict && verdict.counts.files - verdict.counts.filesAbsent, 1);
      const all = [...holder.pages.values()].join();
      assert.ok(all.includes(r.lines.holds));
      for (const kept of [r.tie, "Ann worked there.", "555-0100"]) assert.ok(!all.includes(kept), kept);
    },
});
