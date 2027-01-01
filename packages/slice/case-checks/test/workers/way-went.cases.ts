// The way that a text goes which quotes two documents, once both were removed as confidential under a litigation hold: one
// for good, since its owner alone knew it, and one into a locked copy.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { whatWent } from "../../contract.ts";
import { composed, drafted, finding, pause } from "./support.ts";
import { checksOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "it follows the one that is locked, though the other went first, and is destroyed once anything of it was": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const page = async (name: string, text: string): Promise<Id<string>> =>
      (await capture(w, `https://port.example.gov/${name}`, text)).document;
    const own = await page("minutes", "The Board approved the lease.");
    const held = await page("agenda", "Item 7. The lease of the berth.");
    const last = await page("notice", "The lease begins in May.");
    const question = await finding(w, [own, held, last]);
    const draft = await drafted(w, [question], [own, held, last]);
    await pause();
    await w.pass(SECOND);
    const { asked, pins, evidencePins } = await composed(w, draft);
    const of = { draft: asked.draft, pins, evidencePins, opens: asked.opens, at: asked.at };

    const judge = async ({ over }: { readonly over: { readonly form: string; readonly bundle?: string } }) =>
      over.bundle === own ? ("free" as const) : ("locked" as const);
    value(registerLocks(w.store, judge));
    const removes = async (document: Id<string>, ground: "confidential" | "unlawful_to_hold") => {
      await pause();
      await w.pass(SECOND);
      await w.done("ann", expungeDocument, { document, ground: { ground }, reason: "It names a child." });
    };
    await removes(own, "confidential");
    await removes(held, "confidential");
    assert.deepEqual(whatWent(checksOf(w), of), { is: "removed", follows: held, ground: "confidential" });
    await removes(last, "unlawful_to_hold");
    assert.equal(whatWent(checksOf(w), of)?.is, "destroyed");
  },
});
