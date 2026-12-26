// The contract bundle's own files, read through the record: each given only to a call that sees everything it names,
// while contracts' own reads leave out the same names one by one.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { bundleHistory, heldAndVisible, readFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  contractsExpungedUnderHold,
  holdClause,
  holdTerms,
  joinSubcontract,
  readContract,
  setPeriod,
} from "../../contract.ts";
import {
  act,
  captured,
  contract,
  day,
  expunged,
  fireOnce,
  page,
  refusedWith,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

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

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a contract read from an expunged document goes once no hold keeps it, with each version that said it, and every reader is answered as before":
    async (s) => {
      const w = await world(s);
      const [doc, other] = [captured(w), captured(w)];
      w.inside.set(doc, null);
      const made = await contract(w);
      const base = { contract: made, citation: "Port Ellery Contract No. 2026-001" };
      const clause = async (path: string, passage: object, requires: readonly object[], version = 1) =>
        value(
          await act(w, holdClause, {
            ...{ contract: made, version, path, passage },
            requires: requires.map((quoted) => ({ quoted })),
          }),
        );
      value(await act(w, holdTerms, { ...base, text: [whole(other)], amendedBy: null, follows: null }));
      await clause("1", page(other, 2), []);
      const second = { ...base, text: [page(doc, 6), page(other, 2)], amendedBy: doc, follows: 1 };
      value(await act(w, holdTerms, second));
      await clause("1", page(other, 2), [page(doc, 6)], 2);
      await clause("2", page(doc, 6), [], 2);
      const longestExtension = day("2032-01-02", { version: 2, path: "2" });
      const stated = { start: day("2031-01-01", { version: 1, path: "1" }), end: null, longestExtension };
      value(await act(w, setPeriod, { contract: made, ...stated }));
      const under = await contract(w, "grant", "A grant under it");
      value(await act(w, joinSubcontract, { subcontract: under, contract: made, cites: page(doc, 6) }));
      await contract(w, "grant", "A grant purged since");
      await w.purged("CTR-2026-0003" as Id<string>);

      const standing = (text: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
          .map(({ name }) => String(name))
          .filter((name) => !name.startsWith("_cf") && !name.startsWith("sqlite_"))
          .filter((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(text));
      const reads = async () => [
        value(await act(w, readContract, { contract: made })),
        ["contract.json", "terms/1.json", "terms/2.json"].map((path) => file(w, "ann", path).ok),
      ];
      const kept = () =>
        value(bundleHistory(w.intake, w.ctx.ann, BUNDLE, 0, 20)).revisions.map(({ writer, by }) => [writer.writer, by]);
      const words = ["page 7", "2032-01-02"];
      await expunged(w, doc, { ground: "confidential" });
      const before = await reads();
      const history = kept();
      w.holds.stands = true;
      await fireOnce(w);
      for (const text of words) assert.notDeepEqual(standing(text), [], text);
      w.holds.stands = false;
      w.clock.advance(86_400_000);
      await fireOnce(w);
      for (const text of words) assert.deepEqual(standing(text), [], text);
      assert.deepEqual(await reads(), before);
      assert.deepEqual(kept(), [["mechanical", "scheduler"], ...history.slice(-3)], "what never said it stays");
      assert.deepEqual(contractsExpungedUnderHold(w.contracts, null, 10).expunged, []);

      w.holds.stands = true;
      await expunged(w, other, { ground: "unlawful_to_hold" });
      await fireOnce(w);
      assert.deepEqual(standing("page 3"), []);
      assert.deepEqual(
        contractsExpungedUnderHold(w.contracts, null, 10).expunged.map(({ over, by, hold }) => [over, by, hold]),
        [[BUNDLE, "ann", "in_place"]],
      );
    },
});
