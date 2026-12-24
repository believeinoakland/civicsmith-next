// What is taken away: a document for good, what stands in a redacted copy's place, and a paid result's address.
import assert from "node:assert/strict";
import { FETCH_PACKAGE, keepBrowser } from "@civicsmith/intake-fetch";
import { sha256 } from "@civicsmith/kernel-grammar";
import { PROVENANCE_PACKAGE } from "@civicsmith/kernel-provenance";
import { askHold, fileKey, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { LOOKS_PACKAGE } from "@civicsmith/slice-looks";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { actor, aiIn, bytesOf, DUES, HOUR, SCHEDULER, TIPS, value, type Who, type World } from "@civicsmith/world";
import {
  type ArrivalNamed,
  approveRedaction,
  arrivalNamed,
  arrivalsOf,
  beginUpload,
  CAPTURE_PACKAGE,
  captureRequests,
  cutPaidAddress,
  documentsGone,
  expungeDocument,
  expungedUnderHold,
  type FileStated,
  filesArrived,
  finishUpload,
  flagForRedaction,
  gradeOf,
  handOver,
  heldDocument,
  holdersOf,
  type InformationId,
  passOverCandidates,
  putUploadPart,
  type Redactor,
  type RemovalPlace,
  redactDocument,
  redactionsOf,
  registerPublishedReader,
  registerRunReader,
  requestCapture,
} from "../../contract.ts";
import type { Filing } from "../../src/filing.ts";
import { insert, remove, type Table } from "../../src/rows.ts";
import { arrivalRows, docRow, purposeRows } from "../../src/sight.ts";
import {
  ACCOUNT,
  COPY_TOLD,
  ENTRY,
  GONE_APART,
  GONE_PUBLISHED,
  IN_FOLDER,
  PART,
  PURPOSE,
  STILL_HELD,
  STILL_HOLDER,
  WAITING,
} from "../../src/tables.ts";
import { filed, served, stated } from "./filed.ts";
import { capturingOf, forgottenOf, heldForOf, outsideOf, stateOf, world } from "./world.ts";

const [ann, bo] = [actor("ann"), actor("bo")];
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const CONFIDENTIAL = { ground: "confidential" } as const;
const reason = "It may not be held.";
const expunge = (w: World, who: Who, document: string, ground: typeof UNLAWFUL | typeof CONFIDENTIAL = UNLAWFUL) =>
  w.done(who, expungeDocument, { document, ground, reason });
const gone = (w: World) => documentsGone(capturingOf(w), null, 100).gone;
const itemsOf = async (w: World, who: Who) =>
  (await w.items(who, CAPTURE_PACKAGE)).filter((one) => one.kind.name === "removed_bytes_held");
/** Writes a row by hand, where what writes it is another section's. */
const write = <S extends object>(w: World, table: Table<never>, row: S) =>
  void stateOf(w).transact(null, (tx) => ({ ok: true as const, value: insert(tx, table, row as never) }));
const heldIn = (w: World, table: TableDeclaration): number =>
  stateOf(w).rows(sql`SELECT 1 AS held FROM ${table}`).length;
const isHeld = async (w: World, env: CasesEnv, digest: string): Promise<boolean> =>
  (await env.FILES.head(fileKey(w.filesName, "captured", digest as never))) !== null;

/** Has the redactor answer what a case says. */
const redactsBy = (w: World, redactor: Redactor) => Object.assign(stateOf(w).given, { redactor });
const makes =
  (text: string, meanwhile: () => Promise<unknown> = async () => {}): Redactor =>
  async (_original, read) => {
    assert.ok(await read(0, 4));
    await meanwhile();
    const told = { leftOut: ["file_details"], unsought: [], stillShown: [], unread: [] } as const;
    return { ok: true, value: { bytes: bytesOf(text), mediaType: "text/plain", ...told } };
  };
const HERE = { made: "here", shownElsewhere: "refuse" } as const;
const place: RemovalPlace = { at: "extent", extent: { kind: "lines", from: 1, to: 2 } };
const removals = [{ place, class: "home_address", reason: "A home address" }] as const;

export const Cases = casesObject({
  "a removal leaves nothing of the document but that it was done, and asks who, why and the hold first": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const address = "https://records.example.gov/files/word-in-address";
    const text = "word-in-text of a letter";
    const document = await filed(w, "ann", text, {
      ...stated(address),
      name: "word-in-name.txt",
      note: "word-in-note",
      askedFor: [{ question: null, project: TIPS, asker: ann, at: new Date(0).toISOString() as never }],
    });
    const digest = sha256(bytesOf(text));
    const part = bytesOf("word-in-part");
    const partDigest = sha256(part);
    const other = await filed(w, "ann", "another document", {});
    write(w, PART as never, {
      document,
      seq: 0,
      address: "https://records.example.gov/word-in-part.css",
      kind: "stylesheet",
      capture: partDigest,
      bytes: part.length,
      reused: false,
      unprotected: false,
      signed_in: false,
    });
    write(w, ACCOUNT as never, {
      n: 1,
      document,
      by_actor: ann,
      at: new Date(0).toISOString(),
      words: "word-in-account",
      signature: "s",
      key_json: {},
    });
    await w.done("ann", flagForRedaction, {
      document,
      removals: [{ place, class: "other", reason: "word-in-reason" }],
    });
    redactsBy(w, makes("word-in-copy"));
    await w.done("ann", redactDocument, { document, removals, copy: HERE });
    await w.settle();
    assert.equal(await isHeld(w, env, digest), true);

    const ask = (who: Who, given: object = {}, password?: string) =>
      w.refused(who, expungeDocument, { document, ground: CONFIDENTIAL, reason, ...given } as never, {
        ...(password === undefined ? {} : { password }),
      });
    assert.equal(await ask("ann", {}, "not it"), "password_wrong");
    assert.equal(await ask("ann", { document: "INFO-2026-nothing" }), "document_unknown");
    assert.equal(await ask("ann", { ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "a letter", demand: "No. 4" };
    assert.equal(await ask("ann", { ground: demand }), "demand_kind_unlisted");
    assert.equal(await ask("ann", { reason: "  " }), "words_malformed");
    w.here.hold = document;
    assert.equal(await ask("ann"), "hold_in_place");
    w.here.hold = null;
    assert.equal(await ask("ann"), "hold_unknown");
    const bob = w.here.members.get("bo");
    assert(bob !== undefined);
    bob.contributes = false;
    assert.equal(await ask("bo"), "capability_missing");
    bob.contributes = true;
    assert.equal((await w.done("ann", heldDocument, { document })).name, "word-in-name.txt");
    assert.deepEqual([gone(w), forgottenOf(w)], [[], []]);

    // The other grounds go on under a hold, and say so.
    w.here.hold = document;
    assert.deepEqual(await expunge(w, "bo", document), {
      expunged: document,
      ground: UNLAWFUL,
      underHold: true,
      cutFrom: [],
      stillHeld: [],
    });
    assert.deepEqual(forgottenOf(w), [document]);
    const at = gone(w)[0]?.at;
    assert.deepEqual(gone(w), [
      { position: 1, document, ground: UNLAWFUL, by: bo, at, remains: null, stillHeld: [], publishedIn: [] },
    ]);
    assert.deepEqual(
      expungedUnderHold(capturingOf(w), null, 10).expunged.map(({ hold, document: which }) => [hold, which]),
      [["in_place", document]],
    );
    w.here.hold = false;
    await expunge(w, "ann", other);
    assert.equal(expungedUnderHold(capturingOf(w), null, 10).expunged.length, 1);
    assert.equal(await ask("ann"), "document_unknown");
    assert.equal(await w.refused("ann", heldDocument, { document }), "document_unknown");

    await w.settle();
    for (const word of ["word-in", digest, partDigest, sha256(bytesOf("word-in-copy"))])
      for (const of of [CAPTURE_PACKAGE, PROVENANCE_PACKAGE, FETCH_PACKAGE])
        assert.deepEqual(w.keeps(of, word), [], `${word} in ${of.name}`);
    assert.equal(await isHeld(w, env, digest), false);
    assert.equal(await isHeld(w, env, sha256(bytesOf("word-in-copy"))), false);
    assert.equal(heldIn(w, PURPOSE), 0);
  },

  "whoever holds the removed bytes still is told as far as the ground allows, until nobody does": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const text = "the same letter";
    const digest = sha256(bytesOf(text));
    const limited = await filed(w, "ann", text, { limitedTo: [TIPS] });
    const others = await filed(w, "ann", text, { limitedTo: [DUES] });
    const open = await filed(w, "dee", text);
    const archive = await filed(w, "cy", "an archive, as if it were one", { limitedTo: [DUES] });
    const inside = { name: "a.txt", bytes: 5, state: "document" };
    write(w, ENTRY as never, { document: archive, idx: 0, ...inside, filed_as: others });

    // The answer names what the caller may see, and those told of a confidence are those who shared it.
    const first = await expunge(w, "bo", limited, CONFIDENTIAL);
    assert.deepEqual(first.stillHeld, [open]);
    assert.deepEqual(gone(w)[0]?.remains, { limitedTo: [TIPS], waits: null });
    const [told, ...more] = await itemsOf(w, "bo");
    assert.deepEqual(more, []);
    assert.partialDeepStrictEqual(told, {
      subject: { kind: "document", id: open },
      options: [{ on: { kind: "document", id: open } }],
      detail: { code: "confidential" },
      addressed: [{ to: "member", member: "dee" }],
    });
    for (const who of ["cy", "dee"]) assert.deepEqual(await itemsOf(w, who), []);
    // Nothing that travels tells of it.
    assert.deepEqual([heldIn(w, STILL_HELD), heldIn(w, STILL_HOLDER), heldIn(w, GONE_APART)], [0, 0, 1]);

    // On another ground each who sees a holder is told the ground and the day.
    const second = await w.done("cy", expungeDocument, {
      document: others,
      ground: { ground: "court_order", order: "No. 7" },
      reason,
    });
    assert.deepEqual(new Set(second.stillHeld), new Set([open, archive]));
    const seen = async (who: Who) =>
      (await itemsOf(w, who)).map((one) => [one.subject.id, one.detail.code, one.addressed]);
    const day = new Date(w.clock.now()).toISOString().slice(0, 10);
    const toDee = [{ to: "member", member: "dee" }];
    assert.deepEqual(await seen("dee"), [[open, "court_order", toDee]]);
    assert.deepEqual(await seen("cy"), [
      [open, "court_order", toDee],
      [archive, "court_order", [{ to: "member", member: "cy" }]],
    ]);
    const items = await itemsOf(w, "cy");
    assert.deepEqual(
      items.map((one) => one.id),
      [`capture-3:${open}.court_order.${day}`, `capture-3:${archive}.court_order.${day}`],
    );
    assert.equal(JSON.stringify(items).includes(others), false);
    // A page of one is read on to the next.
    assert.equal((await w.items("cy", CAPTURE_PACKAGE, 1)).length, 1);
    // Once its bringer has left the administrators are told of what is open.
    const dee = w.here.members.get("dee");
    assert(dee !== undefined);
    dee.active = false;
    assert.deepEqual(holdersOf(capturingOf(w), digest), [
      { document: open, tell: "administrators" },
      { document: archive, tell: { member: "cy" } },
    ]);
    dee.active = true;

    // It is kept while a file of the bytes waits, or a document holds them, and no longer.
    write(w, WAITING as never, { digest, bytes: text.length, kind: {}, at: new Date(0).toISOString() });
    await expunge(w, "dee", open);
    // The archive holds them yet, though what its file was held as went before.
    assert.deepEqual(
      (await seen("cy")).map(([, ground]) => ground),
      ["unlawful_to_hold", "court_order"],
    );
    assert.deepEqual(
      gone(w).map((one) => one.remains),
      [
        { limitedTo: [TIPS], waits: null },
        { limitedTo: [DUES], waits: null },
        { limitedTo: null, waits: digest },
      ],
    );
    assert.deepEqual(holdersOf(capturingOf(w), digest), [{ document: archive, tell: { member: "cy" } }]);
    stateOf(w).transact(null, (tx) => ({ ok: true as const, value: remove(tx, WAITING, { digest }) }));
    await w.purge(archive);
    await w.settle();
    assert.deepEqual(
      gone(w).map((one) => one.remains),
      [null, null, null],
    );
    assert.deepEqual([heldIn(w, STILL_HELD), heldIn(w, STILL_HOLDER), heldIn(w, GONE_APART)], [0, 0, 0]);
    assert.deepEqual(w.keeps(CAPTURE_PACKAGE, digest), []);
  },

  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a removal names what in public carries the bytes, also once they were removed before, and of a confidence nothing":
    async (storage, env) => {
      const w = world(storage, env);
      const text = "the list that a published case carries";
      const digest = sha256(bytesOf(text));
      const places = [
        { case: "CASE-2026-aaaaaaaaaaaaaaaa", edition: 2 },
        { case: "CASE-2026-bbbbbbbbbbbbbbbb", entry: 5 },
      ] as never[];
      const asked: string[] = [];
      const reader = (capture: string) => {
        asked.push(capture);
        return capture === digest ? places : [];
      };
      assert.ok(registerPublishedReader(capturingOf(w), reader).ok);

      await expunge(w, "ann", await filed(w, "ann", "what nothing in public carries"));
      await expunge(w, "ann", await filed(w, "ann", text));
      await w.settle();
      await expunge(w, "bo", await filed(w, "bo", text));
      assert.equal(asked.length, 3);
      await expunge(w, "ann", await filed(w, "ann", text), CONFIDENTIAL);
      await w.settle();
      assert.deepEqual(
        gone(w).map((one) => one.publishedIn),
        [[], places, places, null],
      );
      // A confidence is asked of nobody and leaves no row, and nothing kept tells the bytes.
      assert.deepEqual([asked.length, heldIn(w, GONE_PUBLISHED)], [3, 2]);
      assert.deepEqual(w.keeps(CAPTURE_PACKAGE, digest), []);
    },

  "each sending of one file has a name that outlives the file, and a removal says what holds the bytes yet": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const capturing = capturingOf(w);
    const bytes = bytesOf("sent by two people");
    const send = async (who: Who, limitedTo: FileStated["limitedTo"] = null) => {
      w.clock.advance(1);
      const { upload } = await w.done(who, beginUpload, {
        sha256: sha256(bytes),
        bytes: bytes.length,
        name: "sent.txt",
        mediaType: null,
        arrival: { came: "given", from: "a clerk", where: null },
        evidence: "document",
        letter: "B",
        weighing: { classification: "fact", criticality: "supporting" },
        purpose: { question: null, project: null },
        limitedTo,
      });
      await w.done(who, putUploadPart, { upload, index: 0, bytes });
      const { document, arrival } = await w.done(who, finishUpload, { upload });
      return { document, arrival: arrival ?? assert.fail("a sending has no name") };
    };
    const shared = await send("ann", [TIPS]);
    const closed = await send("cy", [DUES]);
    const first = await send("ann");
    const second = await send("bo");
    const { document } = first;
    assert.equal(second.document, document);
    assert.equal(new Set([shared, closed, first, second].map((one) => one.arrival)).size, 4);

    const named = ({ arrival }: { readonly arrival: string }): ArrivalNamed | null =>
      arrivalNamed(capturing, arrival as never);
    const arrivals = arrivalsOf(capturing, document);
    assert.deepEqual(
      arrivals.map(({ arrival, by }) => [arrival, by]),
      [
        [first.arrival, ann],
        [second.arrival, bo],
      ],
    );
    assert.deepEqual(
      [named(first), named(second)],
      [
        { document, arrived: arrivals[0] },
        { document, arrived: arrivals[1] },
      ],
    );
    for (const never of [document, "ARRV-2026-aaaaaaaaaaaaaaaa", ""]) assert.equal(named({ arrival: never }), null);

    // Of a confidence nothing is said, though the bytes are held by two more.
    await expunge(w, "ann", shared.document, CONFIDENTIAL);
    // Another ground names every holder, of whichever sight, and no longer once that one goes too.
    await expunge(w, "bo", document);
    assert.deepEqual(
      [named(first), named(second)],
      [
        { document, arrived: null },
        { document, arrived: null },
      ],
    );
    const told = () => gone(w).map((one) => one.stillHeld);
    assert.deepEqual(told(), [null, [closed.document]]);
    // The same bytes sent again are another document, by another name, and no holder from before.
    const anew = await send("ann");
    assert.notEqual(anew.document, document);
    assert.deepEqual(told(), [null, [closed.document]]);
    await expunge(w, "cy", closed.document);
    await w.settle();
    assert.deepEqual(told(), [null, [], [anew.document]]);
    assert.deepEqual(
      [shared, first, second, closed].map((one) => named(one)),
      [shared, first, second, closed].map((one) => ({ document: one.document, arrived: null })),
    );
    assert.equal(named(anew)?.arrived?.by, ann);
  },

  "places are flagged and passed over, and a copy that can't be made says why to who asked": async (storage, env) => {
    const w = world(storage, env);
    const document = await filed(w, "ann", "a letter with a home address", { limitedTo: [TIPS] });
    const flag = (who: Who, reasons: readonly string[]) =>
      w.done(who, flagForRedaction, {
        document,
        removals: reasons.map((why, page) => ({ place: { at: "page", page }, class: "health", reason: why }) as const),
      });
    // Elsewhere another place was flagged first: a number here tells nothing of it.
    const elsewhere = await filed(w, "cy", "another letter", { limitedTo: [DUES] });
    await w.done("cy", flagForRedaction, { document: elsewhere, removals });
    assert.deepEqual(await flag(aiIn(TIPS), ["one", "two"]), { flagged: 2 });
    assert.deepEqual(await flag("bo", ["one", "two", "three"]), { flagged: 1 });
    assert.equal(await w.refused("cy", redactionsOf, { document }), "document_unknown");
    assert.equal(await w.refused("bo", flagForRedaction, { document, removals: [] }), "arguments_malformed");
    assert.deepEqual(await w.done("bo", passOverCandidates, { document, candidates: [2, 9] }), { passed: 1 });
    const read = await w.done("ann", redactionsOf, { document });
    assert.deepEqual(
      read.candidates.map((one) => [one.candidate, one.reason, one.byAssistant]),
      [
        [1, "one", true],
        [3, "three", false],
      ],
    );

    const ask = (given: object = {}) =>
      w.refused("bo", redactDocument, { document, removals, copy: HERE, ...given } as never);
    assert.equal(await ask(), "kind_not_redacted");
    const shownAt = [{ kind: "lines", from: 8, to: 8 }];
    redactsBy(w, async () => ({ ok: false, code: "still_shown", detail: "still_shown" as never, place: 0, shownAt }));
    assert.equal(await ask(), "still_shown");
    assert.partialDeepStrictEqual((await w.done("bo", redactionsOf, { document })).refused, {
      why: "still_shown",
      shownAt,
    });
    assert.equal((await w.done("ann", redactionsOf, { document })).refused, null);
    redactsBy(w, makes("a letter with a home address"));
    assert.equal(await ask(), "copy_unchanged");
    assert.equal(await ask({ removals: [] }), "arguments_malformed");
    heldForOf(w).set(sha256(bytesOf("a letter with a home address")), "waiting_for_scan");
    assert.equal(await ask(), "document_not_in_use");
    heldForOf(w).clear();

    // The original goes while the copy is made: nothing of either is kept.
    redactsBy(
      w,
      makes("a copy made too late", () => expunge(w, "ann", document)),
    );
    assert.equal(await ask(), "document_unknown");
    await w.settle();
    assert.equal(await isHeld(w, env, sha256(bytesOf("a copy made too late"))), false);
    assert.deepEqual(w.keeps(CAPTURE_PACKAGE, sha256(bytesOf("a copy made too late"))), []);
  },

  "a copy is approved once it could be looked at, by who may open the original, and outlives it": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const weighing = { classification: "judgment", criticality: "crucial" } as const;
    const document = await filed(w, "ann", "a letter with a home address", {
      limitedTo: [TIPS],
      name: "word-in-name.txt",
      note: "word-in-note",
      askedFor: [{ question: null, project: DUES, asker: ann, at: new Date(0).toISOString() as never }],
      weighing: { weighing, by: ann },
    });
    const copyText = "a letter with [removed]";
    const copy = sha256(bytesOf(copyText));
    redactsBy(w, makes(copyText));
    heldForOf(w).set(copy, "waiting_for_scan");
    const made = await w.done("bo", redactDocument, { document, removals, copy: HERE });
    assert.partialDeepStrictEqual(made, { made: "here", copy, by: "bo", heldFrom: "waiting_for_scan", approved: null });
    await w.settle();
    assert.partialDeepStrictEqual(filesArrived(capturingOf(w), null, 10).files.at(-1), {
      is: "waiting_copy",
      capture: copy,
      document,
      name: null,
    });
    const { redaction } = made;
    const approve = (who: Who, copyTo: "team" | "as_original", why = "Nothing of it is left.") =>
      w.refused(who, approveRedaction, { redaction, copyTo, reason: why });
    assert.equal(await approve("cy", "team"), "redaction_unknown");
    assert.equal(await approve("ann", "team"), "copy_not_in_use");
    heldForOf(w).clear();
    assert.equal(await approve("bo", "team"), "not_the_receiver");
    assert.equal(await approve("ann", "team", " "), "words_malformed");

    const done = await w.done("ann", approveRedaction, { redaction, copyTo: "team", reason: "Nothing is left." });
    const as = done.approved?.document as InformationId;
    assert.partialDeepStrictEqual(done, { copy, heldFrom: null, approved: { by: "ann" } });
    assert.equal(await approve("ann", "team"), "redaction_approved");
    // Whoever sees the copy alone is told what was withheld, and nothing else of the original.
    const seen = await w.done("dee", heldDocument, { document: as });
    assert.partialDeepStrictEqual(seen, {
      name: null,
      note: null,
      limitedTo: null,
      redactedFrom: null,
      weighing: { ...weighing, by: "ann" },
      grade: { letter: "B", rests: "original" },
      redacted: {
        withheld: [{ class: "home_address", reason: "A home address" }],
        made: "here",
        leftOut: ["file_details"],
      },
    });
    assert.equal(
      w.keeps(CAPTURE_PACKAGE, copy).some((table) => table.includes("redaction")),
      false,
    );

    // A copy the member made themselves, limited as the original is, is its holder's.
    const own = bytesOf("a letter blacked out by hand");
    const bring = async (bytes: Uint8Array) => {
      const { upload } = await w.done("bo", beginUpload, {
        sha256: sha256(bytes),
        bytes: bytes.length,
        name: "mine.txt",
        mediaType: null,
        arrival: { came: "given", from: "a clerk", where: null },
        evidence: "document",
        letter: "B",
        weighing,
        purpose: { question: null, project: null },
        limitedTo: null,
      });
      await w.done("bo", putUploadPart, { upload, index: 0, bytes });
      return { made: "by_member", upload } as const;
    };
    const spent = await bring(own);
    const second = await w.done("bo", redactDocument, { document, removals, copy: spent });
    assert.partialDeepStrictEqual(second, { made: "by_member", told: null, copy: sha256(own) });
    assert.equal(await w.refused("bo", redactDocument, { document, removals, copy: spent }), "upload_unknown");
    await w.done("ann", handOver, { documents: [document], to: bo, reason: "I am leaving." });
    // While an open page has the same bytes as a part, limiting the copy would keep nothing.
    const page = await filed(w, "cy", "a page of the letter");
    write(w, PART as never, {
      document: page,
      seq: 0,
      address: "https://records.example.gov/letter.txt",
      kind: "image",
      capture: sha256(own),
      bytes: own.length,
      reused: false,
      unprotected: false,
      signed_in: false,
    });
    const limiting = { redaction: second.redaction, copyTo: "as_original", reason: "It is gone." } as const;
    assert.equal(await w.refused("bo", approveRedaction, limiting), "held_openly");
    stateOf(w).transact(null, (tx) => ({ ok: true as const, value: remove(tx, PART, { document: page }) }));
    const kept = await w.done("bo", approveRedaction, {
      redaction: second.redaction,
      copyTo: "as_original",
      reason: "It is gone.",
    });
    const limited = kept.approved?.document as InformationId;
    assert.deepEqual((await w.done("bo", heldDocument, { document: limited })).limitedTo, [TIPS]);
    assert.equal(await w.refused("dee", heldDocument, { document: limited }), "document_unknown");
    assert.equal(docRow(stateOf(w), limited)?.holder, "bo");

    // A copy opened by the member it was handed on to tells the team nothing of who brought the original in.
    // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
    const third = "a letter with nothing left of it";
    redactsBy(w, makes(third));
    const { redaction: other } = await w.done("bo", redactDocument, { document, removals, copy: HERE });
    const opened = await w.done("bo", approveRedaction, { redaction: other, copyTo: "team", reason: "It is gone." });
    const byBo = opened.approved?.document as InformationId;
    assert.partialDeepStrictEqual(await w.done("dee", heldDocument, { document: byBo }), {
      weighing: { ...weighing, by: "bo" },
      grade: { letter: "B", rests: "original", by: null },
    });
    assert.deepEqual(purposeRows(stateOf(w), byBo), []);

    // The original goes, and the copy is told of as it was.
    await expunge(w, "ann", document, CONFIDENTIAL);
    assert.deepEqual(await w.done("dee", heldDocument, { document: as }), seen);
    assert.equal(value(gradeOf(capturingOf(w), await w.as("dee"), as)).letter, "B");
    assert.deepEqual(w.keeps(CAPTURE_PACKAGE, "word-in"), []);
  },

  "bytes a waiting copy holds are told of by its original, and once it is approved by the document it is": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    for (const ground of [UNLAWFUL, CONFIDENTIAL]) {
      const copyText = `a letter with [removed], ${ground.ground}`;
      const document = await filed(w, "ann", `a letter with a home address, ${ground.ground}`);
      redactsBy(w, makes(copyText));
      const { redaction } = await w.done("ann", redactDocument, { document, removals, copy: HERE });
      const same = await filed(w, "bo", copyText);
      await expunge(w, "bo", same, ground);
      const named = async () => (await itemsOf(w, "bo")).map((one) => one.subject.id);
      const told = () => gone(w).at(-1)?.stillHeld;
      const confidential = ground === CONFIDENTIAL;
      assert.deepEqual([await named(), told()], [[document], confidential ? null : [document]]);
      const done = await w.done("ann", approveRedaction, { redaction, copyTo: "team", reason: "Nothing is left." });
      const as = done.approved?.document as InformationId;
      assert.deepEqual([await named(), told()], [[as], confidential ? null : [as]]);
      await expunge(w, "ann", as, ground);
      await w.settle();
      assert.deepEqual(await itemsOf(w, "bo"), []);
    }
  },

  "a paid result's address is cut in every place that kept it, and a public copy keeps it whole": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const long = "https://paid.example.org/results/word-in-path?q=word-in-query";
    const signedIn = (address: string, by: string): Partial<Filing> => {
      const how = served(w, address, by);
      const observed = {
        ...how.observed,
        fetch: { ...(how.observed as never as { fetch: object }).fetch, signedInAs: "member" },
      };
      return { ...how, observed: observed as never, place: { site: "paid.example.org", whose: "own" } };
    };
    const named = { name: "word-in-path", nameFromAddress: true } as const;
    // Ann's own run asked for it publicly, and still waits.
    const { fetching, mandates, sources } = outsideOf(w);
    mandates.set("run", () => ({ member: ann, covers: () => true, finishes: false, directsLogin: () => false }));
    keepBrowser(fetching, await w.as("ann"));
    value(registerRunReader(capturingOf(w), () => ({ member: ann })));
    sources.set(long, () => ({ ok: false, code: "browser-unreachable", status: null }));
    const run = aiIn(TIPS);
    const { request } = await w.done(run, requestCapture, { address: long, page: "as_served", signIn: null });
    await w.settle();
    const mine = await filed(w, "ann", "a result", { ...signedIn(long, "ann"), ...named });
    const theirs = await filed(w, "bo", "another day's result", { ...signedIn(long.replace("https:", "http:"), "bo") });
    const inside = await filed(w, SCHEDULER, "a file in it", {
      by: ann,
      letter: null,
      askedFor: "as_its_source",
      observed: {
        route: "unpacked",
        container: sha256(bytesOf("a result")),
        containerDocument: mine,
        innerPath: "a.txt",
      },
    });
    // One that came as another of its document did is reached in provenance too, by its receipt's own instant.
    const twice = await filed(w, "ann", "brought twice at once");
    assert.equal(await filed(w, "ann", "brought twice at once", signedIn(long, "ann"), 0), twice);
    const at = arrivalRows(state, mine)[0]?.at;
    assert(at !== undefined);
    // A reason that is the address and nothing more goes with it, wherever one is kept.
    const why = [{ place, class: "home_address", reason: long }] as const;
    await w.done("ann", flagForRedaction, { document: mine, removals: why });
    write(w, COPY_TOLD as never, { document: theirs, withheld: why, made: "here", left_out: [], from_document: mine });
    const cut = async (who: Who, document: string, keep: string | null, over: "whole" | "bundle" = "whole") => {
      const ctx = await w.as(who);
      const asked = over === "whole" ? { form: "whole" } : { form: "bundle", bundle: document };
      const arrived = arrivalRows(state, document)[0]?.at ?? at;
      return askHold(state.given.store, asked as never, (hold) =>
        state.transact(ctx, (tx) => cutPaidAddress(capturingOf(w), tx, hold, ctx, document as never, arrived, keep)),
      );
    };
    assert.partialDeepStrictEqual(await cut("ann", "INFO-2026-nothing", null), { code: "document_unknown" });
    assert.partialDeepStrictEqual(await cut("bo", mine, null), { code: "not_the_capturer" });
    for (const keep of [
      "https://other.example.org/results",
      "https://paid.example.org/res?x=1",
      long,
      "https://paid.example.org/else",
    ])
      assert.partialDeepStrictEqual(await cut("ann", mine, keep), { code: "address_not_cut" }, keep);
    w.here.hold = true;
    assert.partialDeepStrictEqual(await cut("ann", mine, null), { code: "hold_in_place" });
    w.here.hold = false;
    await assert.rejects(cut("ann", mine, null, "bundle"));

    // What followed the path goes first, then a part of the path, from every arrival that came signed in.
    const path = "https://paid.example.org/results/word-in-path";
    assert.deepEqual(value(await cut("ann", mine, null)), { address: path, wholeElsewhere: false });
    assert.partialDeepStrictEqual(await w.done("dee", heldDocument, { document: mine }), {
      address: path,
      addressCut: true,
      name: "word-in-path",
    });
    const kept = "https://paid.example.org/results";
    assert.deepEqual(value(await cut("ann", mine, kept)), { address: kept, wholeElsewhere: false });
    await w.pass(HOUR);
    const asked = await w.done("ann", captureRequests, { which: "all", after: null, limit: 9 });
    assert.partialDeepStrictEqual(asked.items, [{ request, state: "withdrawn", address: kept }]);
    for (const of of [CAPTURE_PACKAGE, PROVENANCE_PACKAGE, FETCH_PACKAGE, LOOKS_PACKAGE])
      assert.deepEqual(w.keeps(of, "word-in"), [], of.name);
    assert.deepEqual(
      [mine, theirs, inside]
        .map((one) => arrivalRows(state, one)[0])
        .map((one) => one?.address ?? one?.through_address),
      [kept, kept, kept],
    );
    assert.equal((await w.done("dee", heldDocument, { document: mine })).name, null);

    // Another member's public copy keeps its own, and the member is told.
    const open = "https://open.example.org/list?q=a-word";
    const paid = await filed(w, "ann", "a list", signedIn(open, "ann"));
    const publicly = await filed(w, "bo", "the list, publicly", served(w, open, "bo"));
    // The folder of the longer address would say where it lay.
    write(w, IN_FOLDER as never, { document: paid, folder: 1, n: 1 });
    assert.deepEqual(value(await cut("ann", paid, null)), {
      address: "https://open.example.org/list",
      wholeElsewhere: true,
    });
    assert.equal(heldIn(w, IN_FOLDER), 0);
    assert.equal((await w.done("dee", heldDocument, { document: publicly })).address, open);
    assert.equal((await w.done("dee", heldDocument, { document: paid })).address, "https://open.example.org/list");
    await w.pass(HOUR);
  },
});
