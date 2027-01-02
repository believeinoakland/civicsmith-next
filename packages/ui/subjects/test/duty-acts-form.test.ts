// Making a table of a duty's acts from the duty's page: of which duty it is offered, what it sends, and that one form
// stands open at a time. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { dueDate } from "../src/due-date.ts";
import { OPS } from "../src/ops.ts";
import { asksOf, shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const NONE = { occurrences: [], undated: [], outside: [], notOwed: [], unread: [], removed: [] };
const day = { value: "2026-03-10", precision: "day", zone: "America/Los_Angeles" };
const names = {
  entity: () => ({ label: "Town Clerk", kind: "office" }),
  document: () => "unseen",
  event: () => "unseen",
};
type Some = { readonly fields?: object; readonly withdrawn?: object; readonly within?: string };
type Memory = typeof dueDate.memory;
/** The page of a duty that an event sets off, or of what is given in its place. */
function page(
  { fields = {}, withdrawn, within }: Some = {},
  memory: Partial<Memory> = {},
  projects?: Reading<unknown>,
) {
  const given = {
    ...{ id: "DUT-1", version: 1, passagesRemoved: [], withdrawn: withdrawn ?? null, versions: [{ version: 1 }] },
    fields: {
      ...{ modality: "duty", obligor: "ENT-2", performance: { act: "Answer it" }, matter: null, reported: [] },
      source: { kind: "practice", statement: "Letters are answered.", cites: [] },
      trigger: { kind: "event", eventKind: "vote", entity: "ENT-2" },
      due: { basis: "rule", statedBy: "law", norm: null, date: null },
      ...fields,
    },
    adoption: { by: "ana", at: "2026-10-05T10:00:00.000Z", clause: "paragraph 4", inText: true },
  };
  let view: unknown;
  const draw = (one: Parameters<typeof dueDate.draw>[0]) => {
    const drawn = dueDate.draw({ ...one, address: { ...one.address, within: within ?? null } });
    view = drawn;
    return drawn;
  };
  const readings = {
    facts: yes({ items: [], next: null, removed: [], read: { sources: 1, refused: [] } }),
    duty: yes({ given, names }),
    beside: yes({ given, more: { ahead: yes({ ahead: NONE }) } }),
    occurrences: yes(NONE),
    ...(projects !== undefined && { projects }),
  };
  return { ...shown({ memory: dueDate.memory, draw }, "DUT-1", readings, memory), view };
}
/** Presses a button of a view, by its key. */
function press(view: unknown, key: string): void {
  const found = (at: unknown): (() => void) | undefined => {
    if (typeof at !== "object" || at === null) return undefined;
    if ("key" in at && at.key === key && "does" in at) return at.does as () => void;
    return Object.values(at)
      .map(found)
      .find((one) => one !== undefined);
  };
  (found(view) ?? assert.fail(key))();
}

// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
test("a table of its acts is offered for a duty that an event sets off, and not once withdrawn, for what is no duty, or of one time", () => {
  const offers = (some: Some) => page(some).says("screen.due-date.acts-table");
  assert.equal(offers({}), 1);
  const withdrawn = { by: "ana", at: "2026-11-05T10:00:00.000Z", reason: "Held twice." };
  const others: readonly Some[] = [
    { withdrawn },
    { fields: { trigger: { kind: "date", date: day } } },
    { fields: { modality: "prohibition" } },
    { fields: { modality: "power" } },
    { within: "OCC-1" },
  ];
  assert.deepEqual(others.map(offers), [0, 0, 0, 0, 0]);
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
test("it is asked for by both days and the project chosen, and isn't sent of a duty that was changed since", async () => {
  const projects = yes([{ project: "PROJ-1", name: "Harbor", position: "joined" }]);
  const open = page({}, { isTabling: true, tabled: 1 }, projects);
  const [make] = open.of(OPS.freezeOccurrences);
  const args = (from: string, to: string, project: string | null = null) => {
    const typed: Readonly<Record<string, string>> = { "acts-from-1": from, "acts-to-1": to };
    return make?.args({ typed: (name: string) => typed[name] ?? "", chosen: () => project });
  };
  assert.deepEqual(args("", "2026-12-31"), { missing: "screen.due-date.acts-table-days-needed" });
  assert.deepEqual(args("2026-12-31", "2026-01-01"), { missing: "screen.power.table-days-turned" });
  const asked = {
    ...{ obligation: "DUT-1", asOf: "2026-12-30T12:01:00Z", from: "2026-01-01", to: "2026-12-31", classBy: null },
    focus: null,
  };
  assert.deepEqual(args("2026-01-01", "2026-12-31"), asked);
  assert.deepEqual(args("2026-01-01", "2026-12-31", "PROJ-1"), { ...asked, focus: "PROJ-1" });
  assert.equal(open.says("screen.power.table-project"), 1);
  // Without a project of their own nothing is asked of one, and what couldn't be read is said to be so.
  const without = [yes([]), { is: "unreached" } as const].map((one) => page({}, { isTabling: true }, one));
  assert.deepEqual(
    without.map(({ says }) => [says("screen.power.table-project"), says("screen.calculation.projects-unread")]),
    [
      [0, 0],
      [0, 1],
    ],
  );
  const { first } = make as unknown as { first: (...given: readonly unknown[]) => Promise<unknown> };
  const as = (version: number, withdrawn: object | null) => async () => ({ version, withdrawn });
  assert.deepEqual(await first(asked, {}, as(1, null)), asked);
  for (const changed of [as(2, null), as(1, { by: "bo" })])
    assert.deepEqual(await first(asked, {}, changed), { missing: "screen.due-date.met-changed" });
  assert.deepEqual(open.remembered, [{ again: 1 }, { again: 1 }]);
});

test("its form shuts any other that stands open and is shut by it, and the member's projects are asked for while it stands", () => {
  const closed = page();
  press(closed.view, "open-acts");
  const [opened = {}] = closed.remembered;
  assert.deepEqual([opened.isTabling, opened.isLimiting, opened.tabled], [true, false, 1]);
  const open = page({}, { isTabling: true });
  press(open.view, "open-limits");
  const [other = {}] = open.remembered;
  assert.deepEqual([other.isTabling, other.isLimiting], [false, true]);
  assert.deepEqual(
    [{}, { isTabling: true }].map((memory) => "projects" in asksOf(dueDate, "DUT-1", memory)),
    [false, true],
  );
});
