// What a member answered of a removal reaches the locked copy of that one, whatever else is under way.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { member, PASSWORD, told } from "./support.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "of two removals under way at once each locked copy has its own answer, and one sent without an answer is held back":
    async (state, env) => {
      const { post, fay, does, bring } = await member(state, env);
      const documents: string[] = [];
      for (const name of ["books", "minutes", "rolls"])
        documents.push((await bring(`${name}.txt`, `These are the ${name} of the pier.`)).document);
      const words = (text: string) => ({ words: text, drafted: null });
      const { project } = await does<{ project: string }>("create_project", { name: "The pier", sight: null });
      await does("place_hold", {
        ...{ on: { project }, why: words("They threaten to sue."), from: null },
        ...{ dispute: words("The lease of the pier."), tell: [] },
      });

      const removes = async (document: string | undefined, tellsSource?: string) => {
        const args = { document, ground: { ground: "confidential" }, reason: "It was promised." };
        const came = await told(
          await post({ op: "expunge_document", args, password: PASSWORD, tellsSource }, { cookie: fay }),
        );
        return came.ok || came.code;
      };
      const [books, minutes, rolls] = documents;
      assert.deepEqual(await Promise.all([removes(books, "yes"), removes(minutes, "no")]), [true, true]);
      assert.equal(await removes(rolls), true);
      const isLetGo = (document: string): readonly boolean[] =>
        state.storage.sql
          .exec(
            "SELECT told FROM store__locked WHERE n IN (SELECT removal FROM store__locked_ids WHERE id = ?)",
            document,
          )
          .toArray()
          .map((row) => row.told === 0);
      const found = documents.map(isLetGo);
      assert.ok(found.every((one) => one.length > 0));
      assert.deepEqual(
        found.map((one) => [...new Set(one)]),
        [[false], [true], [false]],
      );
    },
});
