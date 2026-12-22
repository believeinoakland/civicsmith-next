// How a fetch was made, as its receipt states it: the address actually fetched, the member it presented as, whether it
// was signed in, and the act that directed it, withheld from every caller who may not see that act.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  awaitingDetermination,
  type DirectingAct,
  type DirectingActKind,
  type FetchSeen,
  type Observation,
  receiptsAt,
  receiptsOf,
  recordReceipt,
  registerActReader,
  registerBytes,
} from "../../contract.ts";
import {
  ANNS,
  capture,
  createDocument,
  digest,
  direct,
  fetchOf,
  id,
  inTx,
  receive,
  refusedWith,
  value,
  world,
} from "./support.ts";

const PAGE = "https://clerk.example.gov/minutes.pdf";
const HOST = "clerk.example.gov";
const KINDS: readonly DirectingActKind[] = ["request", "sweep", "follow", "run"];
const WITHHELD = { directed: "standing_intent" };

const actOf = (kind: DirectingActKind): DirectingAct => ({ directed: "act", kind, act: id(`${kind}-1`) });

// A reader that lets through only a caller who sees Ann's project, as the owner of a hidden project's act would.
const forAnnsProject = (ctx: CallContext, _act: Id<string>): boolean =>
  ctx.sight.projects !== "all" && ctx.sight.projects.includes(ANNS);

const directions = (receipts: readonly { readonly fetch: FetchSeen | null }[]) =>
  receipts.map((receipt) => receipt.fetch?.directedBy);

