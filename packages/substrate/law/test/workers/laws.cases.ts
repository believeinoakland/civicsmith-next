// Listing laws: a page of the laws the viewer may see, by kind and issuer, in the order they were declared.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { laws } from "../../contract.ts";
import { act, entity, norm, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  "a page of laws of every kind, in the order declared, each with its kind, citation and issuer; no other kind": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const bylaw = await norm(w);
    const statute = await norm(w, { kind: "statute", citation: "Marlow Gen. Stat. 4-1", issuer: { entity: board } });
    const rule = await norm(w, { kind: "regulation", citation: "Harbour Reg. 7" });
    await norm(w, { kind: "policy", citation: "HSO 4/21" });
    const read = value(await act(w, laws, { kind: null, issuer: null, after: null, limit: 200 }, w.ctx.assistant));
    assert.deepEqual(read, {
      items: [
        { norm: bylaw.id, kind: "ordinance", citation: "P.E.B.L. § 12", issuer: "Port Ellery Selectboard" },
        { norm: statute.id, kind: "statute", citation: "Marlow Gen. Stat. 4-1", issuer: board },
        { norm: rule.id, kind: "regulation", citation: "Harbour Reg. 7", issuer: "Port Ellery Selectboard" },
      ],
      next: null,
    });
  },

  "filtered by kind and by issuer, and paged": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const ids: string[] = [];
    for (let i = 0; i < 5; i++) ids.push((await norm(w, { citation: `P.E.B.L. § ${i + 20}` })).id);
    const statute = await norm(w, { kind: "statute", citation: "Marlow Gen. Stat. 4-1", issuer: { entity: board } });
    const page = (args: Record<string, unknown>) =>
      act(w, laws, { kind: null, issuer: null, after: null, limit: 200, ...args });
    assert.deepEqual(
      value(await page({ kind: "statute" })).items.map((one) => one.norm),
      [statute.id],
    );
    assert.deepEqual(
      value(await page({ issuer: board })).items.map((one) => one.norm),
      [statute.id],
    );
    assert.deepEqual(value(await page({ kind: "regulation" })).items, []);
    const first = value(await page({ kind: "ordinance", limit: 2 }));
    assert.deepEqual([first.items.map((one) => one.norm), first.next], [ids.slice(0, 2), ids[1]]);
    const rest = value(
      await page({ kind: "ordinance", issuer: "Port Ellery Selectboard", after: first.next, limit: 5 }),
    );
    assert.deepEqual([rest.items.map((one) => one.norm), rest.next], [ids.slice(2), null]);
  },

  "a kind not of law's, a limit out of range and a position not made here are refused": async (s) => {
    const w = await world(s);
    const page = (args: Record<string, unknown>) =>
      act(w, laws, { kind: null, issuer: null, after: null, limit: 50, ...args });
    refusedWith(await page({ kind: "policy" }), "kind_not_law");
    refusedWith(await page({ kind: "court" }), "kind_not_law");
    refusedWith(await page({ limit: 0 }), "arguments_malformed");
    refusedWith(await page({ limit: 201 }), "arguments_malformed");
    refusedWith(await page({ after: "STD-2026-9999" }), "position_malformed");
    refusedWith(await act(w, laws, { kind: null }), "arguments_malformed");
    refusedWith(await page({ toString: 1 }), "arguments_malformed", "a key an object inherits is not an argument");
  },
});
