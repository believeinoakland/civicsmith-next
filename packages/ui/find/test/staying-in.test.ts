// Which act of Public registers is offered for a document that the record holds: the one that asks no site, until the
// register turns out to need its site asked. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { actsIn, keysIn, type Reading } from "@civicsmith/ui-shell";
import { registers } from "../src/registers.ts";

const AT = "2026-10-04T16:12:00.000Z";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const FIGURE = { figure: 3, how: "stated", at: AT };
const REGISTER = {
  register: "fec",
  kind: "campaign_finance",
  name: "Donations",
  source: "A commission",
  address: "https://example.org/",
  listed: { from: "profiles", basis: "" },
  access: "open",
  bytes: FIGURE,
  rows: FIGURE,
  parts: [],
  columns: [{ heading: "Name", keeps: true, role: { holds: "name", part: null } }],
  useLimit: null,
  asksOne: [],
  waits: null,
  held: null,
};
const CHOSEN = { id: "INFO-1", name: "donations.csv", place: null };
const IMPORT = {
  import: "RIMP-1",
  register: "fec",
  parts: null,
  filter: {},
  covers: [],
  for: "team",
  behind: { member: "ana" },
  watched: { watched: false, why: "no_project" },
  until: null,
  last: {
    reading: "READ-1",
    as: "ana",
    files: [],
    began: AT,
    ended: AT,
    doing: "done",
    cut: null,
    rows: { added: 0, changed: 0, behind: 0, gone: 0, notFound: 0, held: 0, undetermined: 0, passedOver: 0 },
    unsaid: [],
  },
};
const planFrom = (from: object) => ({
  plan: "PLAN-1",
  register: "fec",
  parts: null,
  filter: {},
  from,
  for: "team",
  files: [],
  ...{ asks: FIGURE, keeps: FIGURE, adds: FIGURE, changes: FIGURE, behind: FIGURE, holds: FIGURE },
  minutes: 1,
  inStretches: true,
  leftOut: [],
  watched: { watched: false, why: "no_project" },
  counted: { count: "not_asked" },
});

type Offered = {
  readonly args: (given: object) => unknown;
  readonly refused?: (came: { readonly code: string }) => void;
};
function drawn(memory: object, register: object = {}) {
  const readings: Readonly<Record<string, Reading<never>>> = {
    all: yes({ items: [{ ...REGISTER, ...register }], next: null }),
    imports: yes({ given: { items: [IMPORT], next: null }, each: [] }),
  };
  const remembered: object[] = [];
  const view = registers.draw({
    address: { subject: null, within: null, secret: null },
    beside: null,
    me: { member: "ana" },
    offers: () => true,
    go: () => {},
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? { is: "waiting" } }),
    memory: { ...registers.memory, register: "fec", ...memory },
    remember: (some: object) => void remembered.push(some),
    liking: { language: "en" },
    now: () => Date.parse(AT),
  } as unknown as Parameters<typeof registers.draw>[0]);
  const find = (part: unknown, op: string): Offered | undefined => {
    if (typeof part !== "object" || part === null) return undefined;
    const at = part as { readonly is?: string; readonly op?: string; readonly options?: Offered };
    if (at.is === "act" && at.op === op) return at.options;
    return Object.values(part)
      .map((one) => find(one, op))
      .find((one) => one !== undefined);
  };
  const given = { typed: () => "", chosen: () => null, ticked: () => [] };
  return {
    remembered,
    says: (key: string) => (keysIn(view) as readonly string[]).includes(`screen.registers.${key}`),
    /** Which of two acts are offered, the one that asks no site first. */
    offers: (...ops: readonly [string, string]) => ops.map((op) => actsIn(view).includes(op)),
    sends: (op: string) => (find(view, op) ?? assert.fail(op)).args(given) as Readonly<Record<string, unknown>>,
    refuses: (op: string, code: string) => (find(view, op) ?? assert.fail(op)).refused?.({ code }),
  };
}

const PLAN = ["plan_held_register_import", "plan_register_import"] as const;
const BRING = ["import_held_register", "import_register"] as const;
const FROM = { at: "document", document: "INFO-1" };

// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
test("a document is planned by the act that asks no site, and its source by the one that says that it does", () => {
  const here = drawn({ document: CHOSEN });
  assert.deepEqual(here.offers(...PLAN), [true, false]);
  assert.equal(here.sends(PLAN[0])["document"], "INFO-1");
  assert.ok(here.says("document-read-here") && !here.says("headings-apart"));
  const there = drawn({});
  assert.deepEqual(there.offers(...PLAN), [false, true]);
  assert.deepEqual(there.sends(PLAN[1])["from"], { at: "source" });
  // One behind an account waits for its document, and its source is asked nothing meanwhile.
  const closed = drawn({}, { access: "account" });
  assert.deepEqual(closed.offers(...PLAN), [true, false]);
  assert.deepEqual(closed.sends(PLAN[0]), { missing: "screen.registers.document-needed" });
});

test("a register whose site turns out to be needed is asked for by the act that says so, and the page says why", () => {
  const first = drawn({ document: CHOSEN });
  first.refuses(PLAN[0], "document_unknown");
  assert.deepEqual(first.remembered, []);
  first.refuses(PLAN[0], "site_needed");
  assert.deepEqual(first.remembered, [{ siteNeeded: "fec" }]);
  const then = drawn({ document: CHOSEN, siteNeeded: "fec" });
  assert.deepEqual(then.offers(...PLAN), [false, true]);
  assert.deepEqual(then.sends(PLAN[1])["from"], FROM);
  assert.ok(then.says("headings-apart") && !then.says("document-read-here"));
  // What is known of one register is not said of another.
  assert.deepEqual(drawn({ document: CHOSEN, siteNeeded: "other" }).offers(...PLAN), [true, false]);
});

test("a plan is brought in, and worked out again, by acts that go by where its rows are from", () => {
  const here = drawn({ plan: planFrom(FROM) });
  assert.deepEqual(
    [here.offers(...BRING), here.offers(...PLAN)],
    [
      [true, false],
      [true, false],
    ],
  );
  assert.equal(here.sends(PLAN[0])["document"], "INFO-1");
  assert.ok(here.says("bytes-read-here") && !here.says("bytes-asked"));
  const needed = drawn({ plan: planFrom(FROM), siteNeeded: "fec" });
  assert.deepEqual(
    [needed.offers(...BRING), needed.offers(...PLAN)],
    [
      [false, true],
      [false, true],
    ],
  );
  assert.deepEqual(needed.sends(PLAN[1])["from"], FROM);
  assert.ok(needed.says("headings-apart"));
  const there = drawn({ plan: planFrom({ at: "source" }) });
  assert.deepEqual(
    [there.offers(...BRING), there.offers(...PLAN)],
    [
      [false, true],
      [false, true],
    ],
  );
  assert.ok(!there.says("headings-apart"));
  assert.ok(there.says("bytes-asked") && !there.says("bytes-read-here"));
});

test("an import is read again from a document by the act that asks no site, unless its register needs its site", () => {
  // Its source is offered too, beside it, by the act that says that it goes out.
  const here = drawn({ again: "RIMP-1", newer: CHOSEN });
  assert.deepEqual(here.sends("read_held_register_again"), {
    import: "RIMP-1",
    document: "INFO-1",
    stated: [],
    reason: null,
  });
  assert.deepEqual(here.sends("read_register_import_again")["from"], { at: "source" });
  const needed = drawn({ again: "RIMP-1", newer: CHOSEN, siteNeeded: "fec" });
  assert.deepEqual(needed.offers("read_held_register_again", "read_register_import_again"), [false, true]);
  assert.ok(needed.says("headings-apart"));
});

test("a document that holds an unlisted register's file is looked at by the act that asks no site", () => {
  const view = drawn({ fileIn: CHOSEN });
  assert.deepEqual(view.sends("look_at_held_register"), { document: "INFO-1", inside: null });
  assert.deepEqual(view.offers("look_at_held_register", "look_at_register"), [true, true]);
});
