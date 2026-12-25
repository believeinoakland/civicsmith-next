// Redaction, expunging, a purge, and the address of a paid result cut back: what goes, what stays, and who is told.
import assert from "node:assert/strict";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { askHold, type ExpungeGround, hasFile, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  approveRedaction,
  armCapture,
  arrivalsOf,
  captureRequests,
  cutPaidAddress,
  documentsGone,
  expungeDocument,
  expungedUnderHold,
  flagForRedaction,
  heldAt,
  holdersOf,
  linksOf,
  newerDocuments,
  partsOf,
  passOverCandidates,
  type Redactor,
  type RedactorCode,
  type Removal,
  rawFiles,
  redactDocument,
  redactionsOf,
  registerDocumentForgetter,
  registerPaidReader,
  transportOf,
  waitingFiles,
} from "../../contract.ts";
import { zip } from "./archives.ts";
import {
  bytesOf,
  type CallerName,
  CRUCIAL,
  FACT,
  HOUR,
  html,
  id,
  MINUTE,
  PAGE,
  refusedWith,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const REMOVAL: Removal = { place: { at: "page", page: 0 }, class: "home_address", reason: "a private person's" };
const brought = async (w: World, body: string | Uint8Array, given = {}, who: CallerName = "ann"): Promise<string> =>
  value(await w.bring(who, body, given)).document;
const expunge = (w: World, who: CallerName, document: string, ground: ExpungeGround = UNLAWFUL, reason = "found out") =>
  w.ask(who, expungeDocument, { document, ground, reason });
/** Runs the clearing of files, once what spares a new one has ended. */
async function cleared(w: World): Promise<void> {
  w.clock.advance(2 * HOUR);
  await w.settle();
}
/** A redactor that writes over a word of the file, or refuses as it is told. */
const redactor =
  (word: string, refuses?: string): Redactor =>
  async ({ bytes }, read) => {
    if (refuses !== undefined)
      return { ok: false, code: refuses as "still_shown", detail: "still_shown", place: 0, shownAt: [{ page: 1 }] };
    const held = new TextDecoder().decode((await read(0, bytes)) ?? new Uint8Array(0));
    const copy = bytesOf(held.replaceAll(word, "[removed]"));
    return {
      ok: true,
      value: { bytes: copy, mediaType: "text/plain", leftOut: ["fonts"], unsought: [], stillShown: [], unread: [] },
    };
  };
const redact = (w: World, document: string, given = {}) =>
  w.ask("ann", redactDocument, {
    document,
    removals: [REMOVAL],
    copy: { made: "here", shownElsewhere: "refuse" },
    ...given,
  });
const approve = (w: World, redaction: string, given = {}, who: CallerName = "ann") =>
  w.ask(who, approveRedaction, { redaction, copyTo: "team", reason: "it is clean", ...given });

/** Marks one arrival of a document as a paid result, as the package that keeps such marks does. */
async function cut(w: World, who: CallerName, document: string, at?: string, keep: string | null = null) {
  const ctx = await w.as(who);
  const arrived = (at ?? arrivalsOf(w.capturing, id(document) as never)[0]?.at) as Instant;
  return askHold(w.start.store, { form: "whole" }, (hold) =>
    w.inTx(who, (tx) => cutPaidAddress(w.capturing, tx, hold, ctx, id(document), arrived, keep)),
  );
}

export const Cases = casesObject({
  // canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "a copy without what was marked is looked at, approved, and is then a document that says what was withheld": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactor("12 Elm"), unscanned: true });
    w.here.clear.add(sha256("lives at 12 Elm"));
    const document = await brought(w, "lives at 12 Elm", { limitedTo: [TIPS], weighing: CRUCIAL });
    const copy = sha256("lives at [removed]");
    const made = value(await redact(w, document));
    assert.deepEqual([made.copy, made.made, made.heldFrom, made.approved], [copy, "here", "awaiting_scan", null]);
    assert.deepEqual(made.told?.leftOut, ["fonts"]);
    refusedWith(await approve(w, made.redaction), "copy_not_in_use");
    w.here.clear.add(copy);
    refusedWith(await approve(w, made.redaction, {}, "bo"), "not_the_receiver");
    refusedWith(await approve(w, made.redaction, {}, "cy"), "redaction_unknown");
    refusedWith(await approve(w, made.redaction, { reason: "" }), "words_malformed");
    const done = value(await approve(w, made.redaction));
    refusedWith(await approve(w, made.redaction), "redaction_approved");
    const open = await w.heldBy("cy", done.approved?.document ?? "");
    assert.deepEqual(open.redacted, {
      withheld: [{ class: "home_address", reason: "a private person's" }],
      made: "here",
      leftOut: ["fonts"],
    });
    assert.deepEqual(
      [open.grade.letter, open.grade.rests, open.redactedFrom, open.name],
      ["B", "original", null, null],
    );
    assert.equal(open.weighing.criticality, "crucial");
    assert.equal((await w.heldBy("bo", open.document)).redactedFrom, document);
    const [receipt] = await w.receipts("cy", copy);
    assert.equal(receipt?.route, "redacted");
    assert.equal(JSON.stringify(receipt).includes("clerk"), false);
    const { redactions } = await w.done("bo", redactionsOf, { document });
    assert.equal(redactions[0]?.approved?.document, open.document);
    assert.deepEqual((await w.heldBy("bo", document)).limitedTo, [TIPS]);
  },

  // canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
  "why a copy could not be made is told to who asked for it, and a member may bring one of their own": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactor("", "still_shown") });
    const document = await brought(w, "lives at 12 Elm");
    refusedWith(await redact(w, document), "still_shown");
    const refused = async (who: CallerName) => (await w.done(who, redactionsOf, { document })).refused;
    assert.deepEqual((await refused("ann"))?.shownAt, [{ page: 1 }]);
    assert.equal(await refused("bo"), null);
    const upload = await w.uploaded("ann", bytesOf("lives at"));
    const mine = value(await redact(w, document, { copy: { made: "by_member", upload } }));
    assert.deepEqual([mine.made, mine.told], ["by_member", null]);
    assert.equal(await refused("ann"), null);
    refusedWith(await redact(w, document, { copy: { made: "by_member", upload } }), "upload_unknown");
    const same = await w.uploaded("ann", bytesOf("lives at 12 Elm"));
    refusedWith(await redact(w, document, { copy: { made: "by_member", upload: same } }), "copy_unchanged");
    refusedWith(await redact(w, document, { removals: [{ ...REMOVAL, reason: "" }] }), "words_malformed");
    w.here.held.set(sha256("lives at 12 Elm"), "threat_found");
    refusedWith(await redact(w, document), "document_not_in_use");
  },

  "each reason a copy cannot be made for is given as the redactor gives it, and nothing waits": async (state, env) => {
    const refuses = { code: "place_unknown" as RedactorCode };
    const w = await world(state, env, {
      redactor: async () => ({ ok: false, code: refuses.code, detail: null, place: 0, shownAt: [] }) as never,
    });
    const document = await brought(w, "lives at 12 Elm");
    for (const code of ["kind_not_redacted", "place_unknown", "file_unreadable", "removal_unproven"] as const) {
      refuses.code = code;
      refusedWith(await redact(w, document), code);
      const { redactions, refused } = await w.done("ann", redactionsOf, { document });
      assert.deepEqual([redactions, refused?.why], [[], code]);
    }
  },

  "a kind no redactor makes a copy of is refused, and so is a citation with no bytes": async (state, env) => {
    const w = await world(state, env);
    refusedWith(await redact(w, await brought(w, "a letter")), "kind_not_redacted");
    const { recordUncaptured } = await import("../../contract.ts");
    const cited = await w.done("ann", recordUncaptured, {
      source: { words: "the roll book" },
      why: "read at the counter",
      weighing: FACT,
      purpose: { question: null, project: null },
    });
    refusedWith(await redact(w, cited.document), "nothing_captured");
  },

  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  "places a machine flags wait for a member, who takes them up or passes them over": async (state, env) => {
    const w = await world(state, env, { redactor: redactor("12 Elm") });
    const document = await brought(w, "lives at 12 Elm");
    const other = { ...REMOVAL, place: { at: "metadata", field: "Author" } } as const;
    assert.deepEqual(await w.done("run", flagForRedaction, { document, removals: [REMOVAL, other] }), { flagged: 2 });
    refusedWith(await w.ask("run", flagForRedaction, { document: "INFO-x", removals: [REMOVAL] }), "document_unknown");
    refusedWith(
      await w.ask("run", flagForRedaction, { document, removals: [{ ...REMOVAL, reason: " " }] }),
      "words_malformed",
    );
    const standing = async () =>
      (await w.done("ann", redactionsOf, { document })).candidates.map(({ candidate, byAssistant }) => [
        candidate,
        byAssistant,
      ]);
    assert.deepEqual(await standing(), [
      [1, true],
      [2, true],
    ]);
    value(await redact(w, document));
    assert.deepEqual(await standing(), [[2, true]]);
    assert.deepEqual(await w.done("bo", passOverCandidates, { document, candidates: [1, 2, 9] }), { passed: 1 });
    assert.deepEqual(await standing(), []);
  },

  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "an open original stays as it is beside its copy, and one that may not be held is expunged by itself": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactor("12 Elm"), forgetters: ["intake-file-safety"] });
    const document = await brought(w, "lives at 12 Elm");
    const { redaction } = value(await redact(w, document));
    w.here.hold = true;
    const both = await Promise.all([1, 2].map(() => approve(w, redaction)));
    assert.deepEqual(both.map((one) => (one.ok ? "approved" : one.code)).sort(), ["approved", "redaction_approved"]);
    const [done] = (await w.done("bo", redactionsOf, { document })).redactions;
    const copy = done?.approved?.document ?? "";
    assert.equal((await w.heldBy("cy", document)).capture, sha256("lives at 12 Elm"));
    assert.equal((await w.heldBy("cy", copy)).redactedFrom, document);
    assert.deepEqual(documentsGone(w.capturing, null, 5).gone, []);
    w.here.hold = false;
    value(await expunge(w, "bo", document, CONFIDENTIAL));
    assert.deepEqual(w.here.forgotten, [`intake-file-safety ${document}`]);
    await cleared(w);
    assert.equal(await hasFile(w.files, sha256("lives at 12 Elm")), false);
    const left = await w.heldBy("cy", copy);
    assert.deepEqual([left.capture, left.redactedFrom], [sha256("lives at [removed]"), null]);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an expunged document is gone from everywhere here, with its parts and its files, and says so": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { forgetters: ["intake-file-safety", "intake-acquisition"] });
    w.net.on(PAGE, { headers: { "content-type": "text/html" }, body: html('<img src="/seal.png"><a href="/x">x</a>') });
    w.net.on("https://records.example.gov/seal.png", { headers: { "content-type": "image/png" }, body: "a seal" });
    const { document, capture } = await w.captured("ann", PAGE);
    await w.settle();
    refusedWith(await expunge(w, "ann", document, UNLAWFUL, ""), "words_malformed");
    refusedWith(await expunge(w, "ann", document, { ground: "court_order", order: " " }), "ground_incomplete");
    const demand = (demandKind: string, named: string): ExpungeGround => ({
      ground: "lawful_demand",
      demandKind,
      demand: named,
    });
    refusedWith(await expunge(w, "ann", document, demand("records_act_order", "")), "ground_incomplete");
    refusedWith(await expunge(w, "ann", document, demand("because_i_say_so", "letter 4")), "demand_kind_unlisted");
    refusedWith(await expunge(w, "ann", "INFO-x"), "document_unknown");
    const done = value(await expunge(w, "ann", document, { ground: "court_order", order: "No. 7" }));
    assert.deepEqual(done, {
      expunged: document,
      ground: { ground: "court_order", order: "No. 7" },
      underHold: false,
      cutFrom: [],
      stillHeld: [],
    });
    refusedWith(await w.ask("ann", partsOf, { document, after: null, limit: 5 }), "document_unknown");
    refusedWith(await w.ask("ann", linksOf, { document, after: null, limit: 5 }), "document_unknown");
    assert.deepEqual(w.here.forgotten, [`intake-file-safety ${document}`, `intake-acquisition ${document}`]);
    assert.deepEqual(await w.receipts("operator", capture), []);
    const left = tombstones(w.start.store, 0, 500).tombstones;
    assert.ok(left.some(({ table, key }) => String(table) === "document" && key.document === document));
    assert.equal(JSON.stringify(left).includes("minutes"), false);
    await cleared(w);
    for (const digest of [capture, sha256("a seal")]) assert.equal(await hasFile(w.files, digest), false);
    refusedWith(await rawFiles(w.capturing).size(capture), "file_absent");
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold stops an expunging for confidentiality alone, and is told of each that went on under it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two, three] = [await brought(w, "one"), await brought(w, "two"), await brought(w, "three")];
    w.here.hold = true;
    refusedWith(await expunge(w, "ann", one, CONFIDENTIAL), "hold_in_place");
    assert.equal(value(await expunge(w, "ann", one, UNLAWFUL)).underHold, true);
    w.here.hold = null;
    refusedWith(await expunge(w, "ann", two, CONFIDENTIAL), "hold_unknown");
    value(await expunge(w, "bo", two, UNLAWFUL));
    w.here.hold = false;
    value(await expunge(w, "ann", three, CONFIDENTIAL));
    const { expunged, next } = expungedUnderHold(w.capturing, null, 9);
    assert.deepEqual(
      expunged.map(({ document, by, hold }) => [document, by, hold]),
      [
        [one, "ann", "in_place"],
        [two, "bo", "unknown"],
      ],
    );
    assert.deepEqual(expungedUnderHold(w.capturing, next, 9).expunged, []);
    assert.equal(documentsGone(w.capturing, null, 9).gone.length, 3);
  },

  "nothing is removed while a package named to forget has registered nothing": async (state, env) => {
    const w = await world(state, env, { forgetters: ["intake-file-safety"], unready: true });
    const document = await brought(w, "a letter");
    await assert.rejects(expunge(w, "ann", document));
    assert.equal((await w.heldBy("ann", document)).state, "collected");
    const [safety = "" as never] = w.start.forgetters;
    refusedWith(
      registerDocumentForgetter(w.capturing, w.start.forgetters.at(9) ?? ("@civicsmith/x" as never), () => undefined),
      "document_forgetter_unexpected",
    );
    value(registerDocumentForgetter(w.capturing, safety, () => undefined));
    refusedWith(
      registerDocumentForgetter(w.capturing, safety, () => undefined),
      "document_forgetter_registered",
    );
    value(await expunge(w, "ann", document));
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "where other documents hold the bytes still, who brought each in is told, as the ground allows": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const limited = await brought(w, "the list", { limitedTo: [TIPS] });
    const archive = await brought(w, zip({ name: "list.txt", body: "the list" }), { name: "z.zip" }, "bo");
    await w.settle();
    const inner = (await w.done("bo", heldAt, { at: { capture: sha256("the list") }, after: null, limit: 9 })).items
      .map(({ document }) => document)
      .find((document) => document !== limited);
    const holders = holdersOf(w.capturing, sha256("the list"));
    assert.deepEqual(Object.fromEntries(holders.map(({ document, tell }) => [document, tell])), {
      [limited]: { member: "ann" },
      [inner ?? ""]: { member: "bo" },
      [archive]: { member: "bo" },
    });
    // Cy sees neither the limited one nor any sign of it.
    const cut = value(await expunge(w, "ann", limited, CONFIDENTIAL));
    assert.deepEqual(cut.stillHeld, [inner, archive]);
    const told = async (who: CallerName) =>
      (await w.items(who)).map(({ subject, detail }) => [subject.id, detail.code]);
    assert.deepEqual(await told("bo"), [
      [inner, "confidential"],
      [archive, "confidential"],
    ]);
    const [gone] = documentsGone(w.capturing, null, 5).gone;
    assert.deepEqual(gone?.remains, { limitedTo: [TIPS], waits: null });
    const other = value(await expunge(w, "bo", inner ?? "", UNLAWFUL));
    assert.deepEqual(other.stillHeld, [archive]);
    assert.deepEqual(
      (await told("bo")).map(([subject, ground]) => [subject, ground]),
      [
        [archive, "confidential"],
        [archive, "unlawful_to_hold"],
      ],
    );
    value(
      await expunge(w, "bo", archive, { ground: "lawful_demand", demandKind: "records_act_order", demand: "letter 4" }),
    );
    assert.deepEqual(await told("bo"), []);
    await cleared(w);
    assert.deepEqual(
      documentsGone(w.capturing, null, 5).gone.map(({ remains }) => remains),
      [null, null, null],
    );
    assert.equal(await hasFile(w.files, sha256("the list")), false);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a confidence is not told by the notice of its removal, and a file that waits is told of by its digest": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const limited = await brought(w, "the list", { limitedTo: [TIPS] });
    const own = await brought(w, "the list", {}, "cy");
    value(await waitingFiles(w.capturing).put(sha256("the list"), bytesOf("the list")));
    const done = value(await expunge(w, "ann", limited, CONFIDENTIAL));
    assert.deepEqual(done.stillHeld, [own]);
    assert.deepEqual(await w.items("cy"), []);
    assert.equal(documentsGone(w.capturing, null, 5).gone[0]?.remains?.waits, sha256("the list"));
    value(await expunge(w, "cy", own, UNLAWFUL));
    value(await waitingFiles(w.capturing).drop(sha256("the list")));
    assert.equal(documentsGone(w.capturing, null, 5).gone[0]?.remains, null);
  },

  "a purge leaves no file behind, though it says nothing of what it cleared": async (state, env) => {
    const w = await world(state, env);
    const kept = await brought(w, "kept");
    const purged = await brought(w, "purged");
    await w.settle();
    value(await w.purge({ form: "bundle", bundle: id(purged) }));
    w.clock.advance(25 * HOUR);
    await w.settle();
    assert.equal(await hasFile(w.files, sha256("purged")), false);
    assert.equal((await w.heldBy("ann", kept)).capture, sha256("kept"));
    value(await w.purge({ form: "whole" }));
    w.clock.advance(25 * HOUR);
    await w.settle();
    assert.equal(await hasFile(w.files, sha256("kept")), false);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a paid result's address is cut in every place that kept it, and its letter lowered once it is marked": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const paid = new Set<string>();
    value(registerPaidReader(w.capturing, (document) => paid.has(document)));
    refusedWith(
      registerPaidReader(w.capturing, () => null),
      "paid_reader_registered",
    );
    const address = "https://search.example.com/results/people?name=jane+roe";
    w.net.on(address, {
      headers: { "content-type": "text/html" },
      body: html(`<a href="#top">up</a><a href="/other">other</a><img src="/p.png">`),
    });
    const { document } = await w.captured("ann", address);
    await w.settle();
    refusedWith(await cut(w, "bo", document), "not_the_capturer");
    refusedWith(await cut(w, "ann", "INFO-x", "2026-12-22T09:30:00.000Z"), "document_unknown");
    refusedWith(await cut(w, "ann", document, undefined, "https://search.example.com/elsewhere"), "address_not_cut");
    w.here.hold = true;
    refusedWith(await cut(w, "ann", document), "hold_in_place");
    w.here.hold = null;
    refusedWith(await cut(w, "ann", document), "hold_unknown");
    w.here.hold = false;
    const kept = "https://search.example.com/results/people";
    assert.deepEqual(value(await cut(w, "ann", document)), { address: kept, wholeElsewhere: false });
    paid.add(document);
    const held = await w.heldBy("ann", document);
    assert.deepEqual([held.address, held.addressCut, held.name], [kept, true, null]);
    // Fetched with no login it is public by what it is, and no mark lowers it.
    assert.equal(held.grade.lowered, false);
    assert.equal(newerDocuments(w.capturing)(document), null);
    const [observed] = value(transportOf(w.capturing, await w.as("ann"), document));
    assert.deepEqual([observed?.servedFrom, observed?.headers, observed?.status], [kept, [], 200]);
    // Its links and the page as it looked are made again at the next firing.
    await w.fire();
    const links = (await w.done("ann", linksOf, { document, after: null, limit: 9 })).items;
    assert.equal(links.length, 2);
    const at = await w.done("ann", heldAt, { at: { address }, after: null, limit: 9 });
    assert.deepEqual(at.items, []);
    // Nothing in the storage object holds what was searched for.
    for (const { name } of state.storage.sql
      .exec(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf%' ESCAPE '\\' AND name NOT LIKE 'sqlite%'",
      )
      .toArray())
      for (const row of state.storage.sql.exec(`SELECT * FROM "${String(name)}"`).toArray())
        assert.equal(/jane/i.test(JSON.stringify(row)), false, `${String(name)}: ${JSON.stringify(row).slice(0, 600)}`);
    assert.deepEqual(value(await cut(w, "ann", document, undefined, "https://search.example.com/results")), {
      address: "https://search.example.com/results",
      wholeElsewhere: false,
    });
  },

  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  "a cut whose transaction has committed leaves the alarm set for what is made again, once it is armed for": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const address = "https://search.example.com/results/people?name=jane+roe";
    w.net.on(address, { headers: { "content-type": "text/html" }, body: html("<p>one</p>") });
    const { document } = await w.captured("ann", address);
    await w.settle();
    value(await cut(w, "ann", document));
    const isDue = () => w.alarm() !== null && Date.parse(w.alarm() ?? "") <= w.clock.now();
    assert.equal(isDue(), false);
    await armCapture(w.capturing);
    assert.equal(isDue(), true);
  },

  "a public capture by another keeps the address whole, and what is still to come of a cut page is given up": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const address = "https://search.example.com/r?q=roe";
    let turn = 0;
    w.net.on(address, () => ({
      headers: { "content-type": "text/html" },
      body: html(`<p>${(turn += 1)}</p><img src="/a.png"><img src="/b.png">`),
    }));
    w.net.on(/\/[ab]\.png$/, () => {
      w.clock.advance(9000);
      return { headers: { "content-type": "image/png" }, body: "p" };
    });
    const theirs = await w.captured("bo", address);
    w.clock.advance(MINUTE);
    await w.settle();
    const mine = await w.captured("ann", address);
    assert.equal(mine.page?.outstanding, 1);
    assert.equal(value(await cut(w, "ann", mine.document)).wholeElsewhere, true);
    assert.equal((await w.heldBy("ann", theirs.document)).address, address);
    const before = w.net.asked().length;
    w.clock.advance(HOUR);
    await w.settle();
    assert.deepEqual(
      w.net
        .asked()
        .slice(before)
        .filter((asked) => asked.includes("search.example.com")),
      [],
    );
    const { items } = await w.done("ann", partsOf, { document: mine.document, after: null, limit: 9 });
    assert.deepEqual(
      items.map(({ held, why }) => (held === null ? why : "held")),
      ["held", "address_cut_back"],
    );
    const { items: requests } = await w.done("ann", captureRequests, { which: "all", after: null, limit: 9 });
    assert.equal(requests[0]?.address, "https://search.example.com/r");
  },
});