export const Cases = casesObject({
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  // canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
  "a sweep's fetch states the member it presented as, the sweep and the actor that made it": async (s) => {
    const w = await world(s);
    value(registerActReader(w.provenance, "sweep", () => true));
    const { receipt } = capture(w, digest("minutes"), direct(PAGE, HOST, { directedBy: actOf("sweep") }), {
      ctx: w.ctx.scheduler,
    });
    assert.equal(receipt.by, "scheduler");
    assert.deepEqual(receipt.fetch, {
      retrievedFrom: PAGE,
      onBehalfOf: "ann",
      directedBy: { directed: "act", kind: "sweep", act: "sweep-1" },
      signedInAs: null,
    });
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.bo, digest("minutes")), [receipt]);
  },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "with no reader registered an act of any kind is withheld from every caller, its writer included": async (s) => {
    const w = await world(s);
    for (const kind of KINDS) {
      const bytes = digest(`by a ${kind}`);
      const { receipt } = capture(w, bytes, direct(PAGE, HOST, { directedBy: actOf(kind) }));
      assert.deepEqual(receipt.fetch, { ...fetchOf(PAGE), directedBy: WITHHELD }, "the member is still stated");
      for (const ctx of Object.values(w.ctx)) {
        assert.deepEqual(directions(receiptsOf(w.provenance, ctx, bytes)), [WITHHELD], kind);
      }
    }
  },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "the act is shown only to a caller its reader lets see it, by every read of receipts": async (s) => {
    const w = await world(s);
    const act = actOf("run");
    const bytes = digest("archived minutes");
    const archived: Observation = {
      route: "archive",
      locator: { locator: "address", address: PAGE },
      fetch: fetchOf(`https://web.archive.org/web/2024/${PAGE}`, { directedBy: act }),
      archive: "web.archive.org",
      archivedAt: "2024-03-01T12:00:00Z" as never,
    };
    capture(w, bytes, archived);
    value(registerActReader(w.provenance, "run", forAnnsProject));
    for (const [ctx, shown] of [
      [w.ctx.ann, act],
      [w.ctx.bo, WITHHELD],
    ] as const) {
      assert.deepEqual(directions(receiptsOf(w.provenance, ctx, bytes)), [shown]);
      assert.deepEqual(directions(receiptsAt(w.provenance, ctx, PAGE, 0, 10).receipts), [shown]);
      assert.deepEqual(directions(awaitingDetermination(w.provenance, ctx, 0, 10).receipts), [shown]);
    }
    assert.ok(!JSON.stringify(receiptsOf(w.provenance, w.ctx.bo, bytes)).includes("run"), "nor its kind or id");
  },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a file cut from a container keeps the act that directed the container's fetch, and keeps it withheld": async (s) => {
    const w = await world(s);
    value(registerActReader(w.provenance, "request", forAnnsProject));
    const zip = digest("packet");
    const file = digest("a file of the packet");
    capture(w, zip, direct("https://clerk.example.gov/packet.zip", HOST, { directedBy: actOf("request") }));
    const cut = value(
      inTx(w.intakeStore, (tx) => {
        const made = createDocument(w, tx, [], w.ctx.bo);
        value(registerBytes(w.provenance, tx, w.ctx.bo, file, made.bundle, []));
        return recordReceipt(w.provenance, tx, w.ctx.bo, file, made.bundle, "document", {
          route: "unpacked",
          container: zip,
          innerPath: "a.pdf",
        });
      }),
    );
    assert.deepEqual(cut.fetch?.directedBy, WITHHELD, "answered to Bo, who cut it, as Bo may see it");
    assert.deepEqual(directions(receiptsOf(w.provenance, w.ctx.ann, file)), [actOf("request")]);
  },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a kind has one reader, which answers for that kind alone, and only true shows the act": async (s) => {
    const w = await world(s);
    value(registerActReader(w.provenance, "sweep", () => true));
    refusedWith(
      registerActReader(w.provenance, "sweep", () => true),
      "act_reader_registered",
    );
    value(registerActReader(w.provenance, "follow", (async () => true) as never));
    const shown = KINDS.map(
      (kind) =>
        capture(w, digest(`by a ${kind}`), direct(PAGE, HOST, { directedBy: actOf(kind) })).receipt.fetch?.directedBy,
    );
    assert.deepEqual(shown, [WITHHELD, actOf("sweep"), WITHHELD, WITHHELD]);
  },

  // canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
  "the address fetched is kept beside the document's, and the document's versions are read at its own": async (s) => {
    const w = await world(s);
    const document = "https://drive.example.com/file/1";
    const exported = "https://drive.example.com/export/1?format=pdf";
    const { receipt } = capture(
      w,
      digest("export"),
      direct(document, "drive.example.com", { retrievedFrom: exported }),
    );
    assert.equal(receipt.fetch?.retrievedFrom, exported);
    assert.deepEqual(receipt.hops[0]?.asserts.locator, { locator: "address", address: document });
    assert.equal(receipt.authority.status, "determined", "fetched from the document's own host");
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.ann, document, 0, 10).receipts, [receipt]);
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.ann, exported, 0, 10).receipts, []);
  },

  // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
  "bytes fetched from another host than the document's are that host's: undetermined, and bound as it served them":
    async (s) => {
      const w = await world(s);
      const { receipt } = capture(
        w,
        digest("redirected"),
        direct(PAGE, HOST, { retrievedFrom: "http://files.vendor.example/minutes.pdf" }),
      );
      assert.ok(receipt.authority.status === "undetermined");
      assert.deepEqual(receipt.authority.otherOrigins, ["files.vendor.example"]);
      assert.equal(receipt.hops[0]?.binding, "stated", "served over plain HTTP");
    },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "a receipt states whose account a fetch was signed in under, and keeps nothing else of the sign-in": async (s) => {
    const w = await world(s);
    for (const signedInAs of ["member", "team"] as const) {
      const observed = direct(PAGE, HOST, { signedInAs, account: "ann@portal", password: "hunter2" } as never);
      const { receipt } = capture(w, digest(`signed in as the ${signedInAs}`), observed);
      assert.deepEqual(receipt.fetch, { ...fetchOf(PAGE), signedInAs });
    }
    assert.ok(!JSON.stringify(receiptsAt(w.provenance, w.ctx.ann, PAGE, 0, 10)).includes("portal"));
  },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "an address that carries a user name or a password is refused, wherever it is given": async (s) => {
    const w = await world(s);
    const held = capture(w, digest("minutes"));
    for (const address of [
      "https://ann:hunter2@clerk.example.gov/x",
      "http://ann@clerk.example.gov/x",
      "https:/\\ann:hunter2@clerk.example.gov/x",
      "ftp://ann:hunter2@clerk.example.gov/x",
    ]) {
      for (const observed of [direct(address), direct(PAGE, HOST, { retrievedFrom: address })]) {
        refusedWith(receive(w, digest("minutes"), held.document, observed), "observation_malformed", address);
      }
    }
    assert.equal(receiptsOf(w.provenance, w.ctx.ann, digest("minutes")).length, 1);
    const replay = "https://archive.example/web/https://ann@clerk.example.gov/x";
    const kept = receive(w, digest("minutes"), held.document, direct(PAGE, HOST, { retrievedFrom: replay }));
    assert.equal(kept.ok, true, "an at sign in a path is no login of the address");
  },

  // canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "a fetch with neither a member nor an act behind it, or signed in as a member it does not name, is refused": async (
    s,
  ) => {
    const w = await world(s);
    const held = capture(w, digest("minutes"));
    const nobody = { onBehalfOf: null };
    const followed = { ...nobody, directedBy: actOf("follow") };
    for (const facts of [nobody, { ...followed, signedInAs: "member" as const }]) {
      refusedWith(
        receive(w, digest("minutes"), held.document, direct(PAGE, HOST, facts)),
        "observation_malformed",
        JSON.stringify(facts),
      );
    }
    const watched = value(receive(w, digest("minutes"), held.document, direct(PAGE, HOST, followed)));
    assert.equal(watched.fetch?.onBehalfOf, null, "an act with no member behind it states none");
  },
});
