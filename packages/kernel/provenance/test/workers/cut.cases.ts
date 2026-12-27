// An address cut back in receipts: every place in them that kept the longer one, in the arrivals named and in the files
// cut from them, in the reasons of the redacted copies given and in the determinations of these; every other receipt as it was; and what is refused.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { askHold, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  authoritiesRecorded,
  beginsWithAddress,
  cutReceiptAddress,
  type DetermineAuthorityArgs,
  determineAuthority,
  isCutBack,
  type Observation,
  type Receipt,
  receiptsAt,
  receiptsOf,
  registerActReader,
} from "../../contract.ts";
import {
  ANNS,
  actor,
  capture,
  damaged,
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

const PAID = "https://paid.example.org/people/results?name=jane+doe";
const KEPT = "https://paid.example.org/people/results";
const ROOT = "https://paid.example.org/";
const signedIn = direct(PAID, "paid.example.org", { signedInAs: "member" });

const cutting = (w: World, receipts: readonly Receipt[], kept = KEPT, ctx: CallContext = w.ctx.ann) =>
  askHold(w.intakeStore, { form: "whole" }, (hold) =>
    inTx(w.intakeStore, (tx) => cutReceiptAddress(w.provenance, tx, ctx, { arrivals: receipts, kept, hold })),
  );
const reading = (w: World, bytes: Receipt["capture"]) => receiptsOf(w.provenance, w.ctx.ann, bytes);
const holdsWords = (receipts: readonly Receipt[]): boolean => JSON.stringify(receipts).includes("jane");
const rowsHeld = (w: World): string =>
  JSON.stringify(
    [
      ...w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%provenance%'"),
    ].map(({ name }) => [...w.state.storage.sql.exec(`SELECT * FROM "${String(name)}"`)]),
  );

export const Cases = casesObject({
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "the address a run made a longer one from goes with it, and the run stays said": async (s) => {
    const w = await world(s);
    value(registerActReader(w.provenance, "run", () => true));
    const act = { directed: "act", kind: "run", act: id("run-1") } as const;
    const varied = { from: `${PAID}&page=1`, changed: [{ was: "1", now: "2" }] };
    const fetched = direct(`${PAID}&page=2`, "paid.example.org", { directedBy: { ...act, varied } });
    const { receipt } = capture(w, digest("page two"), fetched);
    value(await cutting(w, [receipt]));
    const [cut] = reading(w, receipt.capture);
    assert.deepEqual(cut?.fetch?.directedBy, act);
    assert.equal(rowsHeld(w).includes("jane"), false);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a receipt that keeps its own address loses the one a run made that from, and a page's part never states it": async (
    s,
  ) => {
    const w = await world(s);
    value(registerActReader(w.provenance, "run", () => true));
    const act = { directed: "act", kind: "run", act: id("run-1") } as const;
    const varied = { from: PAID, changed: [{ was: "1", now: "2" }] };
    const next = "https://paid.example.org/people/2";
    const made = capture(w, digest("next"), direct(next, "paid.example.org", { directedBy: { ...act, varied } }));
    const part = capture(w, digest("image"), {
      route: "with_page",
      page: made.receipt.capture,
      pageDocument: made.document,
      pageArrival: { by: w.ctx.ann.caller, at: made.receipt.at },
      locator: { locator: "address", address: `${next}/image.png` },
      retrievedFrom: `${next}/image.png`,
      servedBy: "paid.example.org",
      servedAt: "2026-12-21T09:00:00Z" as Instant,
      archivedAt: null,
    });
    assert.deepEqual(part.receipt.fetch?.directedBy, act);
    value(await cutting(w, [made.receipt], next));
    assert.deepEqual(receiptsAt(w.provenance, w.ctx.ann, next, 0, 10).receipts, [
      { ...made.receipt, fetch: { ...made.receipt.fetch, directedBy: act } },
    ]);
    assert.equal(rowsHeld(w).includes("jane"), false);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "the shorter address stands wherever a receipt stated the longer, by each route, and all else it said stays": async (
    s,
  ) => {
    const w = await world(s);
    const led = "https://paid.example.org/session/jane-doe/1";
    const page = capture(w, digest("page"), direct("https://paid.example.org/people", "paid.example.org"));
    const observed: Readonly<Record<string, Observation>> = {
      direct: { ...signedIn, fetch: fetchOf(led, { signedInAs: "member" }) } as Observation,
      archive: {
        route: "archive",
        locator: { locator: "address", address: PAID },
        fetch: fetchOf(`https://web.archive.org/web/20200102030405id_/${PAID}`),
        archive: "web.archive.org",
        archivedAt: "2020-01-02T03:04:05Z" as Instant,
      },
      own_browser: fromBrowser(PAID),
      upload: {
        route: "upload",
        locator: { locator: "address", address: PAID },
        source: { source: "stated", giver: "Dana Ortiz" },
      },
      doorbell: {
        route: "doorbell",
        locator: { locator: "address", address: PAID },
        source: { source: "unnamed_sender", receipt: "KNOCK-77" },
      },
      imported: {
        route: "imported",
        locator: { locator: "address", address: PAID },
        fetch: fetchOf(PAID),
        publisher: "Partner Team",
        publisherShown: true,
        edition: digest("edition"),
      },
      with_page: {
        route: "with_page",
        page: page.receipt.capture,
        pageDocument: page.document,
        pageArrival: { by: w.ctx.ann.caller, at: page.receipt.at },
        locator: { locator: "address", address: PAID },
        retrievedFrom: led,
        servedBy: "paid.example.org",
        servedAt: "2026-12-21T09:00:00Z" as Instant,
        archivedAt: null,
      },
    };
    for (const [route, one] of Object.entries(observed)) {
      const { receipt } = capture(w, digest(route), one);
      assert.equal(receipt.addressCut, false);
      value(await cutting(w, [receipt]));
      assert.deepEqual(
        reading(w, receipt.capture),
        [
          {
            ...receipt,
            fetch: receipt.fetch === null ? null : { ...receipt.fetch, retrievedFrom: KEPT },
            hops: receipt.hops.map((hop) => ({
              ...hop,
              asserts: { ...hop.asserts, locator: { locator: "address", address: KEPT } },
            })),
            addressCut: true,
          },
        ],
        route,
      );
    }
    assert.ok(!rowsHeld(w).includes("jane"));
    assert.deepEqual(reading(w, page.receipt.capture), [page.receipt], "a part's address is never its page's");
    for (const address of [PAID, KEPT]) {
      assert.deepEqual(receiptsAt(w.provenance, w.ctx.ann, address, 0, 10).receipts, [], "a version of no address");
    }
    const kept = tombstones(w.provenanceStore, 0, 100).tombstones;
    assert.deepEqual(
      kept.map((one) => [one.table, one.key, one.ground.ground, one.by]),
      [2, 3, 4, 5, 6, 7, 8].map((seq) => ["receipts", { seq }, "confidential", "ann"]),
    );
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a file cut from the arrival loses the address too, at any depth, its inner path kept, and may be cut by itself":
    async (s) => {
      const w = await world(s);
      const zip = capture(w, digest("zip"), signedIn);
      const inner = capture(w, digest("inner"), unpackedFrom(w, digest("zip"), "in/ner.zip"));
      const letter = capture(w, digest("letter"), unpackedFrom(w, digest("inner"), "letter.pdf"));
      // The same file as a release that did not list a file's containers wrote it.
      const [row] = [
        ...w.state.storage.sql.exec(
          `SELECT * FROM "${String([...w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%provenance%receipts'")][0]?.name)}" WHERE seq = 3`,
        ),
      ];
      const { write_order: _, ...early } = row as Record<string, string | number | null>;
      damaged(w, "receipts", {
        ...early,
        seq: 1000,
        capture: digest("early"),
        hops: JSON.stringify(letter.receipt.hops),
        cut_from: null,
        container_receipt: null,
        made_from: null,
      });
      value(await cutting(w, [zip.receipt]));
      const [cut] = reading(w, digest("letter"));
      assert.deepEqual(
        cut?.hops.map(({ asserts }) => asserts.locator),
        [`${KEPT}#in/ner.zip#letter.pdf`, `${KEPT}#in/ner.zip`, KEPT].map((address) => ({
          locator: "address",
          address,
        })),
      );
      assert.equal(cut?.addressCut, true);
      for (const { receipt } of [zip, inner, letter]) assert.equal(reading(w, receipt.capture).length, 1);
      assert.ok(!rowsHeld(w).includes("jane"));
      assert.equal(reading(w, digest("early"))[0]?.addressCut, true);

      // One cut from the container afterwards is at no address either.
      const late = capture(w, digest("late"), unpackedFrom(w, digest("zip"), "late.pdf")).receipt;
      assert.equal(late.addressCut, true);
      assert.deepEqual(reading(w, digest("late")), [late]);
      assert.deepEqual(receiptsAt(w.provenance, w.ctx.ann, `${KEPT}#late.pdf`, 0, 10).receipts, []);

      // Given beside its container, or alone when that is gone, a file is cut as its container is.
      const other = capture(w, digest("other zip"), signedIn);
      const memo = capture(w, digest("memo"), unpackedFrom(w, digest("other zip"), "memo.pdf"));
      value(await cutting(w, [memo.receipt]));
      assert.ok(holdsWords(reading(w, digest("other zip"))) && !holdsWords(reading(w, digest("memo"))));
      value(await cutting(w, [other.receipt, memo.receipt]));
      assert.deepEqual(reading(w, digest("memo"))[0]?.hops[0]?.asserts.locator, {
        locator: "address",
        address: `${KEPT}#memo.pdf`,
      });

      // One cut by itself follows its container further back, and is never lengthened to what its container keeps.
      const at = (text: string) => reading(w, digest(text))[0]?.hops[0]?.asserts.locator;
      value(await cutting(w, [other.receipt], ROOT));
      assert.deepEqual(at("memo"), { locator: "address", address: `${ROOT}#memo.pdf` });
      const last = capture(w, digest("last zip"), signedIn);
      const note = capture(w, digest("note"), unpackedFrom(w, digest("last zip"), "note.pdf"));
      value(await cutting(w, [note.receipt], ROOT));
      value(await cutting(w, [last.receipt]));
      assert.deepEqual(
        [at("last zip"), at("note")],
        [
          { locator: "address", address: KEPT },
          { locator: "address", address: `${ROOT}#note.pdf` },
        ],
      );
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a file cut from one upload keeps its address when another upload of the same archive, alike in all but its instant, is cut":
    async (s) => {
      const w = await world(s);
      const upload: Observation = {
        route: "upload",
        locator: { locator: "address", address: PAID },
        source: { source: "stated", giver: "Dana Ortiz" },
      };
      const first = capture(w, digest("zip"), upload);
      const letter = capture(w, digest("letter"), unpackedFrom(w, digest("zip"), "letter.pdf"));
      w.clock.advance(1000);
      const second = value(receive(w, digest("zip"), first.document, upload));
      value(await cutting(w, [second]));
      assert.deepEqual(reading(w, digest("letter")), [letter.receipt]);
      assert.deepEqual(reading(w, digest("zip"))[0], first.receipt);
      value(await cutting(w, [first.receipt]));
      assert.ok(!rowsHeld(w).includes("jane"));
    },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "that a member's browser fetched it over http stays said, whatever scheme the shorter address has, and of files cut from it":
    async (s) => {
      const w = await world(s);
      const open = PAID.replace("https:", "http:");
      for (const kept of [KEPT, KEPT.replace("https:", "http:"), KEPT.replace("https://", "")]) {
        for (const isEarlier of [false, true]) {
          const [bytes, file] = [digest(`page ${kept} ${isEarlier}`), digest(`file ${kept} ${isEarlier}`)];
          const { receipt } = capture(w, bytes, fromBrowser(open));
          const cutFile = capture(w, file, unpackedFrom(w, bytes, "a.pdf"));
          if (isEarlier) await recordedBefore(w, receipt, cutFile.receipt);
          value(await cutting(w, [receipt], kept));
          const read = [...reading(w, bytes), ...reading(w, file)];
          assert.ok(!holdsWords(read), "cut in both");
          assert.deepEqual(
            read.map(({ source }) => source),
            [receipt.source, receipt.source],
            `${kept} ${isEarlier ? "recorded before it was asked" : ""}`,
          );
        }
      }
      const secure = capture(w, digest("secure"), fromBrowser(PAID)).receipt;
      await recordedBefore(w, secure);
      value(await cutting(w, [secure], KEPT.replace("https:", "http:")));
      assert.deepEqual(reading(w, secure.capture)[0]?.source, secure.source, "nor is it said of one over https");
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a removal's reason, and a giver, that is the address and nothing more is cut with it; more words stay, and so does a copy not given":
    async (s) => {
      const w = await world(s);
      const upload = (giver: string): Observation => ({
        route: "upload",
        locator: { locator: "address", address: PAID },
        source: { source: "stated", giver },
      });
      const original = capture(w, digest("result"), upload(` ${PAID}`));
      const sentence = `Found at ${PAID}, on my account.`;
      const other = capture(w, digest("another"), upload(sentence));
      const spelled = [
        PAID,
        "PAID.example.org/people/results?name=jane+doe#top",
        `${KEPT}?name=jane doe`,
        `${KEPT}/?name=%6Aane%20doe&`,
        "http://paid.example.org/people/re%73ults?name=jane+doe/",
      ];
      const more = [
        sentence,
        `${PAID}#top shows the home of a minor`,
        PAID.replace("//", "//see my note@"),
        `${PAID}&page=2`,
      ];
      const copyOf = (text: string) =>
        capture(w, digest(text), {
          route: "redacted",
          original: original.receipt.capture,
          originalDocument: original.document,
          made: "here",
          madeBy: w.ctx.ann.caller,
          madeAt: "2026-12-21T09:00:00Z" as Instant,
          removed: [...spelled, ...more].map((reason) => ({ class: "other", reason })),
        });
      const [copy, left] = [copyOf("copy"), copyOf("copy left")];
      const inCopy = capture(w, digest("in the copy"), unpackedFrom(w, digest("copy"), "a.pdf"));
      value(await cutting(w, [copy.receipt, original.receipt, other.receipt]));

      const reasons = (text: string) => {
        const evidence = reading(w, digest(text))[0]?.hops.at(-1)?.evidence ?? "{}";
        return JSON.parse(evidence).removed.map(({ reason }: { readonly reason: string }) => reason);
      };
      for (const text of ["copy", "in the copy"])
        assert.deepEqual(reasons(text), [...spelled.map(() => KEPT), ...more], text);
      assert.equal(reading(w, inCopy.receipt.capture)[0]?.addressCut, false);
      assert.deepEqual(reading(w, digest("copy left")), [left.receipt]);
      assert.deepEqual(reading(w, digest("result"))[0]?.source, { source: "stated", giver: KEPT });
      assert.deepEqual(reading(w, digest("another"))[0]?.source, other.receipt.source);
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an issuer or another origin a member determined that is the address and nothing more is cut with it, and one of another home stays":
    async (s) => {
      const w = await world(s);
      const bytes = digest("result");
      const paid = capture(w, bytes, signedIn);
      const secret = capture(w, bytes, direct(PAID, "paid.example.org"), { restrictedTo: [ANNS] });
      const determine = async (document: string, outcome: DetermineAuthorityArgs["outcome"]) =>
        value(
          await call(w.intakeOps, w.ctx.ann, determineAuthority, { capture: bytes, document: id(document), outcome }),
        );
      const more = `The county, at ${PAID}`;
      await determine(paid.document, { status: "undetermined", otherOrigins: [PAID, more] });
      await determine(paid.document, { status: "determined", issuer: PAID });
      await determine(secret.document, { status: "determined", issuer: PAID });
      const told = (document: string) =>
        authoritiesRecorded(w.provenance, { document: id(document), capture: bytes })
          .slice(1)
          .map((one) => (one.status === "determined" ? one.issuer : one.otherOrigins));
      value(await cutting(w, [paid.receipt]));
      assert.deepEqual(told(paid.document), [[KEPT, more], KEPT]);
      assert.deepEqual(told(secret.document), [PAID]);
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "of two that came of one address in one millisecond, only the one given is cut": async (s) => {
    const w = await world(s);
    const mine = capture(w, digest("a result"), signedIn);
    const open = direct(PAID, "paid.example.org", { onBehalfOf: actor("bo") });
    value(receive(w, digest("a result"), mine.document, open, w.ctx.bo));
    value(await cutting(w, [mine.receipt]));
    assert.deepEqual(
      reading(w, digest("a result")).map((one) => [one.addressCut, one.fetch?.retrievedFrom]),
      [
        [true, KEPT],
        [false, PAID],
      ],
    );
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address given without its scheme is cut wherever it stands, as an origin's name too": async (s) => {
    const w = await world(s);
    const address = "paid.example.org/people/results?name=jane";
    const held = [
      capture(w, digest("saved"), fromBrowser(address)),
      capture(w, digest("fetched"), direct(address, "paid.example.org", { signedInAs: "member" })),
    ];
    const kept = "paid.example.org/people/results";
    value(
      await cutting(
        w,
        held.map(({ receipt }) => receipt),
        kept,
      ),
    );
    assert.ok(!rowsHeld(w).includes("jane"));
    const [saved] = reading(w, digest("saved"));
    assert.deepEqual(
      saved?.hops.map(({ who, asserts }) => [who, asserts.locator]),
      ["ann", kept].map((who) => [who, { locator: "address", address: kept }]),
    );
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address is another cut back where it ends within the other's path, on the same host": () => {
    for (const kept of [
      KEPT,
      ROOT,
      "https://paid.example.org",
      "http://PAID.example.org/people/",
      "paid.example.org/",
      "https://paid.example.org/%70eople",
      PAID,
    ])
      assert.equal(isCutBack(PAID, kept), true, kept);
    for (const kept of [
      `${PAID}&page=2`,
      `${KEPT}?name=jane`,
      `${KEPT}#jane`,
      `${KEPT}/jane`,
      "https://paid.example.org/other",
      "https://paid.example.org.evil.example/people/results",
      "https://jane@paid.example.org/people/results",
      "",
    ])
      assert.equal(isCutBack(PAID, kept), false, kept);
    assert.equal(isCutBack("doi:10.1/jane", "doi:10.1/"), true);
    assert.equal(isCutBack("doi:10.1/", "doi:10.1/jane"), false);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a reason that begins with an address is told from one that begins with a word": () => {
    const addresses = [
      PAID,
      ` ${PAID} doe`,
      PAID.replace("https://", ""),
      "HTTP://Paid.example.org",
      "https://intranet/x",
      "paid.example.org /people?q=doe",
      "paid. example.org/?q=doe",
      "https: //paid.example.org/?q=doe",
      `"${PAID}"`,
      `“${PAID}”`,
      `(${PAID})`,
      `<${PAID}>`,
      `- ${PAID}`,
      `\u200b${PAID}`,
      "[paid.example.org/?q=doe]",
      "- paid.example.org/?q=doe",
    ];
    for (const reason of addresses) assert.equal(beginsWithAddress(reason), true, reason);
    for (const reason of [
      "Approved.",
      "and/or",
      "e.g. page 3",
      `It matches ${PAID}`,
      "",
      "1.5 pages longer",
      "See paid.example.org/x",
      `(see ${PAID})`,
      "§ 5.10 asks for it",
      "§ 5.10/a",
    ])
      assert.equal(beginsWithAddress(reason), false, reason);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "every other receipt keeps its address: another arrival of the document, another home, and the files cut from those":
    async (s) => {
      const w = await world(s);
      const bytes = digest("zip");
      const paid = capture(w, bytes, signedIn);
      w.clock.advance(1000);
      const openly = value(
        receive(w, bytes, paid.document, direct(PAID, "paid.example.org", { onBehalfOf: w.ctx.bo.caller }), w.ctx.bo),
      );
      const secret = capture(w, bytes, direct(PAID, "paid.example.org"), { restrictedTo: [ANNS] });
      const fromSecret = capture(
        w,
        digest("letter"),
        { route: "unpacked", container: bytes, containerDocument: secret.document, innerPath: "letter.pdf" },
        { restrictedTo: [ANNS] },
      );
      const hand = capture(w, digest("paper"), uploaded());
      value(await cutting(w, [paid.receipt, hand.receipt]));
      assert.deepEqual(reading(w, bytes).slice(1), [openly, secret.receipt]);
      assert.equal(holdsWords(reading(w, bytes).slice(0, 1)), false);
      assert.deepEqual(reading(w, digest("letter")), [fromSecret.receipt]);
      assert.deepEqual(reading(w, digest("paper")), [hand.receipt]);
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut once is cut further, and one no longer than what is kept loses only where it led": async (s) => {
    const w = await world(s);
    const { receipt } = capture(w, digest("result"), signedIn);
    value(await cutting(w, [receipt]));
    value(await cutting(w, [receipt]));
    assert.equal(tombstones(w.provenanceStore, 0, 100).tombstones.length, 1, "a cut made again changes nothing");
    value(await cutting(w, [receipt], "https://paid.example.org/"));
    const [again] = reading(w, digest("result"));
    assert.deepEqual(again?.hops[0]?.asserts.locator, { locator: "address", address: "https://paid.example.org/" });
    assert.equal(again?.addressCut, true);

    const short = capture(w, digest("short"), {
      ...signedIn,
      locator: { locator: "address", address: KEPT },
    } as Observation);
    value(await cutting(w, [short.receipt]));
    assert.deepEqual(reading(w, digest("short")), [
      { ...short.receipt, fetch: { ...short.receipt.fetch, retrievedFrom: KEPT } },
    ]);
    assert.equal(receiptsAt(w.provenance, w.ctx.ann, KEPT, 0, 10).receipts.length, 1);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:p832q6 — No transaction spans two scopes
  "a cut is a member's own, is refused under a hold or where none can be asked about, only shortens, and joins no other scope":
    async (s) => {
      const standing = { now: false as boolean | null };
      const w = await world(s, async () => standing.now);
      const { receipt } = capture(w, digest("result"), signedIn);
      for (const ctx of [w.ctx.assistant, w.ctx.scheduler, w.ctx.operator])
        refusedWith(await cutting(w, [receipt], KEPT, ctx), "cut_unauthored", ctx.class);
      for (const [now, code] of [
        [true, "hold_in_place"],
        [null, "hold_unknown"],
      ] as const) {
        standing.now = now;
        refusedWith(await cutting(w, [receipt]), code);
        refusedWith(await cutting(w, []), code, "whether or not a receipt is reached");
      }
      standing.now = false;
      for (const kept of ["https://elsewhere.example.org/", `${PAID}&page=2`])
        await assert.rejects(cutting(w, [receipt], kept), TypeError, kept);
      const other = capture(w, digest("another"), signedIn);
      const asked = (store: World["intakeStore"], form: Parameters<typeof askHold>[1]) =>
        askHold(store, form, (hold) =>
          inTx(store, (tx) =>
            cutReceiptAddress(w.provenance, tx, w.ctx.ann, { arrivals: [other.receipt, receipt], kept: KEPT, hold }),
          ),
        );
      await assert.rejects(asked(w.intakeStore, { form: "bundle", bundle: other.document }), "of one document alone");
      await assert.rejects(asked(w.termsStore, { form: "whole" }), "in another scope");
      assert.deepEqual(reading(w, digest("result")), [receipt], "nothing was written");
      assert.deepEqual(reading(w, digest("another")), [other.receipt], "nor of the one it was asked of");
      value(await cutting(w, [receipt], ROOT));
      const cut = reading(w, digest("result"));
      await assert.rejects(cutting(w, [receipt]), TypeError, "nothing is lengthened again");
      assert.deepEqual(reading(w, digest("result")), cut);
    },
});
