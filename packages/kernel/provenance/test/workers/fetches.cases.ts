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
  unpackedFrom,
  uploaded,
  value,
  world,
} from "./support.ts";

const PAGE = "https://clerk.example.gov/minutes.pdf";
const HOST = "clerk.example.gov";
const KINDS: readonly DirectingActKind[] = ["request", "sweep", "follow", "run", "import", "register"];
const WITHHELD = { directed: "withheld", under: null };
const UNDER_INTENT = { directed: "withheld", under: "standing_intent" };
const withheld = (kind: DirectingActKind) => (kind === "sweep" ? UNDER_INTENT : WITHHELD);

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
  // canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
  "with no reader registered an act of any kind is withheld from every caller, only a sweep's being said to be standing intent":
    async (s) => {
      const w = await world(s);
      for (const kind of KINDS) {
        const bytes = digest(`by a ${kind}`);
        const { receipt } = capture(w, bytes, direct(PAGE, HOST, { directedBy: actOf(kind) }));
        assert.deepEqual(receipt.fetch, { ...fetchOf(PAGE), directedBy: withheld(kind) }, "the member is still stated");
        for (const ctx of Object.values(w.ctx)) {
          assert.deepEqual(directions(receiptsOf(w.provenance, ctx, bytes)), [withheld(kind)], kind);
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
        const cutFile = unpackedFrom(w, zip, "a.pdf");
        return recordReceipt(w.provenance, tx, w.ctx.bo, file, made.bundle, "document", cutFile);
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
    assert.deepEqual(shown, [WITHHELD, actOf("sweep"), WITHHELD, WITHHELD, WITHHELD, WITHHELD]);
  },

  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "an address a run made from one it found says from which and what was changed, to whoever may see the run": async (
    s,
  ) => {
    const w = await world(s);
    value(registerActReader(w.provenance, "run", forAnnsProject));
    const varied = {
      from: "https://clerk.example.gov/budget2025.pdf",
      changed: [{ was: "2025", now: "2024" }],
    };
    const made = direct("https://clerk.example.gov/budget2024.pdf", HOST, {
      directedBy: { directed: "act", kind: "run", act: id("run-1"), varied },
    });
    const { document } = capture(w, digest("budget"), made);
    assert.deepEqual(directions(receiptsOf(w.provenance, w.ctx.ann, digest("budget"))), [{ ...actOf("run"), varied }]);
    assert.deepEqual(directions(receiptsOf(w.provenance, w.ctx.bo, digest("budget"))), [WITHHELD]);
    for (const directedBy of [
      { ...actOf("sweep"), varied },
      { ...actOf("run"), varied: { ...varied, changed: [] } },
      { ...actOf("run"), varied: { ...varied, changed: [{ was: "2025", now: "2025" }] } },
    ])
      refusedWith(
        receive(w, digest("budget"), document, direct(PAGE, HOST, { directedBy: directedBy as never })),
        "observation_malformed",
      );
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
    const login = [
      "https://ann:hunter2@clerk.example.gov/x",
      "http://ann@clerk.example.gov/x",
      "https:/\\ann:hunter2@clerk.example.gov/x",
      "ftp://ann:hunter2@clerk.example.gov/x",
      "ftp:/ann:hunter2@clerk.example.gov/x",
      "https:ann:hunter2@clerk.example.gov/x",
      "//ann:hunter2@clerk.example.gov/x",
      "ann:hunter2@clerk.example.gov/x",
      " ann:hunter2@clerk.example.gov/x",
      "ht\ttps://ann:hunter2@clerk.example.gov/x",
      "https://archive.example/web/https://ann:hunter2@clerk.example.gov/x",
      "https://archive.example/web/https:/ann@clerk.example.gov/x",
      "https://archive.example/get?url=https%3A%2F%2Fann%3Ahunter2%40clerk.example.gov%2Fx",
      "https://archive.example/get?url=https%253a%252f%252fann%253ahunter2%2540clerk.example.gov",
      "https://archive.example/get?url=https%3A%2F%2Fann%3Ahunt%252Fer2%40clerk.example.gov%2Fx",
    ];
    const refused = (observed: Observation) =>
      refusedWith(
        receive(w, digest("minutes"), held.document, observed),
        "observation_malformed",
        JSON.stringify(observed),
      );
    for (const address of login) {
      const other = { ...direct(PAGE), otherOrigins: ["cdn.example", address] } as Observation;
      const archived: Observation = {
        route: "archive",
        locator: { locator: "address", address: PAGE },
        fetch: fetchOf(PAGE),
        archive: address,
        archivedAt: "2024-03-01T12:00:00Z" as never,
      };
      const handed: Observation = {
        route: "upload",
        locator: { locator: "address", address },
        source: { source: "stated", giver: "the clerk" },
      };
      for (const observed of [
        direct(address, HOST, { retrievedFrom: PAGE }),
        direct(PAGE, HOST, { retrievedFrom: address }),
        direct(PAGE, address),
        other,
        archived,
        handed,
      ]) {
        refused(observed);
      }
    }
    assert.equal(receiptsOf(w.provenance, w.ctx.ann, digest("minutes")).length, 1);
    for (const address of [
      "https://news.example/@clerk/minutes",
      "https://news.example/find?by=clerk@example.gov",
      "https://news.example/go?to=https://clerk.example.gov/x&mail=clerk@example.gov",
      "https://news.example/go?to=https%3A%2F%2Fnews.example%2F%40clerk",
      "https://archive.example/web/https://news.example/@clerk",
    ]) {
      const kept = value(receive(w, digest("minutes"), held.document, direct(PAGE, HOST, { retrievedFrom: address })));
      assert.equal(kept.fetch?.retrievedFrom, address, "an at sign after the host is no login");
    }
  },

  // canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
  // canon:svqks2 — Content authority is determined or undetermined, with a dated basis
  "a backslash ends an address's host, so the name after it is never taken for the issuer": async (s) => {
    const w = await world(s);
    const { receipt } = capture(w, digest("minutes"), direct("https://evil.example\\@clerk.example.gov/x", HOST));
    assert.ok(receipt.authority.status === "undetermined");
    assert.deepEqual(receipt.authority.otherOrigins, [HOST], "another server than the address's host");
  },

  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  // canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
  "a fetch is made for a member always: none, a package or a caller that is no member is refused": async (s) => {
    const w = await world(s);
    const held = capture(w, digest("minutes"));
    const { ann, scheduler, operator } = w.ctx;
    for (const kind of KINDS) {
      const directedBy = actOf(kind);
      for (const [ctx, onBehalfOf] of [
        [ann, null],
        [scheduler, null],
        [ann, "@civicsmith/kernel-provenance"],
        [scheduler, "scheduler"],
        [operator, "operator"],
      ] as const) {
        refusedWith(
          receive(
            w,
            digest("minutes"),
            held.document,
            direct(PAGE, HOST, { onBehalfOf: onBehalfOf as never, directedBy }),
            ctx,
          ),
          "observation_malformed",
          `${kind}: ${ctx.caller} for ${onBehalfOf}`,
        );
      }
      const watched = receive(w, digest("minutes"), held.document, direct(PAGE, HOST, { directedBy }), scheduler);
      assert.equal(value(watched).fetch?.onBehalfOf, "ann");
    }
  },

  // canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
  "a fetch no act directed is the calling member's own, and is refused for anyone else": async (s) => {
    const w = await world(s);
    const held = capture(w, digest("minutes"));
    const { ann, bo, scheduler, operator } = w.ctx;
    for (const [ctx, onBehalfOf] of [
      [ann, "bo"],
      [bo, "ann"],
      [scheduler, "ann"],
      [operator, "ann"],
      [ann, null],
    ] as const) {
      refusedWith(
        receive(w, digest("minutes"), held.document, direct(PAGE, HOST, { onBehalfOf: onBehalfOf as never }), ctx),
        "observation_malformed",
        `${ctx.caller} for ${onBehalfOf}`,
      );
    }
    assert.equal(receiptsOf(w.provenance, ann, digest("minutes")).length, 1);
  },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  "a fetch signed in is the member's own act or a run's that the system records: no one else's, and none a sweep, a follow, an import or a register directed":
    async (s) => {
      const w = await world(s);
      const held = capture(w, digest("minutes"));
      const { ann, bo, scheduler, operator } = w.ctx;
      for (const signedInAs of ["member", "team"] as const) {
        const record = (ctx: CallContext, directedBy: DirectingAct) =>
          receive(w, digest("minutes"), held.document, direct(PAGE, HOST, { signedInAs, directedBy }), ctx);
        for (const kind of KINDS) {
          for (const ctx of kind === "run" ? [operator, bo] : [scheduler, operator, bo]) {
            refusedWith(record(ctx, actOf(kind)), "observation_malformed", `${kind}: ${ctx.caller}`);
          }
        }
        for (const kind of ["sweep", "follow", "import", "register"] as const) {
          refusedWith(record(ann, actOf(kind)), "observation_malformed", kind);
        }
        for (const kind of ["request", "run"] as const) {
          assert.equal(value(record(ann, actOf(kind))).fetch?.signedInAs, signedInAs, "retried by the member");
        }
        const byRun = value(record(scheduler, actOf("run")));
        assert.deepEqual(
          [byRun.by, byRun.fetch],
          ["scheduler", { ...fetchOf(PAGE), signedInAs, directedBy: WITHHELD }],
        );
        const told = JSON.stringify(receiptsOf(w.provenance, bo, digest("minutes")));
        assert.ok(!told.includes("run-1") && !told.includes("standing"), "neither which run, nor what is untrue of it");
        refusedWith(record(w.ctx.assistant, actOf("run")), "assistant_capture");
        const unnamed = direct(PAGE, HOST, { signedInAs, directedBy: actOf("run"), onBehalfOf: "scheduler" as never });
        refusedWith(receive(w, digest("minutes"), held.document, unnamed, scheduler), "observation_malformed");
      }
    },

  // canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "the assistant's class records no receipt, by any route, so no receipt names a run's credential": async (s) => {
    const w = await world(s);
    const held = capture(w, digest("minutes"));
    const byRun = direct(PAGE, HOST, { directedBy: actOf("run") });
    const cutFile = unpackedFrom(w, digest("minutes"), "a.pdf");
    for (const observed of [byRun, direct(), uploaded("ann"), uploaded(), cutFile]) {
      refusedWith(
        receive(w, digest("minutes"), held.document, observed, w.ctx.assistant),
        "assistant_capture",
        observed.route,
      );
    }
    const performed = value(receive(w, digest("minutes"), held.document, byRun, w.ctx.scheduler));
    assert.deepEqual(
      [performed.by, performed.class, performed.fetch?.directedBy],
      ["scheduler", "scheduler", WITHHELD],
    );
  },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a reader is asked about each act by its own id, and each act on a page is shown or withheld alone": async (s) => {
    const w = await world(s);
    const sweep = (act: string): DirectingAct => ({ directed: "act", kind: "sweep", act: id(act) });
    const asked: string[] = [];
    value(
      registerActReader(w.provenance, "sweep", (_ctx, act) => {
        asked.push(act);
        return act === "sweep-open";
      }),
    );
    for (const act of ["sweep-hidden", "sweep-open", "sweep-hidden"]) {
      capture(w, digest(`${act} ${asked.length}`), direct(PAGE, HOST, { directedBy: sweep(act) }));
    }
    assert.deepEqual(asked.splice(0), ["sweep-hidden", "sweep-open", "sweep-hidden"]);
    assert.deepEqual(directions(receiptsAt(w.provenance, w.ctx.bo, PAGE, 0, 10).receipts), [
      UNDER_INTENT,
      sweep("sweep-open"),
      UNDER_INTENT,
    ]);
    assert.deepEqual([...new Set(asked)].sort(), ["sweep-hidden", "sweep-open"]);
  },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a reader that throws withholds its act and nothing else: the receipt is recorded, and every receipt is read": async (
    s,
  ) => {
    const w = await world(s);
    value(
      registerActReader(w.provenance, "sweep", (_ctx, act) => {
        throw new Error(`${act} of PRJ-hidden unreadable`);
      }),
    );
    value(registerActReader(w.provenance, "request", () => true));
    const held = capture(w, digest("minutes"), direct(PAGE, HOST, { directedBy: actOf("sweep") }));
    assert.deepEqual(held.receipt.fetch, { ...fetchOf(PAGE), directedBy: UNDER_INTENT });
    value(receive(w, digest("minutes"), held.document, direct(PAGE, HOST, { directedBy: actOf("request") })));
    const shown = [UNDER_INTENT, actOf("request")];
    assert.deepEqual(directions(receiptsOf(w.provenance, w.ctx.bo, digest("minutes"))), shown);
    assert.deepEqual(directions(receiptsAt(w.provenance, w.ctx.bo, PAGE, 0, 10).receipts), shown);
  },
});
