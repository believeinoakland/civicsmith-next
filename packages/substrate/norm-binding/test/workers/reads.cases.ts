// The kind-blind reads of norms: one norm with its portions, forces and whom it binds, each passage's standing and
// whether a newer capture holds it; the reads for the layers; a page of norms by filters and in force on a date; an
// instrument's versions; and the sight every read applies, a restricted policy absent to whoever may not see it.
import assert from "node:assert/strict";
import { findIn, neighbours, recordedAtIn } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { promote, readFile } from "@civicsmith/kernel-record";
import { append, read, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  forcesOf,
  NORM_BUNDLE,
  NORMS_PACKAGE,
  type NormId,
  normOf,
  normsIn,
  normsOfKinds,
  portionOf,
  readNorm,
  recordForce,
  relationsOf,
  roleKinds,
  versionsOf,
  withdrawFact,
  writeRelation,
} from "../../contract.ts";
import { NORM } from "../../src/tables.ts";
import {
  act,
  actor,
  captured,
  inUse,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
  refusedWith,
  released,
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
});
