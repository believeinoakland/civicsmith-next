// Entering the offices of a team's places, on Places and offices, where it has chosen none or its places give none. It
// needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { type Given, keysIn, type Reading } from "@civicsmith/ui-shell";
import { entering, OFFICE_MEMORY, type OfficeMemory } from "../src/offices.ts";
import { type Answer, OPS } from "../src/ops.ts";

type Chosen = Reading<Answer<"profiles">>;
type Place = Answer<"profiles">["profiles"][number];
const follows = (...places: readonly string[]): Chosen => ({
  is: "read",
  value: { profiles: places.map((one) => one as Place) },
});
const WAITING = { is: "waiting" } as const;
const GIVEN: Given = {
  typed: () => "",
  chosen: () => null,
  ticked: () => [],
  file: () => null,
  picked: () => [],
  reason: "",
  password: "",
};

const shown = (chosen: Chosen, filled: OfficeMemory["filled"] = null) =>
  entering({
    readings: { held: WAITING, chosen },
    memory: { ...OFFICE_MEMORY, filled },
    remember: () => {},
    now: () => 0,
    liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
  });
/** What the press that enters them sends, or says is missing. */
function sent(chosen: Chosen): unknown {
  const acts = new Map<string, { readonly args: (given: Given) => unknown }>();
  JSON.stringify(shown(chosen), (_, at) => {
    if (at?.is === "act") acts.set(at.op, at.options);
    return at;
  });
  return (acts.get(OPS.seedOffices.name) ?? assert.fail("not offered")).args(GIVEN);
}

// canon:8a58kc — Places and offices
test("nothing is sent while the team follows no place, and where to choose one is said", () => {
  assert.deepEqual(sent(follows()), { missing: "screen.places.no-place-yet" });
  assert.deepEqual(sent(follows("us-ca-oakland")), {});
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  assert.deepEqual(sent(WAITING), {});
});

test("that the places chosen have no offices is said in words, and not as two counts of nothing", () => {
  const says = (...given: Parameters<typeof shown>) => {
    const keys: readonly string[] = keysIn(shown(...given));
    return ["screen.setup.no-offices-held", "screen.setup.offices-entered"].map((key) => keys.includes(key));
  };
  assert.deepEqual(says(follows("us-ca-oakland"), { created: 0, held: 0 }), [true, false]);
  assert.deepEqual(says(follows("us-ca-oakland"), { created: 0, held: 3 }), [false, true]);
  assert.deepEqual(says(WAITING, { created: 0, held: 0 }), [false, true]);
});
