// A template made from an approved text: what this package answers `slice/filing-templates` of it.
import assert from "node:assert/strict";
import { readTemplate, writeTemplate } from "@civicsmith/slice-filing-templates";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, value, type Who } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import { approved, prepared, revised } from "./kept.ts";
import { opened, words, world } from "./world.ts";

export const Cases = casesObject({
  // canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
  // canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
  "a template made from an approved text has its label and who had a hand in it, and names it to those who see it alone":
    async (state, env) => {
      const w = world(state, env);
      const letter = async (says = {}, project = {}) =>
        prepared(
          w,
          await opened(w, await entity(w, "office", "Harbour Master"), {}, project),
          "Send every lease.",
          says,
        );
      const made = (text: string, title: string, who: Who = "ann") =>
        w.ask(who, writeTemplate, {
          of: { title, kind: "records_request", use: "send", purpose: null, profiles: null },
          ...{ words: words("Send it."), notes: null, from: { text }, inUse: true },
        });
      const read = async (template: string, who: Who) =>
        value(await w.ask(who, readTemplate, { template })).versions.map((one) => [
          ...[one.from, one.contributors, one.needsReview],
        ]);
      const own = await letter();
      const unapproved = await made(own, "Ours");
      assert.deepEqual(unapproved.ok ? [] : [unapproved.code, unapproved.items], ["not_approved", [own]]);
      await approved(w, own);
      assert.deepEqual(await read(value(await made(own, "Ours", "bo")).template, "bo"), [
        [{ text: own }, ["ann"], false],
      ]);

      const begun = await letter({ starterBorn: true }, { project: MINE });
      await revised(w, begun, "Words of the member's own.");
      await approved(w, begun);
      const { template } = value(await made(begun, "Through a text"));
      // Who may not see the text learns that there is one, and nothing of which or whose.
      assert.deepEqual(await read(template, "bo"), [[{ withheld: true }, [], true]]);
      assert.deepEqual(await read(template, "ann"), [[{ text: begun }, [], true]]);
      const hidden = await made(begun, "Another", "bo");
      assert.equal(hidden.ok ? "accepted" : hidden.code, "text_unknown");
    },
});
