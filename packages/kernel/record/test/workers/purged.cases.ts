// What a purge leaves of a bundle: that it was purged, and whether the whole team could see it then.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { askHold, expunge, parseStoreName, purge, registerHoldCheck, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  deleteBundle,
  type Promoted,
  promote,
  purgedBundle,
  RECORD_PACKAGE,
  registerProjectReader,
  releaseRestriction,
} from "../../contract.ts";
import {
  actor,
  attribution,
  bindTerms,
  caseStore,
  documentOf,
  id,
  inline,
  inTx,
  PROJECT_A,
  value,
  type World,
  world,
  writeNote,
} from "./support.ts";

const NAME = value(parseStoreName("oakland-team"));
const purgeOne = async (w: World, bundle: Id<string>) => value(await purge(w.store, NAME, { form: "bundle", bundle }));

const remove = (w: World, { bundle, version }: Promoted) =>
  value(
    inTx(w.notesStore, (tx) => deleteBundle(w.notes, tx, w.ctx.ann, { bundle, base: version, reason: "A duplicate." })),
  );

/** A world with four notes: open to the team, restricted, restricted and released, and none of them yet purged. */
async function written(s: DurableObjectState) {
  const w = await world(s);
  value(registerHoldCheck(w.store, async () => false));
  value(registerProjectReader(w.record, () => ({ owners: [actor("ann")] })));
  const terms = bindTerms(w);
  const open = value(writeNote(w)) as Promoted;
  const restricted = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
  const released = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
  value(
    inTx(w.notesStore, (tx) =>
      releaseRestriction(w.notes, tx, w.ctx.ann, { bundle: released.bundle, reason: "It was published." }),
    ),
  );
  return { w, terms, open, restricted, released };
}

export const Cases = casesObject({
  // canon:arfayn — Purging one record item leaves its observations, and a reference to a purged capture reads as purged
  // canon:0c6kn6 — Purge
  "a purged bundle is told, with whether the whole team could see it, whichever way it left and by either purge":
    async (s) => {
      const { w, terms, open, restricted, released } = await written(s);
      const gone = value(writeNote(w)) as Promoted;
      const goneRestricted = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
      const last = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
      remove(w, gone);
      remove(w, goneRestricted);
      const all = [open, restricted, released, gone, goneRestricted];
      const told = () => all.map(({ bundle }) => purgedBundle(w.notes, bundle)?.openToTeam ?? null);
      assert.deepEqual(told(), [null, null, null, null, null], "neither a live nor a deleted bundle is purged");
      assert.equal(purgedBundle(w.notes, id("NOTE-2026-0404")), null);
      for (const { bundle } of all) await purgeOne(w, bundle);
      assert.deepEqual(told(), [true, false, true, true, false]);
      assert.deepEqual(purgedBundle(terms.hold, open.bundle), { openToTeam: true }, "through a hold in another scope");
      value(await purge(w.store, NAME, { form: "whole" }));
      assert.deepEqual(purgedBundle(w.notes, last.bundle), { openToTeam: false });
      assert.deepEqual(told(), [true, false, true, true, false], "a later purge changes nothing told");
    },

  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  "a project's purged bundle is told through that project's hold alone, and was never open to the team": async (s) => {
    const { w } = await written(s);
    const kase = value(
      inTx(caseStore(w), (tx) =>
        promote(w.cases, tx, w.ctx.ann, {
          target: { create: "case" as never, year: 2026, slug: null },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf("case"))],
          resolves: [],
        }),
      ),
    ) as Promoted;
    await purgeOne(w, kase.bundle);
    assert.deepEqual(purgedBundle(w.cases, kase.bundle), { openToTeam: false });
    assert.equal(purgedBundle(w.notes, kase.bundle), null);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a bundle that lost its row to an expunging is not told as purged while its versions are held": async (s) => {
    const { w, open } = await written(s);
    const bundles = RECORD_PACKAGE.tables.find((one) => one.name === "bundles");
    assert.ok(bundles);
    value(
      await askHold(w.stores.corpus, { form: "bundle", bundle: open.bundle }, (hold) =>
        transact(w.stores.corpus, attribution(), (tx) =>
          expunge(tx, bundles, { id: open.bundle }, { ground: "unlawful_to_hold" }, actor("ann"), hold),
        ),
      ),
    );
    assert.equal(purgedBundle(w.notes, open.bundle), null);
  },
});
