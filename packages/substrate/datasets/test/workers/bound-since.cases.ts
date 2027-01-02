// Since when a call could read a table's rows by a binding that was adopted more than once: by the first paper that the
// call sees, or could until that went, and by the crosswalk that whom a row names is read through.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { adoptBinding, type BindingKey, bindingResolver, type TableKey } from "../../contract.ts";
import {
  capture,
  captured,
  column,
  expungeDocument,
  fireOnce,
  givesWay,
  later,
  PROJECT_A,
  table,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const ROLES = {
  amount: { column: "amount" },
  payer: { column: "payer" },
  payee: { column: "vendor" },
  period: { column: "paid" },
  kind: { value: "payment" },
  phase: { value: "actual" },
  basis: { value: "cash" },
  currency: { value: "USD" },
};
const columns = (payee: object = { space: "vendor" }) => [
  column("vendor", "string", { role: "payee", resolves: payee }),
  column("payer", "string", { role: "payer", resolves: { space: "vendor" } }),
  column("amount", "number", { role: "amount", unit: "USD" }),
  column("paid", "date", { role: "period" }),
];
const paid = (amount: string) => `vendor,payer,amount,paid\r\nV-100,V-999,${amount},2025-03-15\r\n`;
/** The same cells in a file of other bytes. */
const again = (csv: string) => csv.replaceAll("\r\n", "\n");

/** Declares a table from a capture and adopts the roles for it, and answers both keys and when. */
async function adopts(w: World, over: Record<string, unknown>, ctx = w.ctx.ann, payee?: object) {
  const { key } = value(await table(w, "", columns(payee), over, ctx)).written;
  const binding = await wrote(w, adoptBinding, { table: key, roles: ROLES, reason: "It is so." }, ctx);
  return { table: key, key: binding.key, at: binding.at };
}
const since = (w: World, of: { readonly table: TableKey; readonly key: BindingKey }) =>
  [w.ctx.ann, w.ctx.bo].map((ctx) => value(bindingResolver(w.datasets)(ctx, of.table, of.key))?.at ?? null);

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:2fvj3r — Expunging
  "each could read a table since it was adopted over a paper that they see, though that paper, or its file, went since":
    async (s) => {
      const w = await world(s);
      const emptied = () =>
        s.storage.sql
          .exec(`SELECT roles FROM "meaning__substrate_datasets__money_binding"`)
          .toArray()
          .filter(({ roles }) => roles === "{}").length;
      /** One table that Ann adopts from a paper limited to her project, and an hour later Bo from his own. */
      const twice = async (csv: string) => {
        const [hers, his] = [capture(w, csv, true), capture(w, again(csv))];
        const document = w.fakes.captures.get(hers)?.document ?? "";
        const first = await adopts(w, { capture: hers });
        assert.deepEqual(since(w, first), [first.at, null]);
        later(w, 60);
        const own = await adopts(w, { capture: his }, w.ctx.bo);
        assert.deepEqual([own.table, own.key, own.at > first.at], [first.table, first.key, true]);
        const each = [first.at, own.at];
        assert.deepEqual(since(w, first), each);
        return { document, first, each };
      };

      const gone = await twice(paid("5.00"));
      later(w, 1);
      await expungeDocument(w, gone.document, { ground: "unlawful_to_hold" });
      assert.deepEqual(since(w, gone.first), gone.each);
      later(w, 1);
      await fireOnce(w);
      assert.deepEqual([since(w, gone.first), emptied()], [gone.each, 1]);

      const given = await twice(paid("6.00"));
      later(w, 1);
      const other = captured(w);
      await expungeDocument(w, other, { ground: "confidential" });
      await givesWay(w, given.document, other, "the report without the table");
      assert.deepEqual(since(w, given.first), given.each);
      later(w, 1);
      await fireOnce(w);
      assert.deepEqual([since(w, given.first), emptied()], [given.each, 2]);
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  "an open paper declared in a hidden project, or a crosswalk that came later, gives whoever lacked it no earlier day":
    async (s) => {
      const w = await world(s);
      const open = capture(w, paid("7.00"));
      const hidden = await adopts(w, { capture: open, focus: PROJECT_A });
      assert.deepEqual(since(w, hidden), [hidden.at, null]);
      later(w, 60);
      const own = await adopts(w, { capture: open }, w.ctx.bo);
      assert.deepEqual([own.key, since(w, hidden)], [hidden.key, [hidden.at, own.at]]);

      const pairs = "local,official\r\nacme,V-100\r\n";
      const walk = async (from: string, ctx = w.ctx.ann) => {
        const ends = [
          column("local", "string", { role: "crosswalk_from" }),
          column("official", "string", { role: "crosswalk_to", resolves: { space: "vendor" } }),
        ];
        return value(await table(w, "", ends, { capture: from }, ctx)).written.key;
      };
      const crosswalk = await walk(capture(w, pairs, true));
      const all = capture(w, paid("8.00").replace("V-100", "acme"));
      const through = await adopts(w, { capture: all }, w.ctx.ann, { crosswalk });
      assert.deepEqual(since(w, through), [through.at, null]);
      later(w, 60);
      assert.equal(await walk(capture(w, again(pairs)), w.ctx.bo), crosswalk);
      assert.deepEqual(since(w, through), [through.at, new Date(w.clock.now()).toISOString()]);
    },
});
