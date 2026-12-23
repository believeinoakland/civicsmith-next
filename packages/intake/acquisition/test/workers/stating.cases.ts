// Readings apart from a document's own: proposed by a machine or a member, taken up or set aside, and stated.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptReading,
  askForReading,
  contentOf,
  declineReading,
  documentsNaming,
  interpretedParts,
  type NameStated,
  openReadingProposals,
  proposeReading,
  type ReadingProposal,
  recordCalibration,
  statedReadings,
  stateReading,
  withdrawStated,
} from "../../contract.ts";
import { pdf } from "./made.ts";
import { DUES, FOR_TIPS, NOTHING, type World, world } from "./support.ts";

const page = { after: null, limit: 200 };
const TEXT = "Ada Marsh signed permit LOT 0042/007 for the harbor.\n\nThe fee was 40 dollars.\n";
const PARA = { kind: "doc-para", ref: "¶1", para: 0 };
const name = (more: Partial<NameStated> = {}): NameStated => ({
  kind: "person",
  key: null,
  label: "Ada Marsh",
  place: PARA,
  quote: "Ada Marsh signed permit",
  facts: {},
  ...more,
});
const machine = { function: "extract", version: "3" };
const proposal = (
  document: string,
  proposes: ReadingProposal["proposes"],
  by: ReadingProposal["machine"] = machine,
): ReadingProposal => ({
  document,
  machine: by,
  proposes,
});
const names = (...given: readonly NameStated[]) => ({ of: "names", names: given }) as const;
const open = (w: World, who: "ann" | "bo" | "cy" | "run", request: string | null = null) =>
  w.done(who, openReadingProposals, { request, document: null, ...page });

