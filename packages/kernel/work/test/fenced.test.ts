// That a machine proposed something at all: who is told of it, and who is not.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import {
  bindWorkPackage,
  type FreeWords,
  keptByReads,
  type MadeBy,
  proposalsTold,
  type RunReads,
  registerRunReads,
  type SetAside,
} from "../contract.ts";
import { contexts, kernel, pkg, value } from "./support.ts";

const { interface: member, scheduler } = await contexts();
const AT = "2026-12-30T04:00:00.000Z" as Instant;
const by = (run: "seen" | "gone" | "kept" | "apart"): MadeBy => ({ by: run, machine: true, at: AT });
const PROPOSED = { record: "FND-1", why: "The letter tells of it." };
const BARE = { record: "FND-1", why: "" };
const BESIDE: FreeWords = { whole: [], beside: ["why"] };
const NONE: FreeWords = { whole: [], beside: [] };
const aside = (who: string): SetAside => ({ by: who as Actor, at: AT, reason: "It says what the letter says." });

function ready(overSeen?: RunReads["overSeen"]) {
  const work = kernel();
  const hold = value(bindWorkPackage(work, pkg("finds"), []));
  const answers = new Map<string, boolean | "gone">([
    ["seen", true],
    ["gone", "gone"],
    ["kept", false],
  ]);
  const seen: RunReads["seen"] = () => (made) => answers.get(made.by) ?? false;
  value(registerRunReads(work, overSeen === undefined ? { seen } : { seen, overSeen }));
  return hold;
}

// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
test("an open proposal of a machine's is there for nobody from whom something is kept that its run had read", () => {
  const hold = ready();
  const held = { proposal: PROPOSED };
  const told = proposalsTold(hold, member, BESIDE);
  assert.equal(told(by("seen"), held), held);
  assert.deepEqual(told(by("gone"), held), { proposal: BARE });
  assert.equal(told(by("kept"), held), null);
  const bare = proposalsTold(hold, member, NONE);
  assert.equal(bare(by("gone"), held), held, "without free words nothing goes with what is gone");
  assert.equal(bare(by("kept"), held), null, "that it was proposed is kept all the same");
});

test("one that another set aside is as an open one, and whoever set it aside keeps it without the words", () => {
  const told = proposalsTold(ready(), member, BESIDE);
  assert.equal(told(by("kept"), { proposal: PROPOSED, aside: aside("bo") }), null);
  const own = aside(member.caller);
  assert.deepEqual(told(by("kept"), { proposal: PROPOSED, aside: own }), { proposal: BARE, aside: own });
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("what a member took up stays, to whoever may not see what its run had read", () => {
  const hold = ready();
  const held = { proposal: PROPOSED };
  const told = proposalsTold(hold, member, BESIDE);
  assert.deepEqual(told(by("kept"), held, { uptake: "as_proposed" }), held);
  const content = { ...PROPOSED, why: "The council's letter tells of it." };
  assert.deepEqual(told(by("kept"), held, { uptake: "edited", content }), { proposal: BARE });
  assert.equal(proposalsTold(hold, member, NONE)(by("kept"), held, { uptake: "edited", content }), held);
});

test("why another set aside what a member took up since is kept with the rest, though the AI has no words of its own there", () => {
  const told = proposalsTold(ready(), member, NONE);
  const taken = { uptake: "as_proposed" } as const;
  const held = { proposal: PROPOSED, aside: aside("bo") };
  assert.deepEqual(told(by("kept"), held, taken), { proposal: PROPOSED, aside: { ...aside("bo"), reason: null } });
  assert.equal(told(by("gone"), held, taken), held);
  const own = { proposal: PROPOSED, aside: aside(member.caller) };
  assert.equal(told(by("kept"), own, taken), own);
});

// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
test("that a proposal is kept only for what its run had read is said of a run over what the call sees, and of no other", () => {
  const isKept = keptByReads(
    ready(() => (run) => run !== "apart"),
    member,
  );
  const all = (["seen", "gone", "kept", "apart"] as const).map(by);
  assert.deepEqual(all.map(isKept), [false, false, true, false]);
  assert.equal(isKept({ ...by("kept"), machine: false }), false);
  assert.deepEqual(
    all.map(keptByReads(ready(), member)),
    [false, false, false, false],
    "while nobody says what runs are over",
  );
});

test("the system's own call is told of every open proposal, and no word of one whose run nothing is known of", () => {
  const hold = ready();
  const held = { proposal: PROPOSED };
  assert.deepEqual(proposalsTold(hold, scheduler, BESIDE)(by("kept"), held), { proposal: BARE });
  assert.equal(proposalsTold(hold, scheduler, NONE)(by("kept"), held), held);
});
