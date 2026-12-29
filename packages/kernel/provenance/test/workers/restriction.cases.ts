// Provenance under a team-wide document restricted to projects: its home, receipts, determinations and weight seen
// only by a caller who may see the document, a second home refused alike at the gate and the audit, and every row seen
// by the team once the restriction is released.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { Edge, EdgeKind } from "@civicsmith/kernel-record";
import { registerProjectReader, releaseRestriction } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  awaitingDetermination,
  type CorroboratingEdge,
  homesOf,
  type Observation,
  type Receipt,
  receiptsAt,
  receiptsOf,
  recordReceipt,
  registerBytes,
  registeredHomes,
  weightOf,
} from "../../contract.ts";
import {
  ANNS,
  actor,
  capture,
  createDocument,
  digest,
  direct,
  homed,
  id,
  inTx,
  receive,
  refusedWith,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const ADDRESS = "https://clerk.example.gov/closed-session.pdf";

const SWEEP = { directed: "act", kind: "sweep", act: id("SWP-2026-0001") } as const;

const edge = (record: string): CorroboratingEdge => ({
  record: id(record),
  edge: {
    kind: "corroborates" as EdgeKind,
    target: id("DOC-2026-0001"),
    status: "confirmed" as Edge["status"],
    note: "matches",
  },
});

// Bytes captured by Ann under a document restricted to her project.
const secret = (w: World, text = "closed session minutes", observed: Observation = direct(ADDRESS)) =>
  capture(w, digest(text), observed, { restrictedTo: [ANNS] });

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a home restricted to projects is told of only to a caller who sees one of them": async (s) => {
    const w = await world(s);
    const held = secret(w);
    const bytes = digest("closed session minutes");
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, bytes), homed(held.document));
    assert.deepEqual(homesOf(w.provenance, w.ctx.scheduler, bytes), homed(held.document));
    assert.deepEqual(homesOf(w.provenance, w.ctx.bo, bytes), { home: "unregistered" });
    assert.deepEqual(registeredHomes(w.provenance, bytes), homed(held.document));
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "the receipts, waits and weight of a restricted document are absent to a caller who may not see it": async (s) => {
    const w = await world(s);
    const bytes = digest("closed session minutes");
    const held = secret(w, "closed session minutes", uploaded());
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, bytes), [held.receipt]);
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.bo, bytes), []);
    assert.deepEqual(awaitingDetermination(w.provenance, w.ctx.ann, 0, 10).receipts, [held.receipt]);
    assert.deepEqual(awaitingDetermination(w.provenance, w.ctx.bo, 0, 10).receipts, []);
    assert.equal(value(weightOf(w.provenance, w.ctx.ann, bytes, [])).chainIntegrity.length, 1);
    refusedWith(weightOf(w.provenance, w.ctx.bo, bytes, []), "capture_unseen");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:m3nb22 — A count is a disclosure
  "a page fills past the rows the caller may not see, and its position is the last row it answers": async (s) => {
    const w = await world(s);
    secret(w, "first, restricted");
    secret(w, "second, restricted");
    const open = capture(w, digest("third, team-wide"), direct(ADDRESS));
    const page = receiptsAt(w.provenance, w.ctx.bo, ADDRESS, 0, 1);
    assert.deepEqual(page.receipts, [open.receipt]);
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.bo, ADDRESS, page.next, 10), { receipts: [], next: page.next });
    assert.equal(receiptsAt(w.provenance, w.ctx.ann, ADDRESS, 0, 10).receipts.length, 3);
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.bo, ADDRESS, 0, 2), { receipts: [open.receipt], next: page.next });
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:dcw5xt — An id carries no count and is never issued again
  "a list's position is no number of a receipt, and stands still while only what the caller may not see is added":
    async (s) => {
      const w = await world(s);
      capture(w, digest("first, team-wide"), direct(ADDRESS, "cdn.example.net"));
      const places = (who: "ann" | "bo", after: readonly [number, number]) =>
        [
          receiptsAt(w.provenance, w.ctx[who], ADDRESS, after[0], 10),
          awaitingDetermination(w.provenance, w.ctx[who], after[1], 10),
        ] as const;
      const [at, awaiting] = places("bo", [0, 0]);
      assert.deepEqual([at.receipts.length, awaiting.receipts.length], [1, 1]);
      for (const next of [at.next, awaiting.next]) assert.ok(next > 1000, "drawn under a key, never the first number");
      const undetermined = direct(ADDRESS, "cdn.example.net");
      for (const text of ["second", "third"]) secret(w, `${text}, restricted`, undetermined);
      for (const page of places("bo", [at.next, awaiting.next])) assert.deepEqual(page.receipts, []);
      assert.deepEqual(
        places("bo", [at.next, awaiting.next]).map((page) => page.next),
        [at.next, awaiting.next],
        "nothing says that anything was passed over",
      );
      for (const page of places("ann", [at.next, awaiting.next])) assert.equal(page.receipts.length, 2);
      const later = capture(w, digest("fourth, team-wide"), undetermined);
      for (const page of places("bo", [at.next, awaiting.next])) assert.deepEqual(page.receipts, [later.receipt]);
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a restricted record a caller may not see corroborates nothing to it, and is counted apart": async (s) => {
    const w = await world(s);
    const bytes = digest("minutes");
    capture(w, bytes);
    const hidden = secret(w);
    const toAnn = value(weightOf(w.provenance, w.ctx.ann, bytes, [edge(hidden.document)])).corroboration;
    assert.deepEqual([toAnn.distinctContent, toAnn.unresolved], [1, 0]);
    const toBo = value(weightOf(w.provenance, w.ctx.bo, bytes, [edge(hidden.document)])).corroboration;
    assert.deepEqual([toBo.distinctContent, toBo.unresolved], [0, 1]);
  },

  // canon:wtjztg — The evidence stays shared, with named exceptions
  "a file cut from a restricted container is homed only where no one else sees it, until the container is released":
    async (s) => {
      const w = await world(s);
      value(registerProjectReader(w.record, (project) => (project === ANNS ? { owners: [actor("ann")] } : null)));
      const zip = digest("packet in confidence");
      const held = secret(w, "packet in confidence", uploaded("a source in confidence"));
      const cut = (text: string, restrictedTo?: readonly [typeof ANNS], ctx = w.ctx.ann) =>
        inTx(w.intakeStore, (tx) => {
          const made = createDocument(w, tx, [], ctx, restrictedTo);
          value(registerBytes(w.provenance, tx, ctx, digest(text), made.bundle, []));
          return recordReceipt(w.provenance, tx, ctx, digest(text), made.bundle, "document", {
            route: "unpacked",
            container: zip,
            containerDocument: held.document,
            innerPath: "letter.pdf",
          });
        });
      for (const ctx of [w.ctx.ann, w.ctx.scheduler]) {
        refusedWith(cut("a letter", undefined, ctx), "container_restricted");
      }
      refusedWith(cut("a letter", undefined, w.ctx.bo), "container_unregistered", "to Bo there is no container");
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("a letter")), []);
      const kept = value(cut("a letter", [ANNS]));
      assert.deepEqual(kept.source, { source: "stated", giver: "a source in confidence" });
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("a letter")), [kept]);
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.bo, digest("a letter")), []);
      value(
        inTx(w.intakeStore, (tx) =>
          releaseRestriction(w.intake, tx, w.ctx.ann, { bundle: held.document, reason: "The source agreed." }),
        ),
      );
      assert.equal(cut("a second letter").ok, true, "a container the team may see limits nothing");
    },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "a document limited to a project whose material is kept from the caller is absent to it, though it sees another of its projects":
    async (s) => {
      const w = await world(s);
      value(registerProjectReader(w.record, () => ({ owners: [actor("ann")] })));
      const own = secret(w, "of Ann's project alone");
      const both = capture(w, digest("of both projects"), uploaded(), {
        ctx: w.ctx.scheduler,
        broughtBy: "ann",
        restrictedTo: [ANNS, id("PRJ-2026-0002")],
      });
      const asked = (bytes: string, ctx = w.ctx.run) => [
        homesOf(w.provenance, ctx, digest(bytes)),
        receiptsOf(w.provenance, ctx, digest(bytes)).length,
        weightOf(w.provenance, ctx, digest(bytes), []).ok,
      ];
      assert.deepEqual(asked("of both projects", w.ctx.ann), [homed(both.document), 1, true]);
      assert.deepEqual(asked("of both projects"), [{ home: "unregistered" }, 0, false]);
      assert.deepEqual(asked("of Ann's project alone"), [homed(own.document), 1, true]);
      // Ann adds a receipt, whose row names only the project of the two that she sees.
      value(receive(w, digest("of both projects"), both.document, uploaded("the same giver")));
      assert.equal(receiptsOf(w.provenance, w.ctx.ann, digest("of both projects")).length, 2);
      assert.deepEqual(asked("of both projects"), [{ home: "unregistered" }, 0, false]);
      value(
        inTx(w.intakeStore, (tx) =>
          releaseRestriction(w.intake, tx, w.ctx.ann, { bundle: both.document, reason: "Read into the minutes." }),
        ),
      );
      assert.deepEqual(
        asked("of both projects"),
        [homed(both.document), 2, true],
        "what the team sees is no project's",
      );
    },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "a receipt that states the facts of a container or a page kept from the caller is absent to it, until its document is open":
    async (s) => {
      const w = await world(s);
      value(registerProjectReader(w.record, () => ({ owners: [actor("ann")] })));
      const shared = (text: string, observed: Observation, restrictedTo = [ANNS, id("PRJ-2026-0002")]) =>
        capture(w, digest(text), observed, { ctx: w.ctx.scheduler, broughtBy: "ann", restrictedTo });
      const made = (text: string, observed: Observation) =>
        value(
          inTx(w.intakeStore, (tx) => {
            const { bundle } = createDocument(w, tx, [], w.ctx.ann, [ANNS]);
            value(registerBytes(w.provenance, tx, w.ctx.ann, digest(text), bundle, []));
            return recordReceipt(w.provenance, tx, w.ctx.ann, digest(text), bundle, "document", observed);
          }),
        );
      const cut = (text: string, container: string, containerDocument: Id<string>) =>
        made(text, { route: "unpacked", container: digest(container), containerDocument, innerPath: `${text}.pdf` });
      const zip = shared("zip", uploaded("the source of B"));
      const page = shared("page", direct(ADDRESS, undefined, { onBehalfOf: actor("ann"), directedBy: SWEEP }));
      const inner = cut("inner zip", "zip", zip.document);
      const part = made("part", {
        route: "with_page",
        page: digest("page"),
        pageDocument: page.document,
        pageArrival: { by: actor("ann"), at: page.receipt.at },
        locator: { locator: "address", address: ADDRESS },
        retrievedFrom: ADDRESS,
        servedBy: "clerk.example.gov",
        servedAt: page.receipt.at,
        archivedAt: null,
      });
      const kept = [inner, cut("letter", "inner zip", inner.document), part, cut("in part", "part", part.document)];
      const own = secret(w, "own zip", uploaded("a source of Ann's"));
      const seen = cut("own letter", "own zip", own.document);
      for (const { capture: bytes, document } of kept) {
        assert.equal(receiptsOf(w.provenance, w.ctx.ann, bytes).length, 1);
        assert.deepEqual(
          homesOf(w.provenance, w.ctx.run, bytes),
          homed(document),
          "the file itself is Ann's project's",
        );
        assert.deepEqual(receiptsOf(w.provenance, w.ctx.run, bytes), []);
        refusedWith(weightOf(w.provenance, w.ctx.run, bytes, []), "capture_unseen");
      }
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.run, seen.capture), [seen]);
      assert.deepEqual(
        awaitingDetermination(w.provenance, w.ctx.run, 0, 50).receipts.map((one) => one.document),
        [own.document, seen.document],
      );
      value(
        inTx(w.intakeStore, (tx) =>
          releaseRestriction(w.intake, tx, w.ctx.ann, { bundle: inner.document, reason: "Read into the minutes." }),
        ),
      );
      const [open] = receiptsOf(w.provenance, w.ctx.run, inner.capture);
      const facts = ({ hops, source, by }: Receipt) => [
        hops.map(({ who, asserts }) => [who, asserts.locator]),
        source,
        by,
      ];
      assert.deepEqual(open && facts(open), facts(inner), "its facts are the team's now");
      assert.deepEqual(open?.madeFrom, [{ said: "not_told" }], "and the archive's digest is the archive's still");
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "once the restriction is released, the team sees the home, the receipts and the weight": async (s) => {
    const w = await world(s);
    value(registerProjectReader(w.record, (project) => (project === ANNS ? { owners: [actor("ann")] } : null)));
    const bytes = digest("closed session minutes");
    const held = secret(w);
    value(
      inTx(w.intakeStore, (tx) =>
        releaseRestriction(w.intake, tx, w.ctx.ann, { bundle: held.document, reason: "Read into the minutes." }),
      ),
    );
    assert.deepEqual(homesOf(w.provenance, w.ctx.bo, bytes), homed(held.document));
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.bo, bytes), [held.receipt]);
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.bo, ADDRESS, 0, 10).receipts, [held.receipt]);
    assert.equal(value(weightOf(w.provenance, w.ctx.bo, bytes, [])).chainIntegrity.length, 1);
  },
});
