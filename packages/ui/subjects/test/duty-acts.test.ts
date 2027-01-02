// The page of a table of the acts that one duty covers: what it is of and by which minute, what it leaves out, and how the
// duty stood to each act as the table's maker could see it. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { FrozenOf, Table } from "@civicsmith/substrate-datasets";
import type { Reading } from "@civicsmith/ui-shell";
import { askDutyActs } from "../src/acts-duty.ts";
import { calculation } from "../src/calculation.ts";
import { OPS } from "../src/ops.ts";
import { dueDateOf } from "../src/parts.ts";
import { shown } from "./shown.ts";

type OfDuty = Extract<FrozenOf, { readonly of: "occurrences" }>;
const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const KEY = "f".repeat(64) as Table["key"];
const FROZEN: OfDuty = {
  ...{ of: "occurrences", obligation: "DUT-9" as OfDuty["obligation"], version: 2 },
  ...{ asOf: "2026-12-20T09:31:00Z" as OfDuty["asOf"], from: "2026-01-01", to: "2026-12-31" },
  ...{ classBy: { by: "kind" }, outside: 3, canceled: 0, undated: 2 },
};
const ACT = "Answer the request";
/** What a duty says: what it is, who owes it, what is owed and what sets it off. */
const said = (modality = "duty", obligor = "ENT-2", act = ACT, kind = "event") => ({
  ...{ modality, obligor, performance: { act }, trigger: { kind } },
});
/** The duty as it is now, with its versions; the table goes by the second. */
const DUTY = {
  ...{ id: "DUT-9", version: 2, fields: said(), withdrawn: null },
  versions: [1, 2].map((version) => ({ version, fields: said() })),
};
const COLUMNS = [
  ...["event", "act", "provision", "covered", "decider", "subject", "subject_class", "relationship"],
  ...["date", "month", "year", "reason_said", "reason", "state"],
];
/** An act's row: what the table says of how the duty stood to it, and of the reason. */
const act = (row: number, some: Readonly<Record<string, string>>) => {
  const all: Readonly<Record<string, string>> = {
    ...{ event: `EVT-${row}`, act: "waiver", provision: 'STD-1#"§ 4"', decider: "ENT-2", subject: "ENT-5" },
    ...{ subject_class: "person", relationship: "none held", date: "2026-02-03", month: "2026-02", year: "2026" },
    ...some,
  };
  return { row, cells: COLUMNS.map((name) => all[name] ?? null) };
};
const OVERDUE = act(1, { covered: "yes", state: "overdue", reason_said: "not_looked_for" });
const NOT_OWED = act(2, { covered: "no" });
const ENDED = act(3, { covered: "ended", state: "discharged", reason_said: "stated", reason: "It was lost." });
const UNTOLD = act(4, { covered: "not_told", state: "undetermined", reason_said: "none_stated" });
const MET = act(5, { covered: "yes", state: "met", reason_said: "not_looked_for" });

const given = (rows: readonly object[], frozen: Partial<OfDuty>) => ({
  table: {
    ...{ key: KEY, capture: null, extent: null, header: COLUMNS, rows: rows.length, bytes: 900 },
    columns: COLUMNS.map((name) => ({ name, type: name === "date" ? "date" : "string", resolves: null })),
    ...{ undetermined: { count: 0, listed: [] }, leftOut: null, vintage: null, supersededBy: null, unordered: null },
    ...{ editionsRemoved: [], standing: { standing: "undetermined" }, standingRemoved: [], sourceDate: null },
    resolution: { undetermined: "not_stated", said: null },
    ...{ focus: "PROJ-1", frozen: { ...FROZEN, ...frozen }, by: "ana", at: "2026-12-20T09:30:10.000Z" },
  },
  rows: { items: rows, next: null },
});
type Some = {
  readonly duty?: object | null;
  readonly frozen?: Partial<OfDuty>;
  readonly stands?: Reading<unknown>;
  readonly projects?: Reading<unknown>;
};
const page = (rows: readonly object[], { duty = {}, frozen = {}, stands, projects }: Some = {}) => {
  const table = given(rows, frozen);
  const names = {
    entity: (id: string) => ({ label: `Name of ${id}`, kind: "office" }),
    document: () => "unseen",
    event: (id: string) =>
      id === "EVT-4"
        ? "unseen"
        : { kind: "waiver", when: null, putOff: false, participants: [], concerns: [], within: null },
  };
  return shown(calculation, `table-${KEY}`, {
    table: yes({
      given: table,
      more: {
        rows: yes({ given: table, names, rules: new Map() }),
        duty:
          duty === null
            ? { is: "refused", refusal: { code: "obligation_unknown" }, op: null }
            : yes({ given: { ...DUTY, ...duty }, names }),
        stands: stands ?? yes({ now: "same" }),
      },
    }),
    ...(projects !== undefined && { projects }),
  });
};
const WORD = "screen.calculation.acts";

// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
// canon:4ahvgz — Every read of occurrences names the date it is read as of
test("a table of a duty's acts says what it is of, by which minute, and what it leaves out, before any act", () => {
  const { text, says } = page([OVERDUE]);
  const order = [
    ...[`"${WORD}-of"`, ACT, "Name of ENT-2", `"${FROZEN.asOf}"`, `"${WORD}-left-out"`],
    ...[`"${WORD}-duty-outside"`, `"${WORD}-undated"`, `"${WORD}-duty-held-only"`, `"${WORD}-duty-again"`],
    ...[`"${WORD}-rows"`, `"${WORD}-duty-asks"`, `"${WORD}-duty-behind"`],
  ];
  const places = order.map((one) => text.indexOf(one));
  assert.ok(
    places.every((at, nth) => at > (places[nth - 1] ?? -1)),
    JSON.stringify(places),
  );
  assert.ok(text.includes(`"${dueDateOf("DUT-9")}"`));
  // A number that is none isn't told, and what is said of uses alone isn't said of a duty's acts.
  for (const key of ["canceled", "duty-none-left-out", "linked-only", "class", "none-left-out"])
    assert.equal(says(`${WORD}-${key}`), 0, key);
  assert.equal(page([OVERDUE], { frozen: { outside: 0, undated: 0 } }).says(`${WORD}-duty-none-left-out`), 1);
});

// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
// canon:8ghvb1 — Undetermined is a first-class answer
test("how the duty stood to each act is told in its state's word, with why where nothing was owed, it ended or it can't be told", () => {
  const { says } = page([OVERDUE, NOT_OWED, ENDED, UNTOLD]);
  const states = (["overdue", "discharged", "undetermined"] as const).map((one) => says(codeWord("obligations", one)));
  assert.deepEqual(states, [1, 1, 1]);
  const keys = ["overdue", "duty-asks", "duty-not-in-force", "duty-ended", "duty-not-told"];
  assert.deepEqual(
    keys.map((key) => says(`${WORD}-${key}`)),
    [1, 1, 1, 1, 1],
  );
  // The reader may see what met it though the maker couldn't, so it isn't said that nothing they see does.
  assert.equal(says("screen.subject.overdue-asks"), 0);
  // An act that nothing was owed for has no reason to tell of, and words are told only where there are any.
  assert.deepEqual(
    (["reason_said", "reason", "decider", "provision"] as const).map((one) => says(codeWord("acts-table", one))),
    [3, 1, 0, 0],
  );
  assert.equal(says(`${WORD}-duty-ties`), 4);
  assert.equal(says("screen.power.cant-show"), 1);
  assert.equal(page([MET]).says(`${WORD}-duty-asks`), 0);
});

