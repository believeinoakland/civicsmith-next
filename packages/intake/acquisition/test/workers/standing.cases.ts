import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-capture";
import { type Id, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { readFrontier, textStates } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SCHEDULER, TIPS, value } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { threatsOf } from "@civicsmith/world/intake-file-safety";
import { looksOf } from "@civicsmith/world/slice-looks";
import type * as C from "../../contract.ts";
import {
  ACQUISITION_PACKAGE,
  acquisitionRebuild,
  captureAsked,
  readingsAfter,
  registerRegisterFiles,
  registerWorkOrder,
  textOf,
  textStatesOf,
  unitsHeld,
} from "../../contract.ts";
import { documentRow, putReadingLong } from "../../src/documents.ts";
import { foundAfter, landNames, putContent } from "../../src/names.ts";
import { isOwed, owe, turnsDue } from "../../src/queue.ts";
import { putRequest } from "../../src/requests.ts";
import { type Ending, textEnded } from "../../src/standing/index.ts";
import { runIn, State } from "../../src/state.ts";
import { WORK } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { came, landed, type Own, paragraph, searchedIn, world } from "./world.ts";

const WORDS = "The Board approved the lease.";
const PROFILE = {
  at: instantAt(0, "millisecond"),
  stack: null,
  format: { format: "txt", unread: null, variant: null, by: null, declared: null },
  kind: {
    type: null,
    version: null,
    confidence: "none",
    signals: [],
    also: [],
    watching: "substance",
    why: "no_type_recognised",
  },
} as unknown as C.DocumentProfile;
const CONTENT = { type: "minutes", why: null, ofPart: false, factsMachineRead: false } as const;

/** Lands a text by hand with what its kind's reader named, and ends its reading as `reading/` does. */
async function wasRead(
  w: Own,
  document: Id<string>,
  text = WORDS,
  names: readonly string[] = [],
  more: Partial<Ending> = {},
) {
  const reading = landed(w, document, [paragraph(0, text)], { capture: sha256(text) });
  const state = State.of(w.acquiring);
  const ctx = await w.as(SCHEDULER);
  value(
    state.transact(null, (tx) => {
      const row = documentRow(state, document) ?? assert.fail("it was taken up");
      const of = { document: row.document, body: row.body ?? assert.fail("it was read") };
      const run = 1;
      landNames(
        state,
        tx,
        { ...of, run },
        0,
        names.map((label) => ({ kind: "body", key: null, label, facts: {}, places: [], machineRead: false })),
      );
      putContent(tx, of, { profile: PROFILE, content: CONTENT, run, madeBy: null });
      textEnded(state, tx, ctx, {
        document,
        what: "first",
        began: state.instant(),
        asked: null,
        before: null,
        now: { reading, chain: null },
        pages: null,
        counts: null,
        picturesRead: null,
        why: null,
        bound: null,
        ...more,
      });
      return accept(true);
    }),
  );
  return reading;
}
const askedBy = (by: string) => ({ by: by as never, at: instantAt(0, "millisecond"), reason: "It was blurred." });
const states = async (w: Own, who: string, document: Id<string>) =>
  textStatesOf(w.acquiring, await w.as(who), [document])[0];

