// What an administrator is offered of the public page: showing goes out, and taking off doesn't.
import assert from "node:assert/strict";
import test from "node:test";
import { actsIn, type Reading } from "@civicsmith/ui-shell";
import { identity } from "../src/identity.ts";

const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });

// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
test("what the public page says is shown by one act and taken off by another, by which nothing leaves", () => {
  const description = { kinds: ["community"], ownKind: null, focus: ["Rents"], purpose: null, seenBy: "public" };
  const account = { kinds: ["neighborhood_or_community"], focus: ["Piers"], why: null };
  const view = identity.draw({
    me: { administrator: true },
    readings: { said: yes({ description }), page: yes({ account }) },
    memory: identity.memory,
    remember: () => {},
  } as unknown as Parameters<typeof identity.draw>[0]);
  const acts = actsIn(view);
  assert.equal(acts.filter((name) => name === "show_account").length, 1);
  assert.equal(acts.filter((name) => name === "take_account_off").length, 1);
});