// canon:xpbt1b — What would fall due after its source ended is no longer owed
test("a prohibition's table shows its head alone, one of a duty withdrawn stays as made, and one of a duty not shown says so", () => {
  const of = (some: Some) => {
    const { says, of: acts } = page([OVERDUE], { frozen: { outside: 0, undated: 0 }, ...some });
    const keys = ["duty-unseen", "duty-withdrawn", "duty-none-left-out", "duty-asks", "overdue", "rows"];
    return [...keys.map((key) => says(`${WORD}-${key}`)), acts(OPS.freezeOccurrences).length];
  };
  assert.deepEqual(of({}), [0, 0, 1, 1, 1, 1, 1]);
  const barred = said("prohibition");
  assert.deepEqual(of({ duty: { version: 3, fields: barred } }), [0, 0, 0, 0, 0, 0, 0]);
  // So does one that was a prohibition when the table was made, and is a duty now.
  assert.deepEqual(of({ duty: { version: 3, versions: [{ version: 2, fields: barred }] } }), [0, 0, 0, 0, 0, 0, 0]);
  const withdrawn = { by: "ana", at: "2026-12-28T10:00:00.000Z", reason: "Held twice." };
  assert.deepEqual(of({ duty: { withdrawn }, stands: yes({ now: "differ" }) }), [0, 1, 0, 0, 1, 1, 0]);
  assert.deepEqual(of({ duty: null }), [1, 0, 0, 0, 0, 0, 0]);
});

// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
test("a duty that was changed since is told as it was then, so how one office's duty stood isn't told of another", () => {
  const fields = said("duty", "ENT-7", "Publish the answer");
  const { text, says } = page([OVERDUE], {
    duty: { version: 3, fields, versions: [...DUTY.versions, { version: 3, fields }] },
  });
  assert.deepEqual(
    [ACT, "Name of ENT-2", "Publish the answer", "Name of ENT-7"].map((one) => text.includes(one)),
    [true, true, false, false],
  );
  assert.deepEqual([says(`${WORD}-duty-changed`), page([OVERDUE]).says(`${WORD}-duty-changed`)], [1, 0]);
});

// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
test("it can be made again as of now by the same asking, whether or not it would read the same, and in no project not joined", () => {
  const again = (some: Some) => {
    const { says, of } = page([OVERDUE], some);
    const told = ["duty-differ", "untold", "again-not-joined"].map((key) => says(`${WORD}-${key}`));
    return [told, of(OPS.freezeOccurrences)[0]?.args({})];
  };
  const asked = {
    ...{ obligation: "DUT-9", asOf: "2026-12-30T12:01:00Z", from: "2026-01-01", to: "2026-12-31" },
    ...{ classBy: { by: "kind" }, focus: "PROJ-1" },
  };
  const joined = yes([{ project: "PROJ-1", name: "Harbor", position: "joined" }]);
  assert.deepEqual(again({ projects: joined }), [[0, 0, 0], asked]);
  assert.deepEqual(again({ projects: joined, stands: yes({ now: "differ" }) }), [[1, 0, 0], asked]);
  assert.deepEqual(again({ projects: joined, stands: { is: "unreached" } }), [[0, 1, 0], asked]);
  assert.deepEqual(again({ projects: yes([]) }), [[0, 0, 1], { ...asked, focus: null }]);
  // Of a duty that no event sets off any more the act would be refused, so it isn't offered.
  const dated = { version: 3, fields: said("duty", "ENT-2", ACT, "date") };
  assert.deepEqual(again({ projects: yes([]), duty: dated, stands: yes({ now: "untold" }) }), [[0, 1, 0], undefined]);
});

/** An ask as it stands: its request, and what is asked of its answer in turn. */
type Held = {
  readonly request: { readonly op: string };
  readonly each?: { readonly then: (answer: unknown) => readonly Held[] };
};
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("of the acts only what the page shows is asked, and so no rule that no column names", () => {
  const table = given([OVERDUE], {});
  const { rows } = askDutyActs(table.table as unknown as Table, FROZEN, []);
  const ops = ((rows as unknown as Held).each?.then(table) ?? []).map(({ request }) => request.op);
  assert.deepEqual([ops.includes("read_event"), ops.includes("read_norm")], [true, false]);
});
