// Expunging what provenance holds of a document, beside its gated deletion and the expunging of its history in one
// transaction: every row gone, the bytes to remove named, what stays, and what is refused.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { deleteBundle, expungeHistory, registerProjectReader, releaseRestriction } from "@civicsmith/kernel-record";
import { askHold, type ExpungeGround, parseStoreName, purge, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  awaitingDetermination,
  expungeDocument,
  homesOf,
  receiptsAt,
  receiptsOf,
  undeterminedRaised,
} from "../../contract.ts";
import {
  ANNS,
  actor,
  type Captured,
  capture,
  damaged,
  digest,
  direct,
  id,
  inTx,
  receive,
  refusedWith,
  unpackedFrom,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const ground: ExpungeGround = { ground: "confidential" };
const part = (of: string, index: number) => ({ sha256: digest(of), bytes: 1000, index });

const remove = (w: World, held: Captured, ctx = w.ctx.ann) =>
  value(
    inTx(w.intakeStore, (tx) =>
      deleteBundle(w.intake, tx, ctx, { bundle: held.document, base: held.version, reason: "It may not be held." }),
    ),
  );

const expunging = (w: World, document: Id<string>, ctx: CallContext = w.ctx.ann, on: ExpungeGround = ground) =>
  askHold(w.intakeStore, { form: "bundle", bundle: document }, (hold) =>
    inTx(w.intakeStore, (tx) => expungeDocument(w.provenance, tx, ctx, { document, ground: on, hold })),
  );

/** Every row of provenance's own tables, as one text. */
const rowsHeld = (w: World): string =>
  JSON.stringify(
    [
      ...w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%provenance%'"),
    ].map(({ name }) => [...w.state.storage.sql.exec(`SELECT * FROM "${String(name)}"`)]),
  );

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "a document's rows go in the transaction of its deletion and its history's expunging, the bytes they named answered":
    async (s) => {
      const w = await world(s);
      const secret = digest("the secret scan");
      const parts = [part("shared part", 0), part("own part", 1)];
      const held = capture(w, secret, uploaded("Dana Ortiz, city clerk"), { parts });
      damaged(w, "determinations", {
        seq: 1,
        capture: secret,
        document: held.document,
        project: null,
        status: "determined",
        issuer: "Dana Ortiz",
        other_origins: "[]",
        by_actor: "ann",
        at: "2026-12-21T09:30:00.250Z",
        after_receipt: 1,
      });
      const other = capture(w, digest("another scan"), uploaded("Ben Tran"), { parts: [part("shared part", 0)] });
      assert.ok(rowsHeld(w).includes("Dana Ortiz") && rowsHeld(w).includes(secret));
      const done = value(
        await askHold(w.intakeStore, { form: "bundle", bundle: held.document }, (hold) =>
          inTx(w.intakeStore, (tx) => {
            value(
              deleteBundle(w.intake, tx, w.ctx.ann, { bundle: held.document, base: held.version, reason: "Not ours." }),
            );
            const history = value(
              expungeHistory(w.intake, tx, w.ctx.ann, { bundle: held.document, versions: "every", ground, hold }),
            );
            assert.deepEqual(history.largeFiles, [secret]);
            return expungeDocument(w.provenance, tx, w.ctx.ann, { document: held.document, ground, hold });
          }),
        ),
      );
      assert.deepEqual(done, {
        expunged: "document",
        bytes: [secret, digest("own part")].sort(),
        cutFrom: [],
        removals: [],
      });
      assert.ok(!rowsHeld(w).includes("Dana Ortiz") && !rowsHeld(w).includes(secret));
      assert.deepEqual(homesOf(w.provenance, w.ctx.ann, secret), { home: "unregistered" });
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, secret), []);
      assert.deepEqual(
        undeterminedRaised(w.provenance, null, 10).raised.map((one) => one.document),
        [other.document],
      );
      assert.deepEqual(
        tombstones(w.provenanceStore, 0, 100)
          .tombstones.filter((one) => one.owner === "@civicsmith/kernel-provenance")
          .map((one) => [one.table, one.key, one.ground, one.by]),
        ["register", "parts", "receipts", "givers", "determinations", "raised"].map((table) => [
          table,
          { document: held.document },
          ground,
          "ann",
        ]),
        "a tombstone names the document alone",
      );
      assert.equal(capture(w, secret).receipt.capture, secret, "bytes whose home was expunged register afresh");
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "an expunging is a member's own, of a document held no more in the live record, on a whole ground": async (s) => {
    const w = await world(s);
    const bytes = digest("minutes");
    const held = capture(w, bytes, direct(), { restrictedTo: [ANNS] });
    for (const ctx of [w.ctx.assistant, w.ctx.scheduler, w.ctx.operator, w.ctx.away]) {
      refusedWith(await expunging(w, held.document, ctx), "expunging_unauthored", ctx.class);
    }
    refusedWith(await expunging(w, held.document), "document_live");
    refusedWith(await expunging(w, held.document, w.ctx.bo), "document_unheld", "out of sight");
    remove(w, held);
    refusedWith(await expunging(w, held.document, w.ctx.bo), "document_unheld", "out of sight still");
    refusedWith(await expunging(w, id("DOC-2026-0404")), "document_unheld");
    refusedWith(
      await expunging(w, held.document, w.ctx.ann, { ground: "court_order", order: "" }),
      "ground_incomplete",
    );
    assert.equal(receiptsOf(w.provenance, w.ctx.ann, bytes).length, 1, "nothing was removed");
    assert.deepEqual(value(await expunging(w, held.document)).bytes, [bytes]);
    refusedWith(await expunging(w, held.document), "document_unheld", "none is left");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document whose restriction was released is expunged, after its deletion too, by a member the release let see it":
    async (s) => {
      const w = await world(s);
      value(registerProjectReader(w.record, (project) => (project === ANNS ? { owners: [actor("ann")] } : null)));
      const bytes = digest("minutes");
      const held = capture(w, bytes, direct(), { restrictedTo: [ANNS] });
      value(
        inTx(w.intakeStore, (tx) =>
          releaseRestriction(w.intake, tx, w.ctx.ann, { bundle: held.document, reason: "Read into the minutes." }),
        ),
      );
      refusedWith(await expunging(w, held.document, w.ctx.bo), "document_live");
      remove(w, held, w.ctx.bo);
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.bo, bytes), [held.receipt], "a release is never undone");
      const done = await askHold(w.intakeStore, { form: "bundle", bundle: held.document }, (hold) =>
        inTx(w.intakeStore, (tx) => {
          value(expungeHistory(w.intake, tx, w.ctx.bo, { bundle: held.document, versions: "every", ground, hold }));
          return expungeDocument(w.provenance, tx, w.ctx.bo, { document: held.document, ground, hold });
        }),
      );
      assert.deepEqual(value(done).bytes, [bytes]);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "the files cut from an expunged container keep its hops and giver, not its digest, are named to who may see them, and go themselves":
    async (s) => {
      const w = await world(s);
      const packet = capture(w, digest("packet"), uploaded("Dana Ortiz, city clerk"));
      const cut = (text: string, container: string, restrictedTo?: readonly [typeof ANNS]) =>
        capture(
          w,
          digest(text),
          unpackedFrom(w, digest(container), `${text}.zip`),
          restrictedTo === undefined ? {} : { restrictedTo },
        );
      const inner = cut("inner", "packet");
      const letter = cut("letter", "inner");
      const hidden = cut("hidden", "packet", [ANNS]);
      capture(w, digest("another scan"), uploaded("Ben Tran"));
      const expunged = async (held: Captured, ctx: CallContext) => {
        remove(w, held, ctx);
        return value(await expunging(w, held.document, ctx)).cutFrom;
      };
      assert.deepEqual(
        await expunged(packet, w.ctx.bo),
        [inner.document, letter.document].sort(),
        "the hidden one unsaid",
      );
      const [left] = receiptsOf(w.provenance, w.ctx.ann, digest("letter"));
      assert.deepEqual(left?.source, letter.receipt.source);
      assert.deepEqual(
        left?.hops.map(({ who, asserts }) => [who, asserts.sha256]),
        letter.receipt.hops.map(({ who, asserts: { sha256 } }) => [who, sha256 === digest("packet") ? null : sha256]),
      );
      assert.ok(rowsHeld(w).includes("Dana Ortiz"));
      assert.deepEqual(await expunged(inner, w.ctx.ann), [letter.document]);
      assert.deepEqual(await expunged(letter, w.ctx.ann), []);
      assert.deepEqual(await expunged(hidden, w.ctx.ann), []);
      assert.ok(!rowsHeld(w).includes("Dana Ortiz"), "once each is expunged, the giver is named nowhere");
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:0c6kn6 — Purge
  // canon:y0cd3w — An undetermined authority raises a task
  "no number is given again after an expunging or a purge, so a reader that kept its place misses no receipt": async (
    s,
  ) => {
    const w = await world(s);
    const address = "https://clerk.example.gov/minutes.pdf";
    const undetermined = direct(address, "cdn.example.net");
    const kept = capture(w, digest("kept"), undetermined);
    for (const how of ["expunged", "purged"]) {
      const last = capture(w, digest(`${how} later`), undetermined);
      const at = {
        page: receiptsAt(w.provenance, w.ctx.ann, address, 0, 100).next,
        awaiting: awaitingDetermination(w.provenance, w.ctx.ann, 0, 100).next,
        raised: undeterminedRaised(w.provenance, null, 100).next,
      };
      if (how === "expunged") {
        remove(w, last);
        value(await expunging(w, last.document));
      } else {
        value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: last.document }));
      }
      value(receive(w, digest("kept"), kept.document, undetermined));
      assert.equal(receiptsAt(w.provenance, w.ctx.ann, address, at.page, 100).receipts.length, 1, how);
      assert.equal(awaitingDetermination(w.provenance, w.ctx.ann, at.awaiting, 100).receipts.length, 1, how);
      assert.equal(undeterminedRaised(w.provenance, at.raised, 100).raised.length, 1, how);
    }
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold a document's rows are not expunged as confidential, and are as unlawful to hold, the hold recorded":
    async (s) => {
      const standing = { now: true as boolean | null };
      const w = await world(s, async () => standing.now);
      const bytes = digest("minutes");
      const held = capture(w, bytes);
      remove(w, held);
      refusedWith(await expunging(w, held.document), "hold_in_place");
      standing.now = null;
      refusedWith(await expunging(w, held.document), "hold_unknown");
      assert.equal(receiptsOf(w.provenance, w.ctx.ann, bytes).length, 1, "nothing was removed");
      standing.now = true;
      value(await expunging(w, held.document, w.ctx.ann, { ground: "unlawful_to_hold" }));
      const kept = tombstones(w.provenanceStore, 0, 100).tombstones;
      assert.ok(kept.length > 0 && kept.every((one) => one.hold.stands === true));
    },
});
