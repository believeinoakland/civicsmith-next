// A source's link to a person, the days of an agreement, pausing the watching, a form refused for its fields, a sweep
// taken out of force, files held back, a member's own accounts, and the project an inbox item is for.
import assert from "node:assert/strict";
import test from "node:test";
import { add } from "../src/add.ts";
import { file } from "../src/file.ts";
import { inbox } from "../src/inbox.ts";
import { source } from "../src/source.ts";
import { faultsOf, watched } from "../src/watched.ts";
import { instantOf, isDayAlone, lastInstantOf } from "../src/when.ts";
import { AT, drawn, page, yes } from "./drawing.ts";

const NAME = {
  entry: "e1",
  revealed: { kind: "name" },
  how: "source",
  knownTo: "member",
  consented: [],
  by: "ana",
  at: instantOf("2026-12-31", "17:08"),
  supersededBy: null,
  confirmed: false,
  readers: ["ana"],
  mayRead: true,
  detail: "held",
};
const SOURCE = {
  source: "SRC-1",
  pseudonym: null,
  pseudonymConsented: [],
  known: null,
  withdrawalWaiting: false,
  history: [NAME],
};
const LINK = { link: "PRK-1", sight: ["ana", "cy"], cannotRead: [], by: "bo", at: AT, reads: [{ by: "cy", at: AT }] };
const about = (links: readonly object[], over: object = {}) =>
  drawn(source, { subject: "SRC-1", readings: { source: yes(SOURCE), links: yes(links) }, ...over });

// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:zy2aav — A stored detail names who may read it, and every read is logged
test("a reader of a link is told that it stands, and whom it names once they ask; anybody else sees nothing of one", () => {
  const SAID = "screen.source.person-said";
  const told = about([LINK]);
  assert.ok(told.keys.includes(SAID) && told.keys.includes("screen.source.person-reads"));
  assert.ok(!told.keys.includes("screen.source.person-card"));
  const { args, then } = told.acts.get("read_source_link") ?? assert.fail("not offered");
  assert.deepEqual(args({}), { link: "PRK-1" });
  const who = { source: "SRC-1", person: "ENT-1", evidence: "They told me.", sight: ["ana", "cy"], by: "bo", at: AT };
  then?.({ written: who });
  assert.deepEqual(told.kept, [{ who: { "PRK-1": who } }]);

  const called = yes([{ id: "ENT-1", label: "T. Fenn", kind: "person" }]);
  const asked = about([LINK], {
    memory: { who: { "PRK-1": who } },
    readings: { source: yes(SOURCE), links: yes([LINK]), called },
  });
  assert.ok(asked.text.includes('"T. Fenn"') && asked.text.includes('"They told me."'));
  assert.ok(!asked.acts.has("read_source_link"));

  // One who may write nothing reads what names them all the same, and is offered nothing to say.
  const reading = about([LINK], { capabilities: [] });
  assert.ok(reading.keys.includes(SAID) && !reading.keys.includes("screen.source.person-says"));
  assert.ok(!about([]).keys.includes(SAID));
  assert.ok(!about([], { capabilities: [] }).keys.includes("screen.source.person"));
});

// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
// canon:f5684r — A consent covers one entry for one audience
test("an agreement given by its day alone is told as a day, and one of a day before the detail was recorded says so", () => {
  const now = new Date(instantOf("2026-12-31", "18:00"));
  assert.ok(isDayAlone(instantOf("2026-12-30", "00:00")) && isDayAlone(lastInstantOf("2026-12-30", now)));
  assert.ok(!isDayAlone(instantOf("2026-12-30", "09:10")));
  const consent = (given: string) => ({
    consent: "c1",
    source: "SRC-1",
    of: { detail: { entry: "e1" }, audience: "team" },
    gives: "consent",
    given,
    recorded: AT,
    recordedBy: "ana",
    bySecret: false,
    mayRead: true,
    doubts: [],
  });
  const before = (given: string) =>
    drawn(source, {
      subject: "SRC-1",
      readings: { source: yes(SOURCE), consents: page(consent(given)) },
    }).keys.includes("screen.source.before-entry");
  const days = ["2026-12-30", "2026-12-31"].map((day) => before(instantOf(day, "00:00")));
  assert.deepEqual(days, [true, false]);
});

// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
test("pausing the watching asks for no other reason than its own field, and sends what stands there", () => {
  const { acts } = drawn(watched, {
    administrator: true,
    readings: { watches: yes({ items: [], next: null, paused: null, standings: [] }) },
  });
  const { args, reason } = acts.get("pause_fetching") ?? assert.fail("not offered");
  assert.equal(reason, "own");
  assert.deepEqual(args({ typed: () => "The site is down." }), { reason: "The site is down." });
  assert.deepEqual(args({ typed: () => "" }), { reason: null });
});

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("a sweep refused for what was entered marks each field that is wrong, and no field of the other form", () => {
  const fact = (field: string, code: string) => [
    { name: "field", value: field },
    { name: "reason", code },
  ];
  const facts = [...fact("scope", "address_malformed"), ...fact("budget.perRun", "out_of_bounds")];
  const each = [
    { field: "scope", fault: "address_malformed" },
    { field: "budget.perRun", fault: "out_of_bounds" },
  ];
  assert.deepEqual(faultsOf({ code: "fields_refused", facts } as never), each);
  assert.deepEqual(faultsOf({ code: "not_joined", facts } as never), []);
  const HTTPS = "screen.watched.https";
  const { acts, kept, keys } = drawn(watched, { subject: "PROJ-1" });
  acts.get("draft_sweep")?.refused?.({ code: "fields_refused", facts });
  assert.deepEqual(kept, [{ faults: { of: "sweep", each, nth: 1 } }]);
  assert.ok(!keys.includes(HTTPS));
  const marked = (of: "sweep" | "request") =>
    drawn(watched, { subject: "PROJ-1", memory: { faults: { of, each, nth: 1 } } }).keys;
  const sweep = marked("sweep");
  const at = ["screen.watched.sites", HTTPS, "screen.watched.pages"].map((key) => sweep.lastIndexOf(key));
  assert.deepEqual(
    at,
    [...at].sort((a, b) => a - b),
  );
  assert.ok(sweep.includes(HTTPS) && !marked("request").includes(HTTPS));
});

// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
test("a sweep that was taken out of force is never said to have been put in force by nobody", () => {
  const sweep = (state: string) => ({
    sweep: "SWEEP-1",
    version: "v",
    fields: {
      title: "Town pages",
      scope: ["https://a.example"],
      pages: ["https://a.example/p"],
      terms: [],
      paths: [],
      formats: [],
      cadence: "weekly",
      budget: { perRun: 9, backlog: 9 },
      archiveSave: "ask",
    },
    project: "PROJ-1",
    state,
    ratified: null,
    takenOut: state === "unratified" ? null : { by: "ana", at: AT, reason: null, code: null },
    behind: { member: "ana", since: AT, active: true },
    from: null,
    running: { next: null, due: false, overdue: false, runs: false, why: ["not_in_force"] },
    waiting: 0,
    conditions: [],
    last: null,
    standings: [],
  });
  const nobody = (state: string) =>
    drawn(watched, { subject: "SWEEP-1", readings: { sweep: yes(sweep(state)) } }).keys.some((key) =>
      key.endsWith("not_in_force"),
    );
  assert.deepEqual([nobody("unratified"), nobody("out_of_force")], [true, false]);
});

// canon:6ee1tw — Opening a file
test("each file held back is named by its document, and one held with a document says so", () => {
  const hold = (id: string, held: string) => ({
    hold: id,
    document: "INFO-1",
    file: held,
    engine: "clamav",
    findings: [],
    warning: false,
    placed: AT,
    word: null,
  });
  const document = { document: "INFO-1", capture: "aa", name: "gate.txt", address: null, uncaptured: null };
  const holds = (...items: readonly object[]) =>
    drawn(file, { readings: { holds: yes({ given: { items, next: null }, each: [yes(document)] }) } });
  const own = holds(hold("h1", "aa"));
  assert.ok(own.text.includes('"gate.txt"') && !own.keys.includes("screen.file.held-with"));
  assert.ok(holds(hold("h1", "bb")).keys.includes("screen.file.held-with"));
});

// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
test("a member finds their own accounts where they add one, and can take one back or open one that is kept", () => {
  const account = { observation: "OBS-1", words: "The gate was open.", at: AT, keptTo: "PROJ-1", withdrawn: null };
  const offered = (over: object) => {
    const { acts } = drawn(add, { memory: { way: "saw" }, readings: { accounts: page({ ...account, ...over }) } });
    return ["withdraw_observation", "open_observation"].map((op) => acts.has(op));
  };
  const withdrawn = { at: AT, reason: "It was the other gate." };
  assert.deepEqual(
    [offered({}), offered({ keptTo: null }), offered({ withdrawn })],
    [
      [true, true],
      [true, false],
      [false, false],
    ],
  );
});

// canon:tgj7tp — The doorbell's inbox, as members see it
test("an item is moved in for the project the member chose, or for none", () => {
  const item = {
    item: "KNOCK-1",
    kind: "knock",
    status: "new",
    received: AT,
    file: { name: "notes.txt", mediaType: "text/plain", bytes: 9 },
    words: null,
    contact: null,
    pseudonym: null,
    source: null,
    answer: null,
    handled: null,
    expunged: null,
    document: null,
    project: null,
    holdsPublication: false,
    fileStayed: false,
    standings: [],
  };
  const projects = yes([
    { project: "PROJ-1", name: "Pier 7", position: "member", sight: "discoverable", active: true },
  ]);
  const { acts } = drawn(inbox, { subject: "KNOCK-1", readings: { item: yes(item), projects } });
  const { args } = acts.get("pull_item") ?? assert.fail("not offered");
  const purpose = (project: string | null) => {
    const chosen = (name: string) => (name === "letter" ? "C" : name === "project" ? project : null);
    const made = args({ chosen, reason: "It bears on the pier." });
    return (made as { stated: { purpose: object } }).stated.purpose;
  };
  assert.deepEqual(purpose("PROJ-1"), { question: null, project: "PROJ-1" });
  assert.deepEqual([purpose(""), purpose(null)], Array(2).fill({ question: null, project: null }));
});
