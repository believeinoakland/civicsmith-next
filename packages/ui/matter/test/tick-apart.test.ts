// Whom a question for what a finding misses names: two of one name are told apart beside their boxes. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Chosen } from "@civicsmith/ui-apart";
import { called, keysIn, type Reading } from "@civicsmith/ui-shell";
import { askingForm } from "../src/asking.ts";
import type { AskingMade } from "../src/laying-seen.ts";
import { matter } from "../src/matter.ts";
import type { MatterView, Memory } from "../src/matter-seen.ts";
import type { Naming, Persons } from "../src/naming.ts";

/** An id or a moment, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
const AT = "2026-10-04T16:12:00.000Z";
const WAITING = { is: "waiting" } as const;
const ana = (id: string): Entity => ({
  id: as(id),
  kind: "person",
  label: "Ana Ruiz",
  aliases: [],
  identifiers: [],
  registered: as(AT),
  removed: [],
});
/** Somebody whose name another has too; nothing is asked of who they are today. */
const shared = (id: string): Reading<Chosen> => ({
  is: "read",
  value: { entity: ana(id), others: { is: "read", value: { shared: true, who: null } } },
});
const ASKS: AskingMade = {
  does: "ask",
  looking: null,
  nth: 0,
  of: { project: "PROJ-1", event: "EVT-1", office: "ENT-9", norm: "STD-1", portion: null },
  place: "missing",
  needs: { question: "amount" },
  by: "new",
};
const NAMING: Naming = { of: "ask-0", each: { words: "Did Ana Ruiz sign?" }, about: [] };
const ADDRESS = { subject: "DETR-1", within: null, secret: null };

// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("two of one name are told apart where a new question names them, and nobody is listed for one that is open already", () => {
  const says = (each: readonly Reading<Chosen>[], by: AskingMade["by"] = "new") => {
    const persons: Persons = {
      given: {
        persons: ["ENT-1", "ENT-2"].map((id) => ({ person: ana(id).id, label: "Ana Ruiz", publicRole: null })),
        truncated: false,
      },
      each,
    };
    const view: MatterView = {
      address: ADDRESS,
      beside: null,
      me: null,
      readings: { own: WAITING, court: WAITING, persons: { is: "read", value: persons } },
      memory: { ...matter.memory, naming: NAMING },
      remember: () => {},
      offers: () => true,
      go: () => {},
      print: () => {},
      liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
      choose: () => {},
      device: { own: false, left: null },
      team: null,
      now: () => Date.parse(AT),
    };
    const keys: readonly string[] = keysIn(askingForm(view, { ...ASKS, by }, called("The amount")));
    return ["screen.notes.names-persons", "screen.subject.added-on", "screen.apart.others-unread"].map(
      (key) => keys.filter((one) => one === key).length,
    );
  };
  assert.deepEqual(says([shared("ENT-1"), shared("ENT-2")]), [1, 2, 0]);
  assert.deepEqual(says([shared("ENT-1"), { is: "unreached" }]), [1, 1, 1]);
  assert.deepEqual(says([shared("ENT-1"), shared("ENT-2")], "held"), [0, 0, 0]);
});

test("who they are is asked only while a new question is being written", () => {
  const asked = (memory: Partial<Memory>) =>
    "persons" in matter.asks(ADDRESS, { ...matter.memory, ...memory }, null, null, () => Date.parse(AT));
  assert.deepEqual(
    [{ open: ASKS, naming: NAMING }, { open: ASKS }, { open: { ...ASKS, by: "held" } as const, naming: NAMING }].map(
      asked,
    ),
    [true, false, false],
  );
});
