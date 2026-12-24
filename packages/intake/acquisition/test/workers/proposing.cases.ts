import assert from "node:assert/strict";
import { layerChain } from "@civicsmith/found-text-chain";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DAY, MINE, TIPS } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { threatsOf } from "@civicsmith/world/intake-file-safety";
import type * as C from "../../contract.ts";
import {
  ACQUISITION_PACKAGE,
  acceptReading,
  askForReading,
  declineReading,
  documentsNaming,
  NAMES_MAX,
  openReadingProposals,
  proposeReading,
  recordCalibration,
  statedReadings,
  stateReading,
  withdrawStated,
} from "../../contract.ts";
import { documentRow, writeStands } from "../../src/documents.ts";
import { statedNames } from "../../src/proposing/index.ts";
import { isOwed } from "../../src/queue.ts";
import { State } from "../../src/state.ts";
import { accept, PASSED_MAX } from "../../src/values.ts";
import { came, landed, type Own, paragraph, place, world } from "./world.ts";

const WORDS = "Resolution 24-113 was moved by Dana Ávila.";
const AI = aiIn(TIPS);
const machine = { function: "reader", version: "1" };
const para = (index: number) => place({ kind: "doc-para", para: index } as never) as never;
const named = (more: Partial<C.NameStated> = {}): C.NameStated => ({
  kind: "resolution",
  key: "24-113",
  label: "Resolution 24-113",
  place: para(0),
  quote: "Resolution 24-113",
  facts: {},
  ...more,
});
const person = named({ kind: "person", key: null, label: "Dana Ávila", quote: "Dana Ávila" });
const names = (document: string, ...held: readonly C.NameStated[]): C.ReadingProposal => ({
  document,
  machine: null,
  proposes: { of: "names", names: held },
});
const asProposed = { uptake: "as_proposed" } as const;
const all = { request: null, document: null, after: null, limit: 10 };

async function read(w: Own, text = WORDS): Promise<Id<string>> {
  const document = await came(w, text, "text/plain");
  landed(w, document, [paragraph(0, text)], { capture: sha256(text) });
  return document;
}
/** Has the assistant propose, and answers the proposal's id. */
async function proposed(w: Own, proposal: C.ReadingProposal, request: string | null = null) {
  const { proposal: id } = await w.done(AI, proposeReading, { request: request as never, proposal });
  return id ?? assert.fail("it is held");
}

