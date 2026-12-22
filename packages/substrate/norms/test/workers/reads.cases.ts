// The kind-blind reads of norms: one norm with its portions, forces and whom it binds, each passage's standing and
// whether a newer capture holds it; the reads for the layers; a page of norms by filters and in force on a date; an
// instrument's versions; and the sight every read applies, a restricted policy absent to whoever may not see it.
import assert from "node:assert/strict";
import { type Id, type ObjectTypeName, sha256, writeDocument } from "@civicsmith/kernel-grammar";
import { promote, readBundle } from "@civicsmith/kernel-record";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { normOf, normsIn, normsOfKinds, portionOf, readNorm, versionsOf } from "../../contract.ts";
import {
  act,
  actor,
  captured,
  norm,
  on,
  PROJECT_A,
  page,
  pkg,
  portion,
  refusedWith,
  released,
  UNSTATED,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

/** Captures the document anew: a revision of its bundle whose files changed. */
function recapture(w: World, document: string): void {
  const live = value(readBundle(w.intake.hold, w.ctx.ann, document as Id<string>));
  const text = writeDocument(
    {
      id: document,
      object_type: "document" as ObjectTypeName,
      schema: "document@1",
      title: "A captured document",
      current_state: "captured",
      prior_state: null,
      created: "2020-01-01T00:00:00Z",
      last_updated: "2020-01-01T00:00:00Z",
      produced_by: "tester",
      group: "ellery-team",
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Parameters<typeof writeDocument>[0],
    "",
  );
  value(
    transact(
      w.intake.store,
      { producedBy: { component: pkg("slice-intake"), version: "1.0.0" }, actor: actor("ann") },
      (tx) =>
        promote(w.intake.hold, tx, w.ctx.ann, {
          target: { bundle: document as Id<string>, base: live.version },
          writer: { writer: "authored" },
          files: [
            { held: "inline", path: "bundle.md", text, sha256: null },
            { held: "large", path: "capture.bin", sha256: sha256(`recaptured ${document}`), bytes: 1200 },
          ],
          resolves: [],
        }),
    ),
  );
}

const period = (doc: string, start: string | null, end: string | null) => ({
  start: start === null ? UNSTATED : on(start, page(doc, 0)),
  end: end === null ? UNSTATED : on(end, page(doc, 0)),
});

export const Cases = casesObject({
  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  "a read gives each passage's standing, and once a newer capture is held, whether it holds the passage; nothing moves":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const n = await norm(w, {}, doc);
      const before = value(await act(w, readNorm, { norm: n.id })).norm.passages;
      assert.deepEqual(before, [{ passage: whole(doc), standing: "captured", newerCaptureHolds: null }]);
      recapture(w, doc);
      w.passages.holds = false;
      const after = value(await act(w, readNorm, { norm: n.id })).norm;
      assert.deepEqual(after.passages, [{ passage: whole(doc), standing: "captured", newerCaptureHolds: false }]);
      assert.deepEqual(after.held, n.held);
      w.passages.holds = true;
      assert.equal(value(await act(w, readNorm, { norm: n.id })).norm.passages[0]?.newerCaptureHolds, true);
      w.passages.holds = null;
      assert.equal(value(await act(w, readNorm, { norm: n.id })).norm.passages[0]?.newerCaptureHolds, null);
      assert.equal(value(normOf(w.norms, w.ctx.ann, n.id)).passages[0]?.newerCaptureHolds, null);
    },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  "a norm whose cited capture was withdrawn from use still says whether a newer capture holds its passage": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await norm(w, {}, doc);
    const live = value(readBundle(w.intake.hold, w.ctx.ann, doc as Id<string>));
    for (const file of live.files) if (file.held === "large") w.withdrawn.add(file.sha256);
    recapture(w, doc);
    for (const holds of [true, false]) {
      w.passages.holds = holds;
      assert.equal(value(await act(w, readNorm, { norm: n.id })).norm.passages[0]?.newerCaptureHolds, holds);
    }
  },

  // canon:qczjb6 — What members read of a norm
  "readNorm answers the norm with its portions, forces and whom it binds; the assistant reads it too": async (s) => {
    const w = await world(s);
    const n = await norm(w);
    await portion(w, n, "1");
    const read = value(await act(w, readNorm, { norm: n.id }, w.ctx.assistant));
    assert.equal(read.norm.id, n.id);
    assert.deepEqual(
      read.portions.map((one) => one.path),
      ["1"],
    );
    assert.deepEqual(read.forces, []);
    assert.deepEqual(read.whom, { adoptions: [], impositions: [], benchmarks: [], commitments: { unread: true } });
    refusedWith(await act(w, readNorm, { norm: "STD-2026-9999" }), "norm_unknown");
    refusedWith(await act(w, readNorm, { id: n.id }), "arguments_malformed");
  },

  "normOf and portionOf answer for the layers, refusing what is not held or not seen": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await released(w, whole(hidden), {}, (r) => portion(w, r, "1"));
    assert.equal(value(normOf(w.norms, w.ctx.ann, n.id)).id, n.id);
    assert.equal(value(portionOf(w.norms, w.ctx.ann, n.id, "1" as never)).path, "1");
    refusedWith(portionOf(w.norms, w.ctx.ann, n.id, "2" as never), "portion_unknown");
    refusedWith(portionOf(w.norms, w.ctx.bo, n.id, "1" as never), "portion_unknown");
    refusedWith(portionOf(w.norms, w.ctx.ann, "STD-2026-9999" as never, "1" as never), "norm_unknown");
    refusedWith(normOf(w.norms, w.ctx.ann, "STD-2026-9999" as never), "norm_unknown");
    assert.deepEqual(value(normOf(w.norms, w.ctx.bo, n.id)).held, { state: "text", text: [] });
  },

  "normsOfKinds pages a layer's kinds in id order": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const a = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
    await norm(w, {}, doc);
    const b = await norm(w, { kind: "commitment", citation: "MCBC 2025-1" }, doc);
    const page1 = value(normsOfKinds(w.norms, w.ctx.ann, { kinds: ["policy", "commitment"], after: null, limit: 1 }));
    assert.deepEqual([page1.items.map((one) => one.id), page1.next], [[a.id], a.id]);
    const page2 = value(normsOfKinds(w.norms, w.ctx.ann, { kinds: ["policy", "commitment"], after: a.id, limit: 1 }));
    assert.deepEqual([page2.items.map((one) => one.id), page2.next], [[b.id], null]);
    refusedWith(
      normsOfKinds(w.norms, w.ctx.ann, { kinds: ["contract" as never], after: null, limit: 1 }),
      "kind_unregistered",
    );
    refusedWith(
      normsOfKinds(w.norms, w.ctx.ann, { kinds: ["policy"], after: "STD-2026-9999" as never, limit: 1 }),
      "position_malformed",
    );
  },

  "normsIn filters by kind, instrument, portion and citation, keeps only those in force on a date asked, and pages":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const old = await norm(w, { period: period(doc, "2010-01-01", "2019-12-31") }, doc);
      const current = await norm(w, { period: period(doc, "2020-01-01", "2030-12-31") }, doc);
      const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
      await portion(w, current, "1");
      const list = (over: Record<string, unknown> = {}) =>
        act(w, normsIn, {
          kind: null,
          instrument: null,
          path: null,
          citation: null,
          at: null,
          after: null,
          limit: 10,
          ...over,
        });
      assert.deepEqual(
        value(await list()).items.map((one) => one.id),
        [old.id, current.id, policy.id],
      );
      assert.deepEqual(
        value(await list({ kind: "policy" })).items.map((one) => one.id),
        [policy.id],
      );
      const key = "key" in old.instrument ? old.instrument.key : "";
      assert.deepEqual(
        value(await list({ instrument: key })).items.map((one) => one.id),
        [old.id, current.id],
      );
      assert.deepEqual(
        value(await list({ path: "1" })).items.map((one) => one.id),
        [current.id],
      );
      assert.deepEqual(
        value(await list({ citation: "hso" })).items.map((one) => one.id),
        [policy.id],
      );
      assert.deepEqual(
        value(await list({ at: "2015-06-01" })).items.map((one) => one.id),
        [old.id],
      );
      const first = value(await list({ limit: 2 }));
      assert.deepEqual([first.items.length, first.next], [2, current.id]);
      assert.deepEqual(
        value(await list({ after: first.next })).items.map((one) => one.id),
        [policy.id],
      );
      refusedWith(await list({ kind: "contract" }), "kind_unregistered");
      refusedWith(await list({ at: "2015-6-1" }), "date_malformed");
      refusedWith(await list({ after: "STD-2026-9999" }), "position_malformed");
      refusedWith(await list({ limit: 201 }), "arguments_malformed");
    },

  // canon:3nfd2b — Norms that share an instrument key are its versions
  "versionsOf answers an instrument's versions the viewer may see, oldest declared first": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const first = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
    const second = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
    const key = "key" in first.instrument ? first.instrument.key : "";
    assert.deepEqual(
      value(await act(w, versionsOf, { instrument: key })).map((one) => one.id),
      [first.id, second.id],
    );
    assert.deepEqual(
      value(await act(w, versionsOf, { instrument: key }, w.ctx.bo)).map((one) => one.id),
      [first.id],
    );
    assert.deepEqual(value(await act(w, versionsOf, { instrument: "/eli/none" })), []);
    refusedWith(await act(w, versionsOf, {}), "arguments_malformed");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a restricted policy is absent everywhere to a viewer who may not see it, and counted nowhere": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const open = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
    const fenced = await norm(
      w,
      { kind: "policy", citation: "HSO 4/21", supersedes: open.id, restrictedTo: [PROJECT_A] },
      hidden,
    );
    assert.equal(value(await act(w, readNorm, { norm: open.id })).norm.supersededBy, fenced.id);
    assert.equal(value(await act(w, readNorm, { norm: open.id }, w.ctx.bo)).norm.supersededBy, null);
    const listed = (ctx = w.ctx.ann) =>
      act(
        w,
        normsIn,
        { kind: "policy", instrument: null, path: null, citation: null, at: null, after: null, limit: 10 },
        ctx,
      );
    assert.deepEqual(
      value(await listed()).items.map((one) => one.id),
      [open.id, fenced.id],
    );
    assert.deepEqual(
      value(await listed(w.ctx.bo)).items.map((one) => one.id),
      [open.id],
    );
    refusedWith(normOf(w.norms, w.ctx.bo, fenced.id), "norm_unknown");
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a reading-room standard's text is answered to no caller that is not a member": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const room = await norm(w, { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" } }, doc);
    assert.deepEqual(value(await act(w, readNorm, { norm: room.id }, w.ctx.bo)).norm.held, room.held);
    const toAssistant = value(await act(w, readNorm, { norm: room.id }, w.ctx.assistant)).norm;
    assert.deepEqual([toAssistant.held, toAssistant.passages], [{ state: "text", text: [] }, []]);
    const free = await norm(w, { kind: "standard", citation: "MHS 102", detail: { access: "free" } }, doc);
    assert.deepEqual(value(await act(w, readNorm, { norm: free.id }, w.ctx.assistant)).norm.held, free.held);
  },
});
