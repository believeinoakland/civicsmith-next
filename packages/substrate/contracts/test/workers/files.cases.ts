// The contract bundle's own files, read through the record: each given only to a call that sees everything it names,
// while contracts' own reads leave out the same names one by one.
import assert from "node:assert/strict";
import { findIn, neighbours, relationshipsRemoved } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { bundleHistory, heldAndVisible, readFile } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CONTRACTS_PACKAGE,
  clauseAt,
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
  entity,
  expunged,
  fireOnce,
  givesWay,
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

/** The tables that hold a text anywhere. */
const standingIn = (s: DurableObjectState) => (text: string) =>
  [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")]
    .map(({ name }) => String(name))
    .filter((name) => !name.startsWith("_cf") && !name.startsWith("sqlite_"))
    .filter((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(text));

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
      const [doc, other] = [captured(w, true), captured(w)];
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

      const standing = standingIn(s);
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
      // canon:tnxf4b — The removal of cited material is never silent
      const toldTo = async (ctx: World["ctx"]["bo"]) => {
        const { terms, period, joinsRemoved } = value(await act(w, readContract, { contract: made }, ctx));
        return [terms?.versions.map(({ removed }) => removed), period.longestExtension, joinsRemoved];
      };
      const told = [{ went: "document", document: doc, on: "2026-12-21" }];
      assert.deepEqual(await toldTo(w.ctx.ann), [[[], told], { stated: "withheld", removed: told }, told]);
      assert.deepEqual(await toldTo(w.ctx.bo), [[[], []], { stated: "withheld", removed: [] }, []]);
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

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:tnxf4b — The removal of cited material is never silent
  "what a contract read in a file that gave way is shown to nobody from then on and goes once no hold keeps it, whoever may see the letter is told so, and what is read in the copy stays":
    async (s) => {
      const w = await world(s);
      const [letter, confidence, unlawful] = [captured(w, true), captured(w), captured(w)];
      await expunged(w, confidence, { ground: "confidential" });
      await expunged(w, unlawful, { ground: "unlawful_to_hold" });
      const made = await contract(w);
      const under = await contract(w, "grant", "A grant under it");
      const base = { contract: made, citation: "Port Ellery Contract No. 2026-001", text: [whole(letter)] };
      const join = { subcontract: under, contract: made, cites: page(letter, 60) };
      // Each version's clause stands on a page of its own and states a day of its own.
      const clause = (version: number) =>
        act(w, holdClause, {
          ...{ contract: made, version, path: "1", passage: page(letter, 10 + version) },
          requires: [{ quoted: page(letter, 20 + version) }],
        });
      const ends = (version: number) =>
        act(w, setPeriod, {
          ...{ contract: made, start: null, longestExtension: null },
          end: day(`203${version}-01-01`, { version, path: "1" }),
        });
      const { instrument } = value(await act(w, holdTerms, { ...base, amendedBy: null, follows: null })).written;
      value(await clause(1));
      value(await ends(1));
      value(await act(w, joinSubcontract, join));
      // Two contracts of no record, joined by the letter alone.
      const [bare, part] = [await entity(w), await entity(w)];
      value(await act(w, joinSubcontract, { subcontract: part, contract: bare, cites: page(letter, 61) }));
      const unrecorded = async (ctx = w.ctx.ann) => {
        const answer = await act(w, readContract, { contract: bare }, ctx);
        refusedWith(answer, "record_absent");
        return answer.ok ? null : answer.facts;
      };
      assert.equal(await unrecorded(), undefined);
      const read = async (version: number, ctx = w.ctx.ann) => {
        const { terms, period, joinsRemoved } = value(await act(w, readContract, { contract: made }, ctx));
        const at = clauseAt(w.contracts, ctx, { instrument, version, path: "1" } as never);
        const asked = { node: made as Id<string>, kinds: null, at: null, after: null, limit: 10 };
        const walked = relationshipsRemoved(w.reader, ctx, CONTRACTS_PACKAGE.name, asked);
        assert.deepEqual(walked, joinsRemoved, "a walk tells it as the contract does");
        const found = findIn(w.reader, ctx, CONTRACTS_PACKAGE.name, {
          ...{ types: null, terms: null, entities: [made], documents: null, fields: [], on: null },
          ...{ order: null, after: null, limit: 10 },
        });
        return {
          versions: terms?.versions.map((one) => [
            one.text.length,
            one.clauses.map(({ requires }) => requires.length),
            one.removed,
          ]),
          clause: [at.ok, at.ok ? at.value.removed : at.removed],
          end: period.end.stated === "withheld" ? period.end.removed : period.end.stated,
          joins: [value(neighbours(w.reader, ctx, CONTRACTS_PACKAGE.name, asked)).items.length, joinsRemoved],
          found: value(found).items.map((one) => [
            one.cites.length,
            one.shown.find(({ part }) => part === "end")?.value,
          ]),
          files: ["contract.json", `terms/${version}.json`].map((path) => readFile(w.intake, ctx, BUNDLE, path).ok),
        };
      };
      const shown = (version: number) => ({
        clause: [true, []],
        end: true,
        found: [[3, `203${version}-01-01`]],
        files: [true, true],
      });
      assert.deepEqual(await read(1), { versions: [[1, [1], []]], ...shown(1), joins: [1, []] });
      const outside = await read(1, w.ctx.bo);

      // It gives way while a hold stands: hidden before the scheduler runs, and as long as the words are kept, and the
      // contract found by what is left of it.
      w.clock.advance(1000);
      await givesWay(w, letter, confidence);
      w.holds.stands = true;
      const told = [{ went: "passage", document: letter, on: "2026-12-21" }];
      const hidden = {
        versions: [[0, [], told]],
        clause: [false, told],
        end: told,
        joins: [0, told],
        found: [[0, null]],
        files: [false, false],
      };
      const isHidden = async () => {
        assert.deepEqual(await read(1), hidden);
        assert.deepEqual(await read(1, w.ctx.bo), outside, "who may not see the letter is told nothing");
        assert.deepEqual(await unrecorded(), [
          { name: "removed_from", value: letter },
          { name: "removed_on", value: "2026-12-21" },
        ]);
        assert.equal(await unrecorded(w.ctx.bo), undefined);
      };
      await isHidden();
      await fireOnce(w);
      await isHidden();
      refusedWith(await clause(1), "clause_not_in_text", "the version's text was the old file's");
      refusedWith(await ends(1), "clause_unknown");

      // Whoever sets the period anew without the bound that went, it is told still, and to nobody else.
      const unstated = { contract: made, start: null, end: null, longestExtension: null };
      const setBy = async (ctx: World["ctx"]["bo"]) => value(await act(w, setPeriod, unstated, ctx)).written.end;
      assert.deepEqual(await setBy(w.ctx.bo), { stated: false });
      assert.deepEqual(await setBy(w.ctx.ann), { stated: "withheld", removed: told });
      assert.deepEqual([(await read(1)).end, (await read(1, w.ctx.bo)).end], [told, false]);

      // The same text is read again as no amendment, by whoever is told that it went, and in that letter alone.
      const again = { ...base, amendedBy: null, follows: 1 };
      refusedWith(await act(w, holdTerms, again, w.ctx.bo), "arguments_malformed");
      refusedWith(await act(w, holdTerms, { ...again, text: [whole(captured(w))] }), "arguments_malformed");

      // Read again in the copy, which gives way in its turn while the act waits: it is judged by the last.
      w.holds.stands = false;
      w.clock.advance(1000);
      let asked = 0;
      w.meanwhile.run = async () => {
        asked += 1;
        w.clock.advance(1000);
        await givesWay(w, letter, confidence);
        w.clock.advance(1000);
        w.meanwhile.run = async () => void (asked += 1);
      };
      value(await act(w, holdTerms, again));
      const amending = async (ctx: World["ctx"]["bo"]) =>
        value(await act(w, readContract, { contract: made }, ctx)).terms?.versions.map((one) => one.amendedBy);
      assert.deepEqual(
        [await amending(w.ctx.ann), await amending(w.ctx.bo)],
        [
          [null, null],
          [null, "withheld"],
        ],
      );
      refusedWith(
        await act(w, holdTerms, { ...again, follows: 2 }),
        "arguments_malformed",
        "nothing went from this one",
      );
      assert.equal(asked, 2, "the record is asked again of the file that stands");
      value(await clause(2));
      value(await ends(2));
      value(await act(w, joinSubcontract, join));
      const twice = { versions: [hidden.versions[0], [1, [1], []]], ...shown(2), joins: [1, told] };
      assert.deepEqual(await read(2), twice, "what the copy fills is told of no more, and a list still is");

      // Once the hold has ended, all that was read in each old file goes, one file after the other, and the rest stays,
      // that among it which is read in the very millisecond in which the copy took the file's place.
      w.clock.advance(1000);
      await givesWay(w, letter, confidence);
      w.holds.stands = true;
      await fireOnce(w);
      value(await act(w, holdTerms, { ...base, amendedBy: letter, follows: 2 }));
      value(await clause(3));
      const standing = standingIn(s);
      const words = ["page 12", "page 22", "2032-01-01", "page 13", "page 23"];
      assert.ok(
        ["page 12", "page 13"].every((text) => standing(text).length > 0),
        "the hold keeps them",
      );
      const before = await read(3);
      w.holds.stands = false;
      w.clock.advance(86_400_000);
      await fireOnce(w);
      for (const text of words) assert.deepEqual(standing(text), [], text);
      assert.notDeepEqual(standing("page 14"), []);
      assert.deepEqual(await read(3), before, "no answer tells that a hold had kept them");
      assert.deepEqual(contractsExpungedUnderHold(w.contracts, null, 10).expunged, []);

      // An act that no hold stops takes it though one stands, and tells so.
      w.holds.stands = true;
      await givesWay(w, letter, unlawful);
      await fireOnce(w);
      assert.deepEqual(standing("page 14"), []);
      assert.deepEqual(
        contractsExpungedUnderHold(w.contracts, null, 10).expunged.map(({ over, ground, by, hold }) => [
          ...[over, ground, by, hold],
        ]),
        [BUNDLE, letter].map((over) => [over, "unlawful_to_hold", "ann", "in_place"]),
      );
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
  "a bound that went with a letter's old file and is stated again since reads not stated once a member empties it, but to whoever may not see what stated it again":
    async (s) => {
      const w = await world(s);
      const [letter, confidence, later] = [captured(w), captured(w), captured(w, true)];
      await expunged(w, confidence, { ground: "confidential" });
      const made = await contract(w);
      const states = async (version: number, document: string) => {
        const amendedBy = version === 1 ? null : document;
        const terms = { contract: made, citation: "Port Ellery Contract No. 2026-001", text: [whole(document)] };
        value(await act(w, holdTerms, { ...terms, amendedBy, follows: version === 1 ? null : version - 1 }));
        const clause = { contract: made, version, path: "1", passage: page(document, 0), requires: [] };
        value(await act(w, holdClause, clause));
      };
      const ends = async (end: unknown) =>
        value(await act(w, setPeriod, { contract: made, start: null, end, longestExtension: null }));
      const read = async () =>
        Promise.all(
          [w.ctx.ann, w.ctx.bo].map(
            async (ctx) => value(await act(w, readContract, { contract: made }, ctx)).period.end,
          ),
        );
      await states(1, letter);
      await ends(day("2031-01-01", { version: 1, path: "1" }));
      w.clock.advance(1000);
      await givesWay(w, letter, confidence);
      w.clock.advance(1000);
      const told = { stated: "withheld", removed: [{ went: "passage", document: letter, on: "2026-12-21" }] };
      await ends(null);
      assert.deepEqual(await read(), [told, told]);
      await states(2, later);
      await ends(day("2032-01-01", { version: 2, path: "1" }));
      assert.deepEqual((await read())[1], told);
      await ends(null);
      assert.deepEqual(await read(), [{ stated: false }, told]);

      // Of a document gone itself it is told as well once the bound is set anew, while a hold keeps the words and after.
      const last = captured(w, true);
      await states(3, last);
      await ends(day("2033-01-01", { version: 3, path: "1" }));
      w.holds.stands = true;
      await expunged(w, last, { ground: "confidential" });
      const gone = { stated: "withheld", removed: [{ went: "document", document: last, on: "2026-12-21" }] };
      assert.deepEqual(await read(), [gone, told]);
      await ends(null);
      assert.deepEqual(await read(), [gone, told]);
      w.holds.stands = false;
      await fireOnce(w);
      assert.deepEqual(await read(), [gone, told]);
    },
});
