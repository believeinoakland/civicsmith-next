// A document through everything that holds something of it: its text, what was read closely of it, the reading itself,
// the index a search goes through, and the passages cited from it.
import assert from "node:assert/strict";
import { acquisitionRebuild, textOf } from "@civicsmith/intake-acquisition";
import { interpretationRebuild, interpretedParts, openPart } from "@civicsmith/intake-interpretation";
import { textRebuild } from "@civicsmith/intake-text";
import { CONTENT_PACKAGE, contentRebuild, markCitable, readContent } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import { ACQUISITION_FAMILY } from "@civicsmith/world-acquisition";
import { checkIndex, FIND_PACKAGE, findRebuild } from "../../contract.ts";
import { hitsOf, idsOf, searched } from "./asks.ts";
import { pdf, SCAN } from "./made.ts";
import { DUES, fakeOcr, MINUTE, type World, world } from "./support.ts";

const AWAY = { code: "worker-unreachable" } as const;

const stands = async (w: World, document: string) => (await w.done("ann", textOf, { document })).state.text;
const faults = async (w: World) => (await w.done("operator", checkIndex, { after: null, limit: 50 })).faults;
/** Marks the one passage that a search gives as one that can be cited. */
async function citedAt(w: World, query: string) {
  const [hit, ...more] = hitsOf(await searched(w, query), "passages");
  assert.ok(hit !== undefined && more.length === 0, query);
  const { document, place } = hit;
  const { address } = await w.done("ann", markCitable, { document, place, quote: null });
  return { place, piece: { document, address } };
}
/** Every table of every package that has the words in a row. */
const holding = ({ state: { storage } }: World, words: string): readonly string[] =>
  storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) =>
      JSON.stringify(storage.sql.exec(`SELECT * FROM "${name}"`).toArray(), (_, held: unknown) =>
        held instanceof ArrayBuffer ? new TextDecoder("latin1").decode(held) : held,
      ).includes(words),
    );

/** Has the storage hold what a team's copy put back would of these packages, and each take up again what it does then,
 *  the ones beneath first. */
function putBack(w: World): void {
  for (const { name: owner, tables } of [...ACQUISITION_FAMILY, CONTENT_PACKAGE, FIND_PACKAGE])
    for (const { derivedFrom, exportClass, name } of tables)
      if (exportClass === "never" || derivedFrom.length > 0) {
        const held = `__${owner.slice(owner.indexOf("/") + 1).replaceAll("-", "_")}__${name}`;
        const found = w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'").toArray();
        for (const table of found.filter((one) => String(one.name).endsWith(held)))
          w.state.storage.sql.exec(`DELETE FROM "${table.name}"`);
      }
  const { text, interpreting, acquiring } = w.start;
  for (const { rebuild } of [
    textRebuild(text),
    interpretationRebuild(interpreting),
    acquisitionRebuild(acquiring),
    contentRebuild(w.contents),
    findRebuild(w.finding),
  ])
    for (let after = rebuild(null); after !== null; after = rebuild(after));
}

