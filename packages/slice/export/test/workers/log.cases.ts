// The log every administrator reads: an export stands in it from the moment it begins, with what has left so far.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { beginExport, completeExport, exportLog, exportNotices, LOG_PAGE, NOTICES_MAX } from "../../contract.ts";
import { act, BULK, fill, forged, Holder, looked, queued, refusedWith, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:pg8wrt — Every full export is recorded and every administrator is told
  "an export is in the log and the notice before anything leaves, then says what has left, and once completed its counts":
    async (s, env) => {
      const w = await world(s, env, { name: "logged" });
      await fill(w);
      const holder = await Holder.begin(w, "The host is closing.");
      const read = async () => (await looked(w, exportLog, { after: null }, "admin")).entries;
      const [begun] = await read();
      assert.deepEqual(begun, {
        export: holder.export,
        kind: "reduced",
        began: "2026-12-22T09:30:00.000Z",
        ends: "2027-01-05T09:30:00.000Z",
        by: "operator",
        reason: "The host is closing.",
        signed: null,
        withdrawn: null,
        taken: { rows: 0, markers: 0, files: 0, sourcePages: 0, lastAt: null },
        rendered: [],
        completed: null,
      });
      w.clock.advance(1000);
      await holder.page(BULK, 0);
      w.clock.advance(1000);
      await holder.page(BULK, 0);
      const [taking] = await read();
      assert.deepEqual(taking?.taken, {
        rows: 2,
        markers: 0,
        files: 0,
        sourcePages: 0,
        lastAt: "2026-12-22T09:30:02.000Z",
      });
      await holder.everything();
      const fingerprint = await holder.make();
      const { completed } = await wrote(w, completeExport, { export: holder.export, fingerprint });
      const [done] = await read();
      const { counts } = holder.manifest as { counts: object };
      assert.deepEqual(done?.completed, { at: completed, fingerprint, counts });
      assert.equal(done?.taken.files, 4, "a file held only in parts leaves as its parts");
      const { notices, bound, more } = await looked(w, exportNotices, {}, "admin");
      assert.deepEqual([notices, bound, more], [[done], NOTICES_MAX, false]);
    },

  // canon:pg8wrt — Every full export is recorded and every administrator is told
  "whoever does not administer is told only that, whether or not an export was taken, and the operator reads no log":
    async (s, env) => {
      const w = await world(s, env, { name: "unseen" });
      const asked = async () => [
        await act(w, exportLog, { after: null }, "member"),
        await act(w, exportLog, { after: "x" }, "member"),
        await act(w, exportNotices, {}, "member"),
      ];
      const before = await asked();
      await Holder.begin(w);
      assert.deepEqual(await asked(), before);
      for (const one of before) refusedWith<unknown, string, object>(one, "not_an_administrator");
      refusedWith(await act(w, exportLog, { after: null }), "class_refused");
      refusedWith(await act(w, exportNotices, {}), "class_refused");
      refusedWith(await act(w, exportLog, {}, "admin"), "arguments_malformed");
    },

  // canon:pg8wrt — Every full export is recorded and every administrator is told
  // canon:ztvy8h — The export notice is bounded to the newest entries
  "an administrator's queue shows an export from its beginning, with its kind, whose act it is, the reason and the bound, and no other's does":
    async (s, env) => {
      const w = await world(s, env, { name: "queued" });
      const holder = await Holder.begin(w, "The host is closing.");
      const values = {
        copy: "reduced",
        began: "2026-12-22T09:30:00.000Z",
        by: "operator",
        signer: null,
        reason: "The host is closing.",
        bound: NOTICES_MAX,
        more: false,
      };
      assert.deepEqual(
        (await queued(w, "admin")).map(({ subject, summary, detail, addressed }) => [
          subject.id,
          summary,
          detail,
          addressed,
        ]),
        [
          [
            holder.export,
            { code: "reduced_begun", values },
            { code: "reason_given", values },
            [{ to: "administrators" }],
          ],
        ],
      );
      assert.deepEqual(await queued(w, "member"), []);
    },

  // canon:ztvy8h — The export notice is bounded to the newest entries
  "the notice holds the newest exports to its bound and says that more are held, and the log goes on to the first":
    async (s, env) => {
      const w = await world(s, env, { name: "many" });
      const begun: string[] = [];
      for (let n = 0; n <= NOTICES_MAX; n += 1)
        begun.unshift((await wrote(w, beginExport, { reason: `Export ${n}` })).export);
      const { notices, more } = await looked(w, exportNotices, {}, "admin");
      assert.deepEqual([notices.map((one) => one.export), more], [begun.slice(0, NOTICES_MAX), true]);
      const first = await looked(w, exportLog, { after: null }, "admin");
      assert.equal(first.entries.length, LOG_PAGE);
      const rest = await looked(w, exportLog, { after: first.after }, "admin");
      assert.deepEqual([rest.entries.map((one) => one.export), rest.after], [begun.slice(LOG_PAGE), null]);
      refusedWith(await act(w, exportLog, { after: "200" }, "admin"), "position_unknown");
      for (const after of ["", "x", "0", "-1", "1.5", "1e3"])
        refusedWith(
          await act(w, exportLog, { after: forged(["export_log"], after) }, "admin"),
          "position_unknown",
          after,
        );
    },

  // canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
  "beginning an export is a reasoned act whose effect cannot be taken back outside the record": async () => {
    assert.deepEqual(beginExport.description.weight, {
      rung: "reasoned",
      neverUndone: false,
      effectOutside: true,
    });
  },
});
