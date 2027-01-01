// Whom a question asked from a chain names: each is told apart from another of their name beside their tick, and one with
// no name in the record is said to have none. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Chosen } from "@civicsmith/ui-apart";
import { keysIn, type ScreenView } from "@civicsmith/ui-shell";
import { explore } from "../src/explore.ts";
import { chainRow } from "../src/explore-chains.ts";
import { keyOf, weigh } from "../src/explore-joined.ts";
import type { Hop } from "../src/explore-kinds.ts";
import type { Memory, Passed, Reads } from "../src/explore-seen.ts";

/** An id, a name or a moment, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
const AT = "2026-10-04T16:12:00.000Z";
const WAITING = { is: "waiting" } as const;

const hop = (reaches: string): Hop => ({
  id: as("REL-1"),
  owner: as("@civicsmith/substrate-organisations"),
  kind: as("line_part_of"),
  leaves: as("ENT-1"),
  reaches: as(reaches),
  forward: true,
  cites: [as("INFO-9")],
  presented: { presented: "graded", grade: { scale: "connection", letter: "B" }, ends: null },
  undetermined: false,
  derivation: null,
});
const PATH = weigh([hop("ENT-2")]);
const ANA: Entity = {
  id: as("ENT-1"),
  kind: "person",
  label: "Ana Ruiz",
  aliases: [],
  identifiers: [],
  registered: as(AT),
  removed: [],
};
/** Ana, whose name another has too; nothing is asked of who she is today. */
const SHARED: Chosen = { entity: ANA, others: { is: "read", value: { shared: true, who: null } } };
const passed = (id: string, name: string | null): Passed => ({
  id,
  name,
  is: "person",
  person: true,
  says: "screen.find.kind-subject",
});

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("the two ends that are people are told apart where a question is asked from the chain, and there alone", () => {
  const view = (asking: Memory["asking"]): ScreenView<Reads, Memory> => ({
    address: { subject: "ENT-1", within: null, secret: null },
    beside: null,
    me: null,
    readings: {
      start: { is: "read", value: [passed("ENT-1", "Ana Ruiz"), passed("ENT-2", null)] },
      around: WAITING,
      between: WAITING,
      shorter: WAITING,
      stated: WAITING,
      sums: WAITING,
      looked: WAITING,
      checked: WAITING,
      cited: WAITING,
      apartFrom: { is: "read", value: SHARED },
      apartTo: { is: "unreached" },
    },
    memory: { ...explore.memory, asking },
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
    now: () => Date.parse(AT),
  });
  const says = (asking: Memory["asking"]) => {
    const keys: readonly string[] = keysIn(chainRow(view(asking), PATH, "found"));
    return ["screen.subject.added-on", "screen.subject.no-name", "screen.apart.others-unread"].map(
      (key) => keys.filter((one) => one === key).length,
    );
  };
  assert.deepEqual(says({ at: `found ${keyOf(PATH)}`, path: PATH }), [1, 1, 1]);
  assert.deepEqual(says(null), [0, 0, 0]);
});

test("what tells an end apart is asked of a subject alone, and only once a question is asked from the chain", () => {
  const address = { subject: "ENT-1", within: null, secret: null };
  const asked = (asking: Memory["asking"]) =>
    Object.keys(explore.asks(address, { ...explore.memory, asking }, null, null, () => Date.parse(AT))).filter((name) =>
      name.startsWith("apart"),
    );
  assert.deepEqual(asked({ at: "found", path: PATH }), ["apartFrom", "apartTo"]);
  assert.deepEqual(asked({ at: "found", path: weigh([hop("INFO-2")]) }), ["apartFrom"]);
  assert.deepEqual(asked(null), []);
});
