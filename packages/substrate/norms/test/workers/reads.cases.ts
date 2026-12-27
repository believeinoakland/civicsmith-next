// The kind-blind reads of norms: one norm with its portions and forces, each passage's standing and
// whether a newer capture holds it; the reads for the layers; a page of norms by filters and in force on a date; an
// instrument's versions; whether a norm is a measure; and the sight every read applies, a restricted policy absent to whoever may not see it.
import assert from "node:assert/strict";
import { findIn, neighbours, recordedAtIn } from "@civicsmith/kernel-dimension";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { promote, readBundle, readFile } from "@civicsmith/kernel-record";
import { append, read, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  forcesOf,
  inForce,
  isMeasure,
  knownThroughOf,
  NORM_BUNDLE,
  NORMS_PACKAGE,
  type NormId,
  normDocuments,
  normHeld,
  normOf,
  normsByDocument,
  normsIn,
  normsOfKinds,
  portionOf,
  portionsOf,
  recordForce,
  recordKnownThrough,
  registerTextsRead,
  relationsOf,
  roleKinds,
  textsTogether,
  versionInForce,
  versionsOf,
  withdrawFact,
  writeRelation,
} from "../../contract.ts";
import { lettersOf, readBack, runsIn, sealOf } from "../../src/likeness.ts";
import { NORM } from "../../src/tables.ts";
import {
  act,
  actor,
  captured,
  declaration,
  expunged,
  hiddenEvent,
  inUse,
  norm,
  on,
  PROJECT_A,
  PROJECT_B,
  page,
  portion,
  readOf,
  refusedWith,
  released,
  removed,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** Captures the document's address anew: a later document, its bytes changed. */
function recapture(w: World, document: string): void {
  w.recaptures.set(document, [captured(w), ...(w.recaptures.get(document) ?? [])]);
}

/** Replays a norm into the record and the core's rows as a copy of the one given, under the id given. */
function replayed(w: World, like: string, id: string): NormId {
  // The record takes a replay only from a caller who sees every project.
  const everything: CallContext = { ...w.ctx.ann, sight: { projects: "all", skeleton: [], administers: true } };
  const file = (path: string) => value(readFile(w.start.record, w.ctx.ann, like as Id<string>, path)).text;
  const [held] = value(read(w.start.store, sql`SELECT * FROM ${NORM} WHERE id = ${like}`));
  assert.ok(held);
  const { write_order: _, ...row } = held;
  value(
    transact(
      w.start.store,
      { producedBy: { component: NORMS_PACKAGE.name, version: "0.0.9" }, actor: actor("ann") },
      (tx) => {
        value(
          promote(w.start.record, tx, everything, {
            target: { replay: NORM_BUNDLE.name, id: id as Id<string> },
            writer: { writer: "authored" },
            files: [
              { held: "inline", path: "bundle.md", text: file("bundle.md").replaceAll(like, id), sha256: null },
              { held: "inline", path: "norm.json", text: file("norm.json"), sha256: null },
            ],
            resolves: [],
          }),
        );
        return append(tx, NORM, { ...row, id });
      },
    ),
  );
  return id as NormId;
}

const period = (doc: string, start: string | null, end: string | null) => ({
  start: start === null ? UNSTATED : on(start, page(doc, 0)),
  end: end === null ? UNSTATED : on(end, page(doc, 0)),
});

export const Cases = casesObject({
  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  // canon:pr6j14 — "No newer version" is said only where the version history was read
  "a read gives each passage's standing, and once a newer capture is held, whether it holds the passage; nothing moves":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const n = await norm(w, {}, doc);
      const before = (await readOf(w, n.id)).norm.passages;
      const read = { passage: whole(doc), standing: "captured" };
      assert.deepEqual(before, [{ ...read, newerCapture: "none", newerCaptureHolds: null }]);
      w.recaptures.set(doc, null);
      const unread = (await readOf(w, n.id)).norm.passages;
      assert.deepEqual(unread, [{ ...read, newerCapture: "unread", newerCaptureHolds: null }]);
      recapture(w, doc);
      w.passages.holds = false;
      const after = (await readOf(w, n.id)).norm;
      assert.deepEqual(after.passages, [{ ...read, newerCapture: "held", newerCaptureHolds: false }]);
      assert.deepEqual(after.held, n.held);
      w.passages.holds = true;
      assert.equal((await readOf(w, n.id)).norm.passages[0]?.newerCaptureHolds, true);
      w.passages.holds = null;
      const untold = (await readOf(w, n.id)).norm.passages;
      assert.deepEqual(untold, [{ ...read, newerCapture: "held", newerCaptureHolds: null }]);
      const synchronous = value(normOf(w.norms, w.ctx.ann, n.id)).passages;
      assert.deepEqual(synchronous, [{ ...read, newerCapture: "unread", newerCaptureHolds: null }]);
    },

  // canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
  "a norm whose cited capture was withdrawn from use still says whether a newer capture holds its passage": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await norm(w, {}, doc);
    inUse(w, doc, false);
    const none = (await readOf(w, n.id)).norm.passages[0];
    assert.deepEqual([none?.newerCapture, none?.newerCaptureHolds], ["none", null]);
    recapture(w, doc);
    for (const holds of [true, false]) {
      w.passages.holds = holds;
      const read = (await readOf(w, n.id)).norm.passages[0];
      assert.deepEqual([read?.newerCapture, read?.newerCaptureHolds], ["held", holds]);
    }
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

  "normsOfKinds pages a layer's kinds in the order they were declared": async (s) => {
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

  // canon:dcw5xt — An id carries no count and is never issued again
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the pages of a listing go in the order of declaring, tell nothing of a hidden norm, and refuse its id as a position":
    async (s) => {
      const w = await world(s);
      const [doc, secret] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
      const open: string[] = [];
      const hidden: string[] = [];
      for (let n = 0; n < 6; n += 1) {
        open.push((await norm(w, { kind: "policy", citation: `HSO ${n}/21` }, doc)).id);
        const over = { kind: "policy", citation: `HSO ${n}/22`, restrictedTo: [PROJECT_A] };
        hidden.push((await norm(w, over, secret)).id);
      }
      const listings = {
        normsIn: async (after: string | null, ctx = w.ctx.bo) =>
          act(
            w,
            normsIn,
            { kind: "policy", instrument: null, path: null, citation: null, at: null, after, limit: 2 },
            ctx,
          ),
        normsOfKinds: async (after: string | null, ctx = w.ctx.bo) =>
          normsOfKinds(w.norms, ctx, { kinds: ["policy"], after: after as never, limit: 2 }),
      };
      for (const [name, list] of Object.entries(listings)) {
        const paged = async (ctx = w.ctx.bo) => {
          const [ids, positions]: [string[], string[]] = [[], []];
          for (let after: string | null = null; ; ) {
            const read = value(await list(after, ctx));
            ids.push(...read.items.map((one) => one.id));
            if (read.next === null) return { ids, positions };
            after = read.next as string;
            positions.push(after);
          }
        };
        assert.deepEqual(await paged(), { ids: open, positions: [open[1], open[3]] }, name);
        const every = open.flatMap((id, n) => [id, hidden[n]]);
        assert.deepEqual((await paged(w.ctx.ann)).ids, every, name);
        for (const id of hidden) refusedWith(await list(id), "position_malformed", name);
        assert.equal((await list(hidden[0] as string, w.ctx.ann)).ok, true, name);
      }
    },

  // canon:3nfd2b — Norms that share an instrument key are its versions
  // canon:a7ncz0 — The id grammar
  // canon:y3v11t — A canonical id is assigned at creation and never changes
  "a norm held under an id of the old record's form is read, listed, paged after, searched, related to and superseded":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const first = await norm(w, {}, doc);
      const old = replayed(w, first.id, "STD-2025-0412-code-of-ordinances");
      const later = await norm(w, { citation: "P.E.B.L. § 13" }, doc);

      assert.equal((await readOf(w, old)).norm.id, old);
      assert.equal(value(normOf(w.norms, w.ctx.ann, old)).citation, first.citation);
      assert.deepEqual(
        value(await act(w, versionsOf, { instrument: "key" in first.instrument ? first.instrument.key : "" })).map(
          (one) => one.id,
        ),
        [first.id, old],
      );

      const filters = { kind: null, instrument: null, path: null, citation: null, at: null };
      const listed = async (after: string | null) =>
        value(await act(w, normsIn, { ...filters, after, limit: 1 })).items.map((one) => one.id);
      const ofKind = (after: NormId | null) =>
        value(normsOfKinds(w.norms, w.ctx.ann, { kinds: ["ordinance"], after, limit: 1 })).items.map((one) => one.id);
      assert.deepEqual([await listed(first.id), await listed(old)], [[old], [later.id]]);
      assert.deepEqual([ofKind(first.id), ofKind(old)], [[old], [later.id]]);

      const ask = { types: null, terms: null, entities: null, documents: null, fields: [], on: null, limit: 2 };
      const found = (after: Parameters<typeof findIn>[3]["after"]) =>
        value(findIn(w.reader, w.ctx.ann, NORMS_PACKAGE.name, { ...ask, order: null, after }));
      const looked = found(null);
      assert.deepEqual(
        [looked, found(looked.next)].map((one) => one.items.map((item) => item.record)),
        [[first.id, old], [later.id]],
      );
      const at = value(
        recordedAtIn(w.reader, w.ctx.ann, NORMS_PACKAGE.name, {
          document: doc as Id<string>,
          extents: [whole(doc).extent as never],
          limit: 10,
        }),
      );
      assert.match(JSON.stringify(at), new RegExp(old));

      await portion(w, value(normOf(w.norms, w.ctx.ann, old)), "1");
      const relation = value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).refers_to as never,
          from: { norm: later.id, path: null },
          to: { norm: old, path: "1" as never },
          cites: whole(doc),
          effective: null,
          detail: null,
          reason: "The text says so.",
          proposal: null,
        }),
      );
      const related = { norm: old, set: "referential", side: "to", withdrawn: false, after: null, limit: 10 };
      assert.deepEqual(
        value(await act(w, relationsOf, related)).items.map((one) => one.id),
        [relation.id],
      );
      const near = { node: old as Id<string>, kinds: null, at: null, after: null, limit: 10 };
      assert.deepEqual(
        value(neighbours(w.reader, w.ctx.ann, NORMS_PACKAGE.name, near)).items.map((one) => [one.id, one.to]),
        [[relation.id, old]],
      );

      const next = await norm(w, { supersedes: old }, doc);
      assert.equal(next.supersedes, old);
      refusedWith(normOf(w.norms, w.ctx.ann, "STD-2025-0412-another-code" as never), "norm_unknown");
    },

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
    assert.equal((await readOf(w, open.id)).norm.supersededBy, fenced.id);
    assert.equal((await readOf(w, open.id, w.ctx.bo)).norm.supersededBy, null);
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
    assert.deepEqual((await readOf(w, room.id, w.ctx.bo)).norm.held, room.held);
    const toAssistant = (await readOf(w, room.id, w.ctx.assistant)).norm;
    assert.deepEqual([toAssistant.held, toAssistant.passages], [{ state: "text", text: [] }, []]);
    const free = await norm(w, { kind: "standard", citation: "MHS 102", detail: { access: "free" } }, doc);
    assert.deepEqual((await readOf(w, free.id, w.ctx.assistant)).norm.held, free.held);
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:rf0twj — Every read of a norm carries who declared it and when
  "a member away reads what they would signed in: a text kept inside the team, and a norm's forces": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const room = await norm(w, { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" } }, doc);
    assert.deepEqual(value(normOf(w.norms, w.ctx.away, room.id)).held, room.held);
    assert.deepEqual(value(normOf(w.norms, w.ctx.assistant, room.id)).held, { state: "text", text: [] });
    const law = await norm(w, {}, doc);
    await portion(w, law, "1");
    const args = { norm: law.id, path: "1", force: "requires", cites: whole(doc), detail: null, reason: "Shall." };
    const force = await wrote(w, recordForce, args);
    await wrote(w, withdrawFact, { fact: force.id, reason: "Misread." });
    const read = (await readOf(w, law.id)).forces;
    assert.equal(read.length, 1);
    for (const ctx of [w.ctx.ann, w.ctx.away, w.ctx.assistant])
      assert.deepEqual(value(forcesOf(w.norms, ctx, law.id)), read);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const fenced = await norm(w, { kind: "policy", citation: "Policy 9", restrictedTo: [PROJECT_A] }, hidden);
    assert.deepEqual(value(forcesOf(w.norms, w.ctx.away, fenced.id)), []);
    refusedWith(forcesOf(w.norms, w.ctx.bo, fenced.id), "norm_unknown");
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "the documents of a norm's text are told as the call sees them, one kept inside the team to the scheduler too":
    async (s) => {
      const w = await world(s);
      const [doc, hidden] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
      const told = (id: NormId, ctx: CallContext) => value(normDocuments(w.norms, ctx, id));
      const room = await norm(w, { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" } }, doc);
      for (const ctx of [w.ctx.bo, w.ctx.away, w.ctx.scheduler]) assert.deepEqual(told(room.id, ctx), [doc]);
      assert.deepEqual(told(room.id, w.ctx.assistant), []);
      const open = await released(w, whole(hidden));
      assert.deepEqual([told(open.id, w.ctx.bo), told(open.id, w.ctx.scheduler)], [[], [hidden]]);
      const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: whole(doc) } }));
      assert.deepEqual(told(cited.id, w.ctx.assistant), [doc]);
      const fenced = await norm(w, { kind: "policy", citation: "Policy 9", restrictedTo: [PROJECT_A] }, hidden);
      refusedWith(normDocuments(w.norms, w.ctx.bo, fenced.id), "norm_unknown");
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  "whose texts a document holds is told as the call sees them, a wrong mark by the norm that corrects it, and an older edition still":
    async (s) => {
      const w = await world(s);
      const [doc, next, hidden] = [captured(w), captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
      const code = (access: string, over: object = {}) => ({
        ...{ kind: "standard", citation: "MHS 101", detail: { access } },
        ...over,
      });
      const told = (document: string, ctx: CallContext) =>
        (normsByDocument(w.norms, ctx, [document]).get(document) ?? []).flatMap(({ id, kind, by, stands }) => {
          assert.equal(by, "document");
          return stands ? [[id, kind]] : [];
        });
      const first = await norm(w, code("reading_room"), doc);
      for (const ctx of [w.ctx.bo, w.ctx.scheduler]) assert.deepEqual(told(doc, ctx), [[first.id, "standard"]]);
      assert.deepEqual(told(doc, w.ctx.assistant), []);
      const law = await norm(w, { held: { state: "text", text: [page(doc, 2)] } });
      const later = await norm(w, code("reading_room", { supersedes: first.id, corrects: false }), next);
      const of = (document: string) => told(document, w.ctx.scheduler).map(([id]) => id);
      assert.deepEqual([of(doc), of(next)], [[first.id, law.id], [later.id]]);
      // Of a text that is kept a correction alone answers: a later entry on the same place that says it is none doesn't.
      const newer = await norm(w, code("free", { supersedes: later.id, corrects: false }), next);
      assert.deepEqual(of(next), [later.id, newer.id]);
      const other = captured(w);
      const wrong = await norm(w, code("reading_room", { citation: "MHS 102" }), other);
      const mended = await norm(w, code("free", { citation: "MHS 102", supersedes: wrong.id, corrects: true }), other);
      assert.deepEqual(of(other), [mended.id]);
      const fenced = await norm(w, { kind: "policy", citation: "Policy 9", restrictedTo: [PROJECT_A] }, hidden);
      assert.deepEqual(told(hidden, w.ctx.scheduler), [[fenced.id, "policy"]]);
      assert.deepEqual(told(hidden, w.ctx.bo), []);
      await expunged(w, doc, { ground: "confidential" });
      assert.deepEqual([of(doc), told(doc, w.ctx.bo)], [[first.id, law.id], []]);
    },

  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a text read only after its norm was declared is known again once its document is expunged, by marks nobody can test without their secret, and without it every document may hold it but one declared free; and while it is held, a whole copy is told from a part":
    async (s) => {
      const texts = new Map<string, string>();
      const read = new Map<string, number>();
      const w: World = await world(s, {
        before: (norms) =>
          value(
            registerTextsRead(norms, {
              whole: () => w.ctx.scheduler,
              isAllText: () => true,
              randomness: { fill: (bytes) => crypto.getRandomValues(bytes) },
              readingOf: (document) => (texts.has(document) ? "first" : null),
              wordsOf: (document, place) => {
                const says = texts.get(document);
                read.set(document, (read.get(document) ?? 0) + 1);
                return says === undefined ? null : [place?.kind === "pdf-page" ? says.slice(0, 600) : says];
              },
            }),
          ),
      });
      const [doc, again, other, open] = [captured(w), captured(w), captured(w), captured(w)];
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" } }, doc);
      await norm(w, {}, open);
      const view = value(readBundle(w.intake.hold, w.ctx.ann, doc));
      const file = view.files.find(({ path }) => path === view.capture)?.sha256 ?? assert.fail("the file is held");
      for (const one of [doc, again]) texts.set(one, "Every pier is inspected.");
      texts.set(other, "Every lamp is lit.");
      await w.fireOnce();

      const letters = (length: number) =>
        Array.from({ length }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join("");
      const [sold, paged, most, few] = [captured(w), captured(w), captured(w), captured(w)];
      const [reader, chapter] = [captured(w), captured(w)];
      const [text, beside] = [letters(1200), letters(1200)];
      const says = {
        [sold]: text,
        [paged]: [
          "A cover.",
          text.slice(0, 500),
          "1 A head",
          text.slice(500, 1000),
          "2 A head",
          text.slice(1000),
        ].join(),
        [most]: text.slice(0, 900),
        [few]: `${text.slice(300, 420)}${letters(80)}`,
        [reader]: beside,
        [chapter]: beside.slice(0, 600),
      };
      for (const [document, its] of Object.entries(says)) texts.set(document, its);
      const room = { kind: "standard", detail: { access: "reading_room" } };
      await norm(w, { ...room, citation: "MHS 201" }, sold);
      await norm(w, { ...room, citation: "MHS 202", held: { state: "text", text: [page(reader, 0)] } }, reader);
      const wholes = () => {
        const told = normsByDocument(w.norms, w.ctx.scheduler, Object.keys(says));
        return Object.keys(says).map((document) => (told.get(document) ?? []).map(({ by, whole: is }) => [by, is]));
      };
      assert.deepEqual(wholes(), [
        [["document", true]],
        [["likeness", true]],
        [["likeness", null]],
        [["likeness", false]],
        // Nothing says whether some passages are a whole standard.
        [["document", null]],
        [["text", null]],
      ]);
      assert.equal(normsByDocument(w.norms, w.ctx.ann, [sold]).get(sold)?.[0]?.whole, null);
      // However often it is asked of with others, each is read once, and what is out already is added by nobody.
      const { told: tells, together } = textsTogether(w.norms, w.ctx.scheduler);
      tells([paged, most, few]);
      read.clear();
      const added = (out: string[], going: string[]) =>
        [...together(out, going).values()].map(({ whole, brings, among }) => [whole, brings, among]);
      assert.deepEqual(added([few], [paged]), [[true, true, [few]]]);
      assert.deepEqual([added([paged], [few]), added([], [few])], [[], [[false, false, []]]]);
      assert.deepEqual(added([], [most, few]), [[null, false, []]]);
      for (const one of [paged, most, few]) assert.ok(!read.has(one), "it is read once");

      await expunged(w, doc, { ground: "confidential" });
      texts.delete(doc);
      await w.fireOnce();
      const told = () => Object.fromEntries(normsByDocument(w.norms, w.ctx.scheduler, [doc, again, other, open]));
      const held = (by: string) => [{ id: code.id, kind: "standard", kept: true, stands: true, by, whole: null }];
      const { [open]: law, ...unfree } = told();
      assert.deepEqual(unfree, { [doc]: held("document"), [again]: held("undetermined") });
      // What the expunged document held is told to no member.
      assert.equal(normsByDocument(w.norms, w.ctx.ann, [doc, again]).size, 0);
      const { sql } = s.storage;
      const tables = sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%norms%'")
        .toArray()
        .map(({ name }) => String(name));
      const kept = JSON.stringify(tables.map((name) => sql.exec(`SELECT * FROM "${name}"`).toArray()));
      assert.ok(kept.includes(code.id));
      for (const plain of [file, sha256("everypierisinspected")]) assert.ok(!kept.includes(plain));
      // As in a copy put back without the secret, though another is drawn there.
      sql.exec(`DELETE FROM "${tables.find((name) => name.endsWith("text_key")) ?? assert.fail("a secret is held")}"`);
      const untold = {
        [doc]: held("document"),
        [again]: held("undetermined"),
        [other]: held("undetermined"),
        [open]: law,
      };
      assert.deepEqual(told(), untold);
      await w.fireOnce();
      assert.deepEqual(told(), untold);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  "where a sold text was never read before its document went, every document may hold it but one that a free norm names whole, until the standard is declared again":
    async (s) => {
      const texts = new Map<string, string>();
      const w: World = await world(s, {
        before: (norms) =>
          value(
            registerTextsRead(norms, {
              whole: () => w.ctx.scheduler,
              isAllText: () => true,
              randomness: { fill: (bytes) => crypto.getRandomValues(bytes) },
              readingOf: (document) => (texts.has(document) ? "first" : null),
              wordsOf: (document, place) => {
                const says = texts.get(document);
                return says === undefined ? null : [place?.kind === "pdf-page" ? says.slice(0, 13) : says];
              },
            }),
          ),
      });
      const [doc, other, part, open, fresh] = [captured(w), captured(w), captured(w), captured(w), captured(w)];
      const standard = { kind: "standard", citation: "MHS 101", detail: { access: null } };
      const code = await norm(w, standard, doc);
      await norm(w, { held: { state: "text", text: [page(part, 0)] } }, part);
      await norm(w, {}, open);
      for (const [one, says] of [
        [other, "Every lamp is lit."],
        [part, "An ordinance, and what else is in the file."],
        [open, "An ordinance."],
      ] as const)
        texts.set(one, says);
      const asked = [other, part, open];
      const untold = () => {
        const told = normsByDocument(w.norms, w.ctx.scheduler, asked);
        return asked.filter((one) => told.get(one)?.some(({ id, by }) => id === code.id && by === "undetermined"));
      };
      await w.fireOnce();
      assert.deepEqual(untold(), []);
      await expunged(w, doc, { ground: "confidential" });
      await w.fireOnce();
      assert.deepEqual(untold(), [other, part]);
      await norm(w, { ...standard, citation: "MHS 102" }, other);
      assert.deepEqual(untold(), [other, part]);
      await norm(w, { ...standard, supersedes: code.id }, fresh);
      assert.deepEqual(untold(), []);
    },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "of a sold text no two runs that are kept have a letter in common, over every norm and every reading of its document":
    async (s) => {
      const letters = (length: number) =>
        Array.from({ length }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join("");
      const pages = Array.from({ length: 4 }, () => letters(700));
      let reading = "first";
      const w: World = await world(s, {
        before: (norms) =>
          value(
            registerTextsRead(norms, {
              whole: () => w.ctx.scheduler,
              isAllText: () => true,
              randomness: { fill: (bytes) => crypto.getRandomValues(bytes) },
              readingOf: () => reading,
              wordsOf: (_, place) => (place?.kind === "pdf-page" ? [pages[place.page] ?? ""] : pages),
            }),
          ),
      });
      const doc = captured(w);
      const code = (citation: string, ...of: number[]) => ({
        ...{ kind: "standard", citation, detail: { access: "reading_room" } },
        held: { state: "text", text: of.map((one) => page(doc, one)) },
      });
      await norm(w, code("MHS 101", 0, 1), doc);
      await norm(w, code("MHS 102", 1, 2), doc);
      // One letter is read otherwise.
      pages[1] = `${pages[1]?.slice(0, 350)}-é${pages[1]?.slice(351)}`;
      reading = "second";
      await w.fireOnce();
      await norm(w, code("MHS 103", 2, 3), doc);
      const { sql } = s.storage;
      const [table] = sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%text_mark'").toArray();
      const [held] = sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%text_key'").toArray();
      const rows = sql.exec(`SELECT runs FROM "${table?.name}" WHERE runs <> ''`).toArray();
      assert.equal(rows.length, 3);
      const kept = new Set(rows.flatMap(({ runs }) => [...readBack(String(runs)).runs]));
      // Whoever has the secret too finds each run by trying every one of the text.
      const secret = String(sql.exec(`SELECT secret FROM "${held?.name}"`).one().secret);
      const all = lettersOf(pages).join("");
      const seal = sealOf(sha256(`${secret}\nruns`));
      const begins = Array.from({ length: all.length - 15 }, (_, at) => at).filter(
        (at) => runsIn([all.slice(at, at + 16)], seal, kept).size > 0,
      );
      assert.equal(begins.length, kept.size, "each is a run of the text as it was last read");
      assert.ok(kept.size > 40);
      for (const [at, begin] of begins.entries()) assert.ok(begin - (begins[at - 1] ?? -24) >= 24);
    },

  // canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a wrong mark stays answered for by its correction once the text of that is expunged, and a purged norm's text is still told":
    async (s) => {
      const w = await world(s);
      const [doc, own, other] = [captured(w), captured(w), captured(w)];
      const code = (access: string, over: object = {}) => ({
        ...{ kind: "standard", citation: "MHS 101", detail: { access } },
        ...over,
      });
      const wrong = await norm(w, code("reading_room"), doc);
      const mended = await norm(w, code("free", { supersedes: wrong.id, corrects: true }), own);
      const cleared = await norm(w, code("reading_room", { citation: "MHS 102" }), other);
      await expunged(w, own, { ground: "confidential" });
      await w.fireOnce();
      await w.purged(cleared.id);
      const told = normsByDocument(w.norms, w.ctx.scheduler, [doc, own, other]);
      const lies = { kind: "standard", by: "document" };
      assert.deepEqual(Object.fromEntries(told), {
        [doc]: [{ ...lies, id: wrong.id, kept: true, stands: false, whole: true }],
        [own]: [{ ...lies, id: mended.id, kept: false, stands: true, whole: null }],
        [other]: [{ ...lies, id: cleared.id, kept: true, stands: true, whole: true }],
      });
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a portion of a text kept inside the team, and what is held on it, is read in the scheduler's call as in a member's":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const period = { start: on("2026-01-01", page(doc, 0)), end: UNSTATED };
      const kept = { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" }, period };
      const room = await norm(w, kept, doc);
      await portion(w, room, "2");
      const date = "2026-03-01";
      const source = page(doc, 0);
      await wrote(w, recordKnownThrough, { norm: room.id, through: date, source, reason: "So its cover says." });
      const read = (ctx: CallContext) => [
        portionOf(w.norms, ctx, room.id, "2" as never),
        value(portionsOf(w.norms, ctx, room.id)),
        value(knownThroughOf(w.norms, ctx, room.id)),
        inForce(w.norms, ctx, { norm: room.id, path: "2" as never, date }),
      ];
      const held = read(w.ctx.ann);
      assert.equal(value(inForce(w.norms, w.ctx.ann, { norm: room.id, path: "2" as never, date })).answer, "in_force");
      assert.deepEqual(read(w.ctx.scheduler), held);
      refusedWith(portionOf(w.norms, w.ctx.assistant, room.id, "2" as never), "portion_unknown");
      refusedWith(inForce(w.norms, w.ctx.assistant, { norm: room.id, path: "2" as never, date }), "portion_unknown");
      assert.deepEqual(read(w.ctx.assistant).slice(1, 3), [[], []]);
    },

  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  "how a norm stands is told where no call asks, hidden parts and all, and it has ended where a version has by its end":
    async (s) => {
      const w = await world(s);
      const [open, hidden] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
      const text = [whole(hidden), page(open, 0), page(open, 1)];
      const policy = (end: unknown, over = {}, ctx = w.ctx.ann) => {
        const fenced = { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A], ...over };
        return wrote(w, declareNorm, declaration(text, { period: { start: UNSTATED, end }, ...fenced }), ctx);
      };
      const ended = (id: NormId, date: string) => {
        const told = normHeld(w.norms, id, date)?.ended;
        const { answer, reason } = value(versionInForce(w.norms, w.ctx.scheduler, { norm: id, date })).answer;
        const byEnd = answer === "not_in_force" && "excludedBy" in reason && reason.excludedBy === "end";
        assert.equal(told, byEnd, "as the version answers a call that sees every project");
        return told;
      };
      const dated = await policy(on("2026-06-30", page(hidden, 0)));
      const byEvent = await policy({ stated: true, event: (await hiddenEvent(w, "2026-06-30")).id });
      const repealed = await policy(UNSTATED);
      assert.equal(ended(repealed.id, "2026-07-01"), false, "no end is stated");
      const cites = page(hidden, 1);
      const effective = { date: "2026-07-01" };
      const ends = { from: { norm: dated.id, path: null }, to: { norm: repealed.id, path: null } };
      const repeal = {
        kind: roleKinds(w.norms).repeals as never,
        ...ends,
        cites,
        effective,
        detail: null,
        proposal: null,
      };
      value(await writeRelation(w.layers.law, w.ctx.ann, { ...repeal, reason: "It says so." }));
      for (const { id } of [dated, byEvent, repealed])
        assert.deepEqual([ended(id, "2026-06-30"), ended(id, "2026-07-01")], [false, true]);
      const held = { state: "text", text: [whole(open)] };
      const next = await policy(UNSTATED, { held, supersedes: dated.id, restrictedTo: [PROJECT_B] }, w.ctx.dee);
      assert.deepEqual(normHeld(w.norms, dated.id, "2026-06-30"), {
        kind: "policy",
        declaredBy: w.ctx.ann.caller,
        documents: [hidden, open],
        supersededBy: next.id,
        ended: false,
      });
      const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: whole(open) } }));
      const { documents, ended: over } = normHeld(w.norms, cited.id, "2026-07-01") ?? {};
      assert.deepEqual([documents, over], [[], false]);
      assert.equal(normHeld(w.norms, "STD-2026-9999", "2026-07-01"), null);
    },

  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  "where no call asks, a document deleted from the record is no longer named, and an end that it states ends nothing":
    async (s) => {
      const w = await world(s);
      const [kept, gone] = [captured(w), captured(w)];
      const period = { start: UNSTATED, end: on("2026-06-30", page(gone, 0)) };
      const { id } = await wrote(w, declareNorm, declaration([whole(kept), whole(gone)], { kind: "policy", period }));
      const told = () => {
        const { documents, ended } = normHeld(w.norms, id, "2026-07-01") ?? {};
        return { documents, ended };
      };
      assert.deepEqual(told(), { documents: [kept, gone], ended: true });
      removed(w, gone);
      assert.deepEqual(told(), { documents: [kept], ended: false });
    },

  // canon:3by4rc — Measure
  // canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a norm is a measure only when its text is held and the viewer may read it": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await norm(w, {}, doc);
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.bo, n.id)), { measure: true });
    const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: whole(doc) } }));
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.ann, cited.id)), { measure: false, why: "text_not_held" });
    const fenced = await released(w, whole(hidden));
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.ann, fenced.id)), { measure: true });
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.bo, fenced.id)), { measure: false, why: "text_unread" });
    const room = await norm(w, { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" } }, doc);
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.bo, room.id)), { measure: true });
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.assistant, room.id)), { measure: false, why: "text_unread" });
    refusedWith(isMeasure(w.norms, w.ctx.ann, "STD-2026-9999" as never), "norm_unknown");
  },
});
