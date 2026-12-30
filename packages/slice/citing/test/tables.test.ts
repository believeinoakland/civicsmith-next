// The three tables of what goes through states, each walked whole: what a leg carries, an account suggested, and a leg
// with a newer copy. The contract's own tables say what is expected.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { HeldLeg } from "@civicsmith/slice-question-keeping";
import { carry, type Given, type Placed } from "../src/carry.ts";
import { CARRY, type Carried, PAIRING, SUGGESTION } from "../src/states.ts";

const target = { kind: "content", document: "INFO-2026-one", address: "one" } as unknown as HeldLeg["target"];
const place = { kind: "content", document: "INFO-2026-one", address: "two" } as unknown as HeldLeg["target"];
const [draft, mark] = [{ draft: "old" }, { draft: "new" }] as unknown as readonly [
  HeldLeg["drafted"],
  HeldLeg["drafted"],
];
const [stood, stands] = [{ limited: null }, { limited: [] }] as unknown as readonly [HeldLeg["stood"], Placed["stood"]];
/** A leg that carries everything a leg can: a hunch has no letters, so there are two. */
const whole = (given: Partial<HeldLeg> = {}): HeldLeg =>
  ({
    leg: "key",
    target,
    role: "supports",
    ground: "The letter",
    stated: { capture: "B", connection: "D" },
    hunch: false,
    applied: [{ statement: "in force" }, { statement: "ended" }],
    note: "It says so.",
    drafted: draft,
    by: { by: "member", member: "bo" },
    at: "2026-01-01T00:00:00Z",
    stood,
    ...given,
  }) as unknown as HeldLeg;
const NOW = "2026-02-02T00:00:00Z" as Instant;

// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
test("each act that writes a leg again leaves on it what the contract's table says, and nothing else", () => {
  const written = (act: Carried, from: HeldLeg | null, given: Partial<Given> = {}) => {
    const placed = { leg: "key", target: place, role: from?.role ?? "supports", stood: stands } as unknown as Placed;
    const asked = {
      ...{ by: "ann" as never, at: NOW, owed: false, ground: "Asked", hunch: false, note: "Given.", drafted: mark },
      stated: { capture: null, connection: "C" as const },
      author: { by: "machine" as const },
      inForce: ({ statement }: { readonly statement: unknown }) => statement === "in force",
      ...(CARRY[act].stood === "now" ? { placed } : { role: "supports" as const }),
      ...given,
    };
    const leg = carry(act, from, asked);
    return [
      leg.ground,
      Object.values(leg.stated).join(""),
      leg.hunch,
      leg.note,
      leg.drafted === draft ? "old" : leg.drafted === mark ? "new" : null,
      leg.by.by === "machine" ? "machine" : leg.by.member,
      leg.applied.length,
      leg.stood === stood ? "stood" : "now",
    ];
  };
  const walked = Object.fromEntries(
    (Object.keys(CARRY) as Carried[]).map((act) => [act, written(act, act === "cited" ? null : whole())]),
  );
  assert.deepEqual(walked, {
    cited: [null, "C", false, "Given.", "new", "ann", 0, "now"],
    restored: [null, "BD", false, "It says so.", "old", "ann", 1, "now"],
    changed: ["The letter", "C", false, "Given.", "new", "ann", 2, "stood"],
    evidenced: ["The letter", "", false, "It says so.", "old", "ann", 2, "stood"],
    moved: ["The letter", "", false, "It says so.", "old", "ann", 2, "now"],
    into_version: ["Asked", "BD", false, "It says so.", "old", "bo", 2, "now"],
    taken_up: [null, "", false, "It says so.", "new", "machine", 0, "now"],
    into_part: [null, "BD", false, "It says so.", "old", "bo", 2, "now"],
  });
  /** Whether each act leaves a hunch, of one that was, and of a leg on what the question owes one on. */
  const hunches = (Object.keys(CARRY) as Carried[])
    .filter((act) => act !== "cited")
    .map((act) => [
      act,
      written(act, whole({ hunch: true, stated: {} }))[2],
      written(act, whole(), { owed: true }).slice(1, 3),
    ]);
  assert.deepEqual(hunches, [
    ["restored", false, ["", true]],
    ["changed", false, ["C", false]],
    ["evidenced", false, ["", false]],
    ["moved", true, ["", true]],
    ["into_version", true, ["", true]],
    ["taken_up", false, ["", true]],
    ["into_part", true, ["BD", false]],
  ]);
  assert.equal(written("changed", whole(), { role: "cuts_against" })[0], null, "it leaves its set of reasons");
  assert.deepEqual(written("into_version", whole({ by: { by: "machine" } }))[5], "ann", "it is the member's then");
});

/** Every state that a table leads to from its first ones, with what leads on from it. */
const walk = (table: Readonly<Record<string, Readonly<Record<string, string>>>>, first: string) => {
  const reached = new Set([first]);
  const steps: string[] = [];
  for (const from of reached)
    for (const [event, to] of Object.entries(table[from] ?? assert.fail(`${from} has no row`))) {
      steps.push(`${from}, ${event}: ${to}`);
      reached.add(to);
    }
  assert.deepEqual([...reached].sort(), Object.keys(table).sort(), "every state is reached");
  return steps;
};

// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("an account suggested and a pairing go only where the contract's tables lead", () => {
  assert.deepEqual(walk(SUGGESTION, "suggested"), [
    "suggested, taken: taken_up",
    "suggested, set_aside: set_aside",
    "suggested, expunged: gone",
    "set_aside, taken: taken_up",
    "set_aside, expunged: gone",
  ]);
  assert.deepEqual(walk(PAIRING, "nowhere"), [
    "nowhere, found: to_compare",
    "nowhere, adopted: answered",
    "to_compare, stands: unaffected",
    "to_compare, moved: told",
    "to_compare, untellable: undetermined",
    "to_compare, adopted: answered",
    "unaffected, found: to_compare",
    "unaffected, adopted: answered",
    "told, cleared: undetermined",
    "told, adopted: answered",
    "told, kept: answered",
    "undetermined, stands: unaffected",
    "undetermined, moved: told",
    "undetermined, adopted: answered",
    "undetermined, kept: answered",
  ]);
});