export const Cases = casesObject({
  // canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
  // canon:88715r — The index is maintained in the same write that changes what it indexes
  // canon:bjba2f — The index holds the text of the capture's current chain only
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document is searched as it is read, cited once it is, read again in place, limited, and in the end nowhere":
    async (state, env) => {
      const ocr = fakeOcr();
      ocr.say("page 0", ["The harbor lease was put off."]);
      ocr.say("page 1", AWAY);
      const w = await world(state, env, { ocr });
      const document = await w.read(pdf([SCAN, SCAN]), { name: "scan.pdf" });
      assert.equal(await stands(w, document), "reading");
      const [half] = hitsOf(await searched(w, "harbor"), "passages");
      assert.equal(half?.document, document);
      const early = { document, place: half.place, quote: null };
      assert.equal(await w.refused("ann", markCitable, early), "reading_under_way");

      ocr.say("page 1", ["The quay fee rose."]);
      await w.pass(20 * MINUTE);
      await w.settle();
      assert.equal(await stands(w, document), "read");
      const lease = await citedAt(w, "harbor");
      const fee = await citedAt(w, "quay");
      await w.done("ann", openPart, { document, part: fee.place });
      await w.settle();

      ocr.say("page 1", ["The wharf fee rose."]);
      ocr.state.engine = { ...ocr.state.engine, version: "9.9.9" };
      await w.again(document, [1]);
      const found = async (query: string, who: "ann" | "bo" = "ann") =>
        idsOf(await searched(w, query, {}, who), "passages");
      assert.deepEqual(
        [await found("harbor"), await found("wharf"), await found("quay")],
        [[document], [document], []],
      );
      assert.deepEqual(await faults(w), []);
      const { text, stale } = await w.done("ann", readContent, fee.piece);
      assert.deepEqual([text.words, stale], ["The quay fee rose.", true]);

      await w.limit("ann", document, [DUES]);
      await w.settle();
      assert.deepEqual([await found("harbor"), await found("harbor", "bo")], [[document], []]);
      for (const [op, args] of [
        [textOf, { document }],
        [interpretedParts, { document, after: null, limit: 9 }],
      ] as const)
        assert.equal(await w.refused("bo", op as never, args as never), "document_unknown");
      assert.equal(await w.refused("bo", readContent, lease.piece), "content_unknown");
      const { items } = await w.done("ann", interpretedParts, { document, after: null, limit: 9 });
      assert.equal(items.length, 1);

      for (const words of ["harbor lease", "wharf fee", "quay fee"]) assert.notDeepEqual(holding(w, words), [], words);
      await w.expunge(document);
      await w.settle();
      for (const words of ["harbor lease", "wharf fee", "quay fee"]) assert.deepEqual(holding(w, words), [], words);
      assert.deepEqual([await found("harbor"), await faults(w)], [[], []]);
      assert.equal(await w.refused("ann", textOf, { document }), "document_unknown");
      assert.equal(await w.refused("ann", readContent, lease.piece), "content_unknown");
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back in the midst of a reading and of a reading again is searched as each then stands, and what was cited still opens":
    async (state, env) => {
      const ocr = fakeOcr();
      ocr.say("page 0", ["The harbor lease was put off."]);
      ocr.say("page 1", ["The quay fee rose."]);
      const w = await world(state, env, { ocr });
      const held = await w.read(pdf([SCAN, SCAN]), { name: "held.pdf" });
      const fee = await citedAt(w, "quay");
      ocr.say("page 0", ["The harbor bond was put off."]);
      ocr.say("page 1", AWAY);
      ocr.state.engine = { ...ocr.state.engine, version: "9.9.9" };
      await w.again(held, [0, 1]);
      const fresh = await w.read(pdf([SCAN, SCAN], "another"), { name: "fresh.pdf" });
      assert.equal(await stands(w, fresh), "reading");
      const { again } = await w.done("ann", textOf, { document: held });
      assert.equal(again?.what, "pages");

      putBack(w);
      ocr.say("page 0", ["The mole was put off."]);
      ocr.say("page 1", ["The buoy fee rose."]);
      await w.pass(60 * MINUTE);
      await w.settle();
      const found = async (query: string) => idsOf(await searched(w, query), "passages");
      assert.deepEqual([await found("bond"), await found("quay")], [[held], [held]]);
      assert.deepEqual([await found("mole"), await found("buoy")], [[fresh], [fresh]]);
      assert.deepEqual([await found("lease"), await faults(w)], [[], []]);
      const { text, stale } = await w.done("ann", readContent, fee.piece);
      assert.deepEqual([text.words, stale], ["The quay fee rose.", true]);
      assert.equal((await w.done("ann", textOf, { document: held })).again, null);
    },
});
