import assert from "node:assert/strict";
import { RECORD_PACKAGE } from "@civicsmith/kernel-record";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, value } from "@civicsmith/world";
import { askStanceWords, declareBar, expungeStanceWords, projectBar } from "../../contract.ts";
import { joiningOf, world } from "./world.ts";

/** What a member wrote stands in the record's own tables, which are in every scope. */
const RECORD = RECORD_PACKAGE as unknown as PackageDeclaration;
const A = { capture: "A", connection: null } as const;
const B = { capture: "B", connection: null } as const;
const CONFIDENTIAL = { ground: "confidential" } as const;
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "words expunged are gone from every version, and what they said of stands": async (state, env) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const first = await w.done("ann", declareBar, { project: TIPS, bar: B, reason: "Mrs Vole said so.", was: null });
    await w.pass(SECOND);
    const next = { project: TIPS, bar: A, reason: "The judge will ask.", was: first.act } as const;
    const last = await w.done("ann", declareBar, next);
    assert.notDeepEqual(w.keeps(RECORD, "Mrs Vole"), []);
    const ann = await w.as("ann");
    const words = { acts: [first.act, "st-none"] };
    assert.deepEqual(value(await askStanceWords(joining, ann, TIPS, words, CONFIDENTIAL)), {
      held: [first.act],
      gone: [],
    });
    value(await expungeStanceWords(joining, ann, TIPS, [first.act], CONFIDENTIAL, "She asked us."));
    assert.deepEqual(w.keeps(RECORD, "Mrs Vole"), []);
    const read = await w.done("bo", projectBar, { project: TIPS, after: null, limit: 10 });
    assert.equal(read.last, last.act);
    assert.deepEqual(
      read.history.items.map(({ bar, why }) => [bar, why.words, why.gone]),
      [
        [A, "The judge will ask.", null],
        [B, null, "expunged"],
      ],
    );
    // Given again, it passes over what is gone, and an act done meanwhile is as it was.
    value(await expungeStanceWords(joining, ann, TIPS, [first.act], CONFIDENTIAL, "She asked us."));
    assert.deepEqual(value(await askStanceWords(joining, ann, TIPS, words, CONFIDENTIAL)), {
      held: [],
      gone: [first.act],
    });
    await w.done("ann", declareBar, { project: TIPS, bar: null, reason: "No court will hear it.", was: last.act });
  },
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold on the project stops the confidential ground, and no other": async (state, env) => {
    const w = world(state, env);
    const joining = joiningOf(w);
    const { act } = await w.done("ann", declareBar, { project: TIPS, bar: B, reason: "Mrs Vole said so.", was: null });
    const ann = await w.as("ann");
    const ask = async (ground: typeof CONFIDENTIAL | typeof UNLAWFUL) => {
      const asked = await askStanceWords(joining, ann, TIPS, { acts: [act] }, ground);
      return asked.ok ? "asked" : asked.code;
    };
    w.here.hold = true;
    assert.equal(await ask(CONFIDENTIAL), "hold_in_place");
    assert.equal(await ask(UNLAWFUL), "asked");
    w.here.hold = null;
    assert.equal(await ask(CONFIDENTIAL), "hold_unknown");
    // One that comes between the asking and the removal stops it there.
    w.here.hold = true;
    const stopped = await expungeStanceWords(joining, ann, TIPS, [act], CONFIDENTIAL, "She asked us.");
    assert.equal(stopped.ok ? "removed" : stopped.code, "hold_in_place");
    assert.notDeepEqual(w.keeps(RECORD, "Mrs Vole"), []);
    value(await expungeStanceWords(joining, ann, TIPS, [act], UNLAWFUL, "The court sealed it."));
    assert.deepEqual(w.keeps(RECORD, "Mrs Vole"), []);
  },
});
