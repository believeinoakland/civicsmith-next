// A signing key that one place alone holds, or that this browser doesn't, as Your account tells it. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { KeyEntry } from "@civicsmith/kernel-credentials";
import { keysIn, type View } from "@civicsmith/ui-shell";
import type { PersonalKey } from "@civicsmith/ui-signing";
import { type Kept, NO_KEYS, type SigningKeys, signingKeys } from "../src/keys.ts";

/** An id, a name or a moment, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
const AT = "2026-10-04T16:12:00.000Z";

const KEY: KeyEntry = {
  key: as("AAAAkey"),
  kind: "personal",
  member: as("ana"),
  status: "approved",
  registeredBy: as("ana"),
  at: as(AT),
  accepted: true,
  why: null,
};
const HELD: NonNullable<SigningKeys["made"]> = {
  key: { kind: "personal", key: KEY.key, text: "{}" } as PersonalKey,
  file: "ana.json",
};
const keeps = (held: typeof HELD | null): Kept => ({ is: "read", held });

/** How often Ana's keys say each of three things: that this browser doesn't have one, and that the page alone has it, on
 *  a computer that is hers alone and on a shared one. */
function told(memory: Partial<SigningKeys>, over: Partial<KeyEntry> = {}, own = true) {
  const view: View | null = signingKeys({
    address: { subject: null, within: null, secret: null },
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
    readings: { keys: { is: "read", value: [{ ...KEY, ...over }] } },
    memory: { ...NO_KEYS, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
    choose: () => {},
    device: { own, left: null },
    team: null,
    now: () => Date.parse(AT),
  });
  const keys: readonly string[] = view === null ? [] : keysIn(view);
  return ["nowhere-here", "only-here", "only-here-shared"].map(
    (one) => keys.filter((key) => key === `screen.account.key-${one}`).length,
  );
}

// canon:5eypw9 — Your account
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a key with a file that this browser is known not to have is told so, and no other", () => {
  assert.deepEqual(told({ kept: keeps(null) }), [1, 0, 0]);
  assert.deepEqual(told({ kept: keeps(HELD) }), [0, 0, 0]);
  assert.deepEqual(told({ kept: { is: "unread" } }), [0, 0, 0]);
  const unreadable: Kept = { is: "refused", why: "screen.account.key-remove-unread", there: true };
  assert.deepEqual(told({ kept: unreadable }), [0, 0, 0]);
  assert.deepEqual(told({ kept: keeps(null) }, { kind: "device" }), [0, 0, 0]);
  assert.deepEqual(told({ kept: keeps(null) }, { status: "revoked" }), [0, 0, 0]);
});

// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
test("a key just made is said to be on this page alone until this browser keeps it", () => {
  const made = { made: HELD, registered: true };
  assert.deepEqual(told({ ...made, kept: keeps(null) }), [0, 1, 0]);
  assert.deepEqual(told({ ...made, kept: keeps(null) }, {}, false), [0, 0, 1]);
  assert.deepEqual(told({ ...made, kept: keeps(HELD) }), [0, 0, 0]);
});
