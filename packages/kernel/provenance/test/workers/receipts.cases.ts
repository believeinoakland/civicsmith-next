// Receipts: the chain the system builds from each route, whether the capture was fetched, the content authority at
// capture, the feed of undetermined authorities, and the reads of receipts by capture and by address.
import assert from "node:assert/strict";
import { canonicalJson, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Actor, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type CopyStated,
  isCopyStated,
  type Observation,
  receiptsAt,
  receiptsOf,
  recordReceipt,
  registerBytes,
  undeterminedRaised,
  weightOf,
} from "../../contract.ts";
import {
  attribution,
  type Captured,
  capture,
  createDocument,
  digest,
  direct,
  fetchOf,
  fromBrowser,
  id,
  inTx,
  receive,
  recordedBefore,
  refusedWith,
  unpackedFrom,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const AT = "2026-12-21T09:30:00.250Z" as Instant;
const SYSTEM = "@civicsmith/kernel-provenance";
const evidence = (kind: string, facts: Readonly<Record<string, string>> = {}) => canonicalJson({ kind, ...facts });

const archived = (address = "https://clerk.example.gov/minutes.pdf"): Observation => ({
  route: "archive",
  locator: { locator: "address", address },
  fetch: fetchOf(`https://web.archive.org/web/20240301/${address}`),
  archive: "web.archive.org",
  archivedAt: "2024-03-01T12:00:00Z" as Instant,
});
const knocked: Observation = {
  route: "doorbell",
  locator: { locator: "in_hand", custody: "left at the doorbell" },
  source: { source: "unnamed_sender", receipt: "KNK-7f3a" },
};

const INNER = "minutes/item-4.pdf";

// A capture cut from the container, in a transaction of its own; the refusal, if any, as it came.
function cut(w: World, container: Sha256Hex, inner: Sha256Hex) {
  return inTx(w.intakeStore, (tx) => {
    const made = createDocument(w, tx, []);
    value(registerBytes(w.provenance, tx, w.ctx.ann, inner, made.bundle, []));
    return recordReceipt(
      w.provenance,
      tx,
      w.ctx.ann,
      inner,
      made.bundle,
      "document",
      unpackedFrom(w, container, INNER),
    );
  });
}

export const Cases = casesObject({
  // canon:dxxr73 — The system builds the chain of hops and never accepts one from a caller
  // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
  // canon:pspvfz — Provenance
  "a direct capture the host alone supplied is one bound hop, fetched, its authority the host, at the real instant":
    async (s) => {
      const w = await world(s);
      const bytes = digest("minutes");
      const { document, receipt } = capture(w, bytes);
      assert.deepEqual(receipt, {
        capture: bytes,
        document,
        route: "direct",
        fetched: true,
        fetch: {
          retrievedFrom: "https://clerk.example.gov/minutes.pdf",
          onBehalfOf: "ann",
          directedBy: { directed: "none" },
          signedInAs: null,
        },
        source: null,
        hops: [
          {
            who: "clerk.example.gov",
            asserts: {
              sha256: bytes,
              locator: { locator: "address", address: "https://clerk.example.gov/minutes.pdf" },
              at: AT,
            },
            evidence: evidence("served_response"),
            binding: "bound",
          },
        ],
        at: AT,
        by: "ann",
        class: "interface",
        evidence: "document",
        authority: { status: "determined", issuer: "clerk.example.gov", by: SYSTEM, at: AT },
        addressCut: false,
        madeFrom: [],
      });
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.bo, bytes), [receipt]);
      assert.deepEqual(undeterminedRaised(w.provenance, null, 10), { raised: [], next: null });
    },

  // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
  // canon:mfgg9y — Authority follows the data, not the code that rendered it
  // canon:y0cd3w — An undetermined authority raises a task
  "a render another origin supplied is undetermined, naming each other origin, and raises a task in the same commit":
    async (s) => {
      const w = await world(s);
      const bytes = digest("rendered agenda");
      const { document, receipt } = capture(w, bytes, {
        route: "direct",
        locator: { locator: "address", address: "http://city.example.gov/agenda" },
        fetch: fetchOf("http://city.example.gov/agenda"),
        servedBy: "city.example.gov",
        hostAlone: false,
        otherOrigins: ["cdn.vendor.example", "api.vendor.example", "cdn.vendor.example"],
      });
      assert.deepEqual(receipt.authority, {
        status: "undetermined",
        otherOrigins: ["cdn.vendor.example", "api.vendor.example"],
        by: SYSTEM,
        at: AT,
      });
      assert.equal(receipt.hops[0]?.binding, "stated", "a response over plain HTTP is only stated");
      const { raised, next } = undeterminedRaised(w.provenance, null, 10);
      assert.deepEqual(raised, [{ position: next, capture: bytes, document, project: null, at: AT }]);
    },

  // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
  "a host said to supply alone while other origins are named is undetermined, naming them": async (s) => {
    const w = await world(s);
    const { receipt } = capture(w, digest("agenda"), {
      route: "direct",
      locator: { locator: "address", address: "https://city.example.gov/agenda" },
      fetch: fetchOf("https://city.example.gov/agenda"),
      servedBy: "city.example.gov",
      hostAlone: true,
      otherOrigins: ["api.vendor.example"],
    });
    assert.deepEqual(receipt.authority, {
      status: "undetermined",
      otherOrigins: ["api.vendor.example"],
      by: SYSTEM,
      at: AT,
    });
  },

  // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
  // canon:1ar7x7 — Provenance authority and content authority
  "a capture another server served is undetermined, naming that server, while the host is the issuer in any case":
    async (s) => {
      const w = await world(s);
      const viaCdn = capture(w, digest("via a cdn"), direct("https://clerk.example.gov/x", "edge.cdn.example.net"));
      assert.equal(viaCdn.receipt.hops[0]?.who, "edge.cdn.example.net", "who served the bytes is the hop's");
      assert.deepEqual(viaCdn.receipt.authority, {
        status: "undetermined",
        otherOrigins: ["edge.cdn.example.net"],
        by: SYSTEM,
        at: AT,
      });
      const named = capture(w, digest("named in capitals"), direct("https://Clerk.Example.gov/y", "CLERK.example.GOV"));
      assert.deepEqual(named.receipt.authority, {
        status: "determined",
        issuer: "clerk.example.gov",
        by: SYSTEM,
        at: AT,
      });
    },

  // canon:z4kz1j — Product packages are written in strict TypeScript
  "an observation with an empty address or name is refused, and nothing is written": async (s) => {
    const w = await world(s);
    const held = capture(w, digest("container"));
    const address = (text: string) => ({ locator: "address" as const, address: text });
    const x = "https://clerk.example.gov/x";
    const fetch = fetchOf(x);
    const inHand = { locator: "in_hand" as const, custody: "" };
    const blanks: readonly Observation[] = [
      {
        route: "direct",
        locator: address(" "),
        fetch,
        servedBy: "clerk.example.gov",
        hostAlone: true,
        otherOrigins: [],
      },
      direct(x, "clerk.example.gov", { retrievedFrom: " " }),
      direct(x, "clerk.example.gov", { onBehalfOf: " " as Actor }),
      direct(x, "clerk.example.gov", { directedBy: { directed: "act", kind: "sweep", act: id(" ") } }),
      {
        route: "direct",
        locator: address(x),
        fetch,
        servedBy: " ",
        hostAlone: true,
        otherOrigins: [],
      },
      {
        route: "direct",
        locator: address(x),
        fetch,
        servedBy: "clerk.example.gov",
        hostAlone: false,
        otherOrigins: [""],
      },
      { route: "archive", locator: address(x), fetch, archive: "", archivedAt: AT },
      {
        route: "imported",
        locator: address("https://partner.example.org/1"),
        fetch,
        publisher: "  ",
        publisherShown: false,
        edition: digest("e"),
      },
      { route: "upload", locator: address(""), source: { source: "stated", giver: "the clerk" } },
      { route: "upload", locator: inHand, source: { source: "stated", giver: " " } },
      { route: "doorbell", locator: inHand, source: { source: "unnamed_sender", receipt: "" } },
      unpackedFrom(w, digest("container"), " "),
    ];
    for (const observed of blanks) {
      refusedWith(
        receive(w, digest("container"), held.document, observed),
        "observation_malformed",
        JSON.stringify(observed),
      );
    }
    assert.equal(receiptsOf(w.provenance, w.ctx.ann, digest("container")).length, 1);
    assert.deepEqual(undeterminedRaised(w.provenance, null, 10).raised, []);
  },

  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  // canon:pspvfz — Provenance
  "a receipt is recorded only under the capture's home: bytes homed elsewhere, or not registered, are refused": async (
    s,
  ) => {
    const w = await world(s);
    const a = capture(w, digest("home a"));
    const b = capture(w, digest("home b"));
    refusedWith(receive(w, digest("home a"), b.document, direct()), "capture_unhomed");
    refusedWith(receive(w, digest("never registered"), b.document, direct()), "capture_unhomed");
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("home a")), [a.receipt]);
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("never registered")), []);
  },

  // canon:y0cd3w — An undetermined authority raises a task
  "a receipt and the task it raised are undone with the caller's transaction when that is refused afterwards": async (
    s,
  ) => {
    const w = await world(s);
    const refused = inTx(w.intakeStore, (tx) => {
      const made = createDocument(w, tx, []);
      value(registerBytes(w.provenance, tx, w.ctx.ann, digest("letter"), made.bundle, []));
      value(recordReceipt(w.provenance, tx, w.ctx.ann, digest("letter"), made.bundle, "document", uploaded()));
      return { ok: false as const, code: "owner_refused" };
    });
    refusedWith(refused, "owner_refused");
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("letter")), []);
    assert.deepEqual(undeterminedRaised(w.provenance, null, 10), { raised: [], next: null });
  },

  // canon:fc2wc8 — Trust through an intermediary is accepted when disclosed, with the grade adjusted
  // canon:yy9vs7 — An archive capture names the archive as who served the bytes, and reaches the publisher by a second hop
  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  "an archive capture is two hops, the archive's bound and the publisher's only stated, its authority undetermined":
    async (s) => {
      const w = await world(s);
      const bytes = digest("minutes, archived");
      const { receipt } = capture(w, bytes, archived());
      assert.equal(receipt.fetched, true);
      assert.deepEqual(
        receipt.hops.map((hop) => [hop.who, hop.binding, hop.asserts.at, hop.evidence]),
        [
          ["web.archive.org", "bound", AT, evidence("archive_response")],
          [
            "clerk.example.gov",
            "stated",
            "2024-03-01T12:00:00Z",
            evidence("archive_claim", { archive: "web.archive.org" }),
          ],
        ],
      );
      assert.deepEqual(receipt.authority, {
        status: "undetermined",
        otherOrigins: ["web.archive.org"],
        by: SYSTEM,
        at: AT,
      });
      assert.deepEqual(
        receipt.fetch,
        fetchOf("https://web.archive.org/web/20240301/https://clerk.example.gov/minutes.pdf"),
        "the replay fetched, beside the document's own address",
      );
      const plain = { ...archived(), fetch: fetchOf("http://web.archive.org/web/20240301/x") } as Observation;
      assert.deepEqual(
        capture(w, digest("replayed over plain HTTP"), plain).receipt.hops.map((hop) => hop.binding),
        ["stated", "stated"],
        "a replay over plain HTTP is only stated",
      );
    },

  // canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
  // canon:hpw9ba — The capturing member is never recorded as the source
  // canon:170x29 — An upload requires the member's statement of where the file came from
  // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
  "an upload and a pulled knock are received, never fetched: one stated hop by the giver, never by the member": async (
    s,
  ) => {
    const w = await world(s);
    const routes = [
      ["Dana Ortiz, city clerk", uploaded()],
      ["KNK-7f3a", knocked],
    ] as const;
    for (const [who, observed] of routes) {
      if (observed.route !== "upload" && observed.route !== "doorbell") assert.fail("a received route");
      const bytes = digest(`handed in by ${observed.route}`);
      const { receipt } = capture(w, bytes, observed, { ctx: w.ctx.bo });
      assert.equal(receipt.fetched, false);
      assert.equal(receipt.fetch, null);
      assert.deepEqual(receipt.source, observed.source);
      assert.equal(receipt.by, "bo", "the member is who captured it");
      assert.equal(receipt.at, AT, "the receipt proves the bytes existed then");
      assert.deepEqual(receipt.hops, [
        {
          who,
          asserts: { sha256: bytes, locator: observed.locator, at: null },
          evidence: evidence(observed.route),
          binding: "stated",
        },
      ]);
      assert.equal(receipt.authority.status, "undetermined");
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, bytes), [receipt]);
    }
  },

  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  // canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
  // canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
  "what a member's own browser fetched is received: two stated hops, the member's and the publisher's, and the means":
    async (s) => {
      const w = await world(s);
      const address = "https://portal.example.gov/minutes.pdf";
      const began = "2026-12-21T09:12:00.000Z" as Instant;
      const copy = { copy: "as_shown", takenAt: began, left: [{ what: "hidden", count: 2 }] } as const;
      const { source } = fromBrowser(address, { began, means: "browser_tool", copy });
      const beside = {
        ...source,
        account: "ann@portal",
        copy: { ...copy, title: "Ann's page", left: [{ ...copy.left[0], text: "Ann's words" }] },
      };
      const observed: Observation = { ...fromBrowser(address), source: beside };
      const bytes = digest("from a browser");
      const held = capture(w, bytes, observed);
      const { receipt } = held;
      assert.deepEqual(
        [receipt.route, receipt.fetched, receipt.fetch, receipt.source, receipt.by],
        ["own_browser", false, null, source, "ann"],
      );
      const asserts = { sha256: bytes, locator: { locator: "address", address }, at: began };
      assert.deepEqual(
        receipt.hops.map((hop) => [hop.who, hop.asserts, hop.binding]),
        [
          ["ann", asserts, "stated"],
          ["portal.example.gov", asserts, "stated"],
        ],
      );
      assert.equal(receipt.authority.status, "undetermined");
      assert.deepEqual(receiptsAt(w.provenance, w.ctx.bo, address, 0, 10).receipts, [receipt], "read back whole");
      const [chain] = value(weightOf(w.provenance, w.ctx.ann, bytes, [])).chainIntegrity;
      assert.deepEqual([chain?.fetched, chain?.signedInAs, chain?.stated], [false, "member", 2]);
      const cut = capture(w, digest("cut"), unpackedFrom(w, bytes, "a.pdf")).receipt;
      assert.deepEqual([cut.fetched, cut.source, cut.hops.length], [false, source, 3]);
      for (const ctx of [w.ctx.scheduler, w.ctx.operator, w.ctx.away]) {
        refusedWith(receive(w, bytes, held.document, observed, ctx), "observation_malformed", ctx.class);
      }
      refusedWith(receive(w, bytes, held.document, observed, w.ctx.assistant), "assistant_capture");
      const login = { ...observed, locator: { locator: "address", address: "https://ann:pw@portal.example.gov/" } };
      refusedWith(receive(w, bytes, held.document, login as Observation), "observation_malformed");
    },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
  "a member's own browser says that its connection was unprotected where it was and only there, and of its copy what could be":
    async (s) => {
      const w = await world(s);
      const bytes = digest("from a browser");
      const [http, https] = ["HTTP://old.example.gov/a.pdf", "https://old.example.gov/a.pdf"];
      const held = capture(w, bytes, fromBrowser(http, { unprotected: true }));
      assert.ok(held.receipt.source?.source === "own_browser" && held.receipt.source.unprotected);
      const recorded = (observed: Observation) => receive(w, bytes, held.document, observed);
      refusedWith(recorded(fromBrowser(http, { unprotected: false })), "observation_malformed");
      refusedWith(recorded(fromBrowser(https, { unprotected: true })), "observation_malformed");

      const takenAt = "2026-12-21T09:11:00Z" as Instant;
      const sound: readonly CopyStated[] = [
        { copy: "as_sent", takenAt, left: [] },
        { copy: "as_shown", takenAt, left: [] },
        {
          copy: "as_shown",
          takenAt,
          left: [
            { what: "scripts", count: 1 },
            { what: "media", count: 30 },
          ],
        },
      ];
      const unsound: readonly CopyStated[] = [
        { copy: "as_sent", takenAt, left: [{ what: "scripts", count: 1 }] },
        { copy: "as_shown", takenAt: "yesterday" as Instant, left: [] },
        ...[0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY].map(
          (count): CopyStated => ({ copy: "as_shown", takenAt, left: [{ what: "hidden", count }] }),
        ),
        {
          copy: "as_shown",
          takenAt,
          left: [
            { what: "hidden", count: 1 },
            { what: "hidden", count: 2 },
          ],
        },
      ];
      for (const copy of sound) {
        assert.equal(isCopyStated(copy), true, JSON.stringify(copy));
        assert.deepEqual(value(recorded(fromBrowser(https, { copy }))).source, fromBrowser(https, { copy }).source);
      }
      for (const copy of unsound) {
        assert.equal(isCopyStated(copy), false, JSON.stringify(copy));
        refusedWith(recorded(fromBrowser(https, { copy })), "observation_malformed", JSON.stringify(copy));
      }
      assert.equal(receiptsOf(w.provenance, w.ctx.ann, bytes).length, 1 + sound.length);
    },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a receipt recorded before either was asked says by its address whether it was unprotected, and that no copy was stated":
    async (s) => {
      const w = await world(s);
      for (const address of ["http://old.example.gov/a.zip", "https://new.example.gov/a.zip"]) {
        const [bytes, file, later] = ["zip", "file", "later file"].map((text) => digest(`${text} ${address}`));
        assert.ok(bytes !== undefined && file !== undefined && later !== undefined);
        const zip = capture(w, bytes, fromBrowser(address)).receipt;
        const cutFile = capture(w, file, unpackedFrom(w, bytes, "a.pdf")).receipt;
        await recordedBefore(w, zip, cutFile);
        assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, bytes), [zip]);
        assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, file), [cutFile]);
        assert.deepEqual(capture(w, later, unpackedFrom(w, bytes, "b.pdf")).receipt.source, zip.source);
      }
    },

  // canon:hpw9ba — The capturing member is never recorded as the source
  "a member's own handle, as the giver or as a knock's receipt, is refused, and nothing is written": async (s) => {
    const w = await world(s);
    const held = capture(w, digest("letter"));
    for (const handle of ["ann", " Ann ", "@ann", " @ ANN"]) {
      const knock = { ...knocked, source: { source: "unnamed_sender", receipt: handle } } as Observation;
      for (const observed of [uploaded(handle), knock]) {
        refusedWith(receive(w, digest("letter"), held.document, observed), "capturer_as_source", handle);
      }
    }
    assert.equal(receive(w, digest("letter"), held.document, uploaded("Ann Li, resident")).ok, true);
    assert.equal(receiptsOf(w.provenance, w.ctx.ann, digest("letter")).length, 2);
  },

  // canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
  // canon:qt2g4j — A recording of an event is primary evidence, and notes are a witness account
  "a record made in person is custody: the member, when, with what device, and the member's attestation": async (s) => {
    const w = await world(s);
    const bytes = digest("recording of the hearing");
    const { receipt } = capture(
      w,
      bytes,
      {
        route: "in_person",
        locator: { locator: "in_hand", custody: "recorded by the member" },
        madeAt: "2026-12-01T18:00:00Z" as Instant,
        deviceOrSetting: "a phone, from the public seats",
        attestation: "I recorded this myself and have not altered it.",
      },
      { evidence: "recording" },
    );
    assert.equal(receipt.evidence, "recording");
    assert.equal(receipt.fetched, false);
    assert.deepEqual([receipt.fetch, receipt.source], [null, null], "neither fetched nor received from anyone");
    assert.deepEqual(
      receipt.hops.map((hop) => [hop.who, hop.asserts.at, hop.evidence, hop.binding]),
      [
        [
          "ann",
          "2026-12-01T18:00:00Z",
          canonicalJson({
            kind: "member_attestation",
            device_or_setting: "a phone, from the public seats",
            attestation: "I recorded this myself and have not altered it.",
          }),
          "stated",
        ],
      ],
    );
  },

  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  "an imported edition names the publishing team as it names itself, and inherits only the fact of publication": async (
    s,
  ) => {
    const w = await world(s);
    const edition = digest("their edition");
    const { receipt } = capture(w, edition, {
      route: "imported",
      locator: { locator: "address", address: "https://partner.example.org/cases/1" },
      fetch: fetchOf("https://partner.example.org/cases/1"),
      publisher: "Partner Team",
      publisherShown: true,
      edition,
    });
    assert.equal(receipt.fetched, true);
    assert.deepEqual([receipt.fetch, receipt.source], [fetchOf("https://partner.example.org/cases/1"), null]);
    assert.deepEqual(
      receipt.hops.map((hop) => [hop.who, hop.binding, hop.evidence]),
      [["Partner Team", "stated", evidence("published_edition", { edition })]],
    );
    assert.equal(receipt.authority.status, "undetermined");
  },

  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  "a case given as files was not fetched, says where its publisher is only claimed, and is recorded by a member or the system":
    async (s) => {
      const w = await world(s);
      const [bytes, edition] = [digest("their appendix"), digest("their edition")];
      const address = "https://partner.example.org/cases/1";
      const given: Observation = {
        route: "imported",
        locator: { locator: "address", address },
        fetch: null,
        publisher: "Partner Team",
        publisherShown: false,
        edition,
      };
      const { document, receipt } = capture(w, bytes, given);
      assert.deepEqual([receipt.fetched, receipt.fetch, receipt.source], [false, null, null]);
      const asserts = { sha256: bytes, locator: { locator: "address", address }, at: null };
      assert.deepEqual(receipt.hops, [
        { who: "Partner Team", asserts, evidence: evidence("edition_claimed", { edition }), binding: "stated" },
      ]);
      assert.equal(receipt.authority.status, "undetermined");
      const byTheSystem = value(receive(w, bytes, document, given, w.ctx.scheduler));
      assert.deepEqual([byTheSystem.by, byTheSystem.fetch], ["scheduler", null], "it names no member");
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, bytes), [receipt, byTheSystem]);
      for (const ctx of [w.ctx.operator, w.ctx.away])
        refusedWith(receive(w, bytes, document, given, ctx), "observation_malformed", ctx.class);
    },

  // canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
  "a file cut from a fetched container is fetched, its chain the cut and then the container's; from an upload it is not":
    async (s) => {
      const w = await world(s);
      const fetchedZip = digest("fetched zip");
      const memberZip = digest("member zip");
      capture(w, fetchedZip, direct("https://clerk.example.gov/packet.zip"));
      capture(w, memberZip, uploaded());
      const a = value(cut(w, fetchedZip, digest("file of the fetched zip")));
      const b = value(cut(w, memberZip, digest("file of the member zip")));
      assert.equal(a.fetched, true);
      assert.equal(b.fetched, false);
      assert.deepEqual(
        a.hops.map((hop) => [hop.who, hop.binding, hop.asserts.locator]),
        [
          [SYSTEM, "bound", { locator: "address", address: "https://clerk.example.gov/packet.zip#minutes/item-4.pdf" }],
          ["clerk.example.gov", "bound", { locator: "address", address: "https://clerk.example.gov/packet.zip" }],
        ],
      );
      assert.equal(
        receiptsAt(w.provenance, w.ctx.ann, "https://clerk.example.gov/packet.zip", 0, 10).receipts.length,
        1,
        "a file is never a version of its container",
      );
    },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  // canon:hpw9ba — The capturing member is never recorded as the source
  "a file cut from a container keeps how the container was fetched, or who gave it": async (s) => {
    const w = await world(s);
    const signedIn = digest("zip behind a login");
    const given = digest("zip handed over");
    const outer = capture(
      w,
      signedIn,
      direct("https://clerk.example.gov/packet.zip", "clerk.example.gov", { signedInAs: "team" }),
    );
    capture(w, given, uploaded());
    const a = value(cut(w, signedIn, digest("file behind the login")));
    assert.equal(a.fetch?.signedInAs, "team");
    assert.deepEqual([a.fetch, a.source], [outer.receipt.fetch, null]);
    const b = value(cut(w, given, digest("file handed over")));
    assert.deepEqual([b.fetch, b.source], [null, { source: "stated", giver: "Dana Ortiz, city clerk" }]);
  },

  "a file cut from a container the register does not hold is refused, and nothing is written": async (s) => {
    const w = await world(s);
    refusedWith(cut(w, digest("never registered"), digest("inner")), "container_unregistered");
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("inner")), []);
  },

  // canon:dxxr73 — The system builds the chain of hops and never accepts one from a caller
  // canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
  "a file cut from a container registered with no receipt is refused, so neither its route nor its depth is lost":
    async (s) => {
      const w = await world(s);
      const levels = [digest("outermost")];
      capture(w, levels[0] as Sha256Hex);
      for (let k = 1; k <= 3; k++) {
        levels.push(digest(`nested ${k}`));
        value(cut(w, levels[k - 1] as Sha256Hex, levels[k] as Sha256Hex));
      }
      const unreceived = digest("registered, never received");
      value(
        inTx(w.intakeStore, (tx) =>
          registerBytes(w.provenance, tx, w.ctx.ann, unreceived, createDocument(w, tx, []).bundle, []),
        ),
      );
      refusedWith(cut(w, unreceived, digest("cut from it")), "container_unregistered");
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("cut from it")), []);
    },

  "a file is cut from at most as many nested containers as the archive depth allows, and no deeper": async (s) => {
    const w = await world(s);
    const levels = [digest("outermost")];
    capture(w, levels[0] as Sha256Hex);
    for (let k = 1; k <= 3; k++) {
      levels.push(digest(`nested ${k}`));
      const receipt = value(cut(w, levels[k - 1] as Sha256Hex, levels[k] as Sha256Hex));
      assert.equal(receipt.hops.length, k + 1, `${k} container(s) deep`);
      assert.equal(receipt.fetched, true);
    }
    refusedWith(cut(w, levels[3] as Sha256Hex, digest("past the bound")), "container_too_deep");
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, digest("past the bound")), []);
  },

  "a document the caller may not see, or that is not held, is refused": async (s) => {
    const w = await world(s);
    capture(w, digest("minutes"));
    const refused = receive(w, digest("minutes"), id("DOC-2026-9999"), direct());
    refusedWith(refused, "document_unknown");
    assert.equal(receiptsOf(w.provenance, w.ctx.ann, digest("minutes")).length, 1);
  },

  // canon:p832q6 — No transaction spans two scopes
  "a transaction open in another scope cannot be joined: passing one is a defect and throws": async (s) => {
    const w = await world(s);
    const held = capture(w, digest("minutes"));
    assert.throws(() =>
      transact(w.termsStore, attribution(), (tx) =>
        recordReceipt(w.provenance, tx, w.ctx.ann, digest("minutes"), held.document, "document", direct()),
      ),
    );
    assert.equal(receiptsOf(w.provenance, w.ctx.ann, digest("minutes")).length, 1);
  },

  // canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
  "a later fetch of uploaded bytes lands its own receipt beside the upload's, oldest first, nothing regraded": async (
    s,
  ) => {
    const w = await world(s);
    const bytes = digest("minutes");
    const first: Captured = capture(w, bytes, uploaded());
    w.clock.advance(1000);
    const later = value(receive(w, bytes, first.document, direct()));
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, bytes), [first.receipt, later]);
    assert.deepEqual(
      receiptsOf(w.provenance, w.ctx.ann, bytes).map((receipt) => [receipt.route, receipt.fetched]),
      [
        ["upload", false],
        ["direct", true],
      ],
    );
  },

  "the receipts read at an address come oldest first, page by page": async (s) => {
    const w = await world(s);
    const address = "https://clerk.example.gov/agenda";
    const versions = ["v1", "v2", "v3"].map((v) => digest(`agenda ${v}`));
    for (const version of versions) capture(w, version, direct(address));
    capture(w, digest("elsewhere"), direct("https://clerk.example.gov/other"));
    const first = receiptsAt(w.provenance, w.ctx.ann, address, 0, 2);
    assert.deepEqual(
      first.receipts.map((receipt) => receipt.capture),
      versions.slice(0, 2),
    );
    const second = receiptsAt(w.provenance, w.ctx.ann, address, first.next, 2);
    assert.deepEqual(
      second.receipts.map((receipt) => receipt.capture),
      versions.slice(2),
    );
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.ann, address, second.next, 2), {
      receipts: [],
      next: second.next,
    });
  },

  // canon:y0cd3w — An undetermined authority raises a task
  // canon:dcw5xt — An id carries no count and is never issued again
  "the queue of raised authorities is read in commit order from a position, and a refused capture raises none": async (
    s,
  ) => {
    const w = await world(s);
    const a = capture(w, digest("a"), uploaded());
    capture(w, digest("b"));
    const c = capture(w, digest("c"), archived());
    refusedWith(cut(w, digest("unheld zip"), digest("d")), "container_unregistered");
    const first = undeterminedRaised(w.provenance, null, 1);
    assert.deepEqual(
      first.raised.map((raised) => raised.document),
      [a.document],
    );
    const rest = undeterminedRaised(w.provenance, first.next, 10);
    assert.deepEqual(
      rest.raised.map((raised) => raised.document),
      [c.document],
    );
    assert.deepEqual(undeterminedRaised(w.provenance, rest.next, 10), { raised: [], next: rest.next });
    for (const position of [first.next, rest.next]) assert.ok(Number(position) > 1000, "no receipt's number");
  },
});
