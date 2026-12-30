// Captures made from another the team holds: a page's part filed on its own, whose fetch is its page's, and a redacted
// copy, which tells of its original only what was removed, and its digest to whoever may see it.
import assert from "node:assert/strict";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Observation,
  type Redacted,
  receiptsAt,
  receiptsOf,
  recordReceipt,
  registerActReader,
  registerBytes,
  type ServedWithPage,
  weightOf,
} from "../../contract.ts";
import {
  ANNS,
  actor,
  type Captured,
  capture,
  createDocument,
  damaged,
  digest,
  direct,
  id,
  inTx,
  receive,
  refusedWith,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const PAGE = "https://clerk.example.gov/agenda";
const IMAGE = "https://clerk.example.gov/map.png";
const SERVED = "2026-12-20T08:00:00.000Z" as Instant;

const partOf = (page: Captured, facts: Partial<ServedWithPage> = {}): ServedWithPage => ({
  route: "with_page",
  page: page.receipt.capture,
  pageDocument: page.document,
  pageArrival: { by: page.receipt.fetch?.onBehalfOf ?? actor("ann"), at: page.receipt.at },
  locator: { locator: "address", address: IMAGE },
  retrievedFrom: IMAGE,
  servedBy: "clerk.example.gov",
  servedAt: SERVED,
  archivedAt: null,
  ...facts,
});

const copyOf = (original: Captured, facts: Partial<Redacted> = {}): Redacted => ({
  route: "redacted",
  original: original.receipt.capture,
  originalDocument: original.document,
  made: "here",
  madeBy: actor("ann"),
  madeAt: SERVED,
  removed: [{ class: "home_address", reason: "A resident's address." }],
  ...facts,
});

// Files the bytes as a new document of the caller's, with the receipt of what they were made from.
function file(w: World, text: string, observed: Observation, ctx = w.ctx.bo, restrictedTo?: readonly [typeof ANNS]) {
  return inTx(w.intakeStore, (tx) => {
    const made = createDocument(w, tx, [], ctx, restrictedTo);
    value(registerBytes(w.provenance, tx, ctx, digest(text), made.bundle, []));
    return recordReceipt(w.provenance, tx, ctx, digest(text), made.bundle, "document", observed);
  });
}

export const Cases = casesObject({
  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  // canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a page's part has its page's fetch, its own address and server, and the instant it was served": async (s) => {
    const w = await world(s);
    value(registerActReader(w.provenance, "sweep", (ctx) => ctx.caller === "ann"));
    const directedBy = { directed: "act", kind: "sweep", act: id("SWP-2026-0001") } as const;
    const page = capture(w, digest("page"), direct(PAGE, undefined, { directedBy, signedInAs: null }));
    const receipt = value(file(w, "map", partOf(page)));
    assert.deepEqual(
      [receipt.route, receipt.fetched, receipt.source, receipt.by, receipt.at],
      ["with_page", true, null, "bo", instantAt(w.clock.now(), "millisecond")],
    );
    assert.deepEqual(receipt.fetch, {
      retrievedFrom: IMAGE,
      onBehalfOf: "ann",
      directedBy: { directed: "withheld", under: "standing_intent" },
      signedInAs: null,
    });
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("map"))[0]?.fetch?.directedBy, directedBy);
    assert.deepEqual(receipt.hops, [
      {
        who: "clerk.example.gov",
        asserts: { sha256: digest("map"), locator: { locator: "address", address: IMAGE }, at: SERVED },
        evidence: JSON.stringify({ kind: "served_with_page", page: digest("page") }),
        binding: "bound",
      },
    ]);
    assert.equal(receipt.authority.status, "determined");
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.bo, IMAGE, 0, 10).receipts, [receipt]);
    const elsewhere = value(file(w, "font", partOf(page, { servedBy: "cdn.example.net" })));
    assert.deepEqual(elsewhere.authority.status === "undetermined" ? elsewhere.authority.otherOrigins : null, [
      "cdn.example.net",
    ]);
  },

  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  "a part of a page an archive served reaches the publisher by a second hop, which says when the archive took it or that it isn't known":
    async (s) => {
      const w = await world(s);
      const replay = `https://web.archive.org/web/2024/${PAGE}`;
      const archivedAt = "2024-03-01T12:00:00Z" as Instant;
      const from = direct(PAGE, undefined, {});
      if (from.route !== "direct") assert.fail("a direct fetch");
      const page = capture(w, digest("page"), {
        route: "archive",
        locator: from.locator,
        fetch: { ...from.fetch, retrievedFrom: replay },
        archive: "web.archive.org",
        archivedAt,
      });
      const part = partOf(page, {
        servedBy: "web.archive.org",
        retrievedFrom: `https://web.archive.org/web/2024/${IMAGE}`,
        archivedAt,
      });
      const { hops, authority } = value(file(w, "map", part));
      assert.deepEqual(
        hops.map((hop) => [hop.who, hop.asserts.at, hop.binding]),
        [
          ["web.archive.org", SERVED, "bound"],
          ["clerk.example.gov", archivedAt, "stated"],
        ],
      );
      assert.equal(authority.status, "undetermined");
      const untold = value(file(w, "logo", { ...part, archivedAt: "not_told" })).hops;
      assert.deepEqual(
        untold.map(({ who, asserts, evidence, binding }) => [who, asserts.at, JSON.parse(evidence), binding]),
        [
          ["web.archive.org", SERVED, { kind: "served_with_page", page: digest("page") }, "bound"],
          [
            "clerk.example.gov",
            null,
            { kind: "archive_claim", archive: "web.archive.org", archived_at: "not_told" },
            "stated",
          ],
        ],
      );
      refusedWith(file(w, "seal", { ...part, archivedAt: null }), "observation_malformed");
    },

  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "a part of a page fetched more than once has the fetch it was served with, and none is guessed where two fit": async (
    s,
  ) => {
    const w = await world(s);
    const bytes = digest("page");
    const from = direct(PAGE);
    if (from.route !== "direct") assert.fail("a direct fetch");
    const archivedAt = "2024-03-01T12:00:00Z" as Instant;
    const page = capture(w, bytes, {
      route: "archive",
      locator: from.locator,
      fetch: { ...from.fetch, retrievedFrom: `https://web.archive.org/web/2024/${PAGE}` },
      archive: "web.archive.org",
      archivedAt,
    });
    w.clock.advance(1000);
    const signedIn = direct(PAGE, undefined, { onBehalfOf: actor("bo"), signedInAs: "member" });
    const later = { ...page, receipt: value(receive(w, bytes, page.document, signedIn, w.ctx.bo)) };
    const fetched = value(file(w, "map", partOf(later))).fetch;
    assert.deepEqual([fetched?.onBehalfOf, fetched?.signedInAs], ["bo", "member"], "the later fetch, and direct");
    const replayed = value(file(w, "logo", partOf(page, { servedBy: "web.archive.org", archivedAt })));
    assert.deepEqual([replayed.fetch?.onBehalfOf, replayed.fetch?.signedInAs], ["ann", null]);
    refusedWith(file(w, "seal", partOf(page)), "observation_malformed", "an archive served that arrival");
    for (const pageArrival of [
      { by: actor("ann"), at: later.receipt.at },
      { by: actor("bo"), at: page.receipt.at },
    ])
      refusedWith(file(w, "seal", partOf(page, { pageArrival })), "parent_unregistered", "no such arrival");
    // One that comes in the same millisecond has an instant of its own, so each part has its own page's fetch.
    const open = value(
      receive(w, bytes, page.document, direct(PAGE, undefined, { onBehalfOf: actor("bo") }), w.ctx.bo),
    );
    assert.equal(Date.parse(open.at), Date.parse(later.receipt.at) + 1);
    assert.equal(value(file(w, "seal", partOf(later))).fetch?.signedInAs, "member");
    assert.equal(value(file(w, "crest", partOf({ ...page, receipt: open }))).fetch?.signedInAs, null);
    // Of a row beside it at one instant, which nothing writes any more.
    const [name] = [
      ...w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%provenance%receipts'"),
    ];
    const [row] = [...w.state.storage.sql.exec(`SELECT * FROM "${String(name?.name)}" WHERE at = '${open.at}'`)];
    const { write_order: _, ...held } = row as Record<string, string | number | null>;
    damaged(w, "receipts", { ...held, seq: 1000, at: later.receipt.at });
    refusedWith(file(w, "shield", partOf(later)), "parent_unregistered", "signed in or not cannot be told");
  },

  // canon:wtjztg — The evidence stays shared, with named exceptions
  "a page's part is refused where its page was not fetched, is not the document's, or is seen by fewer": async (s) => {
    const w = await world(s);
    const page = capture(w, digest("page"), direct(PAGE));
    refusedWith(file(w, "map", partOf(page, { archivedAt: SERVED })), "observation_malformed");
    refusedWith(file(w, "map", partOf(page, { servedBy: " " })), "observation_malformed");
    refusedWith(file(w, "map", partOf(page, { retrievedFrom: "https://a:b@x.example/" })), "observation_malformed");
    refusedWith(file(w, "map", partOf(page, { page: digest("another") })), "parent_unregistered");
    const given = capture(w, digest("given"), uploaded());
    refusedWith(file(w, "map", partOf(given)), "parent_unregistered", "nothing was served with it");
    const secret = capture(w, digest("secret page"), direct(PAGE), { restrictedTo: [ANNS] });
    refusedWith(file(w, "map", partOf(secret)), "parent_unregistered", "to Bo there is no page");
    refusedWith(file(w, "map", partOf(secret), w.ctx.ann), "parent_restricted");
    assert.equal(file(w, "map", partOf(secret), w.ctx.ann, [ANNS]).ok, true);
  },

  // canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "a redacted copy opened to the team states who made it and what was removed, its original's digest to who sees that, and no more":
    async (s) => {
      const w = await world(s);
      const original = capture(w, digest("letter"), uploaded("a source in confidence"), { restrictedTo: [ANNS] });
      const removed = [{ class: "home_address", reason: "A resident's address." }];
      for (const [made, who, binding] of [
        ["here", "@civicsmith/kernel-provenance", "bound"],
        ["by_member", "ann", "stated"],
      ] as const) {
        const extra = { place: "page 2, the address" };
        const copy = copyOf(original, { made, removed: removed.map((one) => ({ ...one, ...extra })) });
        const receipt = value(file(w, made, copy, w.ctx.ann));
        assert.deepEqual(
          [receipt.route, receipt.fetched, receipt.fetch, receipt.source],
          ["redacted", false, null, null],
        );
        assert.deepEqual(receipt.hops, [
          {
            who,
            asserts: { sha256: digest(made), locator: { locator: "in_hand", custody: "" }, at: SERVED },
            evidence: JSON.stringify({
              kind: "redacted_copy",
              made,
              made_by: "ann",
              original: digest("letter"),
              removed,
            }),
            binding,
          },
        ]);
        assert.deepEqual(receipt.madeFrom, [{ said: "digest", sha256: digest("letter") }]);
        const toBo = receiptsOf(w.provenance, w.ctx.bo, digest(made));
        const evidence = JSON.stringify({ kind: "redacted_copy", made, made_by: "ann", removed });
        const hops = receipt.hops.map((hop) => ({ ...hop, evidence }));
        assert.deepEqual(toBo, [{ ...receipt, hops, madeFrom: [{ said: "not_told" }] }]);
        const told = JSON.stringify(toBo);
        for (const word of ["confidence", "council meeting", original.document, digest("letter"), "page 2"])
          assert.ok(!told.includes(word));
        assert.equal(value(weightOf(w.provenance, w.ctx.bo, digest(made), [])).chainIntegrity.length, 1);
      }
    },

  // canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
  "a redacted copy names a removal with its class and reason, differs from its original, and comes from one held":
    async (s) => {
      const w = await world(s);
      const original = capture(w, digest("letter"), uploaded(), { restrictedTo: [ANNS] });
      const none: Partial<Redacted>[] = [
        { removed: [] },
        { removed: [{ class: " ", reason: "Why." }] },
        { removed: [{ class: "health", reason: "" }] },
        { madeBy: actor("@civicsmith/kernel-provenance") },
      ];
      for (const facts of none) {
        refusedWith(
          file(w, "copy", copyOf(original, facts), w.ctx.ann),
          "observation_malformed",
          JSON.stringify(facts),
        );
      }
      refusedWith(file(w, "letter", copyOf(original), w.ctx.bo), "observation_malformed", "its original's own bytes");
      refusedWith(file(w, "copy", copyOf(original), w.ctx.bo), "parent_unregistered", "to Bo there is no original");
      refusedWith(
        file(w, "copy", copyOf(original, { originalDocument: id("DOC-2026-0404") }), w.ctx.ann),
        "parent_unregistered",
      );
    },
});
