// The docket: what an entry must be to be placed, what it stamps, and how it is read.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { NS_RATIFY } from "@civicsmith/found-signatures";
import { sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { orderedWords } from "@civicsmith/slice-case-document";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  appendDocketEntry,
  clearEntry,
  docketEntryAt,
  docketOf,
  type EntryBody,
  editionStanding,
  endOfGrant,
  entriesCarrying,
  entryKeys,
  entryTextOf,
  fileOfEntry,
  nextDocketEntry,
  readDocketPosition,
  readyEntry,
  registerEditions,
  startPublicDocket,
  type VerifiedEntry,
  verifyDocketEntry,
  WITHDRAWN_RESPONSE,
  writeDocketEntry,
} from "../../contract.ts";
import {
  ANA_M,
  BO_M,
  CY_M,
  captured,
  caseId,
  clearing,
  entryOf,
  everyRow,
  factsOf,
  file,
  keyOf,
  nowOf,
  order,
  PROJECT,
  place,
  publish,
  REPLY,
  refused,
  response,
  sign,
  signedEntry,
  today,
  unseal,
  value,
  withdrawal,
  world,
} from "./support.ts";

const of = caseId(1);
const WHAT_CHANGED = "We corrected how the dredging is described.";
const granted: EntryBody = {
  kind: "standing_granted",
  shelf: "listed",
  holder: "Bo Chen",
  reason: "The case is about his berth",
};
const takeBack = (entry: number): EntryBody => ({ kind: "take_back", shelf: "listed", entry, reason: "It was a slip" });
const newEdition = (whatChanged: readonly string[], newer = 2): EntryBody => ({
  kind: "new_edition",
  shelf: "listed",
  newer,
  whatChanged,
});

