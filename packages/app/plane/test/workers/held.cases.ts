// The whole way of something removed while a litigation hold stands that doesn't refuse it: out of sight, and then gone.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { member } from "./support.ts";

const WORDS = "Rosa Quill kept the second set of books.";
const DIGEST = createHash("sha256").update(WORDS).digest("hex");

/** The packages' and the store's tables in which a text stands. */
const holding = ({ storage: { sql } }: DurableObjectState, text: string): readonly string[] =>
  sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%\\_\\_%' ESCAPE '\\'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(text));
const hasFile = async ({ FILES }: CasesEnv): Promise<boolean> =>
  (await FILES.list()).objects.some(({ key }) => key.includes(DIGEST));

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document removed while a hold stands on something else is gone everywhere but for its locked copy, which goes a day after the hold":
    async (state, env) => {
      const { store, does, bring } = await member(state, env);
      const { document, isRead } = await bring("books.txt", WORDS);
      for (let fired = 0; fired < 100 && !(await isRead()); fired += 1) {
        await store.alarm();
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      assert.ok(holding(state, WORDS).length > 0);
      const words = (text: string) => ({ words: text, drafted: null });
      const { project } = await does<{ project: string }>("create_project", { name: "The pier", sight: null });
      const { hold } = await does<{ hold: { hold: string } }>("place_hold", {
        ...{ on: { project }, why: words("They threaten to sue."), from: null },
        ...{ dispute: words("The lease of the pier."), tell: [] },
      });
      const settled = async () => {
        for (let fired = 0; fired < 10; fired += 1) await store.alarm();
      };

      await does("expunge_document", { document, ground: { ground: "confidential" }, reason: "It was promised." });
      await settled();
      assert.deepEqual([holding(state, WORDS), await hasFile(env)], [["store__locked_values"], true]);

      await does("release_litigation_hold", { hold: hold.hold, why: words("It was settled.") });
      await settled();
      assert.deepEqual(holding(state, WORDS), ["store__locked_values"], "for a day nothing tells that the hold ended");
      const now = Date.now;
      Date.now = () => now() + 25 * 3_600_000;
      try {
        await settled();
      } finally {
        Date.now = now;
      }
      assert.deepEqual([holding(state, WORDS), await hasFile(env)], [[], false]);
    },
});
