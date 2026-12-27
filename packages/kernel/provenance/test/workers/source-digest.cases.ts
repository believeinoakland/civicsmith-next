// The digest of another document in a receipt: it goes with that document, and what each caller is told of it, by the
// table in `src/sources.ts`; what tells a digest that went from one taken out; and rows from before.
import assert from "node:assert/strict";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  declareMechanicalOperation,
  deleteBundle,
  expungeHistory,
  type LargeFile,
  replaceOriginal,
} from "@civicsmith/kernel-record";
import {
  append,
  askHold,
  type ExpungeGround,
  expunge,
  parseStoreName,
  purge,
  type Row,
  read,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  coverFile,
  expungeDocument,
  forgetFile,
  type Observation,
  PROVENANCE_PACKAGE,
  receiptsOf,
  recordReceipt,
  registerBytes,
  restateReceipts,
  type SourceStated,
  weightOf,
} from "../../contract.ts";
import {
  ANNS,
  actor,
  attribution,
  type Captured,
  capture,
  createDocument,
  digest,
  direct,
  inTx,
  large,
  refusedWith,
  unpackedFrom,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const DAY = "2026-12-21";
const AT = `${DAY}T09:30:00.250Z` as Instant;
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const COURT: ExpungeGround = { ground: "court_order", order: "Order 14" };
const removed = [{ class: "home_address", reason: "A resident's address." }];

const redactedFrom = (original: Sha256Hex, originalDocument: Id<string>): Observation => ({
  ...{ route: "redacted", original, originalDocument, made: "here", madeBy: actor("ann"), madeAt: AT, removed },
});
/** Removes a document whole, as `intake/capture` does. */
const remove = (w: World, { document, version: base }: Pick<Captured, "document" | "version">, ground: ExpungeGround) =>
  askHold(w.intakeStore, { form: "bundle", bundle: document }, (hold) =>
    inTx(w.intakeStore, (tx) => {
      value(deleteBundle(w.intake, tx, w.ctx.ann, { bundle: document, base, reason: "It may not be held." }));
      const history = expungeHistory(w.intake, tx, w.ctx.ann, { bundle: document, versions: "every", ground, hold });
      return history.ok ? expungeDocument(w.provenance, tx, w.ctx.ann, { document, ground, hold }) : history;
    }),
  );
const tableOf = (name: string) =>
  PROVENANCE_PACKAGE.tables.find((one) => one.name === name) ?? assert.fail(`no table ${name}`);
const rowOf = (w: World, { document }: Pick<Captured, "document">): Row =>
  value(read(w.provenanceStore, sql`SELECT * FROM ${tableOf("receipts")} WHERE document = ${document}`))[0] ??
  assert.fail("a receipt's row");
/** Every row of the store's tables but the record's change feed and the caller's own, as one text. */
const rowsHeld = (w: World): string =>
  JSON.stringify(
    [
      ...w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%provenance%'"),
    ].map(({ name }) => [...w.state.storage.sql.exec(`SELECT * FROM "${String(name)}"`)]),
  );
const told = (w: World, ctx: CallContext, of: Sha256Hex) =>
  receiptsOf(w.provenance, ctx, of).map((one) => one.madeFrom);

export const Cases = casesObject({
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:tnxf4b — The removal of cited material is never silent
  "each receipt made from a document loses its digest with it, by that document's hold alone, and tells whoever may know":
    async (s) => {
      const holding = new Set<string>();
      const w = await world(s, async (over) => over.form === "bundle" && holding.has(over.bundle));
      for (const ground of [CONFIDENTIAL, COURT]) {
        const name = ground.ground;
        const [secret, inner] = [digest(`${name} secret`), digest(`${name} inner`)];
        const limited = { restrictedTo: [ANNS] };
        const original = capture(w, secret, direct(), limited);
        const files = {
          copy: capture(w, digest(`${name} copy`), redactedFrom(secret, original.document)),
          part: capture(
            w,
            digest(`${name} part`),
            {
              ...{ route: "with_page", page: secret, pageDocument: original.document, servedAt: AT, archivedAt: null },
              pageArrival: { by: actor("ann"), at: original.receipt.at },
              locator: { locator: "address", address: "https://clerk.example.gov/map.png" },
              ...{ retrievedFrom: "https://clerk.example.gov/map.png", servedBy: "clerk.example.gov" },
            },
            limited,
          ),
          rows: capture(w, digest(`${name} rows`), {
            ...{ route: "register_part", fetch: null, servedBy: null, fromDocument: original.document, file: secret },
            locator: { locator: "address", address: "https://clerk.example.gov/register.csv" },
            ...{ fileOf: "file", inside: null, fileAt: AT, dropped: [] },
          }),
          zip: capture(w, inner, unpackedFrom(w, secret, "inner.zip"), limited),
        };
        const letter = capture(w, digest(`${name} letter`), unpackedFrom(w, inner, "letter.pdf"), limited);
        const [ofSecret, ofInner] = [secret, inner].map((sha256) => ({ said: "digest", sha256 }));
        for (const one of Object.values(files)) assert.deepEqual(one.receipt.madeFrom, [ofSecret]);
        assert.deepEqual(letter.receipt.madeFrom, [ofInner, ofSecret]);
        assert.deepEqual(
          letter.receipt.hops.map(({ asserts }) => asserts.sha256),
          [letter.receipt.capture, inner, secret],
        );
        for (const open of [files.copy, files.rows])
          assert.deepEqual(told(w, w.ctx.bo, open.receipt.capture), [[{ said: "not_told" }]]);
        const before = [...Object.values(files), letter].map((one) => rowOf(w, one));
        for (const row of before) assert.ok(!JSON.stringify(row).includes(secret));

        // The hold of what was made from it isn't asked, and its own is.
        for (const one of Object.values(files)) holding.add(one.document);
        if (ground === CONFIDENTIAL) {
          holding.add(original.document);
          refusedWith(await remove(w, original, ground), "hold_in_place");
          assert.deepEqual(told(w, w.ctx.ann, files.copy.receipt.capture), [[ofSecret]]);
          holding.delete(original.document);
        }
        value(await remove(w, original, ground));
        assert.ok(!rowsHeld(w).includes(secret), name);
        assert.deepEqual(
          [...Object.values(files), letter].map((one) => rowOf(w, one)),
          before,
          "no row of what was made from it was written",
        );
        const gone: SourceStated = { said: "removed", ground: ground.ground, on: DAY };
        for (const one of Object.values(files)) {
          const [receipt] = receiptsOf(w.provenance, w.ctx.ann, one.receipt.capture);
          assert.deepEqual(receipt?.madeFrom, [gone]);
          assert.deepEqual(
            [receipt?.at, receipt?.by, receipt?.hops.length],
            [one.receipt.at, "ann", one.receipt.hops.length],
          );
        }
        assert.deepEqual(told(w, w.ctx.ann, letter.receipt.capture), [[ofInner, gone]]);
        const [chain] = value(weightOf(w.provenance, w.ctx.ann, letter.receipt.capture, [])).chainIntegrity;
        assert.deepEqual(
          chain?.hops.map(({ asserts }) => asserts.sha256),
          [letter.receipt.capture, inner, null],
        );
        // A file of it that is cut later still says so.
        const later = capture(w, digest(`${name} later`), unpackedFrom(w, inner, "later.pdf"), limited);
        assert.deepEqual(later.receipt.madeFrom, [ofInner, gone]);
        for (const open of [files.copy, files.rows])
          assert.deepEqual(told(w, w.ctx.bo, open.receipt.capture), [
            [ground === CONFIDENTIAL ? { said: "not_told" } : gone],
          ]);
      }
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a digest goes with a copy that gave way and not with the letter it stood for, with a purge untold, and one taken out is undetermined":
    async (s) => {
      const w = await world(s);
      const operation = value(declareMechanicalOperation(w.intake, "take_passage", ["last_updated"]));
      const came = digest("the letter");
      const letter = value(
        inTx(w.intakeStore, (tx) => {
          const made = createDocument(w, tx, [large("capture.bin", came)], w.ctx.ann, undefined, "capture.bin");
          value(registerBytes(w.provenance, tx, w.ctx.ann, came, made.bundle, []));
          value(recordReceipt(w.provenance, tx, w.ctx.ann, came, made.bundle, "document", direct()));
          return { ok: true as const, value: made.bundle };
        }),
      );
      const giveWay = async (was: Sha256Hex, copy: Sha256Hex, from = came) => {
        w.clock.advance(60_000);
        const source = capture(w, digest(`source of ${copy}`));
        value(await remove(w, source, COURT));
        value(
          await askHold(w.intakeStore, { form: "bundle", bundle: letter }, (hold) =>
            inTx(w.intakeStore, (tx) => {
              const file = large("copy.txt", copy) as LargeFile;
              const ctx = w.ctx.scheduler;
              value(
                replaceOriginal(w.intake, tx, ctx, { bundle: letter, follows: source.document, file, operation, hold }),
              );
              if (was !== came) forgetFile(w.provenance, tx, letter, was, hold);
              value(registerBytes(w.provenance, tx, ctx, copy, letter, []));
              value(recordReceipt(w.provenance, tx, ctx, copy, letter, "document", redactedFrom(from, letter)));
              return { ok: true as const, value: true };
            }),
          ),
        );
        w.clock.advance(60_000);
      };
      const [first, second] = [digest("without one passage"), digest("without two")];
      const ofLetter = capture(w, digest("of the letter"), redactedFrom(came, letter));
      await giveWay(came, first);
      const ofFirst = capture(w, digest("of the first"), redactedFrom(first, letter));
      await giveWay(first, second);
      assert.ok(!rowsHeld(w).includes(first));
      const sent = { said: "digest", sha256: came };
      for (const one of [ofLetter.receipt.capture, second]) assert.deepEqual(told(w, w.ctx.bo, one), [[sent]]);
      const went = { said: "removed", ground: null, on: DAY };
      assert.deepEqual(told(w, w.ctx.bo, ofFirst.receipt.capture), [[went]]);

      // Nothing was sent after all: the file as it came may be known by its digest no more, in no receipt either.
      const standIn = digest("no file");
      value(
        await askHold(w.intakeStore, { form: "bundle", bundle: letter }, (hold) =>
          inTx(w.intakeStore, (tx) => {
            coverFile(w.provenance, tx, letter, { capture: came, standIn }, hold);
            return { ok: true as const, value: true };
          }),
        ),
      );
      assert.ok(!rowsHeld(w).includes(came));
      const third = digest("anew");
      await giveWay(second, third, standIn);
      for (const one of [ofLetter.receipt.capture, third]) assert.deepEqual(told(w, w.ctx.bo, one), [[went]]);

      const purged = capture(w, digest("purged"));
      const ofPurged = capture(w, digest("of the purged"), redactedFrom(digest("purged"), purged.document));
      value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: purged.document }));
      assert.deepEqual(told(w, w.ctx.ann, ofPurged.receipt.capture), [[{ said: "not_told" }]]);

      const held = capture(w, digest("held"), uploaded(), { restrictedTo: [ANNS] });
      const ofHeld = capture(w, digest("of the held"), redactedFrom(digest("held"), held.document));
      const table = tableOf("source_digest");
      value(
        transact(w.provenanceStore, attribution(), (tx) => {
          run(tx, sql`DELETE FROM ${table} WHERE document = ${held.document}`);
          return { ok: true as const, value: true };
        }),
      );
      assert.deepEqual(told(w, w.ctx.ann, ofHeld.receipt.capture), [[{ said: "undetermined" }]]);
      assert.deepEqual(told(w, w.ctx.bo, ofHeld.receipt.capture), [[{ said: "not_told" }]]);
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a receipt from before reads alike, and once its original went is written anew by its own document's hold": async (
    s,
  ) => {
    const holding = new Set<string>();
    const w = await world(s, async (over) => over.form === "bundle" && holding.has(over.bundle));
    const [secret, inner] = [digest("secret"), digest("inner")];
    const original = capture(w, secret, direct(), { restrictedTo: [ANNS] });
    const zip = capture(w, inner, unpackedFrom(w, secret, "inner.zip"), { restrictedTo: [ANNS] });
    const letter = capture(w, digest("letter"), unpackedFrom(w, inner, "letter.pdf"), { restrictedTo: [ANNS] });
    const copy = capture(w, digest("copy"), redactedFrom(secret, original.document));
    const all = [zip, letter, copy];
    // As they stood before a digest was kept with the document it is of.
    for (const one of all) {
      const { write_order: _, ...row } = rowOf(w, one);
      const old = { ...row, hops: JSON.stringify(one.receipt.hops), made_from: null };
      value(
        await askHold(w.provenanceStore, { form: "whole" }, (hold) =>
          transact(w.provenanceStore, attribution(), (tx) => {
            run(tx, sql`DELETE FROM ${tableOf("source_digest")} WHERE receipt = ${row.seq ?? null}`);
            value(expunge(tx, tableOf("receipts"), { seq: row.seq ?? null }, CONFIDENTIAL, actor("ann"), hold));
            return append(tx, tableOf("receipts"), old);
          }),
        ),
      );
    }
    for (const one of all) assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, one.receipt.capture), [one.receipt]);
    assert.deepEqual(told(w, w.ctx.bo, copy.receipt.capture), [[{ said: "not_told" }]]);
    const restate = ({ document }: Captured) =>
      askHold(w.intakeStore, { form: "bundle", bundle: document }, (hold) =>
        inTx(w.intakeStore, (tx) => restateReceipts(w.provenance, tx, { document, source: original.document, hold })),
      );
    await assert.rejects(restate(copy), TypeError, "nothing went");
    value(await remove(w, original, CONFIDENTIAL));
    const gone = { said: "removed", ground: "confidential", on: DAY };
    const ofInner = { said: "digest", sha256: inner };
    const reads = () => {
      assert.deepEqual(told(w, w.ctx.ann, zip.receipt.capture), [[gone]]);
      assert.deepEqual(told(w, w.ctx.ann, letter.receipt.capture), [[ofInner, gone]]);
      assert.deepEqual(told(w, w.ctx.bo, copy.receipt.capture), [[{ said: "not_told" }]]);
    };
    reads();
    assert.ok(rowsHeld(w).includes(secret));
    holding.add(copy.document);
    refusedWith(await restate(copy), "hold_in_place");
    holding.delete(copy.document);
    for (const one of all) for (const _ of [1, 2]) value(await restate(one));
    assert.ok(!rowsHeld(w).includes(secret));
    assert.deepEqual(told(w, w.ctx.ann, copy.receipt.capture), [[gone]]);
    reads();
  },
});
