import assert from "node:assert/strict";
import { type ArchiveSaveChoice, fetchAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { homesOf, receiptsOf, type ServedWithPage } from "@civicsmith/kernel-provenance";
import { heldAndVisible, readBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  arrivalsOf,
  askedUnchanged,
  type Captured,
  type Completeness,
  type DocumentFiling,
  documentsAt,
  fileCitation,
  fileDocument,
  fileUnchanged,
  gradeOf,
  judgeFiling,
  WORDS_MAX,
  waitingReady,
} from "../../contract.ts";
import {
  actor,
  archived,
  at,
  bytesOf,
  codeOf,
  DAY,
  DUES,
  fetched,
  filing,
  given,
  id,
  MINE,
  ownBrowser,
  part,
  place,
  redacted,
  SCHEDULER,
  started,
  TIPS,
  unpacked,
  value,
  type World,
  world,
} from "./world.ts";

const PAGE = "https://city.example.org/lease?b=2&a=1";
const limited = (over: Partial<DocumentFiling> = {}) => given({ limitedTo: [TIPS], ...over });

export const Cases = casesObject({
  // canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
  // canon:vpss8v — Capture is unconditional: the bytes are hashed, stored and receipted at once
  "a file becomes a document at collected, with a home, a receipt and a name for its arrival, whoever files it": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const byAnn = await w.captured("ann", "minutes", given());
    const asked = { directed: "act", kind: "request", act: id("REQ-1") } as const;
    const byRequest = await w.captured(
      SCHEDULER,
      "a page",
      fetched(w, "bo", PAGE, { member: actor("bo"), fetch: { directedBy: asked } }),
    );
    for (const [who, one] of [
      ["ann", byAnn],
      [SCHEDULER, byRequest],
    ] as const) {
      const ctx = await w.as(who);
      const bundle = value(readBundle(w.start.record, ctx, one.document));
      assert.equal(bundle.state, "collected");
      assert.deepEqual(
        bundle.files
          .filter(({ held }) => held === "large")
          .map(({ path, sha256 }) => [path === bundle.capture, sha256]),
        [[true, one.capture]],
      );
      assert.equal(wholeRestriction(w.start.record, one.document), null);
      assert.deepEqual(homesOf(w.provenance, ctx, one.capture), {
        home: "held",
        documents: [one.document],
        unresolved: 0,
        emptied: [],
      });
      assert.equal(receiptsOf(w.provenance, ctx, one.capture).length, 1);
      assert.match(one.arrival, /^ARRV-2026-[a-z0-9]{16}$/);
    }
    // Neither the words nor the address stand in the bundle, which keeps its history.
    const ctx = await w.as("ann");
    const text = JSON.stringify([byAnn, byRequest].map((one) => value(readBundle(w.start.record, ctx, one.document))));
    assert.doesNotMatch(text, /minutes\.txt|city\.example/);
  },

  // canon:047g5p — Re-capturing a held document creates an observation, not a new document
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "the same bytes are a second sighting where both are open, or limited alike and brought by one member": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const mine = await w.captured("ann", "a letter", limited());
    assert.equal((await w.again("ann", "a letter", limited())).document, mine.document);
    // Another member's, another project's, and the whole team's are documents of their own, and tell of no other.
    const others = [
      await w.captured("bo", "a letter", limited()),
      await w.captured("ann", "a letter", given({ limitedTo: [DUES] })),
      await w.captured("ann", "a letter", given({ limitedTo: [DUES, TIPS] })),
    ];
    assert.equal((await w.again("ann", "a letter", given({ limitedTo: [TIPS, DUES] }))).document, others[2]?.document);
    others.push(await w.captured("dee", "a letter", given()));
    assert.equal(new Set([mine, ...others].map(({ document }) => document)).size, 5);
    const open = others[3]?.document;
    assert.equal((await w.again("cy", "a letter", given())).document, open);
    const cy = await w.as("cy");
    assert.equal(codeOf(gradeOf(w.capturing, cy, mine.document)), "document_unknown");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "bytes the team holds openly are never limited: it is refused, or answered with no arrival": async (state, env) => {
    const w = await started(state, env);
    const open = await w.captured("bo", "a flyer", given());
    const refused = await w.file("ann", "a flyer", limited());
    assert.deepEqual([codeOf(refused), refused.items], ["held_openly", [open.document]]);

    const box = await w.captured("ann", "an archive", limited());
    const before = w.held();
    const told = w.follows.told.length;
    const cut = await w.again(SCHEDULER, "a flyer", unpacked(box));
    assert.deepEqual([cut.document, cut.arrival, cut.served], [open.document, null, null]);
    const { above, ...rest } = w.held();
    const { above: _, ...was } = before;
    assert.deepEqual([rest, w.follows.told.length], [was, told]);
    assert.deepEqual(above, [
      JSON.stringify({ document: open.document, above: box.document, untold: 1, came: "unpacked" }),
    ]);

    // Whoever reads an open archive reads the files in it.
    const zip = await w.captured("ann", "an open archive", given());
    w.nameEntry(zip.document, (await w.keep("in the archive")).capture);
    const within = await w.file("bo", "in the archive", limited());
    assert.deepEqual([codeOf(within), within.items], ["held_openly", [zip.document]]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "what is cut or made from a limited document is limited as it is, and held by whoever holds that one": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const both = [TIPS, DUES];
    const box = await w.captured("ann", "an archive", given({ limitedTo: both }));
    const cut = await w.captured(SCHEDULER, "one", unpacked(box));
    // Bo sees one of the two projects alone.
    const copy = await w.captured("bo", "a copy", redacted(w, "bo", box, { limitedTo: "as_source" }));
    const kept = await w.captured("bo", "a part", part(box, { limitedTo: "as_source" }));
    for (const one of [cut, copy, kept]) {
      assert.deepEqual([...(wholeRestriction(w.start.record, one.document) ?? [])].sort(), [...both].sort());
      assert.match(w.held().holding?.find((row) => row.includes(one.document)) ?? "", /"holder":"ann"/);
    }
    assert.equal((await w.again(SCHEDULER, "one", unpacked(box, "two.txt"))).document, cut.document);
  },

  // canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
  "a filing refused leaves nothing written and the caller's own act standing, and is judged alike beforehand": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const page = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    const arrivedAt = arrivalsOf(w.capturing, page.document)[0]?.at ?? assert.fail("it came");
    const hidden = await w.captured("ann", "in confidence", given({ limitedTo: [MINE] }));
    const question = await w.question("ann", [MINE]);
    const nested = async (name: string) => {
      const boxes = [await w.captured("ann", `${name} 0`, given())];
      for (let i = 1; i < 4; i += 1)
        boxes.push(await w.captured(SCHEDULER, `${name} ${i}`, unpacked(boxes[i - 1] as Captured)));
      return boxes as unknown as readonly [Captured, Captured, Captured, Captured];
    };
    const [, , , deep] = await nested("box");
    // A receipt keeps its chain, though an archive of it is gone, or has come by itself since.
    const [, gone, , cutOff] = await nested("crate");
    await w.purge(gone.document);
    const [, , , sunk] = await nested("chest");
    await w.again("bo", "chest 1", given());
    w.here.keptAway.set("bo", [DUES]);
    const sealed = await w.captured("ann", "a sealed box", given({ limitedTo: [TIPS, DUES] }));
    const within = { limitedTo: [TIPS], member: actor("ann") };
    const unsealed = await w.captured(SCHEDULER, "out of the sealed box", unpacked(sealed, "one.txt", within));
    const long = "x".repeat(WORDS_MAX + 1);
    const act = { directed: "act", kind: "sweep", act: id("SWEEP-1") } as const;
    const own = ownBrowser("https://city.example.org/x");
    const direct = fetched(w, "bo", PAGE);
    const signed = { directedBy: act, signedInAs: "member" } as const;
    const copyOf = redacted(w, "bo", page);
    const typed = (address: string) => ["bo", "observation_malformed", given({}, "x", address)] as const;
    const request = { directed: "act", kind: "request", act: id("REQ-1") } as const;
    const seal = (over: Partial<ServedWithPage>) =>
      [SCHEDULER, "observation_malformed", servedWith(w, page, arrivedAt, over)] as const;
    const cases: readonly (readonly [string, string, DocumentFiling])[] = [
      ["bo", "words_malformed", given({ name: "two\nlines" })],
      ["bo", "words_malformed", given({ note: long })],
      ["bo", "words_malformed", given({ note: " " })],
      ["bo", "words_malformed", given({}, long)],
      ["bo", "observation_malformed", given({}, " ")],
      ["bo", "capturer_as_source", given({}, " @BO ")],
      ["bo", "observation_malformed", given({}, "x", "https://bo:secret@city.example.org/")],
      ["bo", "observation_malformed", given({}, "x", "https://a.org/?to=https%3A%2F%2Fbo%3Apw%40b.org%2F")],
      ["bo", "observation_malformed", fetched(w, "ann", PAGE)],
      ["bo", "observation_malformed", fetched(w, "bo", PAGE, { fetch: signed })],
      ["bo", "observation_malformed", fetched(w, "bo", PAGE, { fetch: { retrievedFrom: " " } })],
      [SCHEDULER, "observation_malformed", fetched(w, SCHEDULER, PAGE, { fetch: { directedBy: act } })],
      [SCHEDULER, "observation_malformed", own],
      ["bo", "observation_malformed", { ...copyOf, observed: { ...copyOf.observed, removed: [] } as never }],
      ["ai", "assistant_capture", given()],
      ["bo", "letter_malformed", given({ letter: "A" })],
      ["bo", "letter_malformed", given({ letter: null })],
      ["bo", "letter_malformed", fetched(w, "bo", PAGE, { letter: "B" })],
      [SCHEDULER, "member_gone", fetched(w, "eve", PAGE, { member: actor("eve"), fetch: { directedBy: act } })],
      ["bo", "document_unknown", redacted(w, "bo", hidden, { limitedTo: "as_source" })],
      [SCHEDULER, "container_too_deep", unpacked(deep)],
      [SCHEDULER, "container_too_deep", unpacked(cutOff)],
      [SCHEDULER, "container_too_deep", unpacked(sunk)],
      ["bo", "document_unknown", unpacked(unsealed)],
      ["bo", "document_unknown", redacted(w, "bo", unsealed, { limitedTo: "as_source" })],
      ["bo", "purpose_unknown", given({ purpose: { question, project: null } })],
      ["bo", "purpose_unknown", given({ purpose: { question: page.document, project: null } })],
      ["bo", "purpose_unknown", given({ purpose: { question: null, project: DUES } })],
      ["bo", "public_not_limited", fetched(w, "bo", PAGE, { limitedTo: [TIPS] })],
      ["bo", "public_not_limited", { ...own, limitedTo: [TIPS] }],
      ["bo", "public_not_limited", given({ limitedTo: [TIPS] }, "a neighbor", "https://city.example.org/x")],
      ["bo", "restriction_malformed", given({ limitedTo: [] })],
      ["bo", "restriction_malformed", given({ limitedTo: [TIPS, TIPS] })],
      ["bo", "restriction_unseen", given({ limitedTo: [TIPS, MINE] })],
      [SCHEDULER, "restriction_not_project", given({ member: actor("bo"), limitedTo: [id("PROJ-2026-none")] })],
      [SCHEDULER, "restriction_unseen", given({ member: actor("bo"), limitedTo: [DUES] })],
      // `kernel/provenance` refuses each of these too, when a document would be written already.
      typed("https:/bo:secret@a.org/x"),
      typed("https:bo:secret@a.org/x"),
      typed("bo:secret@a.org/x"),
      typed("https:\\\\bo:secret@a.org/x"),
      typed("mailto:bo@b.org"),
      typed("https://a.org/x?u=https%3A%2F%2Fbo%3Apw%40b.org%2F&z=%zz"),
      typed("https://a.org/x?u=https%3A%2F%2Fbo%26co%3Apw%40b.org%2F"),
      [
        "bo",
        "observation_malformed",
        { ...direct, observed: { ...direct.observed, servedBy: "bo:pw@a.org" } as never },
      ],
      seal({ archivedAt: at(w.now()) }),
      seal({ pageArrival: { by: actor("bo"), at: arrivedAt } }),
      seal({ pageArrival: { by: actor("ann"), at: at(0) } }),
      ["ann", "observation_malformed", fetched(w, "ann", PAGE, { fetch: { signedInAs: "member" } })],
      [SCHEDULER, "member_gone", fetched(w, "eve", PAGE, { fetch: { directedBy: request } })],
      [
        SCHEDULER,
        "observation_malformed",
        fetched(w, "bo", PAGE, { member: actor("ann"), fetch: { directedBy: request } }),
      ],
      [SCHEDULER, "restriction_unseen", given({ limitedTo: [TIPS] })],
      [SCHEDULER, "restriction_malformed", unpacked(hidden, "a.txt", { limitedTo: null })],
      ["bo", "document_unknown", given({ limitedTo: "as_source" })],
      ["bo", "public_not_limited", { ...copyOf, limitedTo: [TIPS] }],
    ];
    const before = w.held();
    for (const [who, code, stated] of cases) {
      const ctx = await w.as(who);
      const ready = await w.ready("new bytes");
      const marks = w.marks().length;
      const refused = w.act(ctx, (tx) => fileDocument(w.hold, tx, ctx, ready, stated), true);
      assert.deepEqual([who, codeOf(refused)], [who, code], JSON.stringify(stated.observed));
      assert.equal(codeOf(judgeFiling(w.hold, ctx, stated)), code);
      assert.equal(w.marks().length, marks + 1);
    }
    assert.deepEqual(w.held(), before);
    // A redacted copy that is its original's own bytes is known for one only with them.
    assert.equal(codeOf(await w.file("bo", "a page", copyOf)), "observation_malformed");
    const ann = await w.as("ann");
    const purpose = { question, project: MINE };
    assert.equal(value(judgeFiling(w.hold, ann, given({ purpose, limitedTo: [MINE] }))), true);
  },

  "nothing is filed for a member who is away": async (state, env) => {
    const w = await started(state, env);
    const page = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    const away = { ...(await w.as("ann")), away: true };
    const ready = await w.ready("a page");
    const before = w.held();
    const [stated, unchanged] = [given(), fetched(w, "ann", PAGE)];
    assert.throws(() => w.act(away, (tx) => fileDocument(w.hold, tx, away, ready, stated)), /away/);
    assert.throws(() => w.act(away, (tx) => fileUnchanged(w.hold, tx, away, page.document, unchanged)), /away/);
    assert.deepEqual(w.held(), before);
  },

  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  "what follows a filing goes with it: a throw undoes the document, the arrival and the caller's act": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    await assert.rejects(w.ready("a page"), TypeError);
    value(w.follows.fill());
    assert.equal(codeOf(w.follows.fill()), "follows_filing_registered");
    w.follows.isReached = false;
    await assert.rejects(w.ready("a page"), /files_unavailable/);
    w.follows.isReached = true;

    const ready = await w.ready("a page", { rendered: "settled" });
    const before = [w.held(), w.marks()];
    w.follows.breaks = true;
    const stated = fetched(w, "ann", PAGE);
    assert.throws(() => w.act(ann, (tx) => fileDocument(w.hold, tx, ann, ready, stated)), /the filler broke/);
    assert.deepEqual([w.held(), w.marks()], before);
    w.follows.breaks = false;
    const page: Completeness = { rendered: null, partsHeld: 0, partsNotHeld: [], outstanding: 1, shell: false };
    w.follows.page = page;
    const filed = value(w.act(ann, (tx) => fileDocument(w.hold, tx, ann, ready, stated))) as Captured;
    assert.deepEqual(filed.page, page);
    const { document, arrival } = filed;
    const file = w.kept.known(filed.capture);
    const read = { read: 6, said: { rendered: "settled" } };
    const told = { filed: { document, arrival, file, again: false, came: "read" }, ready: read };
    assert.deepEqual(w.follows.told, [told]);
    const again = await w.again("bo", "a page", fetched(w, "bo", PAGE));
    assert.deepEqual(w.follows.told[1]?.filed, { document, arrival: again.arrival, file, again: true, came: "read" });
  },

  // canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
  // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
  "a file that waits outside the record is filed without being read": async (state, env) => {
    const w = await started(state, env);
    const [ann, bytes] = [await w.as("ann"), bytesOf("a tip")];
    const { capture } = await w.keep("a tip");
    assert.equal(waitingReady(w.hold, capture), null);
    value(await w.kept.keepOutside(bytes, capture));
    const ready = waitingReady(w.hold, capture) ?? assert.fail("nothing waits");
    const knock = { route: "doorbell", locator: { locator: "in_hand", custody: "left at the door" } } as const;
    const stated = filing(
      { ...knock, source: { source: "unnamed_sender", receipt: "KNOCK-7" } },
      { letter: "C", note: "Look at page 4.", limitedTo: [TIPS] },
    );
    const filed = value(w.act(ann, (tx) => fileDocument(w.hold, tx, ann, ready, stated))) as Captured;
    assert.deepEqual([w.follows.told[0]?.filed.came, w.follows.told[0]?.ready], ["waited", null]);
    assert.deepEqual([filed.grade.letter, filed.grade.rests, filed.grade.by], ["C", "member", "ann"]);
    assert.match(w.held().note?.join() ?? "", /Look at page 4/);
  },

  // canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
  // canon:wb1a0r — Observation
  "an arrival has a receipt of its own where it states something else than one before it did": async (state, env) => {
    const w = await started(state, env);
    const { document, capture } = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    const receipts = async () => receiptsOf(w.provenance, await w.as("ann"), capture).length;
    // It comes in the very millisecond of the one before.
    w.pass(-1000);
    const same = await w.again("ann", "a page", fetched(w, "ann", PAGE));
    assert.equal(await receipts(), 1);
    await w.again("bo", "a page", fetched(w, "bo", PAGE));
    await w.again("ann", "a page", archived(w, "ann", PAGE, w.now() - DAY));
    await w.again("ann", "a page", given());
    assert.equal(await receipts(), 4);
    // A part served with an arrival that has none is known by the receipt that states the same.
    const arrived = w.held().arrival?.map((row) => JSON.parse(row)) ?? [];
    const [, second] = arrived;
    assert.equal(second.arrival, same.arrival);
    const served = await w.captured("bo", "a picture", servedWith(w, { document, capture }, second.at));
    assert.deepEqual([served.grade.letter, served.grade.rests], ["B", "page"]);
    // No two have one instant.
    assert.equal(new Set(arrived.map(({ at }) => at)).size, arrived.length);
  },

  // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  "what is owed over an arrival is owed over its own receipt, whatever came between": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const headers = [{ name: "etag", value: '"1"' }];
    const publicly = (over = {}) => fetched(w, "ann", PAGE, { served: { headers }, ...over });
    const signed = { directedBy: { directed: "none" }, signedInAs: "member" } as const;
    const { document, capture } = await w.captured("ann", "a page", publicly());
    const place = { site: "city.example.org", whose: "own" } as const;
    await w.again("ann", "a page", fetched(w, "ann", PAGE, { fetch: signed, place }));
    await w.again("ann", "a page", publicly());
    await w.again("bo", "a page", given());
    assert.equal(
      (await w.again("ann", "a page", publicly({ archiveSave: "ask" }))).grade.owed.includes("archive_save"),
      true,
    );

    // Whoever asked, and that nothing had changed, is evidence of its own.
    const count = () => receiptsOf(w.provenance, ann, capture).length;
    const before = count();
    const bo = await w.as("bo");
    const stated = fetched(w, "bo", PAGE, { served: { status: 304 } });
    value(w.act(bo, (tx) => fileUnchanged(w.hold, tx, bo, document, stated)));
    assert.equal(count(), before + 1);
  },

  // canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
  // canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
  "a new copy names the document last served at its address, and says how it came from its source": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const moved = "https://city.example.org/moved";
    const redirects = [{ from: PAGE, to: moved, status: 301 }] as never;
    const first = await w.captured(
      "ann",
      "the first text",
      fetched(w, "ann", PAGE, { served: { servedFrom: moved, redirects } }),
    );
    const { at: when, ...served } = first.served ?? assert.fail("nothing was served");
    assert.deepEqual([served, first.earlier], [{ route: "publisher", from: moved, redirected: true }, null]);
    assert.ok(Date.parse(when) >= Date.UTC(2026, 11, 22, 9, 30));
    // Another spelling of the address is the same address.
    const second = await w.captured(
      "bo",
      "the second text",
      fetched(w, "bo", "https://CITY.example.org:443/lease?a=1&b=2#top"),
    );
    assert.equal(second.earlier, first.document);
    const old = await w.captured("bo", "an older text", archived(w, "bo", PAGE, w.now() - 30 * DAY));
    assert.deepEqual([old.earlier, old.served?.at], [second.document, at(w.now() - 1000 - 30 * DAY)]);
    // What an archive took long ago is not what was served last.
    assert.equal((await w.captured("cy", "a new text", fetched(w, "cy", PAGE))).earlier, second.document);
    // The part kept of a register's file is no version of what that file's address serves.
    assert.equal((await w.captured("cy", "rows", part(null))).earlier, null);
    const back = await w.again("cy", "the first text", fetched(w, "cy", PAGE));
    assert.deepEqual([back.confirmed, back.served?.from], ["same_bytes", PAGE]);

    // A source cited there holds no version.
    const [cy, vault] = [await w.as("cy"), "https://city.example.org/vault"];
    value(w.act(cy, (tx) => cite(w, cy, tx, { address: vault })));
    assert.deepEqual(documentsAt(w.capturing, vault), []);
    assert.equal((await w.captured("cy", "the vault", fetched(w, "cy", vault))).earlier, null);
  },

  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  "an address is asked by the newest open copy its source served publicly, and an unchanged one is sighted again":
    async (state, env) => {
      const w = await started(state, env);
      const ann = await w.as("ann");
      const asked = (save: ArchiveSaveChoice = "declined") => askedUnchanged(w.hold, ann, PAGE, save);
      const headers = (etag: string) => [{ name: "etag", value: etag }];
      assert.equal(asked(), null);
      await w.captured("ann", "no validators", fetched(w, "ann", PAGE));
      assert.equal(asked(), null);
      const first = await w.captured("ann", "one", fetched(w, "ann", PAGE, { served: { headers: headers('"1"') } }));
      const byRun = { directedBy: { directed: "none" }, signedInAs: "member" } as const;
      const signedIn = fetched(w, "ann", PAGE, { fetch: byRun, served: { headers: headers('"2"') } });
      await w.captured("ann", "two", { ...signedIn, place: { site: "city.example.org", whose: "own" } });
      const unlessChanged = { etag: '"1"', lastModified: null };
      assert.deepEqual(asked(), { document: first.document, unlessChanged });
      // Every act declined an archive's save, so one that leaves it to the team's setting asks for the whole.
      assert.deepEqual([asked("ask"), asked("team_setting")], [null, null]);

      const unchanged = (address: string, document = first.document) => {
        const stated = fetched(w, "ann", address, { served: { status: 304 } });
        return w.act(ann, (tx) => fileUnchanged(w.hold, tx, ann, document, stated));
      };
      const receipts = () => receiptsOf(w.provenance, ann, first.capture).length;
      const before = receipts();
      const again = value(unchanged(PAGE));
      assert.deepEqual([again.confirmed, again.document, again.served?.from], ["said_unchanged", first.document, PAGE]);
      assert.equal(w.follows.told.at(-1)?.filed.came, "unchanged");
      // It states what the receipt before it did.
      assert.equal(receipts(), before);
      assert.equal(codeOf(unchanged("https://city.example.org/another")), "document_unknown");
      assert.equal(codeOf(unchanged(PAGE, id("INFO-2026-none") as never)), "document_unknown");
    },

  // canon:xvfx4f — Grade C is a capture through a web archive, or a citation with no archived bytes
  "a source that can't be captured is a document with no bytes, at grade C": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const { document, grade } = value(w.act(ann, (tx) => cite(w, ann, tx)));
    assert.deepEqual(grade, {
      letter: "C",
      rests: "cited_only",
      by: null,
      coAttested: false,
      owed: [],
      lowered: false,
      unprotected: false,
      gap: "no_replayable_archive",
    });
    assert.deepEqual(gradeOf(w.capturing, ann, document), { ok: true, value: grade });
    assert.ok(heldAndVisible(w.start.record, await w.as("dee"), document).ok);
    assert.deepEqual(w.follows.told, []);
    const before = w.held();
    assert.equal(codeOf(w.act(ann, (tx) => cite(w, ann, tx, { words: " " }), true)), "words_malformed");
    const purpose = { question: null, project: DUES };
    const bo = await w.as("bo");
    assert.equal(codeOf(w.act(bo, (tx) => cite(w, bo, tx, { words: "a map" }, purpose), true)), "purpose_unknown");
    assert.deepEqual(w.held(), before);
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a copy that came unprotected, or was led there so, is at C and says it": async (state, env) => {
    const w = await started(state, env);
    const headers = [{ name: "content-type", value: "text/plain" }];
    const to = (location: string) => ({ status: 302, headers: [{ name: "location", value: location }], body: "" });
    w.pages.set("https://safe.example.org/x", { status: 200, headers, body: "x" });
    w.pages.set("http://plain.example.org/x", { status: 200, headers, body: "x" });
    w.pages.set("http://led.example.org/x", to("https://safe.example.org/x"));
    w.pages.set("https://kept.example.org/x", to("http://safe.example.org/x"));
    const ann = await w.as("ann");
    for (const [index, [address, letter]] of (
      [
        ["http://safe.example.org/x", "B"],
        ["https://plain.example.org/x", "C"],
        ["https://led.example.org/x", "C"],
        ["https://kept.example.org/x", "B"],
      ] as const
    ).entries()) {
      const order = {
        address: value(readPublicAddress(address)),
        directedBy: { directed: "none" },
        signIn: null,
      } as const;
      const bounds = { mostBytes: 1000, answerWithinMs: 1000, unlessChanged: null, from: null } as const;
      const got = value(
        (await fetchAddress(w.fetching, ann, order, { routes: "publisher", ...bounds })) as Outcome<unknown, string>,
      );
      const { observed, made } = got as { observed: { unprotected: boolean }; made: object };
      const stated = fetched(w, "ann", address, { fetch: made, served: observed as never });
      const { grade } = await w.captured("ann", `text ${index}`, stated);
      assert.deepEqual([address, grade.letter, grade.unprotected], [address, letter, observed.unprotected]);
      assert.equal(observed.unprotected, letter === "C");
      w.pass(60_000);
    }
    // Said to be unchanged, it is no safer; come once more by itself, it is.
    const plain = "http://bare.example.org/x";
    const led = { redirects: [{ status: 301, from: plain, to: plain.replace("http", "https") }] as never };
    const made = { retrievedFrom: plain.replace("http", "https") };
    const servedFrom = made.retrievedFrom;
    const { document } = await w.captured(
      "ann",
      "bare",
      fetched(w, "ann", plain, { fetch: made, served: { servedFrom, ...led } }),
    );
    const safely = () => fetched(w, "ann", plain, { fetch: made, served: { servedFrom } });
    const same = value(w.act(ann, (tx) => fileUnchanged(w.hold, tx, ann, document, safely())));
    assert.deepEqual([same.grade.letter, same.grade.unprotected], ["C", true]);
    const { grade } = await w.again("ann", "bare", safely());
    assert.deepEqual([grade.letter, grade.unprotected], ["B", false]);
  },
});

/** A part served with an arrival of a page. */
const servedWith = (
  w: World,
  page: Pick<Captured, "document" | "capture">,
  arrived: Instant,
  over: Partial<ServedWithPage> = {},
) =>
  filing({
    route: "with_page",
    page: page.capture,
    pageDocument: page.document,
    pageArrival: { by: actor("ann"), at: arrived },
    locator: place("https://city.example.org/seal.png"),
    retrievedFrom: "https://city.example.org/seal.png",
    servedBy: "city.example.org",
    servedAt: at(w.now()),
    archivedAt: null,
    ...over,
  });
const cite = (
  w: World,
  ctx: Awaited<ReturnType<World["as"]>>,
  tx: Parameters<Parameters<World["act"]>[1]>[0],
  source: Parameters<typeof fileCitation>[3] = { words: "the bound volume at the county recorder" },
  purpose: DocumentFiling["purpose"] = { question: null, project: null },
) =>
  fileCitation(
    w.hold,
    tx,
    ctx,
    source,
    "It may not be copied.",
    { classification: "fact", criticality: "supporting" },
    purpose,
  );
