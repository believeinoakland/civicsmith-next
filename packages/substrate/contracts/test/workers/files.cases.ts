// The contract bundle's own files, read through the record: each given only to a call that sees everything it names,
// while contracts' own reads leave out the same names one by one.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible, readFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { holdClause, holdTerms, readContract, setPeriod } from "../../contract.ts";
import { act, captured, contract, day, page, refusedWith, value, type World, whole, world } from "./support.ts";

/** The first contract's bundle: contracts offers no id of its own. */
const BUNDLE = "CTR-2026-0001" as Id<string>;

const file = (w: World, who: "ann" | "bo", path: string) => {
  assert.equal(heldAndVisible(w.intake, w.ctx[who], BUNDLE).ok, true, "the contract's bundle is seen by everyone");
  return readFile(w.intake, w.ctx[who], BUNDLE, path);
};

/** A contract whose first text is the documents given, amended if asked by another. */
async function withText(w: World, documents: readonly string[], amendedBy: string | null = null) {
  const made = await contract(w);
  const base = { contract: made, citation: "Port Ellery Contract No. 2026-001" };
  value(await act(w, holdTerms, { ...base, text: documents.map(whole), amendedBy: null, follows: null }));
  if (amendedBy !== null) {
    value(await act(w, holdTerms, { ...base, text: [whole(documents[0] ?? "")], amendedBy, follows: 1 }));
  }
  return made;
}

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a version's file is given to a call that sees its text, its clauses and what amended it, and to no other": async (
    s,
  ) => {
    const w = await world(s);
    const [open, hidden] = [captured(w), captured(w, true)];
    const made = await withText(w, [open], hidden);
    assert.deepEqual(JSON.parse(value(file(w, "bo", "terms/1.json")).text).text, [whole(open)]);
    refusedWith(file(w, "bo", "terms/2.json"), "file_withheld", "the document that amended it");
    assert.equal(JSON.parse(value(file(w, "ann", "terms/2.json")).text).amendedBy, hidden);
    const amending = async (ctx: World["ctx"]["bo"]) =>
      value(await act(w, readContract, { contract: made }, ctx)).terms?.versions.map((one) => one.amendedBy);
    assert.deepEqual(await amending(w.ctx.bo), [null, "withheld"], "the read says that one amended it, and not which");
    assert.deepEqual(await amending(w.ctx.ann), [null, hidden]);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a hidden clause withholds its version's file, and the record's own once the period cites it; the reads leave it out":
    async (s) => {
      const w = await world(s);
      const [open, hidden] = [captured(w), captured(w, true)];
      const made = await withText(w, [open, hidden]);
      refusedWith(file(w, "bo", "terms/1.json"), "file_withheld", "a passage of the text");
      const clause = (path: string, document: string) =>
        act(w, holdClause, { contract: made, version: 1, path, passage: page(document, 0), requires: [] });
      value(await clause("1", open));
      value(await clause("2", hidden));
      const period = (path: string) => ({
        contract: made,
        start: day("2026-01-01", { version: 1, path }),
        end: null,
        longestExtension: null,
      });
      value(await act(w, setPeriod, period("1")));
      assert.equal(JSON.parse(value(file(w, "bo", "contract.json")).text).kind, "franchise");
      value(await act(w, setPeriod, period("2")));
      refusedWith(file(w, "bo", "contract.json"), "file_withheld", "the clause that states its start");
      assert.equal(JSON.parse(value(file(w, "ann", "contract.json")).text).period.start.cites.path, "2");
      const read = value(await act(w, readContract, { contract: made }, w.ctx.bo));
      assert.deepEqual(
        read.terms?.versions.map((one) => [one.text, one.clauses.map((held) => held.path)]),
        [[[whole(open)], ["1"]]],
      );
    },
});
