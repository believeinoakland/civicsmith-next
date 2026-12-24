import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, project, TIPS, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { concluded } from "@civicsmith/world/slice-inquiry";
import {
  beforeDeletion,
  type DeletionAsked,
  DOCKET_SIGNING_PACKAGE,
  deleteForCause,
  expungeReasons,
  letMaterialIn,
  placings,
  prepareEntry,
  signingExpungedUnderHold,
} from "../../contract.ts";
import { aCase, files, prepares, response, sent, signs } from "./signing.ts";
import { signingOf, world } from "./world.ts";

const OWNED = { projects: { [TIPS]: project(["ann", "bo"], ["cy"]), [DUES]: project(["dee"], ["ann"]) } };
async function deletes(w: World, of: string, file: string) {
  const asked: DeletionAsked = {
    place: "deletion",
    case: of,
    what: { edition: 1 },
    ground: { unlawful: [file] },
    reason: "It carried what may not be held.",
  };
  const { seen } = await w.done("ann", beforeDeletion, asked);
  await w.done("ann", deleteForCause, { ...sent(await signs(w, asked)), seen });
}

export const Cases = casesObject({
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "what was deleted as unlawful is let in again by an owner alone, once for each deletion, with a reason all members read":
    async (s, env) => {
      const w = world(s, env, OWNED);
      const [one, two, three] = [await aCase(w), await aCase(w), await aCase(w)];
      const { document, bytes } = one.paper;
      const cause = sha256(bytes);
      await deletes(w, one.case, cause);
      await deletes(w, two.case, cause);
      const filing = await files(w, response(three.case), document, "not_told");
      const asked = { place: "filing", filing } as const;
      assert.equal(await w.refused("ann", prepareEntry, asked), "material_unlawful");

      const by = { case: one.case, entry: 1, cause };
      const reason = "The court found that it may be held.";
      const refused = (who: string, material: object, words = reason) =>
        w.refused(who, letMaterialIn, { material: material as never, reason: words });
      assert.equal(await refused("cy", by), "not_an_owner");
      assert.equal(await refused("dee", { document }), "not_an_owner");
      assert.equal(await refused("ann", { ...by, cause: sha256("another") }), "cause_unknown");
      assert.equal(await refused("ann", { ...by, entry: 2 }), "entry_unknown");
      assert.equal(await refused("ann", by, " "), "text_malformed");
      const other = await bring(w, "Another file.\n");
      assert.equal(await refused("ann", { document: other.document }), "not_refused");

      const let1 = await w.done("bo", letMaterialIn, { material: by, reason });
      assert.deepEqual([let1.by, let1.cause], [{ case: one.case, entry: 1 }, cause]);
      // The other deletion refuses it still, and is the one that the document now leads to.
      assert.equal(await w.refused("ann", prepareEntry, asked), "material_unlawful");
      const let2 = await w.done("ann", letMaterialIn, { material: { document }, reason });
      assert.deepEqual(let2.by, { case: two.case, entry: 1 });
      await prepares(w, asked);
      assert.equal(await refused("ann", { document }), "not_refused");

      const shown = async () => {
        const { items } = await w.done("dee", placings, { case: one.case, after: null, limit: 5 });
        return items[0]?.unlawful;
      };
      assert.deepEqual(await shown(), [{ file: cause, letIn: { reason, by: "bo", at: let1.at } }]);
      // The same again is answered as it stands.
      assert.deepEqual(await w.done("ann", letMaterialIn, { material: by, reason: "Why not." }), let1);

      const place = { at: "let_in", ...by } as const;
      const ground = (is: "confidential" | "unlawful_to_hold") => ({ ground: is }) as const;
      w.here.hold = true;
      const expunges = (is: "confidential" | "unlawful_to_hold") => ({
        places: [place],
        ground: ground(is),
        reason: "It says too much.",
      });
      assert.equal(await w.refused("cy", expungeReasons, expunges("confidential")), "hold_in_place");
      await w.done("cy", expungeReasons, expunges("unlawful_to_hold"));
      assert.deepEqual(await shown(), [{ file: cause, letIn: { reason: null, by: "bo", at: let1.at } }]);
      const held = signingExpungedUnderHold(signingOf(w), null, 10).expunged;
      assert.deepEqual(held.at(-1)?.what, { letIn: { case: one.case, entry: 1 }, cause });
      assert.equal(await w.refused("cy", expungeReasons, expunges("unlawful_to_hold")), "nothing_there");
      await prepares(w, asked);
      assert.equal(w.keeps(DOCKET_SIGNING_PACKAGE, reason).length, 1);
    },

  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "what is refused by its bytes is let in by its document, and a reason is expunged by who may see the document it is about":
    async (s, env) => {
      const w = world(s, env, OWNED);
      const text = "The Board approved the lease.\n";
      const paper = await bring(w, text);
      await limit(w, paper.document, [DUES]);
      const other = await bring(w, "Nobody voted.\n");
      const { question } = await concluded(w, "Was it put to a vote?", "It was not", other.document);
      const about = { project: TIPS, question, papers: [paper] };
      const [one, two] = [await published(w, about), await published(w, about)];
      const cause = sha256(paper.bytes);
      await deletes(w, one.case, cause);
      await deletes(w, two.case, cause);

      const same = await bring(w, text, {}, "bo");
      assert.notEqual(same.document, paper.document);
      const three = await published(w, { ...about, papers: [other] });
      const filing = await files(w, response(three.case), same.document);
      const asked = { place: "filing", filing } as const;
      assert.equal(await w.refused("ann", prepareEntry, asked), "material_unlawful");
      const lets = async (material: object, who = "ann") =>
        (await w.done(who, letMaterialIn, { material: material as never, reason: "It may be held." })).by.case;
      // The later first, while the document leads to the earlier.
      assert.equal(await lets({ case: two.case, entry: 1, cause }), two.case);
      assert.equal(await lets({ document: same.document }, "bo"), one.case);
      await prepares(w, asked);
      const again = { material: { document: same.document }, reason: "Why not." };
      assert.equal(await w.refused("bo", letMaterialIn, again), "not_refused");

      const expunges = {
        places: [{ at: "let_in", case: two.case, entry: 1, cause }],
        ground: { ground: "confidential" },
        reason: "It says too much.",
      } as const;
      assert.equal(await w.refused("cy", expungeReasons, expunges), "nothing_there");
      await w.done("dee", expungeReasons, expunges);
    },
});
