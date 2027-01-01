// A signing key just made within the ceremony: that this page alone has it, until its file is saved or this browser keeps
// it. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import type { DeviceKey, PersonalKey } from "@civicsmith/ui-signing";
import { signingKey } from "../src/ceremony-key.ts";
import { type CeremonyView, type Held, type Kept, NOTHING } from "../src/ceremony-seen.ts";

/** An id or a name, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
const WAITING = { is: "waiting" } as const;
const MADE: Held = {
  key: { kind: "personal", key: as("AAAAkey"), text: "{}" } as PersonalKey,
  file: "ana.json",
};
const keeps = (held: Held | null): Kept => ({ is: "read", held });

/** How often the two sentences are said, that on a computer of the member's own and that on a shared one; and whether
 *  leaving would lose the file. */
function told(made: Held, kept: Kept, own = true) {
  const view: CeremonyView = {
    address: { subject: "PROJ-1", within: null, secret: null },
    beside: null,
    me: {
      member: as("ana"),
      active: true,
      administrator: false,
      founder: false,
      capabilities: [],
      expertise: [],
      cover: null,
    },
    readings: {
      standing: WAITING,
      drafts: WAITING,
      court: WAITING,
      roster: { is: "read", value: [] },
      people: WAITING,
      prepared: WAITING,
      signings: WAITING,
    },
    memory: { ...NOTHING, made, registered: true, kept },
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
    choose: () => {},
    device: { own, left: null },
    team: null,
    now: () => 0,
  };
  const drawn = signingKey(view);
  const keys: readonly string[] = keysIn(drawn);
  const said = ["only-here", "only-here-shared"].map(
    (one) => keys.filter((key) => key === `screen.account.key-${one}`).length,
  );
  return [...said, JSON.stringify(drawn).includes('"once":true')];
}

// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
test("a key just made is said to be on this page alone until this browser keeps it, and one without a file never", () => {
  assert.deepEqual(told(MADE, keeps(null)), [1, 0, true]);
  assert.deepEqual(told(MADE, keeps(null), false), [0, 1, true]);
  assert.deepEqual(told(MADE, keeps(MADE)), [0, 0, false]);
  const held: Held = { key: { kind: "device", key: as("BBBBkey"), text: "{}" } as DeviceKey, file: null };
  assert.deepEqual(told(held, keeps(null)), [0, 0, false]);
});
