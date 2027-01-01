// What is said beside somebody chosen before: what tells them from another of their name, where there is one, and what of
// that couldn't be read. The asks are answered here as the program would.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Line } from "@civicsmith/substrate-organisations";
import type { PersonAt } from "@civicsmith/substrate-people";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { askChosen, type Chosen, chosenApart } from "../contract.ts";

const AT = "2026-12-30T10:00:00.000Z" as Entity["registered"];
const ANN = "ann" as Line["by"];
const FENN = "ENT-2026-0001" as Entity["id"];
const OTHER = "ENT-2026-0002" as Entity["id"];
const OFFICE = "ENT-2026-0009" as Entity["id"];
const person = (id: Entity["id"], label: string, aliases: readonly string[] = []): Entity => ({
  ...{ id, kind: "person", label, aliases, identifiers: [], registered: AT, removed: [] },
});
const POST: Line = {
  ...{ id: "LIN-2026-0001" as Line["id"], kind: "holds", from: { entity: FENN }, to: { entity: OFFICE } },
  ...{ role: null, capacity: "appointed", title: "Harbour Master" },
  valid: { valid: { from: "2024-04-01", to: null, precision: "day" } },
  basis: { testimony: { author: ANN, statement: "I met them." } },
  assertion: { scale: "testimony", letter: "D", author: ANN },
  ...{ ends: null, attribution: null, machineWritten: false, by: ANN, at: AT, withdrawn: null },
};
const ON: PersonAt = {
  ...{ person: FENN, at: { value: "2026-12-30", precision: "day", zone: "UTC" }, lines: [POST] },
  ...{ facts: [], linesRemoved: [], bound: [], truncated: false, removed: [] },
};
const UNREACHED = { is: "unreached" } as const;
const yes = (value: unknown): Reading<unknown> => ({ is: "read", value });

const ANSWERS: Readonly<Record<string, Reading<unknown>>> = {
  read_entity: yes(person(FENN, "Tobias Fenn")),
  subjects_named: yes({ items: [person(FENN, "Tobias Fenn"), person(OTHER, "T. Fenn", ["tobias  fenn"])], next: null }),
  lines_of_entity: yes({ items: [POST], next: null, removed: [] }),
  person_at: yes(ON),
  labels_of: yes([
    { id: FENN, label: "Tobias Fenn", kind: "person" },
    { id: OFFICE, label: "Harbour Office", kind: "office" },
  ]),
};
type Made = readonly ((value: unknown) => unknown)[];
type Held = {
  readonly request: { readonly op: string };
  readonly through: Made;
  readonly each?: { readonly then: (given: unknown) => readonly Held[]; readonly through: Made };
};
/** What is said of the one chosen, by what each op answers; and the ops that were asked, in order. */
function said(over: Readonly<Record<string, Reading<unknown>>> = {}) {
  const asked: string[] = [];
  const made = (through: Made, value: unknown): unknown => through.reduce((given, next) => next(given), value);
  const read = ({ request, through, each }: Held): Reading<unknown> => {
    asked.push(request.op);
    const came = { ...ANSWERS, ...over }[request.op] ?? UNREACHED;
    if (came.is !== "read") return came;
    const given = made(through, came.value);
    return yes(each === undefined ? given : made(each.through, { given, each: each.then(given).map(read) }));
  };
  const view = chosenApart(read(askChosen(FENN, () => Date.parse(AT)) as unknown as Held) as Reading<Chosen>);
  const keys: readonly string[] = view === null ? [] : keysIn(view).filter((key) => key.startsWith("screen."));
  return { keys, asked, text: JSON.stringify(view) };
}

// canon:y247nv — `ui/apart`: what tells people of one name apart, for every screen that offers them
// canon:b2hfhj — There is one entity per person across every role and every source
test("one chosen before is told apart by their posts where another has the name, and nothing more is asked where none has", () => {
  const two = said();
  assert.deepEqual(two.keys, ["screen.subject.since", "screen.subject.added-on"]);
  assert.ok(two.text.includes("Harbour Office") && !two.text.includes(OTHER));
  const alone = said({ subjects_named: yes({ items: [person(FENN, "Tobias Fenn")], next: null }) });
  assert.deepEqual([alone.keys, alone.asked], [[], ["read_entity", "subjects_named"]]);
  // Where more hold the name's words than were looked through, another may have it: what is held of them is told.
  const cut = said({ subjects_named: yes({ items: [person(FENN, "Tobias Fenn")], next: `s:${FENN}` }) });
  assert.deepEqual(cut.keys, two.keys);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what couldn't be read is said to be that, and never that nobody else has the name", () => {
  const ADDED = "screen.subject.added-on";
  assert.deepEqual(said({ read_entity: UNREACHED }).keys, ["screen.apart.others-unread"]);
  assert.deepEqual(said({ subjects_named: UNREACHED }).keys, ["screen.apart.others-unread", ADDED]);
  assert.deepEqual(said({ lines_of_entity: UNREACHED }).keys, ["screen.subject.who-unread", ADDED]);
});
