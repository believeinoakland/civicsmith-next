// What is told, beside a document that still holds them, of bytes expunged from another home: on which ground to whom,
// what is never said, and that nothing of it is left once no home holds them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { deleteBundle, registerProjectReader, releaseRestriction } from "@civicsmith/kernel-record";
import * as kernelStore from "@civicsmith/kernel-store";
import { askHold, type ExpungeGround, parseStoreName, purge } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  expungeDocument,
  homesOf,
  PROVENANCE_PACKAGE,
  type RemovalNumber,
  registerBytes,
  removalHolders,
  removedElsewhere,
} from "../../contract.ts";
import {
  ANNS,
  actor,
  type Captured,
  CYS,
  capture,
  createDocument,
  digest,
  direct,
  id,
  inTx,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const BYTES = digest("the memo");
const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };

/** Removes a document and expunges what provenance holds of it, as a member's op would, and answers the removals. */
async function expunged(
  w: World,
  held: Omit<Captured, "receipt">,
  ground: ExpungeGround,
  ctx: CallContext = w.ctx.ann,
) {
  const { document } = held;
  return value(
    await askHold(w.intakeStore, { form: "bundle", bundle: document }, (hold) =>
      inTx(w.intakeStore, (tx) => {
        value(deleteBundle(w.intake, tx, ctx, { bundle: document, base: held.version, reason: "It may not be held." }));
        return expungeDocument(w.provenance, tx, ctx, { document, ground, hold });
      }),
    ),
  ).removals;
}

const limited = { restrictedTo: [ANNS] };
const told = (w: World, ctx: CallContext, { document }: Captured) => removedElsewhere(w.provenance, ctx, document);
const holders = (w: World, removals: readonly RemovalNumber[]) =>
  removals.map((removal) => removalHolders(w.provenance, removal));

