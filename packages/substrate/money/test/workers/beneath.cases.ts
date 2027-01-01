// What is told of a figure read from another: what was found of the one that it rests on in the end, by a name of its own,
// in every read that tells the figure.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type FigureInText,
  factLabelsOf,
  type MoneyFactId,
  readFact,
  registerFigureReader,
  withdrawFact,
} from "../../contract.ts";
import { document, fact, hex, looked, value, type World, world, wrote } from "./support.ts";

const LACKS_AMOUNT: FigureInText = { amount: false, period: true };
const UNTOLD: FigureInText = { amount: null, period: null };

/** What the fact, its short name and its state among those of its figure have under a name. */
async function told(w: World, id: MoneyFactId, name: "inText" | "beneath") {
  const read = await looked(w, readFact, { fact: id });
  const [named] = await looked(w, factLabelsOf, { ids: [id] });
  const state = read.states.states.find((one) => one.fact === id);
  return [read.fact, named?.label, state].map((one) => one?.[name]);
}

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a figure read from another, two steps down, is told what was found of the one beneath, and nothing of its own":
    async (s) => {
      const w = await world(s, {
        before: (money) => value(registerFigureReader(money, async () => LACKS_AMOUNT)),
      });
      const doc = document(w);
      const root = await fact(w, doc);
      const one = await fact(w, doc, { source: { fact: root } });
      const two = await fact(w, doc, { source: { fact: one } });
      const none = [undefined, undefined, undefined];
      assert.deepEqual(await told(w, two, "beneath"), [LACKS_AMOUNT, LACKS_AMOUNT, LACKS_AMOUNT]);
      assert.deepEqual(await told(w, two, "inText"), none);
      assert.deepEqual([await told(w, root, "beneath"), (await told(w, root, "inText"))[0]], [none, LACKS_AMOUNT]);

      // The one beneath withdrawn, this one rests on it still.
      await wrote(w, withdrawFact, { fact: root, reason: "It was misread." });
      assert.deepEqual((await told(w, two, "beneath"))[0], LACKS_AMOUNT);

      // Of one recorded before it was asked it can't be told.
      const db = s.storage.sql;
      const [table] = db
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%money%\\_fact' ESCAPE '\\'")
        .toArray();
      db.exec(`UPDATE "${String(table?.name)}" SET in_text = NULL WHERE id = ?`, root);
      assert.deepEqual(await told(w, two, "beneath"), [UNTOLD, UNTOLD, UNTOLD]);

      // One read from a table's row rests on no passage's words.
      const [key, binding] = [hex("a"), hex("b")];
      w.bindings.set(`${key}:${binding}`, { by: "ann", seenBy: "all" });
      const ofRow = { source: { tableRow: { table: key, row: "2", binding } }, method: "table_binding" };
      const ofTable = await fact(w, doc, { source: { fact: await fact(w, "", ofRow) } });
      assert.deepEqual([await told(w, ofTable, "beneath"), await told(w, ofTable, "inText")], [none, none]);
    },
});
