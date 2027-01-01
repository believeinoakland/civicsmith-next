// Two people of one name where a member says whom a passage names: told apart as they are found, and beside the one chosen.
// It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Chosen, Found } from "@civicsmith/ui-apart";
import type { Reading } from "@civicsmith/ui-shell";
import { document } from "../src/document.ts";
import { STATES_NOTHING } from "../src/seen.ts";
import { AT, BROUGHT, drawn, yes } from "./drawing.ts";

const UNREAD: Reading<never> = { is: "unreached" };
const fenn = (id: string): Entity => ({
  ...{ id: id as Entity["id"], kind: "person", label: "Tobias Fenn", aliases: [], identifiers: [] },
  ...{ registered: AT as Entity["registered"], removed: [] },
});
const [ONE, OTHER] = [fenn("ENT-1"), fenn("ENT-2")];
const FOUND: Found = { items: [ONE, OTHER], next: null, who: { [ONE.id]: UNREAD, [OTHER.id]: UNREAD } };
const CHOSEN = yes({ entity: ONE, others: { is: "read", value: { shared: true, who: null } } } satisfies Chosen);
const WHO = { id: "ENT-1", name: "Tobias Fenn" };

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:96be7r — A possible match is explained field by field, never with a probability
test("people of one name are told apart as a member says whom a passage names, and the one chosen after that", () => {
  const passage = { key: "p1", place: { kind: "pdf-page", ref: "page 1", page: 0 }, text: "Fenn", own: "Fenn" };
  const told = (chosen: typeof WHO | null, apart: Reading<never>, next: string | null = null) => {
    const { keys } = drawn(BROUGHT, {
      memory: { passage, finds: { for: "named", words: "fenn", chosen } },
      readings: { names: yes({ given: [], each: [] }), subjects: yes({ ...FOUND, next }), "apart:ENT-1": apart },
    });
    return ["screen.subject.added-on", "screen.apart.others-unread", "screen.find.look-more"].map(
      (key) => keys.filter((one) => one === key).length,
    );
  };
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  assert.deepEqual(
    [told(null, { is: "waiting" }), told(WHO, CHOSEN), told(WHO, UNREAD), told(null, { is: "waiting" }, "next")],
    [
      [2, 0, 0],
      [3, 0, 0],
      [2, 1, 0],
      [2, 0, 1],
    ],
  );
});

test("what tells one apart is asked for each subject that was chosen, and for no theme and no document", () => {
  const address = { subject: "INFO-1", within: null, secret: null };
  const asked = (finds: string) => {
    const memory = {
      ...document.memory,
      finds: { for: finds, words: "fenn", chosen: WHO },
      stating: { ...STATES_NOTHING, of: [{ id: "ENT-2", name: "Tobias Fenn" }] },
    };
    return Object.keys(document.asks(address, memory, null, null, () => 0)).filter((name) => name.startsWith("apart:"));
  };
  assert.deepEqual(["who", "named", "figures", "theme"].map(asked), [
    ["apart:ENT-1", "apart:ENT-2"],
    ["apart:ENT-1", "apart:ENT-2"],
    ["apart:ENT-1", "apart:ENT-2"],
    ["apart:ENT-2"],
  ]);
});
