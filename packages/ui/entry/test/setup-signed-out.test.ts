// What `/setup` leads with for whoever isn't signed in, on a copy that may be claimed or not. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type ScreenView } from "@civicsmith/ui-shell";
import { setup } from "../src/setup.ts";

type View = typeof setup extends { readonly draw: (view: infer V) => unknown } ? V : never;

// canon:f02fb3 — Set up your team's Civicsmith
test("whoever isn't signed in is offered to sign in before the claim, once", () => {
  const view: Pick<ScreenView<object, object>, "address" | "me" | "readings" | "remember" | "device"> & {
    readonly memory: View["memory"];
  } = {
    address: { subject: null, within: null, secret: null },
    me: null,
    readings: {},
    memory: setup.memory,
    remember: () => {},
    device: { own: false, left: null },
  };
  const keys: readonly string[] = keysIn(setup.draw(view as View));
  const signIn = keys.indexOf("screen.entry.to-sign-in");
  assert.ok(signIn > keys.indexOf("screen.setup.lede") && signIn < keys.indexOf("screen.setup.claim"));
  assert.equal(keys.lastIndexOf("screen.entry.to-sign-in"), signIn);
});
