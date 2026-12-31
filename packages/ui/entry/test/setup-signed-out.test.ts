// What `/setup` leads with for whoever isn't signed in, on a copy that may be claimed or not. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { setup } from "../src/setup.ts";

// canon:f02fb3 — Set up your team's Civicsmith
test("whoever isn't signed in is offered to sign in before the claim, once", () => {
  const signedOut: Parameters<typeof setup.draw>[0] = {
    address: { subject: null, within: null, secret: null },
    beside: null,
    me: null,
    readings: {},
    memory: setup.memory,
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "longer", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
    now: () => 0,
  };
  const keys: readonly string[] = keysIn(setup.draw(signedOut));
  const signIn = keys.indexOf("screen.entry.to-sign-in");
  assert.ok(signIn > keys.indexOf("screen.setup.lede") && signIn < keys.indexOf("screen.setup.claim"));
  assert.equal(keys.lastIndexOf("screen.entry.to-sign-in"), signIn);
});
