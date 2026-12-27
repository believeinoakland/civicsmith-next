// What of provenance leaves in an export: what its rows name, and what a receipt's row withholds.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { deleteBundle } from "@civicsmith/kernel-record";
import * as kernelStore from "@civicsmith/kernel-store";
import {
  askHold,
  type Exporter,
  exportRows,
  exportTables,
  nameExporter,
  parseStoreName,
  purge,
  type Row,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  captureUnstated,
  cutReceiptAddress,
  determineAuthority,
  expungeDocument,
  type Observation,
  PROVENANCE_READINGS,
  provenanceLocked,
  type Receipt,
  receiptsOf,
  registerActReader,
} from "../../contract.ts";
import {
  type Captured,
  CYS,
  capture,
  damaged,
  digest,
  direct,
  id,
  inTx,
  pkg,
  unpackedFrom,
  uploaded,
  value,
  world,
} from "./support.ts";

const rowsOf = (exporter: Exporter, table: string): readonly Row[] =>
  value(exportRows(exporter, "corpus", PROVENANCE_READINGS.owner, table, null, 1000)).rows;

const read = (table: string, row: Row) => {
  const reading = PROVENANCE_READINGS.tables[table];
  assert.ok(reading, table);
  return reading.read(row, "corpus");
};

const part = (of: string, index: number) => ({ sha256: digest(of), bytes: 1000, index });

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "every table whose rows travel has a reading and no other does: the register names files, and the parts their wholes":
    async (s) => {
      const w = await world(s);
      const exporter = value(nameExporter(w.store, pkg("slice-export")));
      const travelling = exportTables(exporter, "corpus")
        .filter(
          (one) => one.owner === PROVENANCE_READINGS.owner && !["never", "leaves_locked"].includes(one.exportClass),
        )
        .map((one) => String(one.table));
      assert.deepEqual(Object.keys(PROVENANCE_READINGS.tables).sort(), travelling.sort());
      const whole = digest("whole");
      capture(w, whole, uploaded(), { parts: [part("first", 0), part("second", 1)] });
      const [registered] = rowsOf(exporter, "register");
      assert.deepEqual(read("register", registered ?? {})?.names, [
        { held: "file", files: "captured", sha256: whole, size: null },
      ]);
      const [listed] = rowsOf(exporter, "parts");
      assert.deepEqual(
        read("parts", listed ?? {})?.wholes.map((one) => [one.sha256, one.parts]),
        [[whole, [digest("first"), digest("second")]]],
      );
      const [receipt] = rowsOf(exporter, "receipts");
      assert.deepEqual(Object.values(read("receipts", receipt ?? {}) ?? {}), [[], [], [], [], []]);
      assert.equal(read("register", { capture: "short" }), null);
      assert.equal(read("parts", { ...listed, parts: "not json" }), null);
      assert.equal(read("parts", { ...listed, parts: '[{"sha256":"short"}]' }), null);
    },

  // canon:xvmk0h — A source's records are exempt from purge and never leak
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  // canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
  "no row that leaves holds a giver, custody notes or a member's attestation, a directing act leaves for administrators only, and each receipt still reads whole":
    async (s) => {
      const w = await world(s);
      value(registerActReader(w.provenance, "sweep", () => true));
      const exporter = value(nameExporter(w.store, pkg("slice-export")));
      const knock: Observation = {
        route: "doorbell",
        locator: { locator: "in_hand", custody: "left by a neighbour" },
        source: { source: "unnamed_sender", receipt: "KNOCK-77" },
      };
      const held = [
        capture(w, digest("packet"), uploaded("Dana Ortiz, city clerk")),
        capture(w, digest("letter"), unpackedFrom(w, digest("packet"), "letter.pdf")),
        capture(w, digest("knock"), knock),
        capture(w, digest("box"), {
          route: "in_person",
          locator: { locator: "in_hand", custody: "handed to me by Dana Ortiz behind city hall" },
          madeAt: "2026-12-01T18:00:00Z" as Instant,
          deviceOrSetting: "at the home of Ruth Bell",
          attestation: "Dana Ortiz gave me this.",
        }),
        capture(w, digest("memo"), unpackedFrom(w, digest("box"), "memo.pdf")),
        capture(
          w,
          digest("swept"),
          direct(undefined, undefined, { directedBy: { directed: "act", kind: "sweep", act: id("SWP-2026-0001") } }),
        ),
      ];
      const guarded = exportTables(exporter, "corpus")
        .filter((one) => one.owner === PROVENANCE_READINGS.owner && one.exportClass === "administrators_only")
        .map((one) => String(one.table));
      assert.deepEqual(guarded, ["directions", "source_digest", "receipt_count", "removals_told", "removal_count"]);
      assert.deepEqual(
        rowsOf(exporter, "directions").map((row) => [row.kind, row.act]),
        [["sweep", "SWP-2026-0001"]],
      );
      const leaving = JSON.stringify(
        Object.keys(PROVENANCE_READINGS.tables)
          .filter((table) => !guarded.includes(table))
          .map((table) => rowsOf(exporter, table)),
      );
      for (const word of [
        "Dana Ortiz",
        "council meeting",
        "KNOCK-77",
        "neighbour",
        "city hall",
        "Ruth Bell",
        "SWP-2026-0001",
        "sweep",
      ]) {
        assert.ok(!leaving.includes(word), word);
      }
      for (const told of [
        "stated",
        "unnamed_sender",
        "member_attestation",
        'directed\\":\\"withheld',
        "standing_intent",
      ])
        assert.ok(leaving.includes(told), told);
      for (const { receipt } of held) {
        assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, receipt.capture), [receipt]);
      }
      assert.deepEqual(held[1]?.receipt.hops.at(-1), held[0]?.receipt.hops[0]);
      assert.deepEqual(held[1]?.receipt.hops[0]?.asserts.locator, {
        locator: "in_hand",
        custody: "handed over at the council meeting",
      });
    },

  // canon:xvmk0h — A source's records are exempt from purge and never leak
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  "in a copy put back every receipt is read, one whose giver isn't here says so, a file may still be cut from it or published, and no number is given twice":
    async (s) => {
      const old = await world(s, async () => false);
      const all = () => [
        capture(old, digest("packet"), uploaded("Dana Ortiz, city clerk")),
        capture(old, digest("knock"), {
          route: "doorbell",
          locator: { locator: "in_hand", custody: "left by a neighbour" },
          source: { source: "unnamed_sender", receipt: "KNOCK-77" },
        }),
        capture(old, digest("box"), {
          route: "in_person",
          locator: { locator: "in_hand", custody: "handed to me by Dana Ortiz" },
          madeAt: "2026-12-01T18:00:00Z" as Instant,
          deviceOrSetting: "at the home of Ruth Bell",
          attestation: "Dana Ortiz gave me this.",
        }),
        capture(old, digest("page"), direct()),
      ];
      const [packet, knock, box, page] = all().map(({ receipt }) => receipt) as [Receipt, Receipt, Receipt, Receipt];
      const last = capture(old, digest("last"), direct());
      const name = value(parseStoreName("oakland-team"));
      value(await purge(old.store, name, { form: "bundle", bundle: last.document }));
      const copy = takeCopy(kernelStore, s, old.store, PROVENANCE_READINGS.owner);
      await s.storage.deleteAll();
      const w = await world(s, async () => false);
      putBack(kernelStore, w.store, PROVENANCE_READINGS.owner, copy);
      assert.deepEqual(
        differing(s, copy).filter((table) => table.includes("provenance")),
        ["corpus/kernel-provenance/givers"],
      );
      const [read, unnamed, made, fetched] = [packet, knock, box, page].map(
        ({ capture: of }) => receiptsOf(w.provenance, w.ctx.ann, of)[0],
      );
      assert.deepEqual(fetched, page);
      assert.deepEqual(read?.source, { source: "not_carried", was: "stated" });
      assert.deepEqual(unnamed?.source, { source: "not_carried", was: "unnamed_sender" });
      const inHand = { locator: "in_hand", custody: null };
      assert.deepEqual(
        [read, unnamed, made].map((one) => [one?.hops[0]?.who, one?.hops[0]?.asserts.locator]),
        [
          [null, inHand],
          [null, inHand],
          ["ann", inHand],
        ],
      );
      assert.deepEqual({ ...read, source: null, hops: null }, { ...packet, source: null, hops: null });
      assert.ok(!JSON.stringify([read, unnamed, made]).includes("Ortiz"));

      const cut = capture(w, digest("letter"), unpackedFrom(w, digest("packet"), "letter.pdf")).receipt;
      assert.deepEqual(cut.source, read?.source);
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("letter")), [cut]);
      for (const one of [packet, knock, box, page, cut])
        assert.deepEqual(captureUnstated(w.provenance, w.ctx.ann, one.capture), []);
      // A record made in person holds the member's attestation too, which what is cut from it repeats.
      const photo = capture(w, digest("photo"), unpackedFrom(w, digest("box"), "photo.jpg")).receipt;
      assert.deepEqual(photo.hops.at(-1)?.asserts.locator, inHand);
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("photo")), [photo]);
      const seqs = s.storage.sql.exec("SELECT seq FROM corpus__kernel_provenance__receipts ORDER BY seq").toArray();
      assert.deepEqual(
        seqs.map(({ seq }) => seq),
        [1, 2, 3, 4, 6, 7],
        "the fifth was purged before the copy was taken",
      );
    },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "what a member's part holds of givers, notes and attestations comes back to each receipt and to each file cut from it meanwhile, its container expunged or not, and never what was removed or cut here":
    async (s) => {
      const paid = "https://paid.example.org/people/results?name=jane+doe";
      const old = await world(s, async () => false);
      const packet = capture(old, digest("packet"), uploaded("Dana Ortiz, city clerk"));
      const inner = capture(old, digest("inner"), unpackedFrom(old, digest("packet"), "inner.zip"));
      const box = capture(old, digest("box"), {
        route: "in_person",
        locator: { locator: "in_hand", custody: "handed to me by Dana Ortiz" },
        madeAt: "2026-12-01T18:00:00Z" as Instant,
        deviceOrSetting: "at the home of Ruth Bell",
        attestation: "Dana Ortiz gave me this.",
      });
      const linked = capture(old, digest("linked"), {
        route: "upload",
        locator: { locator: "address", address: paid },
        source: { source: "stated", giver: paid },
      });
      // An address may be told in more than its query: words searched for may stand after `#`.
      const anchored = ["https://paid.example.org/search#q=jane+doe", "https://open.example.org/report#page=2"].map(
        (address) =>
          capture(old, digest(address), {
            route: "upload",
            locator: { locator: "address", address: address.replace("#page=2", "") },
            source: { source: "stated", giver: address },
          }),
      );
      const [searched, paged] = anchored;
      assert.ok(searched && paged);
      const gone = capture(old, digest("gone"), uploaded("Ruth Bell"));
      const cys = capture(old, digest("cys"), uploaded("A friend of Cy's"), { ctx: old.ctx.cy, restrictedTo: [CYS] });
      // As a file cut from a record made in person was kept, before this table left locked, where the words weren't here.
      const bare = capture(old, digest("bare"), direct());
      const [{ seq } = {}] = s.storage.sql
        .exec("SELECT max(seq) AS seq FROM corpus__kernel_provenance__receipts")
        .toArray();
      const words = { name: null, custody: null, attested: '{"kind":"member_attestation"}' };
      damaged(old, "givers", { seq: Number(seq), document: bare.document, ...words });
      const offered = provenanceLocked(old.provenance);
      const part = offered.seen(old.ctx.ann);
      const documents = (rows: typeof part) => rows.map(({ row }) => row.document);
      const anns = [packet, inner, box, linked, searched, paged, gone].map(({ document }) => document);
      assert.deepEqual(documents(part), anns);
      assert.deepEqual(offered.seen(old.ctx.away), part);
      assert.deepEqual(documents(offered.seen(old.ctx.cy)), [...anns, cys.document]);
      const sees = (["ann", "assistant", "scheduler", "operator"] as const).map((who) => [
        offered.seesAny?.(old.ctx[who]),
        offered.seen(old.ctx[who]).length > 0,
      ]);
      assert.deepEqual(sees, [[true, true], ...Array.from({ length: 3 }, () => [false, false])]);

      const copy = takeCopy(kernelStore, s, old.store, PROVENANCE_READINGS.owner);
      await s.storage.deleteAll();
      const w = await world(s, async () => false);
      putBack(kernelStore, w.store, PROVENANCE_READINGS.owner, copy);
      const back = provenanceLocked(w.provenance);
      const [leaf, memo] = [
        capture(w, digest("leaf"), unpackedFrom(w, digest("inner"), "leaf.pdf")),
        capture(w, digest("memo"), unpackedFrom(w, digest("box"), "memo.pdf")),
      ];
      const expunged = async ({ document, version: base }: Captured) =>
        value(
          await askHold(w.intakeStore, { form: "whole" }, (hold) =>
            inTx(w.intakeStore, (tx) => {
              value(deleteBundle(w.intake, tx, w.ctx.ann, { bundle: document, base, reason: "Not ours." }));
              const ground = { ground: "confidential" } as const;
              return expungeDocument(w.provenance, tx, w.ctx.ann, { document, ground, hold });
            }),
          ),
        );
      await expunged(box);
      await expunged(gone);
      const kept = "https://paid.example.org/people/results";
      const search = "https://paid.example.org/search";
      const cutTo = async ({ receipt }: Captured, shorter: string) =>
        value(
          await askHold(w.intakeStore, { form: "whole" }, (hold) =>
            inTx(w.intakeStore, (tx) =>
              cutReceiptAddress(w.provenance, tx, w.ctx.ann, { arrivals: [receipt], kept: shorter, hold }),
            ),
          ),
        );
      await cutTo(linked, kept);
      await cutTo(searched, search);
      const at = "2026-12-25T09:00:00.000Z" as Instant;
      const read = ({ receipt }: Captured) => receiptsOf(w.provenance, w.ctx.ann, receipt.capture)[0];
      // A part made after the archive itself was removed there holds the row of the file alone.
      const ofInner = part.filter(({ row }) => row.document === inner.document);
      assert.equal(back.putBack(ofInner, at), 0);
      assert.deepEqual(read(inner), inner.receipt);
      assert.deepEqual(read(leaf)?.hops.slice(1), inner.receipt.hops);
      assert.deepEqual(read(packet)?.source, { source: "not_carried", was: "stated" });

      const [unread] = part.map((one) => ({ ...one, row: { ...one.row, since: "a later release" } }));
      assert.ok(unread);
      assert.equal(back.putBack([...part, unread], at), 1);
      assert.deepEqual(read(packet), packet.receipt);
      assert.deepEqual(read(leaf)?.source, packet.receipt.source);
      const undigested = box.receipt.hops.map((hop) => ({ ...hop, asserts: { ...hop.asserts, sha256: null } }));
      assert.deepEqual(read(memo)?.hops.slice(1), undigested);
      assert.deepEqual(read(linked)?.source, { source: "stated", giver: kept });
      assert.deepEqual(read(searched)?.source, { source: "stated", giver: search });
      assert.deepEqual(read(paged), paged.receipt);
      const givers = () => s.storage.sql.exec("SELECT * FROM corpus__kernel_provenance__givers ORDER BY seq").toArray();
      const held = givers();
      assert.equal(held.length, 7, "of what was expunged here nothing came back but to the file cut from it");
      assert.ok(!JSON.stringify(held).includes("jane"));
      assert.equal(back.putBack(part, at), 0);
      assert.deepEqual(givers(), held);
    },

  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  "where a copy did not carry the last number given, receipts are numbered past every number its rows hold": async (
    s,
  ) => {
    const old = await world(s, async () => false);
    const letter = capture(old, digest("letter"), uploaded());
    capture(old, digest("page"), direct());
    const last = capture(old, digest("last"), direct());
    const outcome = { status: "determined", issuer: "The City Clerk" };
    const determined = { capture: digest("letter"), document: letter.document, outcome };
    value(await call(old.intakeOps, old.ctx.ann, determineAuthority, determined as never));
    value(await purge(old.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: last.document }));
    const { rows, ...copy } = takeCopy(kernelStore, s, old.store, PROVENANCE_READINGS.owner);
    const { "corpus/kernel-provenance/receipt_count": count, ...carried } = rows;
    assert.equal(count?.length, 1);
    await s.storage.deleteAll();
    const w = await world(s, async () => false);
    putBack(kernelStore, w.store, PROVENANCE_READINGS.owner, { ...copy, rows: carried });
    for (const next of ["fourth", "fifth"]) capture(w, digest(next), direct());
    const seqs = s.storage.sql.exec("SELECT seq FROM corpus__kernel_provenance__receipts ORDER BY seq").toArray();
    assert.deepEqual(
      seqs.map(({ seq }) => seq),
      [1, 2, 4, 5],
      "the determination was made after the third, though that is gone",
    );
  },
});