export const Cases = casesObject({
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "on a ground other than confidentiality, whoever sees a home left is told the ground and the day, and nothing else":
    async (s) => {
      const w = await world(s);
      for (const ground of [
        UNLAWFUL,
        { ground: "court_order", order: "Case 12, in re Ortiz" },
        { ground: "lawful_demand", demandKind: "takedown", demand: "the clerk's letter" },
      ] satisfies ExpungeGround[]) {
        const bytes = digest(ground.ground);
        const secret = capture(w, bytes, uploaded(), limited);
        const open = capture(w, bytes, direct());
        const other = capture(w, digest(`other than ${ground.ground}`), uploaded());
        const removals = await expunged(w, secret, ground);
        const said = [{ capture: bytes, ground: ground.ground, on: "2026-12-21" }];
        for (const ctx of [w.ctx.ann, w.ctx.bo, w.ctx.run]) assert.deepEqual(told(w, ctx, open), said, ground.ground);
        assert.deepEqual(told(w, w.ctx.ann, other), []);
        assert.deepEqual(holders(w, removals), [[open.document]]);
      }
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "on the confidential ground, only who could see the document removed is told, and one opened to the team was seen by all":
    async (s) => {
      const w = await world(s);
      value(registerProjectReader(w.record, (project) => (project === ANNS ? { owners: [actor("ann")] } : null)));
      const secret = capture(w, BYTES, uploaded(), limited);
      const open = capture(w, BYTES, direct());
      assert.equal((await expunged(w, secret, CONFIDENTIAL)).length, 1, "the calling package is told of it");
      const said = [{ capture: BYTES, ground: "confidential", on: "2026-12-21" }];
      assert.deepEqual(told(w, w.ctx.ann, open), said);
      assert.deepEqual(told(w, w.ctx.scheduler, open), said, "a call that sees every project");
      assert.deepEqual(told(w, w.ctx.bo, open), [], "the notice would tell of the confidence");
      assert.deepEqual(told(w, w.ctx.run, open), [], "it may have been limited to a project kept from this run");

      const letter = digest("letter");
      const released = capture(w, letter, uploaded(), limited);
      const beside = capture(w, letter, direct());
      value(
        inTx(w.intakeStore, (tx) =>
          releaseRestriction(w.intake, tx, w.ctx.ann, { bundle: released.document, reason: "Read into the minutes." }),
        ),
      );
      await expunged(w, released, CONFIDENTIAL);
      assert.equal(told(w, w.ctx.bo, beside).length, 1);
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a confidential removal is told to who sees any project the document was limited to, though who registered it saw one":
    async (s) => {
      const w = await world(s);
      value(registerProjectReader(w.record, () => ({ owners: [actor("ann")] })));
      const both = value(
        inTx(w.intakeStore, (tx) => {
          const made = createDocument(w, tx, [], w.ctx.scheduler, [ANNS, CYS]);
          const registered = registerBytes(w.provenance, tx, w.ctx.ann, BYTES, made.bundle, []);
          return registered.ok ? { ok: true as const, value: made } : registered;
        }),
      );
      const open = capture(w, BYTES, direct());
      const before = homesOf(w.provenance, w.ctx.cy, BYTES);
      assert.ok(before.home === "held" && before.documents.includes(both.bundle));
      await expunged(w, { document: both.bundle, version: both.version }, CONFIDENTIAL);
      assert.deepEqual(
        [w.ctx.ann, w.ctx.cy, w.ctx.bo].map((ctx) => told(w, ctx, open).length),
        [1, 1, 0],
      );
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "a home the caller may not see is told of nothing, and one registered after a removal has none": async (s) => {
    const w = await world(s);
    const open = capture(w, BYTES, direct());
    const secret = capture(w, BYTES, uploaded(), limited);
    const removals = await expunged(w, open, UNLAWFUL, w.ctx.bo);
    assert.deepEqual(told(w, w.ctx.bo, secret), []);
    assert.equal(told(w, w.ctx.ann, secret).length, 1);
    assert.deepEqual(removedElsewhere(w.provenance, w.ctx.ann, id("DOC-2026-0404")), []);
    const later = capture(w, BYTES, direct());
    assert.deepEqual(told(w, w.ctx.ann, later), []);
    assert.deepEqual(holders(w, removals), [[secret.document]]);
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a removal is kept while a home of then holds the bytes, its number given once, and no longer than that": async (
    s,
  ) => {
    const w = await world(s);
    value(registerProjectReader(w.record, (project) => (project === ANNS ? { owners: [actor("ann")] } : null)));
    const first = capture(w, BYTES, direct());
    const mine = capture(w, BYTES, uploaded(), limited);
    const bos = capture(w, BYTES, uploaded("Ben Tran"), { ...limited, ctx: w.ctx.scheduler, broughtBy: "bo" });
    assert.deepEqual(await expunged(w, capture(w, digest("alone"), direct()), UNLAWFUL), [], "no other home held it");
    const one = await expunged(w, first, UNLAWFUL);
    assert.deepEqual(holders(w, one), [[mine.document, bos.document]]);
    const two = await expunged(w, mine, CONFIDENTIAL);
    assert.deepEqual(
      told(w, w.ctx.ann, bos).map((removed) => removed.ground),
      ["unlawful_to_hold", "confidential"],
    );
    assert.deepEqual(holders(w, [...one, ...two]), [[bos.document], [bos.document]]);
    const team = value(parseStoreName("oakland-team"));
    value(await purge(w.store, team, { form: "bundle", bundle: bos.document }));
    assert.deepEqual(holders(w, [...one, ...two]), [[], []]);
    const again = [capture(w, BYTES, direct()), capture(w, BYTES, uploaded(), limited)] as const;
    const three = await expunged(w, again[0], UNLAWFUL);
    assert.ok(![...one, ...two].includes(three[0] as RemovalNumber));
    assert.deepEqual(holders(w, one), [[]], "a number kept beside an old removal finds no later one");
    const rows = [
      ...w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%removals%'"),
    ].flatMap(({ name }) => [...w.state.storage.sql.exec(`SELECT * FROM "${String(name)}"`)]);
    assert.ok(rows.length > 0);
    for (const { document } of [first, mine, bos, again[0]] as readonly { document: Id<string> }[])
      assert.ok(!JSON.stringify(rows).includes(`"${document}"`), "no row names a document whose bytes went");
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a copy put back a home left is still told of an unlawful removal, and no copy tells of a confidential one":
    async (s) => {
      const old = await world(s);
      value(registerProjectReader(old.record, (project) => (project === ANNS ? { owners: [actor("ann")] } : null)));
      const [first, mine] = [capture(old, BYTES, direct()), capture(old, BYTES, uploaded(), limited)];
      const bos = capture(old, BYTES, uploaded("Ben Tran"), { ...limited, ctx: old.ctx.scheduler, broughtBy: "bo" });
      const unlawful = await expunged(old, first, UNLAWFUL);
      const confidential = await expunged(old, mine, CONFIDENTIAL);
      const copy = takeCopy(kernelStore, s, old.store, PROVENANCE_PACKAGE.name);
      const travels = Object.entries(copy.rows).filter(([name]) => name.includes("kernel-provenance"));
      assert.ok(!JSON.stringify(travels).includes("confidential"));
      const marks = (copy.markers.corpus ?? []) as readonly { readonly table: string; readonly key: object }[];
      const ofMine = marks.filter(({ key }) => JSON.stringify(key).includes(mine.document)).map(({ table }) => table);
      assert.ok(ofMine.includes("register"));
      assert.ok(!ofMine.some((table) => table.startsWith("removals")), "no marker says it held bytes removed before");
      await s.storage.deleteAll();
      const w = await world(s);
      putBack(kernelStore, w.store, PROVENANCE_PACKAGE.name, copy);
      assert.deepEqual(holders(w, [...unlawful, ...confidential]), [[bos.document], []]);
      assert.deepEqual(
        told(w, w.ctx.ann, bos).map(({ ground }) => ground),
        ["unlawful_to_hold"],
      );
      const [other] = [capture(w, BYTES, direct())];
      const [later] = await expunged(w, other, UNLAWFUL);
      assert.ok(Number(later) > Number(confidential[0]), "no number is given again");
    },
});
