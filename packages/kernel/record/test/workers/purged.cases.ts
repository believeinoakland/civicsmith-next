// What a purge leaves of a bundle: that it was purged.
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
  wholeRestriction,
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
  PROJECT_B,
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
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:0c6kn6 — Purge
  "a purged bundle is told as purged, whichever way it left, whoever could see it, and by either purge": async (s) => {
    const { w, terms, open, restricted, released } = await written(s);
    const gone = value(writeNote(w)) as Promoted;
    const goneRestricted = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
    const last = value(writeNote(w, { restrictedTo: [PROJECT_A] })) as Promoted;
    remove(w, gone);
    remove(w, goneRestricted);
    const all = [open, restricted, released, gone, goneRestricted];
    const told = () => all.map(({ bundle }) => purgedBundle(w.notes, bundle));
    assert.deepEqual(told(), [false, false, false, false, false], "neither a live nor a deleted bundle is purged");
    assert.equal(purgedBundle(w.notes, id("NOTE-2026-0404")), false);
    for (const { bundle } of all) await purgeOne(w, bundle);
    assert.deepEqual(told(), [true, true, true, true, true]);
    assert.equal(purgedBundle(terms.hold, open.bundle), true, "through a hold in another scope");
    value(await purge(w.store, NAME, { form: "whole" }));
    assert.equal(purgedBundle(w.notes, last.bundle), true);
    assert.deepEqual(told(), [true, true, true, true, true], "a later purge changes nothing told");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "every project a bundle is restricted to is told, a removed one's too, and none of one released or purged": async (
    s,
  ) => {
    const { w, terms, open, released } = await written(s);
    const both = value(writeNote(w, { restrictedTo: [PROJECT_A, PROJECT_B], ctx: w.ctx.scheduler })) as Promoted;
    const whole = ({ bundle }: Promoted, hold = w.notes) => wholeRestriction(hold, bundle);
    assert.deepEqual([whole(both), whole(open), whole(released)], [[PROJECT_A, PROJECT_B], null, null]);
    remove(w, both);
    assert.deepEqual(whole(both, terms.hold), [PROJECT_A, PROJECT_B], "through a hold in another scope");
    await purgeOne(w, both.bundle);
    assert.equal(whole(both), null);
  },

  // canon:vkf4bz — A project scope, one per project, holds the project's own thinking
  "a project's purged bundle is told through that project's hold alone": async (s) => {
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
    assert.equal(purgedBundle(w.cases, kase.bundle), true);
    assert.equal(purgedBundle(w.notes, kase.bundle), false);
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
    assert.equal(purgedBundle(w.notes, open.bundle), false);
  },
});