export const Cases = casesObject({
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  "of however much that is due, what serves an objective's open gap goes first": async (it, env) => {
    const w = world(it, env);
    const state = State.of(w.acquiring);
    const serves = "INFO-2026-01200" as Id<string>;
    value(registerWorkOrder(w.acquiring, (document) => (document === serves ? "objective_gap" : null)));
    state.transact(null, (tx) => {
      for (let i = 1; i <= 1_200; i += 1) {
        const at = instantAt(w.clock.now() - 10_000 + i, "millisecond");
        const document = `INFO-2026-${String(i).padStart(5, "0")}`;
        runIn(
          tx,
          sql`INSERT INTO ${WORK} (work, document, lane, kind, about, since, next) VALUES (${`w${(i * 7) % 1_201}`}, ${document}, 'reading', 'first', '', ${at}, ${at})`,
        );
      }
      return accept(true);
    });
    const due = turnsDue(state, "reading").map((work) =>
      Number(String(state.row(sql`SELECT document FROM ${WORK} WHERE work = ${work}`)?.document).slice(-5)),
    );
    assert.deepEqual(due, [1_200, ...Array.from({ length: 19 }, (_, i) => i + 1)]);
  },

  "a document that was read says so, and tells neither to one who may not see it": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, WORDS, "text/plain");
    const shown = await w.done("ann", textOf, { document });
    assert.deepEqual(shown.state, {
      text: "read",
      complete: "whole",
      picturesUnread: false,
      onlyPictures: false,
      overLimit: false,
    });
    assert.equal(shown.capture, sha256(WORDS));
    assert.equal(shown.reading?.words.read, 5);
    assert.equal(shown.reading?.noChain, null);
    await limit(w, document, [TIPS]);
    assert.equal(await w.refused("cy", textOf, { document }), "document_unknown");
    assert.equal(await w.refused("ann", textOf, { document: "INFO-nothing" }), "document_unknown");
    assert.equal(await states(w, "cy", document), null);
    assert.equal((await states(w, "bo", document))?.state.text, "read");
    const capture = sha256(WORDS);
    const none = { subject: { kind: "capture", capture }, entered: null, trace: "none" };
    assert.deepEqual(captureAsked(w.acquiring, await w.as("cy"), [capture]), [none]);
    assert.equal(captureAsked(w.acquiring, await w.as("bo"), [capture])[0]?.trace, "held");
  },

  "a file withdrawn gives no text and leaves the index": async (state, env) => {
    const w = world(state, env);
    threatsOf(w).set(sha256("Bad."), ["a threat"]);
    const { document } = await bring(w, "Bad.", { mediaType: "text/plain" });
    const held = await w.done("ann", textOf, { document });
    assert.equal(held.state.text, "held");
    assert.equal(held.reading, null);
    assert.deepEqual(held.better, []);
    const read = await came(w, WORDS, "text/plain");
    await wasRead(w, read);
    assert.deepEqual(searchedIn(w.told, read), [WORDS]);
    threatsOf(w).set(sha256(WORDS), ["a threat"]);
    await w.pass(60 * 24 * 60 * 60_000);
    const withdrawn = await w.done("ann", textOf, { document: read });
    assert.deepEqual([withdrawn.state.text, withdrawn.reading, withdrawn.again], ["held", null, null]);
    assert.deepEqual(searchedIn(w.told, read), []);
    const refused = unitsHeld(w.acquiring, read, null, 10);
    assert.equal(refused.ok ? null : refused.code, "document_not_in_use");
    assert.equal((await w.items("ann", ACQUISITION_PACKAGE)).length, 0);
  },

  "each attempt leaves two looks that say how the capture stands after it, and the feed and the asker are told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await came(w, WORDS, "text/plain");
    const capture = sha256(WORDS);
    assert.equal((await w.items("ann", ACQUISITION_PACKAGE)).length, 0, "a first reading that ends soon tells nobody");
    const own = State.of(w.acquiring);
    const reading = documentRow(own, document)?.reading ?? assert.fail("it was read");
    const ctx = await w.as(SCHEDULER);
    const same = { reading, chain: null };
    const failed: Ending = {
      document,
      what: "whole",
      began: own.instant(),
      asked: askedBy("bo"),
      before: same,
      now: same,
      pages: [],
      counts: null,
      picturesRead: null,
      why: { why: "reader-failed", code: "damaged" },
      bound: { bound: "step_tries", limit: 3 },
    };
    own.transact(null, (tx) => accept(textEnded(own, tx, ctx, failed)));
    const [text] = textStates(looksOf(w), await w.as("ann"), captureAsked(w.acquiring, await w.as("ann"), [capture]));
    assert.equal(text?.state, "indexed_whole", "a failed reading again leaves the text searchable in the log");
    const { readings } = readingsAfter(w.acquiring, null, 10);
    assert.deepEqual(
      readings.map((one) => [one.document, one.reading, one.before]),
      [[document, reading, null]],
      "an attempt that changed no reading is not in the feed",
    );
    const items = await w.items("bo", ACQUISITION_PACKAGE);
    assert.deepEqual(
      items.map((one) => [one.summary.code, one.detail.code]),
      [["read_whole", "stopped_short"]],
    );
    assert.equal((await w.items("ann", ACQUISITION_PACKAGE)).length, 0, "nobody else is told");
    await limit(w, document, [DUES]);
    assert.equal((await w.items("bo", ACQUISITION_PACKAGE)).length, 0, "nor the asker, once they may not see it");
  },

  "the names a reading carries are known to the log's frontier, to those alone who see the document": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await came(w, WORDS, "text/plain");
    await wasRead(w, document, WORDS, ["Harbor Commission", "Port Board", "Harbor Commission"]);
    const mentioned = async (who: string) => {
      const asked = { level: "meaning", part: "not_looked", after: null, limit: 50 } as const;
      const page = await w.done(who, readFrontier, asked);
      return page.entries.items
        .flatMap((one) => ("channel" in one && one.subject.kind === "reference" ? [one.subject.reference] : []))
        .sort();
    };
    assert.deepEqual(await mentioned("cy"), ["Harbor Commission", "Port Board"]);
    await limit(w, document, [TIPS]);
    assert.deepEqual(await mentioned("cy"), []);
    assert.equal((await mentioned("bo")).length, 2);
  },

  "a register's kept file that was read gives its text up": async (state, env) => {
    const w = world(state, env);
    const kept = new Set<string>();
    value(registerRegisterFiles(w.acquiring, (document) => kept.has(document)));
    const document = await came(w, WORDS, "text/plain");
    const reading = await wasRead(w, document, WORDS, ["Harbor Commission"]);
    kept.add(document);
    assert.equal((await w.done("ann", textOf, { document })).state.text, "register_rows");
    const own = State.of(w.acquiring);
    own.transact(null, (tx) => accept(owe(own, tx, { document, kind: "leaving" })));
    await w.settle();
    assert.deepEqual(w.keeps(ACQUISITION_PACKAGE, "approved the lease"), []);
    assert.deepEqual(w.keeps(ACQUISITION_PACKAGE, "Harbor"), []);
    assert.deepEqual(searchedIn(w.told, document), []);
    assert.equal(isOwed(own, document, "leaving"), false);
    const last = readingsAfter(w.acquiring, null, 10).readings.at(-1);
    assert.deepEqual([last?.reading, last?.before], [null, reading], "whoever follows readings is told");
  },

  "an expunging leaves none of a document's words, whatever stood beside its text": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, WORDS, "text/plain");
    const reading = await wasRead(w, document, WORDS, ["Harbor Commission"]);
    const own = State.of(w.acquiring);
    own.transact(null, (tx) => {
      putReadingLong(own, tx, document, reading, "provenance", { says: "Harbor" });
      putRequest(own, tx, { document, what: "pages", asked: { ...askedBy("ann"), reason: "Harbor" }, detail: {} }, [
        { page: 0 },
      ]);
      return accept(true);
    });
    const reason = "It was filed by mistake.";
    await w.done("ann", expungeDocument, { document, ground: { ground: "unlawful_to_hold" } as never, reason });
    assert.deepEqual(w.keeps(ACQUISITION_PACKAGE, "approved the lease"), []);
    assert.deepEqual(w.keeps(ACQUISITION_PACKAGE, "Harbor"), []);
    assert.deepEqual(searchedIn(w.told, document), []);
    const gone = unitsHeld(w.acquiring, document, null, 10);
    assert.equal(gone.ok ? null : gone.code, "document_unknown");
  },

  "the index is given a reading's units once each, and is told where another took its place": async (state, env) => {
    const w = world(state, env);
    const document = await came(w, WORDS, "text/plain");
    landed(w, document, [paragraph(0, "One."), paragraph(1, "Two."), paragraph(2, "Three.")], {
      capture: sha256(WORDS),
    });
    const first = value(unitsHeld(w.acquiring, document, null, 2));
    assert.deepEqual([first.held, first.landing, first.units.map(({ text }) => text)], [3, false, ["One.", "Two."]]);
    const rest = value(unitsHeld(w.acquiring, document, first.next, 2));
    assert.deepEqual([rest.units.map(({ text }) => text), rest.next], [["Three."], null]);
    landed(w, document, [paragraph(0, "Another.")], { capture: sha256(WORDS) });
    const replaced = unitsHeld(w.acquiring, document, first.next, 2);
    assert.equal(replaced.ok ? null : replaced.code, "reading_replaced");
  },

  "a copy put back finds names again and owes the readings that had not ended, however often it is asked": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const read = await came(w, WORDS, "text/plain");
    await wasRead(w, read, WORDS, ["Harbor Commission"]);
    const waits = await came(w, "Another.", "text/plain");
    const own = State.of(w.acquiring);
    // What never leaves a copy, and what travels as its rule, is not there when it is put back.
    const ann = await w.as("ann");
    const { sql } = state.storage;
    const never = ["work", "kept", "found_by", "found_word", "ladder"];
    for (const { name } of sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'").toArray()) {
      const table = /intake_acquisition__(\w+)$/.exec(String(name))?.[1];
      if (table === undefined) continue;
      if (never.includes(table)) sql.exec(`DELETE FROM "${name}"`);
      else if (sql.exec(`SELECT 1 FROM pragma_table_info('${name}') WHERE name = 'document'`).toArray().length > 0)
        sql.exec(`DELETE FROM "${name}" WHERE document = '${waits}'`);
    }
    const [waiting] = textStatesOf(w.acquiring, ann, [waits]);
    assert.equal(waiting?.state.text, "waiting", "with no row here it waits");
    const rebuild = acquisitionRebuild(w.acquiring);
    const again = () => {
      for (let after = rebuild.rebuild(null); after !== null; ) after = rebuild.rebuild(after);
    };
    again();
    again();
    assert.equal(isOwed(own, waits, "first"), true);
    assert.equal(isOwed(own, read, "first"), false);
    assert.deepEqual(
      foundAfter(own, { words: ["harbor"] }, null, 10).map((one) => [one.document, one.matches]),
      [[read, true]],
    );
    await wasRead(w, read);
    const positions = readingsAfter(w.acquiring, null, 10).readings.map(({ position }) => position);
    assert.equal(new Set(positions).size, 3, "no position is given twice");
  },
});