export const Cases = casesObject({
  "a machine's names wait apart, labeled and graded, and rest on the text once taken up as proposed": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await read(w);
    const work = { document, part: null, seeks: "names", for: null } as const;
    const { request } = await w.done("bo", askForReading, work);
    const proposal = { ...names(document, named(), person), machine };
    const answer = await w.done(AI, proposeReading, { request, proposal });
    assert.deepEqual(answer.grades, ["B", "C"]);
    const [mine] = (await w.done("bo", openReadingProposals, { ...all, request })).items;
    assert.deepEqual(
      [mine?.request, mine?.by, mine?.machine, mine?.grades, mine?.cap?.letter],
      [request, null, true, ["B", "C"], null],
    );
    assert.equal((await w.done("cy", openReadingProposals, all)).items[0]?.request, null);
    // The call of a run is made by a credential that names it.
    assert.deepEqual(w.keeps(ACQUISITION_PACKAGE, "ai-1"), []);
    const key = { names: { key: "24-113" }, after: null, limit: 10 };
    assert.deepEqual((await w.done("cy", documentsNaming, key)).items, []);

    const id = answer.proposal ?? assert.fail("it is held");
    const taken = await w.done("cy", acceptReading, { proposal: id, taken: asProposed });
    const reading = taken.taken === "stated" ? taken.reading : assert.fail("names are stated");
    assert.deepEqual([reading.by, reading.from], ["cy", { proposal: id, uptake: "as_proposed", machine }]);
    assert.ok(reading.holds.of === "names");
    assert.deepEqual(
      reading.holds.names.map(({ stands, still }) => [stands, still]),
      [
        [{ on: "text", grade: "B" }, true],
        [{ on: "text", grade: "C" }, true],
      ],
    );
    assert.equal(isOwed(State.of(w.acquiring), document, "stated", reading.stated), true);
    for (const op of [acceptReading, declineReading])
      assert.equal(
        await w.refused(
          "bo",
          op as typeof acceptReading,
          {
            proposal: id,
            ...(op === acceptReading ? { taken: asProposed } : { reason: null }),
          } as never,
        ),
        "proposal_unknown",
      );
    assert.deepEqual((await w.done("bo", openReadingProposals, all)).items, []);
  },

  "what isn't the document's own is refused, whoever proposes it": async (state, env) => {
    const w = world(state, env);
    const document = await read(w);
    const code = (one: Partial<C.NameStated>, more: object = {}) =>
      w.refused("ann", proposeReading, { request: null, proposal: { ...names(document, named(one)), ...more } });
    assert.equal(await code({ quote: "resolution 24-113" }), "quote_not_there");
    assert.equal(await code({ quote: "Dana Ávila" }), "key_not_in_quote");
    assert.equal(await code({ key: null, label: null }), "names_malformed");
    assert.equal(await code({ facts: { note: " " } }), "names_malformed");
    assert.equal(await code({ grade: "A" } as never), "grade_offered");
    assert.equal(await code({ place: para(7) }), "place_outside");
    assert.equal(await code({ place: { kind: "nowhere" } }), "place_malformed");
    assert.equal(await code({}, { machine }), "program_misstated");
    assert.equal(
      await w.refused(AI, proposeReading, { request: null, proposal: names(document, named()) }),
      "program_misstated",
    );
    const facts = { reach: ["at 510-555-0134"] };
    assert.equal(await code({ facts }), "accepted");
    assert.equal(await code({ ...person, kind: "Person", facts }), "phone_in_text");
    assert.equal(
      await w.refused("ann", proposeReading, { request: null, proposal: names("INFO-none", named()) }),
      "document_unknown",
    );
    const table = { of: "table", place: para(0), rows: 1, columns: 1, cells: [] } as const;
    assert.equal(await code({}, { proposes: table }), "table_malformed");
    const parts = { of: "parts", for: { question: null, project: null }, parts: [{ part: para(0), quote: WORDS }] };
    assert.equal(await code({}, { proposes: parts }), "parts_malformed");
  },

  "parts proposed for a project nobody told of are neither listed nor decided by one outside": async (state, env) => {
    const w = world(state, env);
    const document = await read(w);
    const proposes = {
      of: "parts",
      for: { question: null, project: MINE },
      parts: [{ part: para(0), quote: WORDS }],
    } as const;
    const proposal = { document, machine: null, proposes };
    assert.equal(await w.refused("dee", proposeReading, { request: null, proposal }), "purpose_unknown");
    const { proposal: id } = await w.done("ann", proposeReading, { request: null, proposal });
    const { proposal: open } = await w.done("ann", proposeReading, {
      request: null,
      proposal: names(document, named()),
    });
    const listed = async (who: string, more: object = {}) => {
      const page = await w.done(who, openReadingProposals, { ...all, ...more });
      return [page.items.map((one) => one.id), page.next];
    };
    assert.deepEqual(await listed("ann", { limit: 1 }), [[open], open]);
    assert.deepEqual(await listed("ann", { limit: 1, after: open }), [[id], null]);
    // No gap says that there is another.
    assert.deepEqual(await listed("dee", { limit: 1 }), [[open], null]);
    assert.equal(await w.refused("dee", openReadingProposals, { ...all, after: id }), "position_malformed");
    const declined = { proposal: id ?? assert.fail("it is held"), reason: "Not now." };
    assert.equal(await w.refused("dee", declineReading, declined), "proposal_unknown");
    assert.equal((await w.done("ann", declineReading, declined)).reason, "Not now.");
    assert.deepEqual(await listed("ann"), [[open], null]);
    await limit(w, document, [TIPS]);
    assert.deepEqual(await listed("dee"), [[], null]);
    assert.equal(await w.refused("dee", openReadingProposals, { ...all, document }), "document_unknown");
  },

  "a document read again keeps a proposal, and holds up a statement, only where its words still stand": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await read(w);
    const gone = await proposed(w, { ...names(document, person), machine });
    const kept = await proposed(w, { ...names(document, named()), machine });
    const clean = {
      document,
      machine,
      proposes: { of: "cleaned", place: para(0), text: "Moved by D. Ávila" },
    } as const;
    const cleaned = await proposed(w, clean);
    const early = await proposed(w, clean);
    const first = await w.done("ann", acceptReading, { proposal: early, taken: asProposed });
    const stated = await w.done("ann", stateReading, { document, names: [person], justification: "Dana said so." });
    assert.ok(stated.holds.of === "names");
    assert.deepEqual([stated.holds.names[0]?.stands, stated.from], [{ on: "member" }, null]);

    landed(w, document, [paragraph(0, "Resolution 24-113 was moved by somebody.")], { capture: sha256(WORDS) });
    for (const proposal of [gone, cleaned])
      assert.equal(await w.refused("ann", acceptReading, { proposal, taken: asProposed }), "quote_not_there");
    const edited = { ...names(document, named({ label: "The resolution" })), machine };
    // While the document waits to be read from its start nobody can judge the words, and the proposal waits too.
    const own = State.of(w.acquiring);
    const { state: stands, reading, body } = documentRow(own, document) ?? assert.fail("the document is held");
    const put = (now: Parameters<typeof writeStands>[2]) =>
      own.transact(null, (tx) => accept(writeStands(tx, document, now)));
    put({ state: "waiting", reading: null, body: null });
    const whileWaiting = { proposal: kept, taken: { uptake: "edited", content: edited } } as const;
    assert.equal(await w.refused("ann", acceptReading, whileWaiting), "text_waiting");
    put({ state: stands, reading, body });
    const taken = await w.done("ann", acceptReading, whileWaiting);
    assert.ok(taken.taken === "stated" && taken.reading.holds.of === "names");
    assert.deepEqual(taken.reading.holds.names[0]?.stands, { on: "member" });
    const page = await w.done("bo", statedReadings, { document, after: null, limit: 10 });
    const still = page.items.map(({ holds }) => (holds.of === "names" ? holds.names[0]?.still : holds.still));
    assert.deepEqual(still, [true, false, false]);
    assert.ok(first.taken === "stated" && first.reading.holds.of === "cleaned");
    assert.equal(first.reading.holds.still, true);
  },

  "a stated reading is withdrawn by who stated it, whether or not the document is in use": async (state, env) => {
    const w = world(state, env);
    const document = await read(w);
    const { stated } = await w.done("bo", stateReading, { document, names: [named()], justification: "I was there." });
    assert.equal(statedNames(State.of(w.acquiring), stated)?.names[0]?.still, true);
    assert.equal(await w.refused("ann", withdrawStated, { stated, reason: "Not so." }), "stated_unknown");
    await proposed(w, { ...names(document, named()), machine });
    threatsOf(w).set(sha256(WORDS), ["a threat"]);
    await w.pass(60 * DAY);
    assert.equal(await w.refused("bo", statedReadings, { document, after: null, limit: 10 }), "document_not_in_use");
    assert.deepEqual((await w.done("bo", openReadingProposals, { ...all, document })).items, []);
    const withdrawn = await w.done("bo", withdrawStated, { stated, reason: "Not so." });
    assert.deepEqual([withdrawn.holds, withdrawn.withdrawn?.reason], [null, "Not so."]);
    assert.deepEqual(await w.done("bo", withdrawStated, { stated, reason: "Another." }), withdrawn);
    assert.equal(statedNames(State.of(w.acquiring), stated), null);
    assert.equal(isOwed(State.of(w.acquiring), document, "stated", stated), false);
  },

  "a machine claims a table only once it is measured, and what was taken up keeps the cap it had": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const text = "Rent 1,200\nHeat 300";
    const document = await came(w, text, "text/plain");
    const layer = layerChain({ tier: 1, container: "pdf", cap: "B" });
    assert.ok(layer.ok);
    const page = place({ kind: "pdf-page", page: 0 } as never);
    landed(w, document, [paragraph(0, text, { place: page })], {
      facts: { container: "pdf", pages: 1, paragraphs: null, pageBoxes: new Map([[0, [0, 0, 600, 800]]]) as never },
      chain: layer.chain,
    });
    const cell = (row: number, column: number, words: string) => ({ row, column, rows: 1, columns: 1, text: words });
    const cells = [cell(1, 1, "Rent"), cell(1, 2, "1,200"), cell(2, 1, "Heat"), cell(2, 2, "")];
    const rect = { ...page, rect: [0, 0, 300, 300] } as unknown as JsonValue;
    const table = { of: "table", place: rect, rows: 2, columns: 2, cells } as const;
    const sent = { request: null, proposal: { document, machine, proposes: table } } as const;
    assert.equal(await w.refused(AI, proposeReading, sent), "table_engine_unmeasured");
    const measured = {
      engine: "reader",
      version: "1",
      at: new Date(w.clock.now()).toISOString(),
      letter: "A",
      probe: "ten tables",
      inputs: { tables: 10 },
      scores: [1],
      figures: "accuracy",
      decision: "Whether its tables may be shown.",
    } as const;
    await w.done("ann", recordCalibration, measured);
    const over = { ...table, cells: [...cells, cell(2, 1, "Heat")] };
    assert.equal(
      await w.refused(AI, proposeReading, { request: null, proposal: { ...sent.proposal, proposes: over } }),
      "table_malformed",
    );
    const proposal = await proposed(w, sent.proposal);
    const cap = async () => (await w.done("bo", openReadingProposals, all)).items[0]?.cap;
    // Never above the document's own.
    assert.deepEqual(await cap(), { letter: "B" });
    const again = await proposed(w, sent.proposal);
    await w.done("bo", acceptReading, { proposal, taken: asProposed });
    await w.done("ann", recordCalibration, { ...measured, letter: "C" });
    assert.deepEqual(await cap(), { letter: "C" });
    await w.done("bo", declineReading, { proposal: again, reason: null });
    const [held] = (await w.done("bo", statedReadings, { document, after: null, limit: 1 })).items;
    assert.ok(held?.holds.of === "table");
    assert.deepEqual([held.holds.stands, held.holds.still], [{ on: "text", cap: { letter: "B" } }, true]);
  },

  "a document is found by what a member stated of it, by the key or by all the words, until that is withdrawn": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await read(w);
    const id = await proposed(w, { ...names(document, person), machine });
    await w.done("bo", acceptReading, { proposal: id, taken: asProposed });
    const both = [named(), person];
    const { stated } = await w.done("bo", stateReading, { document, names: both, justification: "I was there." });
    const found = async (
      who: string,
      by: C.DocumentNaming["named"] | object,
      after: string | null = null,
      limit = 10,
    ) => w.done(who, documentsNaming, { names: by as { key: string }, after, limit });
    const page = await found("cy", { label: "ÁVILA dana" });
    assert.deepEqual(
      page.items.map((one) => [one.document, one.stated?.by, one.stated?.fromMachine, one.stated?.still]).sort(),
      [
        [document, "bo", false, true],
        [document, "bo", true, true],
      ],
    );
    const first = await found("cy", { label: "dana" }, null, 1);
    const second = await found("cy", { label: "dana" }, first.next, 1);
    assert.deepEqual([first.items.length, second.items.length, second.next], [1, 1, null]);
    assert.equal(
      await w.refused("cy", documentsNaming, { names: { label: "ávila" }, after: first.next, limit: 1 }),
      "position_malformed",
    );
    assert.deepEqual((await found("cy", { label: "Avila" })).items, []);
    assert.equal((await found("cy", { key: "24-113" })).items.length, 1);
    assert.deepEqual((await found("cy", { key: "24-11" })).items, []);
    await w.done("bo", withdrawStated, { stated, reason: "Not so." });
    assert.deepEqual((await found("cy", { key: "24-113" })).items, []);
    assert.equal((await found("cy", { label: "dana" })).items.length, 1);
    await limit(w, document, [TIPS]);
    assert.deepEqual(await found("cy", { label: "dana" }), { items: [], next: null });
  },

  "parts taken up are interpreted as the member's own request, all or none": async (state, env) => {
    const w = world(state, env);
    const document = await read(w);
    const parts = [{ part: para(0) as JsonValue, quote: "moved by Dana" }];
    const proposes = { of: "parts", for: { question: null, project: TIPS }, parts } as const;
    const id = await proposed(w, { document, machine, proposes });
    const taken = await w.done("bo", acceptReading, { proposal: id, taken: asProposed });
    assert.ok(taken.taken === "parts");
    const [reason] = taken.parts[0]?.for ?? [];
    assert.ok(reason?.how === "asked");
    assert.deepEqual([reason.by, reason.from], ["bo", { proposal: id, uptake: "as_proposed" }]);
  },

  "however many rows name it in a document the caller may not see, the answer is as if there were none": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await read(w);
    await limit(w, document, [TIPS]);
    const many = Array.from({ length: NAMES_MAX }, () => named());
    for (let held = 0; held <= PASSED_MAX; held += NAMES_MAX)
      await w.done("bo", stateReading, { document, names: many, justification: "Read by hand" });
    const asked = { names: { key: "24-113" }, after: null, limit: 10 };
    assert.equal((await w.done("bo", documentsNaming, asked)).items.length, 10);
    assert.deepEqual(await w.done("cy", documentsNaming, asked), { items: [], next: null });
  },
});
