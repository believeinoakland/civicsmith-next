// The docket: what an entry must be to be placed, what it stamps, and how it is read.
import assert from "node:assert/strict";
import { NS_RATIFY } from "@civicsmith/found-signatures";
import { sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { orderedWords } from "@civicsmith/slice-case-document";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  appendDocketEntry,
  carryFile,
  clearEntry,
  docketEntryAt,
  docketOf,
  type EntryBody,
  filesOwed,
  movesAfter,
  nextDocketEntry,
  publishedEdition,
  publishedFileSize,
  readPosition,
  readPublishedFile,
  readyEntry,
  type VerifiedEntry,
  verifyDocketEntry,
  whereIs,
  writeDocketEntry,
} from "../../contract.ts";
import {
  ANA_M,
  at,
  BO_M,
  bytesOf,
  CY_M,
  captured,
  carry,
  caseOf,
  clearingEntry,
  DAY,
  entryOf,
  everyRow,
  factsOf,
  file,
  keyOf,
  newCase,
  now,
  order,
  PROJECT,
  place,
  publish,
  REPLY,
  refused,
  response,
  revised,
  sign,
  signedEntry,
  today,
  unseal,
  value,
  world,
} from "./support.ts";

const WHAT_CHANGED = "We corrected how the dredging is described.";
const withdrawal = (reason = "We no longer stand behind this"): EntryBody => ({
  kind: "withdrawal",
  shelf: "listed",
  reason,
});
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
  "a response is placed whole, with its captured copy, and the edition is left as it was": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    refused(nextDocketEntry(w.publication, of), "case_unknown");
    refused(docketOf(w.publication, of, null, 5), "case_unknown");
    refused(docketEntryAt(w.publication, of, 1), "case_unknown");
    await publish(w, caseOf(of));
    assert.deepEqual(value(nextDocketEntry(w.publication, of)), { entry: 1, previous: null, newestEdition: 1 });
    assert.deepEqual(value(docketOf(w.publication, of, null, 5)), { items: [], next: null });
    const before = value(publishedEdition(w.publication, at(of)));

    const entry = entryOf(w, of, response());
    const copy = file(REPLY);
    const cleared = value(await clearingEntry(w, entry));
    assert.deepEqual(filesOwed(cleared), [{ sha256: copy, as: "captured_copy" }]);
    refused(await readyEntry(w.publication, w.ctx, cleared), "file_not_carried", { file: copy });
    refused(await carryFile(w.publication, cleared, sha256("x"), new Uint8Array(1)), "file_not_named");
    await carry(w, cleared);
    refused(whereIs(w.publication, copy), "file_unknown");
    const ready = value(await readyEntry(w.publication, w.ctx, cleared));
    w.clock.advance(1_000);
    const placed = value(appendDocketEntry(w.publication, ready));
    assert.deepEqual(placed, { entry: 1, publishedAt: now(w), placed: "now" });

    const text = writeDocketEntry(entry);
    const read = value(docketEntryAt(w.publication, of, 1));
    assert.ok("text" in read.says);
    assert.deepEqual(
      { ...read, says: { text: read.says.text, entry: read.says.entry } },
      {
        entry: 1,
        date: today(w),
        kind: "response",
        sha256: sha256(text),
        key: keyOf(w, ANA_M).key,
        publishedAt: now(w),
        delivered: "by_signer",
        takenBack: null,
        copyDeleted: null,
        says: { text, entry },
      },
    );
    assert.deepEqual(value(whereIs(w.publication, copy)), [{ docket: { case: of, entry: 1 }, as: "captured_copy" }]);
    assert.deepEqual(value(whereIs(w.publication, sha256(text))), [{ docket: { case: of, entry: 1 }, as: "entry" }]);
    assert.equal(value(publishedFileSize(w.publication, sha256(text))), text.length);
    for (const digest of [copy, sha256(text)])
      assert.equal(
        sha256(value(await readPublishedFile(w.publication, digest, { offset: 0, length: 9_999 })).bytes),
        digest,
      );
    assert.deepEqual(value(publishedEdition(w.publication, at(of))), before);
    assert.deepEqual(value(nextDocketEntry(w.publication, of)), { entry: 2, previous: sha256(text), newestEdition: 1 });

    // The same entry again is answered as it stands, and writes nothing.
    w.clock.advance(1_000);
    const rows = everyRow(w);
    const again = value(await clearingEntry(w, entry));
    const second = appendDocketEntry(w.publication, value(await readyEntry(w.publication, w.ctx, again)));
    assert.deepEqual(value(second), { ...placed, placed: "before" });
    assert.equal(everyRow(w), rows);
    assert.ok(!rows.includes('"ana"'));
  },

  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  "an entry is verified like an edition: its form, its team, its case, its signature, its key and its owner": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const entry = entryOf(w, of, withdrawal());
    const good = await signedEntry(w, entry);
    const verify = (given: typeof good, by = ANA_M) => verifyDocketEntry(w.publication, w.ctx, given, by);
    refused(await verify({ ...good, text: `${good.text}\n` }), "entry_malformed", { at: null });
    refused(await verify({ ...good, text: good.text.replace('"entry":1', '"entry":0') }), "entry_malformed", {
      at: "entry",
    });
    w.now.team = "pier-watch" as TeamSlug;
    refused(await verify(good), "team_differs");
    w.now.team = "harbor-watch" as TeamSlug;
    refused(await verify(await signedEntry(w, { ...entry, case: newCase(w) })), "case_unknown");
    refused(await verify({ ...good, signature: "" }), "signature_refused", { why: "malformed" });
    const other = await signedEntry(w, entryOf(w, of, withdrawal("Another reason")));
    refused(await verify({ ...good, signature: other.signature }), "signature_refused", { why: "does_not_verify" });
    const elsewhere = await sign(keyOf(w, ANA_M), NS_RATIFY, new Uint8Array(1));
    refused(await verify({ ...good, signature: elsewhere }), "signature_refused", { why: "other_namespace" });
    refused(await verify(good, BO_M), "key_not_accepted", { why: "key_absent" });
    refused(await verify(await signedEntry(w, entry, CY_M), CY_M), "signer_not_owner");
    refused(await verifyDocketEntry(w.publication, w.stranger, good, ANA_M), "class_refused");

    const cleared = value(await clearingEntry(w, entry));
    w.now.refusedKeys.set(keyOf(w, ANA_M).key, "key_revoked");
    refused(await readyEntry(w.publication, w.ctx, cleared), "key_not_accepted", { why: "key_revoked" });
    w.now.refusedKeys.clear();
    const ready = value(await readyEntry(w.publication, w.ctx, cleared));
    w.now.owners.set(PROJECT, [BO_M]);
    refused(appendDocketEntry(w.publication, ready), "signer_not_owner");
    assert.throws(
      () => clearEntry(w.publication, cleared as unknown as VerifiedEntry, "by_signer", factsOf(w, entry)),
      TypeError,
    );
  },

  "of two entries written at once, the second is written again": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const [one, two] = [entryOf(w, of, withdrawal("One")), entryOf(w, of, granted)];
    const ready = value(await readyEntry(w.publication, w.ctx, value(await clearingEntry(w, two))));
    await place(w, of, withdrawal("One"));
    refused(appendDocketEntry(w.publication, ready), "entry_stale");
    refused(await clearingEntry(w, { ...one, entry: 3, previous: sha256("x") }), "entry_stale");
    refused(await clearingEntry(w, entryOf(w, of, granted, { previous: sha256("another") })), "entry_stale");
  },

  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  "a withdrawal of all stamps each edition through the newest its signer saw, and none published later": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const all = entryOf(w, of, withdrawal(), { edition: { through: 1 } });
    const ready = value(await readyEntry(w.publication, w.ctx, value(await clearingEntry(w, all))));
    w.clock.advance(1_000);
    await publish(w, revised(w, of));
    refused(appendDocketEntry(w.publication, ready), "entry_stale");
    refused(await clearingEntry(w, all), "entry_stale");

    const entry = await place(w, of, withdrawal(), { edition: { through: 2 } });
    const stamp = { at: now(w), is: "withdrawn", entry, reason: "We no longer stand behind this" };
    for (const edition of [1, 2]) {
      const { standing, document } = value(publishedEdition(w.publication, at(of, edition)));
      assert.deepEqual([standing.withdrawn, standing.stamps, document.shown], [true, [stamp], "whole"]);
    }
    refused(await clearingEntry(w, entryOf(w, of, withdrawal("Again"), { edition: 2 })), "already_withdrawn");
    refused(
      await clearingEntry(w, entryOf(w, of, withdrawal("Again"), { edition: { through: 2 } })),
      "already_withdrawn",
    );
    w.clock.advance(1_000);
    await publish(w, revised(w, of));
    assert.equal(value(publishedEdition(w.publication, at(of, 3))).standing.withdrawn, false);
    // One of the editions it names still stands, so this one says something new.
    await place(w, of, withdrawal("All of it"), { edition: { through: 3 } });
    const reached = movesAfter(w.publication, null, 200).items.flatMap((move) =>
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

  "an entry is about an edition that was published": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    refused(await clearingEntry(w, entryOf(w, of, withdrawal(), { edition: 2 })), "edition_unknown");
    refused(await clearingEntry(w, entryOf(w, of, withdrawal(), { edition: { through: 2 } })), "edition_unknown");
    // Any whole number is well formed, however large.
    for (const through of [200_000, 5e9, 1e15])
      refused(await clearingEntry(w, entryOf(w, of, withdrawal(), { edition: { through } })), "edition_unknown");
    refused(await clearingEntry(w, entryOf(w, of, newEdition([WHAT_CHANGED]))), "edition_unknown");
  },

  "an entry's days must be possible somewhere on earth": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    // It is 09:30 UTC on the 21st: the 21st everywhere but far west, where it is the 20th still.
    const dated = async (date: string, body: EntryBody = withdrawal()) =>
      clearingEntry(w, entryOf(w, of, body, { date }));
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
    assert.ok((await dated("2026-12-21", outcome("2026-12-21"))).ok);
    // Later that day it is already the 22nd in the far east.
    w.clock.advance(60 * 60_000);
    assert.ok((await dated("2026-12-22")).ok);
    w.clock.advance(3 * DAY);
    await publish(w, revised(w, of));
    refused(await dated("2026-12-21", newEdition([WHAT_CHANGED])), "entry_misdated");
  },

  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  "an entry on a newer edition quotes its statement of what changed to the letter": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    w.clock.advance(1_000);
    await publish(w, revised(w, of));
    for (const wrong of [["We corrected the dredging."], [WHAT_CHANGED, "And more."]])
      refused(await clearingEntry(w, entryOf(w, of, newEdition(wrong))), "quote_differs");
    // What an order withholds of it is quoted as the format says it.
    const by = await place(w, of, order("seal", [{ part: "field", edition: 2, at: "statements.what_changed[0]" }]), {
      edition: 2,
    });
    refused(await clearingEntry(w, entryOf(w, of, newEdition([WHAT_CHANGED]))), "quote_differs");
    await place(w, of, newEdition([orderedWords({ case: of, entry: by }, "civicsmith-case/1")]));
  },

  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "an entry that names another names one of the right kind, and what has its own ending is not taken back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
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
      refused(await clearingEntry(w, entryOf(w, of, body)), "entry_unknown", {}, JSON.stringify(body));
    const grant = await place(w, of, granted);
    const received = await place(w, of, holder(grant));
    const end = await place(w, of, ended(grant));
    const withdrawn = await place(w, of, withdrawal());
    const ordered = await place(w, of, order("seal", [{ part: "entry", entry: received }]));
    const back = await place(w, of, takeBack(first));
    for (const entry of [grant, end, withdrawn, ordered, back, first])
      refused(await clearingEntry(w, entryOf(w, of, takeBack(entry))), "entry_final", {}, String(entry));

    const read = value(docketEntryAt(w.publication, of, first));
    assert.deepEqual(read.takenBack, { by: back, date: today(w) });
    assert.ok("text" in read.says);
    refused(docketEntryAt(w.publication, of, 99), "entry_unknown");
    const list = { of: "docketOf", case: of } as const;
    const page = value(docketOf(w.publication, of, null, 4));
    assert.ok(page.next !== null);
    const rest = value(docketOf(w.publication, of, value(readPosition(list, page.next)), 4));
    assert.deepEqual(
      [...page.items, ...rest.items].map(({ entry, kind }) => [entry, kind]),
      [
        [1, "response"],
        [2, "standing_granted"],
        [3, "receipt"],
        [4, "standing_withdrawn"],
        [5, "withdrawal"],
        [6, "court_order"],
        [7, "take_back"],
      ],
    );
    assert.equal(rest.next, null);
  },

  // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
  "what an entry only points to is not carried, and no file answers for it": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const article = captured("An article about the case");
    const reaction: EntryBody = {
      kind: "reaction",
      shelf: "reactions",
      from: { who: "other", name: "The Harbor Gazette" },
      received: today(w),
      captured: { ...article, archived: "https://archive.example/9", carried: false },
      summary: "It reported the case",
    };
    const cleared = value(await clearingEntry(w, entryOf(w, of, reaction)));
    assert.deepEqual(filesOwed(cleared), []);
    refused(await carryFile(w.publication, cleared, article.sha256, bytesOf(article.sha256)), "file_not_named");
    await place(w, of, reaction);
    refused(whereIs(w.publication, article.sha256), "file_unknown");
  },
});
