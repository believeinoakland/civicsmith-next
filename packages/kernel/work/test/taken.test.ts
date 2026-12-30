// What of a machine's proposal is still its own once a member took it up, and what is left of one whose words go for good.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  freeWordsOf,
  type MadeBy,
  proposalsTold,
  type SetAside,
  uptakeKept,
  withoutFreeWords,
} from "../contract.ts";
import { contexts, kernel, pkg, value } from "./support.ts";

const ctx = (await contexts()).interface;
const AT = "2026-12-30T04:00:00.000Z" as Instant;
const BY: MadeBy = { by: "ai:1", machine: true, at: AT };
const ASIDE: SetAside = { by: "bo" as Actor, at: AT, reason: "It says what the letter says." };
const PROPOSED = { name: "The lease", why: "The letter tells of it.", steps: [{ why: "First." }, { why: "Then." }] };
const FREE = freeWordsOf<typeof PROPOSED>({ name: "whole", why: "beside", "steps.*.why": "beside" });
// @ts-expect-error — a place where a text may stand, and of which nothing is said, doesn't compile.
freeWordsOf<typeof PROPOSED>({ name: "whole", why: "beside" });

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("what a member took as proposed, or left as it was, is theirs, and only what they changed is judged", () => {
  // Nobody says here what runs had read, so every word that is still a machine's is kept back.
  const told = proposalsTold(value(bindWorkPackage(kernel(), pkg("finds"), [])), ctx, FREE);
  const held = { proposal: PROPOSED, aside: ASIDE };
  assert.equal(told(BY, held), null);
  assert.deepEqual(told(BY, held, { uptake: "as_proposed" }), {
    proposal: PROPOSED,
    aside: { ...ASIDE, reason: null },
  });
  const edited = { ...PROPOSED, why: "The council's letter tells of it." };
  assert.deepEqual(told(BY, { proposal: PROPOSED }, { uptake: "edited", content: edited }), {
    proposal: { ...PROPOSED, why: "" },
  });
  const steps = [{ why: "First." }];
  assert.deepEqual(told(BY, { proposal: PROPOSED }, { uptake: "own_words", content: { ...PROPOSED, steps } }), {
    proposal: { ...PROPOSED, steps: [{ why: "" }, { why: "" }] },
  });
  assert.equal(told(BY, held, { uptake: "edited", content: { ...PROPOSED, name: "A lease" } }), null);
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("words that a member wasn't told are not theirs, though they took the rest as proposed", () => {
  const told = { ...PROPOSED, why: "" };
  const kept = uptakeKept(PROPOSED, told, { uptake: "as_proposed" });
  assert.deepEqual(kept, { uptake: "edited", content: told });
  assert.deepEqual(withoutFreeWords(FREE, PROPOSED, kept), told);
  assert.deepEqual(uptakeKept(PROPOSED, { ...PROPOSED }, { uptake: "as_proposed" }), { uptake: "as_proposed" });
  const own = { uptake: "own_words", content: { ...PROPOSED, name: "A lease" } } as const;
  assert.equal(uptakeKept(PROPOSED, told, own), own);
});

// canon:2fvj3r — Expunging
test("what is left of a proposal whose words go is the same where it says none of its own", () => {
  assert.equal(withoutFreeWords(FREE, PROPOSED), null);
  const unnamed = { ...PROPOSED, name: null };
  const left = { name: null, why: "", steps: [{ why: "" }, { why: "" }] };
  assert.deepEqual(withoutFreeWords(FREE, unnamed), left);
  const again = { ...left };
  assert.equal(withoutFreeWords(FREE, again), again, "one whose words went is as it stands");
  assert.equal(withoutFreeWords(FREE, PROPOSED, { uptake: "as_proposed" }), PROPOSED);
});