export const Cases = casesObject({
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  // canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
  "a response is placed whole, with its captured copy, and the edition is left as it was": async (state) => {
    const w = await world(state);
    refused(nextDocketEntry(w.docket, of), "case_unknown");
    refused(docketOf(w.docket, of, null, 5), "case_unknown");
    refused(docketEntryAt(w.docket, of, 1), "case_unknown");
    publish(w, of);
    assert.deepEqual(value(nextDocketEntry(w.docket, of)), { entry: 1, previous: null, newestEdition: 1 });
    assert.deepEqual(value(docketOf(w.docket, of, null, 5)), { items: [], next: null });
    const before = editionStanding(w.docket, { case: of, edition: 1 });

    const entry = entryOf(w, of, response());
    const copy = file(REPLY);
    const cleared = value(await clearing(w, entry));
    assert.equal(fileOfEntry(cleared), copy);
    refused(await readyEntry(w.docket, w.ctx, cleared), "file_not_carried", { file: copy });
    w.editions.stored.set(copy, { bytes: REPLY.length, removals: 0 });
    assert.deepEqual(entriesCarrying(w.docket, copy), []);
    const ready = value(await readyEntry(w.docket, w.ctx, cleared));
    w.clock.advance(1_000);
    const placed = value(appendDocketEntry(w.docket, ready));
    assert.deepEqual(placed, { entry: 1, publishedAt: nowOf(w), placed: "now" });

    const text = writeDocketEntry(entry);
    const read = value(docketEntryAt(w.docket, of, 1));
    assert.ok("text" in read.says);
    assert.deepEqual(
      { ...read, says: { text: read.says.text, entry: read.says.entry } },
      {
        entry: 1,
        date: today(w),
        kind: "response",
        sha256: sha256(text),
        key: keyOf(w, ANA_M).key,
        publishedAt: nowOf(w),
        delivered: "by_signer",
        takenBack: null,
        copyDeleted: null,
        says: { text, entry },
      },
    );
    const docket = { case: of, entry: 1 };
    assert.deepEqual(entriesCarrying(w.docket, copy), [
      { docket, as: "captured_copy", bytes: REPLY.length, withheld: null, deletedBy: null },
    ]);
    assert.deepEqual(entriesCarrying(w.docket, sha256(text)), [
      { docket, as: "entry", bytes: text.length, withheld: null, deletedBy: null },
    ]);
    assert.deepEqual([entryTextOf(w.docket, sha256(text)), entryTextOf(w.docket, copy)], [text, null]);
    assert.deepEqual(entryKeys(w.docket), [keyOf(w, ANA_M).key]);
    assert.deepEqual(editionStanding(w.docket, { case: of, edition: 1 }), before);
    const told = { case: of, at: nowOf(w), happened: "entry_placed", entry: 1, kind: "response" };
    assert.deepEqual([w.editions.moves, w.editions.deletions], [[told], []]);
    assert.deepEqual(value(nextDocketEntry(w.docket, of)), { entry: 2, previous: sha256(text), newestEdition: 1 });

    // The same entry again is answered as it stands, and writes nothing.
    w.clock.advance(1_000);
    const rows = everyRow(w);
    const again = value(await clearing(w, entry));
    const second = appendDocketEntry(w.docket, value(await readyEntry(w.docket, w.ctx, again)));
    assert.deepEqual(value(second), { ...placed, placed: "before" });
    assert.equal(everyRow(w), rows);
    assert.ok(!rows.includes('"ana"'));
  },

  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  "an entry is verified like an edition: its form, its team, its case, its signature, its key and its owner": async (
    state,
  ) => {
    const w = await world(state);
    publish(w, of);
    const entry = entryOf(w, of, withdrawal());
    const good = await signedEntry(w, entry);
    const verify = (given: typeof good, by = ANA_M) => verifyDocketEntry(w.docket, w.ctx, given, by);
    refused(await verify({ ...good, text: `${good.text}\n` }), "entry_malformed", { at: null });
    refused(await verify({ ...good, text: good.text.replace('"entry":1', '"entry":0') }), "entry_malformed", {
      at: "entry",
    });
    w.now.team = "pier-watch" as TeamSlug;
    refused(await verify(good), "team_differs");
    w.now.team = "harbor-watch" as TeamSlug;
    refused(await verify(await signedEntry(w, { ...entry, case: caseId(2) })), "case_unknown");
    refused(await verify({ ...good, signature: "" }), "signature_refused", { why: "malformed" });
    const other = await signedEntry(w, entryOf(w, of, withdrawal("Another reason")));
    refused(await verify({ ...good, signature: other.signature }), "signature_refused", { why: "does_not_verify" });
    const elsewhere = await sign(keyOf(w, ANA_M), NS_RATIFY, new Uint8Array(1));
    refused(await verify({ ...good, signature: elsewhere }), "signature_refused", { why: "other_namespace" });
    refused(await verify(good, BO_M), "key_not_accepted", { why: "key_absent" });
    refused(await verify(await signedEntry(w, entry, CY_M), CY_M), "signer_not_owner");
    refused(await verifyDocketEntry(w.docket, w.stranger, good, ANA_M), "class_refused");

    const cleared = value(await clearing(w, entry));
    w.now.refusedKeys.set(keyOf(w, ANA_M).key, "key_revoked");
    refused(await readyEntry(w.docket, w.ctx, cleared), "key_not_accepted", { why: "key_revoked" });
    w.now.refusedKeys.clear();
    const ready = value(await readyEntry(w.docket, w.ctx, cleared));
    w.now.owners.set(PROJECT, [BO_M]);
    refused(appendDocketEntry(w.docket, ready), "signer_not_owner");
    assert.throws(
      () => clearEntry(w.docket, cleared as unknown as VerifiedEntry, "by_signer", factsOf(entry)),
      TypeError,
    );
  },

  "of two entries written at once, the second is written again": async (state) => {
    const w = await world(state);
    publish(w, of);
    const [one, two] = [entryOf(w, of, withdrawal("One")), entryOf(w, of, granted)];
    const ready = value(await readyEntry(w.docket, w.ctx, value(await clearing(w, two))));
    await place(w, of, withdrawal("One"));
    refused(appendDocketEntry(w.docket, ready), "entry_stale");
    refused(await clearing(w, { ...one, entry: 3, previous: sha256("x") }), "entry_stale");
    refused(await clearing(w, entryOf(w, of, granted, { previous: sha256("another") })), "entry_stale");
  },

  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  "a withdrawal of all stamps each edition through the newest its signer saw, and none published later": async (
    state,
  ) => {
    const w = await world(state);
    publish(w, of);
    const all = entryOf(w, of, withdrawal(), { edition: { through: 1 } });
    const ready = value(await readyEntry(w.docket, w.ctx, value(await clearing(w, all))));
    w.clock.advance(1_000);
    publish(w, of);
    refused(appendDocketEntry(w.docket, ready), "entry_stale");
    refused(await clearing(w, all), "entry_stale");

    const entry = await place(w, of, withdrawal(), { edition: { through: 2 } });
    const stamp = { at: nowOf(w), is: "withdrawn", entry, reason: "We no longer stand behind this" };
    for (const edition of [1, 2]) {
      const { withdrawn, stamps } = editionStanding(w.docket, { case: of, edition });
      assert.deepEqual([withdrawn, stamps], [true, [stamp]]);
    }
    refused(await clearing(w, entryOf(w, of, withdrawal("Again"), { edition: 2 })), "already_withdrawn");
    refused(await clearing(w, entryOf(w, of, withdrawal("Again"), { edition: { through: 2 } })), "already_withdrawn");
    w.clock.advance(1_000);
    publish(w, of);
    assert.equal(editionStanding(w.docket, { case: of, edition: 3 }).withdrawn, false);
    // One of the editions it names still stands, so this one says something new.
    await place(w, of, withdrawal("All of it"), { edition: { through: 3 } });
    const reached = w.editions.moves.flatMap((move) =>
      move.happened === "withdrawn" ? [[move.entry, move.edition]] : [],
    );
    assert.deepEqual(reached, [
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
      [2, 3],
    ]);
  },

  "an entry is about an edition that was published": async (state) => {
    const w = await world(state);
    publish(w, of);
    refused(await clearing(w, entryOf(w, of, withdrawal(), { edition: 2 })), "edition_unknown");
    refused(await clearing(w, entryOf(w, of, withdrawal(), { edition: { through: 2 } })), "edition_unknown");
    // Any whole number is well formed, however large.
    for (const through of [200_000, 5e9, 1e15])
      refused(await clearing(w, entryOf(w, of, withdrawal(), { edition: { through } })), "edition_unknown");
    refused(await clearing(w, entryOf(w, of, newEdition([WHAT_CHANGED]))), "edition_unknown");
  },

  "an entry's days must be possible somewhere on earth": async (state) => {
    const w = await world(state);
    publish(w, of);
    // It is 09:30 UTC on the 21st: the 21st everywhere but far west, where it is the 20th still.
    const dated = async (date: string, body: EntryBody = withdrawal()) => clearing(w, entryOf(w, of, body, { date }));
    refused(await dated("2026-12-22"), "entry_misdated");
    refused(await dated("2026-12-19"), "entry_misdated");
    assert.ok((await dated("2026-12-20")).ok);
    const outcome = (on: string): EntryBody => ({
      kind: "outcome",
      shelf: "listed",
      outcome: "cure",
      on,
      says: "The lease went to a vote.",
      captured: null,
    });
    refused(await dated("2026-12-20", outcome("2026-12-21")), "entry_misdated");
    refused(await dated("2026-12-20", response()), "entry_misdated");
    const tookBack: EntryBody = {
      kind: "response_withdrawn",
      shelf: "listed",
      withdrawn: "2026-12-21",
      says: WITHDRAWN_RESPONSE,
    };
    refused(await dated("2026-12-20", tookBack), "entry_misdated");
    assert.ok((await dated("2026-12-21", outcome("2026-12-21"))).ok);
    // Later that day it is already the 22nd in the far east.
    w.clock.advance(60 * 60_000);
    assert.ok((await dated("2026-12-22")).ok);
    w.clock.advance(3 * DAY);
    publish(w, of);
    refused(await dated("2026-12-21", newEdition([WHAT_CHANGED])), "entry_misdated");
  },

  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  "an entry on a newer edition quotes its statement of what changed to the letter": async (state) => {
    const w = await world(state);
    publish(w, of);
    w.clock.advance(1_000);
    publish(w, of, {
      whatChanged: [WHAT_CHANGED],
      words: { "statements.what_changed[0]": WHAT_CHANGED },
    });
    for (const wrong of [["We corrected the dredging."], [WHAT_CHANGED, "And more."]])
      refused(await clearing(w, entryOf(w, of, newEdition(wrong))), "quote_differs");
    // What an order withholds of it is quoted as the format says it.
    const by = await place(w, of, order("seal", [{ part: "field", edition: 2, at: "statements.what_changed[0]" }]), {
      edition: 2,
    });
    refused(await clearing(w, entryOf(w, of, newEdition([WHAT_CHANGED]))), "quote_differs");
    await place(w, of, newEdition([orderedWords({ case: of, entry: by }, "civicsmith-case/1")]));
  },

  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "an entry that names another names one of the right kind, and what has its own ending is not taken back": async (
    state,
  ) => {
    const w = await world(state);
    publish(w, of);
    const first = await place(w, of, response());
    const holder = (grant: number): EntryBody => ({
      kind: "receipt",
      shelf: "listed",
      from: { who: "holder", name: "Bo Chen", grant },
      received: today(w),
      reason: "It names a private person",
    });
    const ended = (grant: number): EntryBody => ({
      kind: "standing_withdrawn",
      shelf: "listed",
      grant,
      reason: "The berth is gone",
    });
    for (const body of [holder(first), ended(first), ended(9), takeBack(9), takeBack(2), unseal(first), unseal(9)])
      refused(await clearing(w, entryOf(w, of, body)), "entry_unknown", {}, JSON.stringify(body));
    const grant = await place(w, of, granted);
    const received = await place(w, of, holder(grant));
    const grantAt = { case: of, entry: grant };
    assert.equal(value(endOfGrant(w.docket, grantAt)), null);
    const end = await place(w, of, ended(grant));
    await place(w, of, ended(grant));
    assert.deepEqual(value(endOfGrant(w.docket, grantAt)), { by: { case: of, entry: end }, on: today(w) });
    refused(endOfGrant(w.docket, { case: of, entry: first }), "entry_unknown");
    const withdrawn = await place(w, of, withdrawal());
    const ordered = await place(w, of, order("seal", [{ part: "entry", entry: received }]));
    const back = await place(w, of, takeBack(first));
    for (const entry of [grant, end, withdrawn, ordered, back, first])
      refused(await clearing(w, entryOf(w, of, takeBack(entry))), "entry_final", {}, String(entry));

    const read = value(docketEntryAt(w.docket, of, first));
    assert.deepEqual(read.takenBack, { by: back, date: today(w) });
    assert.ok("text" in read.says);
    refused(docketEntryAt(w.docket, of, 99), "entry_unknown");
    const page = value(docketOf(w.docket, of, null, 4));
    assert.ok(page.next !== null);
    const rest = value(docketOf(w.docket, of, value(readDocketPosition(of, page.next)), 4));
    assert.deepEqual(
      [...page.items, ...rest.items].map(({ entry, kind }) => [entry, kind]),
      [
        [1, "response"],
        [2, "standing_granted"],
        [3, "receipt"],
        [4, "standing_withdrawn"],
        [5, "standing_withdrawn"],
        [6, "withdrawal"],
        [7, "court_order"],
        [8, "take_back"],
      ],
    );
    assert.equal(rest.next, null);
  },

  // canon:rmtktn — The consequences of a change are written before the record of the change
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "nothing of an entry stands where the published editions fail to answer, or nothing answers for them": async (
    state,
  ) => {
    const w = await world(state);
    publish(w, of);
    refused(registerEditions(w.docket, w.editions), "editions_registered");
    const rows = everyRow(w);
    w.editions.isFailing = true;
    await assert.rejects(place(w, of, order("seal", [{ part: "edition" }])), /could not be written/);
    assert.equal(everyRow(w), rows);
    const silent = startPublicDocket(w.given);
    assert.throws(() => docketEntryAt(silent, of, 1), /nothing answers/);
    assert.throws(() => editionStanding(silent, { case: of, edition: 1 }), /nothing answers/);
  },

  "a file that went while an entry was under way refuses it, and it is cleared again": async (state) => {
    const w = await world(state);
    publish(w, of);
    const cleared = value(await clearing(w, entryOf(w, of, response())));
    const copy = file(REPLY);
    w.editions.stored.set(copy, { bytes: 9, removals: 0 });
    const ready = value(await readyEntry(w.docket, w.ctx, cleared));
    w.editions.stored.set(copy, { bytes: 9, removals: 1 });
    refused(appendDocketEntry(w.docket, ready), "file_being_destroyed", { file: copy });
    w.editions.going.add(copy);
    refused(await clearing(w, entryOf(w, of, response())), "file_being_destroyed", { file: copy });
  },

  // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
  "what an entry only points to is not carried, and no file answers for it": async (state) => {
    const w = await world(state);
    publish(w, of);
    const article = captured("An article about the case");
    const reaction: EntryBody = {
      kind: "reaction",
      shelf: "reactions",
      from: { who: "other", name: "The Harbor Gazette" },
      received: today(w),
      captured: { ...article, archived: "https://archive.example/9", carried: false },
      summary: "It reported the case",
    };
    const cleared = value(await clearing(w, entryOf(w, of, reaction)));
    assert.equal(fileOfEntry(cleared), null);
    await place(w, of, reaction);
    assert.deepEqual(entriesCarrying(w.docket, article.sha256), []);
  },
});
