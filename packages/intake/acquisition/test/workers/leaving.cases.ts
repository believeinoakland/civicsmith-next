// What leaves with a document, what a copy put back makes again, and how much one answer holds.
import assert from "node:assert/strict";
import { arrivalsOf } from "@civicsmith/intake-capture";
import { cutPaidAddress } from "@civicsmith/intake-withholding";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { askHold, purge, tombstones, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ACQUISITION_PACKAGE,
  ACQUISITION_READINGS,
  ASSISTANT_READS,
  acquisitionRebuild,
  contentOf,
  documentsNaming,
  forgetText,
  interpretPart,
  proposeReading,
  readText,
  stateReading,
  unitsHeld,
} from "../../contract.ts";
import { pdf } from "./made.ts";
import { actor, DUES, everyRow, FOR_TIPS, from, value, world } from "./support.ts";

const page = { after: null, limit: 200 };
const PARA = { kind: "doc-para", ref: "¶1", para: 0 };
const WORD = "quibblesome";

export const Cases = casesObject({
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "what a member searched a paid service for stands nowhere here once its address is cut back": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("The case summary.\n", from(`https://service.example.com/found/9?q=${WORD}`));
    const ctx = await w.as("ann");
    const arrived = arrivalsOf(w.capturing, document as Id<string>)[0]?.at as Instant;
    value(
      await askHold(w.start.store, { form: "whole" }, (hold) =>
        transact(
          w.start.store,
          { producedBy: { component: ACQUISITION_PACKAGE.name, version: "1.0.0" }, actor: actor("ann") },
          (tx) => cutPaidAddress(w.withholding, tx, hold, ctx, document as Id<string>, arrived, null),
        ),
      ),
    );
    assert.ok(!everyRow(w).includes(WORD));
    assert.equal((await w.stands(document)).text, "read");
  },
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an expunging takes a document's words from every table and from the index, leaving tombstones": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(`Ada Marsh is ${WORD} today.\n`);
    const kept = await w.read("Other words.\n");
    const name = { kind: "person", key: null, label: `Ada ${WORD}`, place: PARA, quote: WORD, facts: {} };
    await w.done("ann", stateReading, { document, names: [name], justification: `she is ${WORD}` });
    await w.done("ann", proposeReading, {
      request: null,
      proposal: { document, machine: null, proposes: { of: "names", names: [name] } },
    });
    await w.done("ann", interpretPart, { document, part: PARA, for: FOR_TIPS });
    await w.settle();
    assert.ok(everyRow(w).includes(WORD));
    await w.expunge(document);
    assert.ok(!everyRow(w).includes(WORD));
    assert.ok(!everyRow(w).includes(document));
    assert.deepEqual([w.index.all(document), w.index.current.get(document)], [[], null]);
    const left = tombstones(w.start.store, 0, 1000).tombstones.map((one) =>
      String((one as { readonly table?: string }).table),
    );
    for (const table of ["document", "reading", "unit", "stated", "proposal", "named", "part"])
      assert.ok(
        left.some((one) => one.endsWith(table)),
        `${table} has a tombstone among ${left}`,
      );
    assert.equal(await w.refused("ann", readText, { document, from: null, limit: 1 }), "document_unknown");
    assert.equal((await w.stands(kept)).text, "read");
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an expunging on a ground that names no order removes nothing": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(`A ${WORD} line.\n`);
    const over = { form: "bundle", bundle: document } as const;
    const answer = await askHold(w.start.store, over, (hold) =>
      transact(
        w.start.store,
        { producedBy: { component: ACQUISITION_PACKAGE.name, version: "1.0.0" }, actor: actor("ann") },
        (tx) =>
          forgetText(w.acquiring, tx, document, { ground: "court_order", order: " " }, actor("ann"), hold) as Outcome<
            true,
            string
          >,
      ),
    );
    assert.equal(!answer.ok && answer.code, "ground_incomplete");
    const { items } = await w.done("ann", readText, { document, from: null, limit: 9 });
    assert.deepEqual(
      items.map(({ text }) => text),
      [`A ${WORD} line.`],
    );
  },

  // canon:0c6kn6 — Purge
  "a purge of a document takes all that is held of it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(`A ${WORD} line.\n`);
    const { parseStoreName } = await import("@civicsmith/kernel-store");
    const name = parseStoreName("oakland-team");
    if (!name.ok) assert.fail(name.code);
    const purged = await purge(w.store, name.value, { form: "bundle", bundle: document });
    assert.equal(purged.ok, true);
    assert.ok(!everyRow(w).includes(WORD));
  },

  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a copy put back finds names again": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("Ada Marsh spoke.\n");
    await w.done("ann", stateReading, {
      document,
      names: [{ kind: "person", key: null, label: "Ada Marsh", place: PARA, quote: "Ada Marsh", facts: {} }],
      justification: "she did",
    });
    const rebuild = acquisitionRebuild(w.acquiring);
    assert.deepEqual(rebuild.tables, ["term"]);
    const terms = () =>
      w.state.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%acquisition%term'").toArray();
    const [table] = terms();
    w.state.storage.sql.exec(`DELETE FROM "${String(table?.name)}"`);
    const search = { names: { label: "marsh" }, ...page };
    assert.deepEqual((await w.done("ann", documentsNaming, search)).items, []);
    let after: string | null = null;
    do after = rebuild.rebuild(after);
    while (after !== null);
    assert.equal((await w.done("ann", documentsNaming, search)).items.length, 1);
    assert.equal(ACQUISITION_READINGS.tables.work, undefined);
  },

  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  "the assistant is answered a few pages at a time, and a member more": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(pdf(Array.from({ length: 8 }, (_, n) => ({ text: [`Page ${n} of the report`] }))));
    const ask = { document, from: null, limit: 200 };
    assert.equal((await w.done("ann", readText, ask)).items.length, 8);
    const first = await w.done("run", readText, ask);
    assert.equal(first.items.length, ASSISTANT_READS.pages);
    const rest = await w.done("run", readText, { ...ask, from: { after: String(first.next) } });
    assert.deepEqual([rest.items.length, rest.next], [3, null]);
    const long = await w.read(Array.from({ length: 40 }, (_, n) => `${n} ${"word ".repeat(400)}`).join("\n\n"));
    const some = await w.done("run", readText, { ...ask, document: long });
    assert.ok(some.items.reduce((sum, { text }) => sum + text.length, 0) <= ASSISTANT_READS.characters);
    assert.notEqual(some.next, null);
    const second = await w.done("ann", readText, {
      document,
      from: { place: { kind: "pdf-page", ref: "page 3", page: 2 } },
      limit: 1,
    });
    assert.deepEqual(
      second.items.map(({ text }) => text),
      ["Page 2 of the report"],
    );
    assert.equal(
      await w.refused("ann", readText, { ...ask, from: { place: { kind: "pdf-page", ref: "page 30", page: 29 } } }),
      "place_outside",
    );
    assert.equal(await w.refused("ann", readText, { ...ask, from: { after: "elsewhere" } }), "position_malformed");
    assert.equal(await w.refused("ann", contentOf, { document, after: "elsewhere", limit: 1 }), "position_malformed");
  },
  "a document the index is not told of is unknown to it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("cy", "Told in confidence.\n", { limitedTo: [DUES] });
    assert.deepEqual(unitsHeld(w.acquiring, document, null, 9), { ok: false, code: "document_unknown" });
  },
});
