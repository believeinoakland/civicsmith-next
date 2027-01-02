// What is made or asked for in one of the member's projects, or in none, isn't sent while those projects are still being
// read: the choice isn't on the page yet, and it would go for none unasked. Each form is drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { called, type Reading, together } from "@civicsmith/ui-shell";
import { calculation } from "../src/calculation.ts";
import { askHow } from "../src/calculation-asking.ts";
import { tablingActs } from "../src/due-acts.ts";
import { dueDate } from "../src/due-date.ts";
import { OPS } from "../src/ops.ts";
import { power } from "../src/power.ts";
import { freezing } from "../src/power-freeze.ts";
import { asking } from "../src/power-proposed.ts";
import { shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const passage = { document: "INFO-1", extent: { kind: "document", ref: "document" } };
const source = { words: "", chosen: { passage, document: { name: "Letter", address: null }, excerpt: null } } as never;
const DUTY = { id: "DUT-1", version: 1, withdrawn: null, fields: { modality: "duty", trigger: { kind: "event" } } };
const POWER = { id: "DUT-2", fields: { performance: { act: "waive the fee" } } };
/** What the member gave beside the project: every field is filled in, and no project is chosen. */
const given = {
  ticked: (name: string) => [name.startsWith("ask-acts") ? "EVT-1" : "DUT-2"],
  typed: (name: string) => (name.startsWith("ask") ? "How many?" : "2026-01-01"),
  ...{ chosen: () => null, reason: "" },
};

const duty: Pick<typeof dueDate, "memory" | "draw"> = {
  memory: { ...dueDate.memory, isTabling: true },
  draw: (view) => together(tablingActs(view, DUTY as never, () => undefined)),
};
const uses: Pick<typeof power, "memory" | "draw"> = {
  memory: { ...power.memory, office: "ENT-2", classBy: "none" },
  draw: (view) => freezing(view, "DUT-2"),
};
const ofActs: Pick<typeof power, "memory" | "draw"> = {
  memory: { ...power.memory, source },
  draw: (view) => asking(view, "DUT-2", [{ use: { event: "EVT-1" }, words: called("Waiver") }] as never),
};
const how: Pick<typeof calculation, "memory" | "draw"> = {
  memory: { ...calculation.memory, source: { ...calculation.memory.source, table: source } },
  draw: (view) => askHow(view, null),
};
const powers = yes({ given: { items: [POWER], next: null }, more: {} });
const FORMS = {
  "a table of a duty's acts": (projects?: unknown) => ({
    ...{ page: shown(duty, "DUT-1", { projects }), op: OPS.freezeOccurrences },
  }),
  "a table of the uses of powers": (projects?: unknown) => ({
    ...{ page: shown(uses, "DUT-2", { projects, powers }), op: OPS.freezeUses },
  }),
  "asking what a document says of acts": (projects?: unknown) => ({
    ...{ page: shown(ofActs, "DUT-2", { projects }), op: OPS.askForOfficeActs },
  }),
  "asking how to work something out": (projects?: unknown) => ({
    ...{ page: shown(how, null, { projects }), op: OPS.askForAnalysis },
  }),
};

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
for (const [name, form] of Object.entries(FORMS))
  test(`${name} isn't sent before the member's projects are read, and goes for none once they are, or couldn't be`, () => {
    const told = (projects?: unknown) => {
      const { page, op } = form(projects);
      const sent = page.of(op)[0]?.args(given) as { missing?: string } | undefined;
      assert.ok(sent !== undefined, "the form has its act");
      const says = ["waiting", "unread"].map((key) => page.says(`screen.calculation.projects-${key}`));
      if ("missing" in sent) return [...says, sent.missing];
      const { focus, project } = sent as { focus?: string | null; project?: string | null };
      return [...says, focus === undefined ? project : focus];
    };
    const waiting = [1, 0, "screen.calculation.projects-waiting"];
    assert.deepEqual([told(), told({ is: "waiting" })], [waiting, waiting]);
    const none = (said: number) => [0, said, null];
    assert.deepEqual([told({ is: "unreached" }), told(yes([]))], [none(1), none(0)]);
    assert.deepEqual(told(yes([{ project: "PROJ-1", name: "Harbor", position: "joined" }])), none(0));
  });
