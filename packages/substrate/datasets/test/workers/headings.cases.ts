// The columns of every table read from a document's file, with every cell beneath each: to whom they are told, and of which
// column it is said that it can't be read.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { headingsOf } from "../../contract.ts";
import {
  capture,
  captured,
  column,
  expungeDocument,
  givesWay,
  later,
  PROJECT_A,
  table,
  value,
  type World,
  world,
} from "./support.ts";

const CSV = "Name,Race,Stops\r\nAda,Black,3\r\nBen,,2\r\n";
const COLUMNS = [column("Name"), column("Race"), column("Stops")];
const READ = [
  ["Name", ["Ada", "Ben"]],
  ["Race", ["Black", ""]],
  ["Stops", ["3", "2"]],
];
const told = (w: World, ctx: CallContext, document: string) =>
  Promise.all(
    headingsOf(w.datasets, ctx, document as Id<string>).map(async ({ heading, values }) => [heading, await values()]),
  );
const documentOf = (w: World, address: string): string => w.fakes.captures.get(address)?.document ?? "";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "the columns of a table are told of the file it was read from, whichever document has that, to who sees the table, until the file gives way":
    async (s) => {
      const w = await world(s);
      const { ann, bo, assistant } = w.ctx;
      const address = capture(w, CSV);
      const document = documentOf(w, address);
      const hidden = value(await table(w, CSV, COLUMNS, { capture: address, focus: PROJECT_A })).written;
      assert.deepEqual([await told(w, ann, document), await told(w, bo, document)], [READ, []]);
      value(await table(w, CSV, COLUMNS, { capture: address }));
      assert.deepEqual([await told(w, ann, document), await told(w, bo, document)], [READ, READ], "once each");
      const columns = headingsOf(w.datasets, ann, document as Id<string>);
      assert.deepEqual([...new Set(columns.map((one) => one.table))], [hidden.key]);
      assert.equal(new Set(columns.map(({ key }) => key)).size, 3);

      const twin = captured(w, false, "tester", [], address);
      assert.deepEqual(await told(w, bo, twin), READ);
      const limited = capture(w, `${CSV}Cy,White,1\r\n`, true);
      value(await table(w, CSV, COLUMNS, { capture: limited }));
      const open = captured(w, false, "tester", [], limited);
      assert.deepEqual([(await told(w, ann, open)).length, await told(w, bo, open)], [3, []]);

      assert.deepEqual(await told(w, assistant, document), READ);
      w.fakes.keptIn.set(document, () => true);
      assert.deepEqual([await told(w, assistant, document), await told(w, ann, document)], [[], READ]);

      later(w, 1);
      const follows = captured(w);
      await expungeDocument(w, follows, { ground: "unlawful_to_hold" });
      await givesWay(w, document, follows, "the copy without a passage");
      assert.deepEqual([await told(w, ann, document), await told(w, ann, twin)], [[], []]);
    },

  // canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
  "a column with a cell that couldn't be read is told as one that can't be, and so is one with an empty cell where not every cell in doubt is listed":
    async (s) => {
      const w = await world(s);
      const bytes = Uint8Array.from("Name,Race\nAda,\x81\nBen,White\n", (one) => one.charCodeAt(0));
      const broken = capture(w, bytes);
      value(await table(w, "", [column("Name"), column("Race")], { capture: broken }));
      assert.deepEqual(await told(w, w.ctx.ann, documentOf(w, broken)), [
        ["Name", ["Ada", "Ben"]],
        ["Race", null],
      ]);
      const rows = Array.from({ length: 201 }, (_, n) => `${n},${n === 0 ? "" : "White"},x`);
      const long = capture(w, ["No,Race,Stops", ...rows, ""].join("\r\n"));
      value(await table(w, "", [column("No"), column("Race"), column("Stops", "number")], { capture: long }));
      const [numbers, race, stops] = await told(w, w.ctx.ann, documentOf(w, long));
      assert.deepEqual([numbers?.[1]?.length, race, stops?.[1]?.[200]], [201, ["Race", null], "x"]);
    },
});
