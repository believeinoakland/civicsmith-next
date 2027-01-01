// The way that a case's text goes once words that a determination or an outcome gave it were removed for good: by the act
// that the slot names, and, where it names none or not by which act, into a locked copy that follows nothing.
import assert from "node:assert/strict";
import type { QuotedGone } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { whatWent } from "../../contract.ts";
import { composed, drafted, finding } from "./support.ts";
import { checksOf, slotsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "it goes as the words that a slot names did, and is destroyed only by an act that is told": async (state, env) => {
    const w = world(state, env);
    const { document } = await capture(w, "https://port.example.gov/minutes", "The Board approved the lease.");
    const draft = await drafted(w, [await finding(w, [document])], [document]);
    await w.pass(SECOND);
    const { asked, pins, evidencePins } = await composed(w, draft);
    const of = { draft: asked.draft, pins, evidencePins, opens: asked.opens, at: asked.at };
    value(registerLocks(w.store, async () => "locked"));
    const slots = slotsOf(w);
    const went = (id: string, ground: ExpungeGround | null): QuotedGone => ({
      of: id as Id<string>,
      at: asked.at,
      act: ground === null ? null : { ground, by: "ann" as Actor },
      isWhole: false,
    });
    const kept = went("DET-2026-0001-lease", { ground: "confidential" });
    slots.named = [kept];
    const follows = { is: "removed", follows: kept.of, ground: "confidential" };
    assert.deepEqual(whatWent(checksOf(w), of), follows);

    // Of one that an order required no act is told, and of what the other slot tells not even what it was.
    const untold = { is: "removed", follows: null, ground: null };
    slots.named = [kept, went("DET-2026-0002-berth", null)];
    assert.deepEqual(whatWent(checksOf(w), of), untold);
    slots.named = [kept];
    slots.gone = true;
    assert.deepEqual(whatWent(checksOf(w), of), untold);

    const unlawful = went("DET-2026-0003-crane", { ground: "unlawful_to_hold" });
    slots.named = [kept, unlawful];
    assert.deepEqual(whatWent(checksOf(w), of), { is: "destroyed", ...unlawful.act });
  },
});