export const Cases = casesObject({
  // canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
  // canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what a machine proposes is held apart, graded by what the words hold, and found once a member takes it up": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(TEXT);
    const { request } = await w.done("ann", askForReading, { document, part: null, seeks: "names", for: null });
    assert.deepEqual(w.requested, [request]);
    const held = await w.done("run", proposeReading, {
      request,
      proposal: proposal(
        document,
        names(name(), name({ kind: "parcel", key: "0042/007", label: null, quote: "LOT 0042/007" })),
      ),
    });
    assert.deepEqual(held.grades, ["C", "B"]);
    const [shown] = (await open(w, "bo")).items;
    assert.deepEqual([shown?.machine, shown?.by, shown?.request, shown?.cap?.letter], [true, null, null, null]);
    assert.equal((await open(w, "ann", request)).items[0]?.request, request, "told to who asked");
    assert.deepEqual((await open(w, "bo", request)).items, []);
    const search = { names: { label: "ada marsh" }, ...page };
    assert.deepEqual((await w.done("ann", documentsNaming, search)).items, [], "one nobody decided is not found");
    assert.deepEqual((await w.done("ann", contentOf, { document, ...page })).items, []);
    const taken = await w.done("bo", acceptReading, {
      proposal: held.proposal as never,
      taken: { uptake: "as_proposed" },
    });
    if (taken.taken !== "stated" || taken.reading.holds.of !== "names") assert.fail(JSON.stringify(taken));
    assert.deepEqual(
      taken.reading.holds.names.map(({ stands, still }) => [stands, still]),
      [
        [{ on: "text", grade: "C" }, true],
        [{ on: "text", grade: "B" }, true],
      ],
    );
    assert.deepEqual(taken.reading.from, { proposal: held.proposal, uptake: "as_proposed", machine });
    const [found] = (await w.done("ann", documentsNaming, search)).items;
    assert.deepEqual(found?.stated && [found.stated.by, found.stated.fromMachine, found.stated.still], [
      "bo",
      true,
      true,
    ]);
    assert.deepEqual((await open(w, "ann")).items, []);
    assert.equal(
      await w.refused("ann", acceptReading, { proposal: held.proposal as never, taken: { uptake: "as_proposed" } }),
      "proposal_unknown",
    );
  },

  // canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
  "a proposal that is not the document's own words, or names no program, is refused by why": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(TEXT);
    const refused = (
      proposes: ReadingProposal["proposes"],
      who: "ann" | "run" = "run",
      by: ReadingProposal["machine"] = machine,
    ) => w.refused(who, proposeReading, { request: null, proposal: proposal(document, proposes, by) });
    assert.equal(await refused(names()), "names_malformed");
    assert.equal(await refused(names(name({ label: null }))), "names_malformed");
    assert.equal(await refused(names(name({ quote: "Ada  Marsh" }))), "quote_not_there");
    assert.equal(await refused(names(name({ key: "0099/001" }))), "key_not_in_quote");
    assert.equal(await refused(names({ ...name(), grade: "A" } as never)), "grade_offered");
    assert.equal(await refused(names(name({ place: { ...PARA, para: 9 } }))), "place_outside");
    assert.equal(await refused(names(name({ place: "nowhere" }))), "place_malformed");
    assert.equal(await refused(names(name()), "run", null), "program_misstated");
    assert.equal(await refused(names(name()), "ann"), "program_misstated");
    assert.equal(await refused({ of: "cleaned", place: PARA, text: " " }), "cleaned_malformed");
    assert.equal(
      await refused({ of: "parts", for: NOTHING, parts: [{ part: PARA, quote: "permit" }] }),
      "parts_malformed",
    );
    assert.equal(
      await refused({ of: "parts", for: { question: null, project: DUES }, parts: [{ part: PARA, quote: "permit" }] }),
      "accepted",
    );
    assert.equal(
      await w.atDoor("run", "propose_reading", { request: null, proposal: { document } }),
      "arguments_malformed",
    );
  },

  // canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
  // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
  "a table's structure is taken only from a program that was measured, its cells the page's own words": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(pdf([{ text: ["Permit Fee", "Sign 40"] }]));
    const cell = (row: number, column: number, text: string, columns = 1) => ({ row, column, rows: 1, columns, text });
    const table = (cells: readonly ReturnType<typeof cell>[]) =>
      ({ of: "table", place: { kind: "pdf-page", ref: "page 1", page: 0 }, rows: 2, columns: 2, cells }) as const;
    const give = (proposes: ReadingProposal["proposes"]) =>
      w.ask("run", proposeReading, { request: null, proposal: proposal(document, proposes) });
    const good = table([cell(1, 1, "Permit"), cell(1, 2, "Fee"), cell(2, 1, "Sign"), cell(2, 2, "40")]);
    const first = await give(good);
    assert.equal(!first.ok && first.code, "table_engine_unmeasured");
    await w.done("ann", recordCalibration, {
      engine: "extract",
      version: "3",
      at: "2026-12-01T00:00:00Z",
      letter: "B",
      probe: "ten ruled tables",
      inputs: { tables: 10 },
      scores: { cells: 0.98 },
      figures: "accuracy",
      decision: "whether tables may be proposed",
    });
    for (const cells of [[], [cell(1, 1, "Permit", 2), cell(1, 2, "Fee")], [cell(3, 1, "Sign")]]) {
      const answer = await give(table(cells));
      assert.equal(!answer.ok && answer.code, "table_malformed");
    }
    const invented = await give(table([cell(1, 1, "Parking")]));
    assert.equal(!invented.ok && invented.code, "quote_not_there");
    const held = await give(good);
    if (!held.ok) assert.fail(held.code);
    const taken = await w.done("ann", acceptReading, {
      proposal: held.value.proposal as never,
      taken: { uptake: "as_proposed" },
    });
    assert.ok(taken.taken === "stated" && taken.reading.holds.of === "table" && taken.reading.holds.still);
  },

  // canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
  "what a member wrote stands on their word, and only they withdraw it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(TEXT);
    assert.equal(
      await w.refused("ann", stateReading, { document, names: [name()], justification: "" }),
      "words_malformed",
    );
    const stated = await w.done("ann", stateReading, { document, names: [name()], justification: "She told me so" });
    assert.deepEqual(stated.holds.of === "names" && stated.holds.names[0]?.stands, { on: "member" });
    assert.deepEqual([stated.justification, stated.from, stated.withdrawn], ["She told me so", null, null]);
    assert.equal(await w.refused("bo", withdrawStated, { stated: stated.stated, reason: "why" }), "stated_unknown");
    const search = { names: { label: "marsh" }, ...page };
    assert.equal((await w.done("bo", documentsNaming, search)).items.length, 1);
    const gone = await w.done("ann", withdrawStated, { stated: stated.stated, reason: "I misheard" });
    assert.equal(gone.withdrawn?.reason, "I misheard");
    assert.deepEqual((await w.done("bo", documentsNaming, search)).items, []);
    assert.equal((await w.done("bo", statedReadings, { document, ...page })).items.length, 1);
    assert.equal(await w.refused("ann", withdrawStated, { stated: stated.stated, reason: "again" }), "stated_unknown");
    // A proposal a member rewrote is theirs, whoever proposed it.
    const held = await w.done("run", proposeReading, { request: null, proposal: proposal(document, names(name())) });
    const taken = await w.done("ann", acceptReading, {
      proposal: held.proposal as never,
      taken: { uptake: "edited", content: proposal(document, names(name({ kind: "official" })), null) },
    });
    assert.deepEqual(
      taken.taken === "stated" && taken.reading.holds.of === "names" && taken.reading.holds.names[0]?.stands,
      { on: "member" },
    );
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "parts proposed for a hidden project are told to who sees it alone, and a proposal set aside is so for good": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(TEXT);
    const parts = (project: typeof DUES) =>
      ({ of: "parts", for: { question: null, project }, parts: [{ part: PARA, quote: "for the harbor" }] }) as const;
    const held = await w.done("ann", proposeReading, {
      request: null,
      proposal: proposal(document, parts(DUES), null),
    });
    assert.deepEqual((await open(w, "bo")).items, []);
    assert.equal(
      await w.refused("bo", declineReading, { proposal: held.proposal as never, reason: null }),
      "proposal_unknown",
    );
    const [own] = (await open(w, "cy")).items;
    assert.deepEqual([own?.by, own?.machine, own?.cap], ["ann", false, null]);
    const aside = await w.done("cy", declineReading, { proposal: held.proposal as never, reason: "not this one" });
    assert.deepEqual([aside.by, aside.reason], ["cy", "not this one"]);
    assert.equal(
      await w.refused("ann", acceptReading, { proposal: held.proposal as never, taken: { uptake: "as_proposed" } }),
      "proposal_unknown",
    );
    const more = await w.done("run", proposeReading, {
      request: null,
      proposal: proposal(document, { ...parts(DUES), for: FOR_TIPS }),
    });
    const taken = await w.done("ann", acceptReading, {
      proposal: more.proposal as never,
      taken: { uptake: "as_proposed" },
    });
    assert.equal(taken.taken, "parts");
    const [part] = (await w.done("ann", interpretedParts, { document, ...page })).items;
    const [reason] = part?.for ?? [];
    assert.deepEqual(reason?.how === "asked" && reason.from, { proposal: more.proposal, uptake: "as_proposed" });
  },
});
