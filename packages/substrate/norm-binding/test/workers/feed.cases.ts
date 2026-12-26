// The feed of what was done to adoptions, impositions and benchmark declarations.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  bindingsChangedAfter,
  declareBenchmark,
  proposeToNorms,
  recordAdoption,
  recordImposition,
  withdrawBinding,
} from "../../contract.ts";
import { act, captured, entity, norm, refusedWith, value, whole, world, wrote } from "./support.ts";

export const Cases = casesObject({
  "what was recorded of whom a norm binds is told in order, by ids, at positions that only increase; a proposal is not":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const doc = captured(w);
      const reason = "It says so.";
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} });
      const law = await norm(w, { kind: "statute", issuer: { entity: board } }, doc);
      const why = "The Act says so.";
      const by = { norm: law.id, path: null };
      const proposal = { imposition: { norm: code.id, body: board, by, cites: whole(doc), why } };
      value(await act(w, proposeToNorms, { request: null, proposal }, w.ctx.assistant));
      const start = w.clock.now();
      const adoption = await wrote(w, recordAdoption, {
        norm: code.id,
        body: null,
        act: { norm: law.id },
        cites: whole(doc),
        from: { date: "2025-01-01" },
        detail: null,
        reason,
      });
      const imposition = await wrote(w, recordImposition, {
        norm: code.id,
        body: board,
        by,
        cites: whole(doc),
        reason,
      });
      const benchmark = await wrote(w, declareBenchmark, { norm: code.id, body: board, reason });
      // The clock goes back, and no position does.
      w.clock.set(start - 1000);
      const { withdrawn } = await wrote(w, withdrawBinding, { fact: adoption.id, reason });
      refusedWith(await act(w, withdrawBinding, { fact: adoption.id, reason }), "fact_withdrawn");
      const told = bindingsChangedAfter(w.bindings, null, 500);
      const of = (fact: string, is: string, norms: readonly string[], did: string, at: string) => ({
        fact,
        is,
        norms,
        body: board,
        did,
        at,
      });
      assert.deepEqual(
        told.changes.map(({ position: _, ...what }) => what),
        [
          of(adoption.id, "adoption", [code.id, law.id], "recorded", adoption.at),
          of(imposition.id, "imposition", [code.id, law.id], "recorded", imposition.at),
          of(benchmark.id, "benchmark", [code.id], "recorded", benchmark.at),
          of(adoption.id, "adoption", [code.id, law.id], "withdrawn", withdrawn.at),
        ],
      );
      const positions = told.changes.map((one) => Number(one.position));
      assert.deepEqual(
        positions,
        [0, 1, 2, 3].map((n) => start * 1000 + n),
      );
      const page = bindingsChangedAfter(w.bindings, told.changes[0]?.position ?? null, 2);
      assert.deepEqual([page.changes, page.next], [told.changes.slice(1, 3), told.changes[2]?.position]);
      assert.deepEqual(bindingsChangedAfter(w.bindings, told.next, 5), { changes: [], next: told.next });
      assert.deepEqual(bindingsChangedAfter(w.bindings, null, 0), { changes: [], next: null });
    },
});
