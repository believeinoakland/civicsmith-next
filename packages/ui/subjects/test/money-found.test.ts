// How a figure is found that names nobody, by the document it was read from; what the picture has of several figures
// between the same two; and why a reading has the letter it has. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { FactLabel, MoneyFact, Party } from "@civicsmith/substrate-money";
import type { Reading } from "@civicsmith/ui-shell";
import type { Source } from "../src/choosing.ts";
import { moneyTrail } from "../src/money.ts";
import { linesOf } from "../src/money-graph.ts";
import { type Memory, type ReadThere, readFrom, type SetRead } from "../src/money-page.ts";
import { OPS } from "../src/ops.ts";
import type { Names } from "../src/parts.ts";
import { asksOf, shown } from "./shown.ts";

const AT = "2026-12-29T10:00:00.000Z" as MoneyFact["at"];
const BY = "ann" as MoneyFact["by"];
const NAMES: Names = {
  entity: (id) => ({ label: `Named ${id}`, kind: "body" }),
  document: () => "unseen",
  event: () => "unseen",
};
const SOURCE: Source = {
  passage: { document: "INFO-1", extent: { kind: "document", ref: "document" } } as Source["passage"],
  document: { name: "Budget", address: null },
  excerpt: null,
};
const side = (entity: string): Party => ({
  ...{ stated: true, entity: entity as never, fund: null, account: null, asWritten: null, identifier: null },
});
const figure = (id: string, more: Partial<MoneyFact> = {}): MoneyFact => ({
  ...{ id: id as MoneyFact["id"], kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash" },
  figure: { asRead: "£36,000.00", value: "36000.00", sign: "+", precision: "exact", currency: "GBP" },
  period: { period: { value: "2026-09-04", precision: "day", zone: "Europe/London" }, fiscal: null },
  ...{ standing: { standing: "undetermined", why: "not_read" }, standingRemoved: [], debtPart: null },
  ...{ payer: side("ENT-1"), payee: side("ENT-2"), balanceClass: null, buys: null, concerns: [] },
  ...{ source: { passage: SOURCE.passage }, method: "typed", attestations: [], inquiry: null },
  grade: { reading: { scale: "capture", letter: "C" }, parties: null },
  ...{ by: BY, at: AT, withdrawn: null },
  ...more,
});
const trail = (facts: readonly MoneyFact[]): Reading<SetRead> => {
  const acts = facts.map(({ id }) => ({ fact: id, act: "include" as const, reason: "The same pier.", by: BY, at: AT }));
  return {
    is: "read",
    value: {
      given: {
        ...{ id: "MSR-1" as SetRead["given"]["id"], purpose: "trail", label: "Pier 7", concerns: null, focus: null },
        ...{ by: BY, at: AT, reason: null, included: acts, acts, removed: [], proposed: [] },
      },
      more: Object.fromEntries(
        facts.map((fact) => [
          fact.id,
          {
            is: "read",
            value: {
              given: {
                ...{
                  fact,
                  adjustments: [],
                  standings: [],
                  ties: [],
                  removed: [],
                  mayBeOne: { facts: [], more: false },
                },
                states: { states: [], others: [], said: [], removed: [] },
              },
              names: NAMES,
            },
          },
        ]),
      ),
    },
  };
};

const LABEL: FactLabel = {
  ...{ figure: "1,250,000", currency: "GBP", kind: "allocation", phase: "adopted", stage: null },
  ...{ standing: "undetermined", payer: { stated: false }, payee: { stated: false }, withdrawn: false },
  period: { period: { value: "2026-04-01/2027-03-31", precision: "edtf", zone: "Europe/London" }, fiscal: null },
};
type Sides = Readonly<Record<string, Partial<FactLabel>>>;
const BRINGING: Partial<Memory> = { form: "bring", broughtFrom: { words: "", chosen: SOURCE } };

// canon:tkg27c — The member starts a money trail and includes or leaves out each item with a reason
test("a figure that names nobody is found by the document it was read from, and put in the trail or left out there", () => {
  const asks = asksOf(moneyTrail, "MSR-1", BRINGING);
  assert.ok(asks["read-there"]?.includes('"document":"INFO-1"') && asks["read-there-went"] !== undefined);
  assert.equal(asksOf(moneyTrail, "MSR-1", { ...BRINGING, form: "" })["read-there"], undefined);

  const drawn = (facts: readonly string[], more = false, labels?: ReadThere["labels"], sides: Sides = {}) => {
    const there: ReadThere = {
      ...{ facts, more },
      labels: labels ?? {
        is: "read",
        value: { given: facts.map((id) => ({ id, label: { ...LABEL, ...sides[id] } })), names: NAMES },
      },
    };
    const page = shown(
      moneyTrail,
      "MSR-1",
      {
        set: trail([figure("MNY-1")]),
        "read-there": { is: "read", value: there },
        "read-there-went": { is: "read", value: [] },
      },
      BRINGING,
    );
    const said = ["none", "all", "more", "rows"].map((key) => page.says(`screen.money.bring-source-${key}`));
    // What the rows of the trail itself offer names the figure that is in it.
    const acts = page
      .of(OPS.actInSet)
      .map(({ args }) => args({ reason: "The pier's line." }) as { readonly fact: string; readonly act: string })
      .filter(({ fact }) => fact !== "MNY-1");
    return { ...page, said, acts };
  };
  const [one, other] = [drawn(["MNY-1", "MNY-2"]), drawn(["MNY-1", "MNY-2"], true, { is: "unreached" })];
  assert.deepEqual(
    [one.said, other.said],
    [
      [0, 0, 0, 1],
      [0, 0, 1, 1],
    ],
  );
  assert.ok(one.text.includes("1,250,000"));
  const put = { set: "MSR-1", fact: "MNY-2", reason: "The pier's line." };
  assert.deepEqual(
    [one.acts, other.acts],
    [
      [
        { ...put, act: "include" },
        { ...put, act: "exclude" },
      ],
      [],
    ],
  );
  assert.deepEqual(
    [drawn([]).said, drawn(["MNY-1"]).said],
    [
      [1, 0, 0, 1],
      [0, 1, 0, 1],
    ],
  );

  // Two of one amount are told apart by whom the money goes to, and else by their numbers.
  const to = (entity: string) => ({ payee: { stated: true, entity: entity as never } }) as const;
  const alike = (sides: Sides) => {
    const { says, text } = drawn(["MNY-2", "MNY-3"], false, undefined, sides);
    return [says("screen.money.alike-figures"), text.includes("Named ENT-2"), text.includes("Named ENT-3")];
  };
  assert.deepEqual(alike({ "MNY-2": to("ENT-2"), "MNY-3": to("ENT-3") }), [0, true, true]);
  assert.deepEqual(alike({ "MNY-2": to("ENT-2"), "MNY-3": to("ENT-2") }), [1, true, false]);

  const many = Array.from({ length: 60 }, (_, nth) => `MNY-${nth}`);
  const first = readFrom(many, null);
  assert.deepEqual([...first, ...readFrom(many, first.at(-1) ?? null)], many);
});

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("the figure that another one changes is chosen by its period too, and by its number where two still read alike", () => {
  const apart = (period?: MoneyFact["period"]) =>
    shown(
      moneyTrail,
      "MSR-1",
      {
        set: trail([figure("MNY-1"), figure("MNY-2", period === undefined ? {} : { period })]),
        zone: { is: "read", value: "Europe/London" },
      },
      { form: "read" },
    ).says("screen.money.alike-choices");
  const day = { value: "2026-11-27", precision: "day", zone: "Europe/London" } as const;
  assert.deepEqual([apart(), apart({ period: day, fiscal: null })], [1, 0]);
});

// canon:swmen6 — A total is a calculation, never entered again as a money fact; a read answers facts, never a total
test("several figures between the same two are one line for each direction, each listed on it, with the weakest grade or none", () => {
  const graded = (letter: "B" | "C"): Partial<MoneyFact> => {
    const grade = { scale: "connection", letter } as const;
    return {
      grade: { reading: { scale: "capture", letter: "C" }, parties: { from: grade, to: grade, weaker: grade } },
    };
  };
  const all = [
    figure("MNY-1", graded("B")),
    figure("MNY-2", { ...graded("C"), stage: "encumbered" }),
    figure("MNY-3", graded("B")),
    figure("MNY-4", { ...graded("B"), payer: side("ENT-2"), payee: side("ENT-1") }),
  ];
  const lines = (figures: readonly MoneyFact[]) => linesOf(figures.map((fact) => ({ fact, names: NAMES })));
  // From, to, and a row for each figure; of one figure, its kind.
  assert.deepEqual(
    lines(all).map(({ from, to, grade, card }) => [from, to, grade, card.length]),
    [
      ["ENT-1", "ENT-2", "C", 5],
      ["ENT-2", "ENT-1", "B", 3],
    ],
  );
  const [{ grade, word } = { grade: "C", word: null }] = lines([figure("MNY-1", graded("B")), figure("MNY-2")]);
  assert.equal(grade, null);
  assert.ok(JSON.stringify(word).includes("screen.money.graph-figures") && !JSON.stringify(word).includes("000"));
  // Two whom their sources name only in words, or not at all, may be others each time.
  const unstated = (id: string) => figure(id, { payee: { stated: false } });
  assert.equal(lines([unstated("MNY-1"), unstated("MNY-2")]).length, 2);
});

// canon:gf8az9 — Until reading figures from PDFs is measured and passed, a PDF figure enters as a member's typed transcription, and a second member's attestation raises its grade
test("a figure typed from its document says why it has its letter and what would raise it, and no other figure does", () => {
  const told = (more: Partial<MoneyFact>) => {
    const { says } = shown(moneyTrail, "MSR-1", { set: trail([figure("MNY-1", more)]) });
    return [says("screen.money.read-once"), says("screen.money.read-vouched")];
  };
  assert.deepEqual(told({}), [1, 0]);
  assert.deepEqual(
    told({
      attestations: [{ by: "ben" as MoneyFact["by"], at: AT }],
      grade: { reading: { scale: "capture", letter: "B" }, parties: null },
    }),
    [0, 1],
  );
  assert.deepEqual(told({ source: { fact: "MNY-2" as MoneyFact["id"] } }), [0, 0]);
});
