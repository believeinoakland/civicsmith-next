// The button that takes the team's key away rests once it is answered. So each key given has one of its own, or the next
// could not be taken away on the same page.
import assert from "node:assert/strict";
import test from "node:test";
import type { KeyStoreStanding } from "@civicsmith/slice-ai-accounts";
import { keyStorePart } from "../src/lasting.ts";

type Since = Extract<KeyStoreStanding, { readonly state: "held" }>["since"];

// canon:9wkf8f — The member can disconnect at any time
test("a key given after one was taken away can be taken away too", () => {
  const button = (since: string): string | undefined => {
    const standing = {
      state: "held",
      name: "One name",
      since: since as Since,
      endsAt: null,
      gateways: "every",
    } as const;
    const shown = keyStorePart({ standing, decide: [] }, { begun: null, begin: () => {}, administers: true });
    return /"op":"remove_ai_key_store","options":\{"key":"([^"]+)"/.exec(JSON.stringify(shown))?.[1];
  };
  const [first, next] = ["2026-10-04T16:12:00.000Z", "2026-10-04T16:20:00.000Z"];
  assert.deepEqual([button(first), button(next)], [first, next]);
});
