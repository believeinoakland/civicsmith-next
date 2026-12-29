import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { WorkProposalId, WorkRequestId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptReading,
  askForReading,
  CLEANED_MAX,
  cellsIn,
  compareCaptures,
  contentOf,
  declineReading,
  documentsNaming,
  interpretedParts,
  NAMES_MAX,
  type NameStated,
  openPart,
  openReadingProposals,
  proposeReading,
  type ReadingProposal,
  type ReadingTaken,
  registerAbove,
  statedReadings,
  stateReading,
} from "../../contract.ts";
import { MINUTE, TIPS, type Who, type World, world } from "./world.ts";

const LINES = [
  "CITY COUNCIL",
  "Meeting Agenda",
  "Subject: Street paving",
  "Recommendation: Receive",
  "25-0457",
  "Speaker Jane Doe spoke for the Harbor Trust, contract C-2210, 510-555-1234",
];
const SPEAKER = LINES[5] as string;
const TEXT = LINES.join("\n");
const line = (n: number) => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });
const trust: NameStated = {
  kind: "institution",
  key: null,
  label: "Harbor Trust",
  place: line(5),
  quote: "the Harbor Trust",
  facts: {},
};
const contract: NameStated = { ...trust, kind: "contract", key: "C-2210", label: null, quote: "contract C-2210" };
const machine = { function: "a-model", version: "4" };
type Proposes = ReadingProposal["proposes"];
const names = (...of: readonly NameStated[]): Proposes => ({ of: "names", names: of });
const TIP = { question: null, project: TIPS } as const;
const KEPT = ["not_a_session", {}];
const AS_PROPOSED = { uptake: "as_proposed" } as const;

const read = async (w: World, limitedTo: readonly Id<string>[] | null = null, text = TEXT) => {
  const document = await w.bring(text, { limitedTo });
  await w.read(document, "text", text);
  return document;
};
const sent = (document: string, proposes: Proposes, who: Who = "assistant") => ({
  document,
  machine: who === "assistant" ? machine : null,
  proposes,
});
const propose = async (w: World, document: string, proposes: Proposes, who: Who = "assistant") => {
  const held = await w.done(who, proposeReading, { request: null, proposal: sent(document, proposes, who) });
  return held.proposal ?? assert.fail("nothing is held");
};
const open = async (w: World, who: Who, document: string | null = null) =>
  (await w.done(who, openReadingProposals, { request: null, document, after: null, limit: 9 })).items;
const stated = (taken: ReadingTaken) =>
  taken.taken === "stated" ? taken.reading : assert.fail("parts were taken, and no reading stated");
const found = async (w: World, label: string) =>
  (await w.done("ann", documentsNaming, { names: { label }, after: null, limit: 9 })).items;
/** What a refusal tells: its code, and each fact by its name. */
const told = (answer: Awaited<ReturnType<World["ask"]>>) => {
  if (answer.ok) return assert.fail("it was taken");
  const facts = (answer.facts ?? []).map((fact) => [fact.name, "value" in fact ? fact.value : fact.code]);
  return [answer.code, Object.fromEntries(facts)];
};

export const Cases = casesObject({
  // canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
  // canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what a machine proposes is held apart as machine work until a member takes it up, once, as proposed": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const entity = await w.entity("institution", "Harbor Trust");
    const document = await read(w, [TIPS]);
    const before = await w.done("ann", contentOf, { document, after: null, limit: 50 });
    const held = await w.done("assistant", proposeReading, {
      request: null,
      proposal: sent(document, names(contract, trust)),
    });
    assert.deepEqual(held.grades, ["B", "C"]);
    assert.deepEqual(await found(w, "harbor"), [], "a search finds none that nobody decided");
    const [one, ...more] = await open(w, "bo", document);
    assert.deepEqual([one?.id, one?.machine, one?.by, one?.grades], [held.proposal, true, null, ["B", "C"]]);
    assert.deepEqual(more, []);
    // The very run that proposed it is told so, by which it knows its own again.
    assert.deepEqual(
      (await open(w, "assistant", document)).map(({ by }) => by),
      ["assistant"],
    );
    assert.deepEqual(await open(w, "cy"), []);
    assert.deepEqual(
      told(await w.ask("cy", openReadingProposals, { request: null, document, after: null, limit: 9 })),
      ["document_unknown", {}],
    );
    const taking = { proposal: held.proposal as WorkProposalId, taken: AS_PROPOSED };
    assert.deepEqual(told(await w.ask("cy", acceptReading, taking)), ["proposal_unknown", {}]);
    assert.deepEqual(told(await w.ask("dee", acceptReading, taking)), ["capability_missing", {}]);
    const reading = stated(await w.done("bo", acceptReading, taking));
    assert.deepEqual([reading.by, reading.from], ["bo", { proposal: held.proposal, uptake: "as_proposed", machine }]);
    assert.ok(reading.holds.of === "names");
    assert.deepEqual(
      reading.holds.names.map(({ stands, still }) => [stands, still]),
      [
        [{ on: "text", grade: "B" }, true],
        [{ on: "text", grade: "C" }, true],
      ],
    );
    assert.deepEqual(told(await w.ask("bo", acceptReading, taking)), ["proposal_unknown", {}]);
    assert.deepEqual(await open(w, "bo"), []);
    assert.deepEqual(await w.done("ann", contentOf, { document, after: null, limit: 50 }), before);
    // Its names are resolved as an interpreted part's are.
    await w.settle();
    const [named] = await found(w, "harbor");
    assert.deepEqual([named?.resolved, named?.stated?.fromMachine, named?.stated?.by], [true, true, "bo"], entity);
  },
  // canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
  "what a member changed or wrote stands on their word, and what they left as a machine proposed it on the text":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const document = await read(w);
      const edited = { ...trust, label: "The Harbor Trust" };
      const take = async (uptake: "edited" | "own_words", content: Proposes, as: ReadingProposal["machine"] = null) =>
        w.ask("ann", acceptReading, {
          proposal: await propose(w, document, names(contract, trust)),
          taken: { uptake, content: { document, machine: as, proposes: content } },
        });
      for (const [uptake, stands] of [
        ["edited", [{ on: "text", grade: "B" }, { on: "member" }]],
        ["own_words", [{ on: "member" }, { on: "member" }]],
      ] as const) {
        const taken = await take(uptake, names(contract, edited));
        const reading = stated(taken.ok ? taken.value : assert.fail(JSON.stringify(taken)));
        assert.ok(reading.holds.of === "names" && reading.from?.uptake === uptake);
        assert.deepEqual(
          reading.holds.names.map((name) => name.stands),
          stands,
        );
      }
      const other = await take("edited", { of: "cleaned", place: line(5), text: "The Harbor Trust" });
      assert.deepEqual(told(other), ["arguments_malformed", {}]);
      const claimed = await take("own_words", names(contract), { function: "another", version: "1" });
      assert.deepEqual(told(claimed), ["arguments_malformed", {}]);
    },
  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  // canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "names are refused with which one, and why": async (state, env) => {
    const w = await world(state, env, { text: true });
    const document = await read(w, [TIPS]);
    const over = { size: 2_001, bound: 2_000 };
    const refused: readonly (readonly [readonly unknown[], string, object])[] = [
      [[], "names_malformed", { size: 0, bound: NAMES_MAX }],
      [[trust, { ...trust, label: null }], "names_malformed", { position: 2 }],
      [[{ ...trust, facts: { role: " " } }], "names_malformed", { position: 1, field: "facts" }],
      [[{ ...trust, label: "x".repeat(2_001) }], "names_malformed", { position: 1, field: "label", ...over }],
      [[trust, { ...trust, grade: "A" }], "grade_offered", { position: 2 }],
      [[{ ...trust, more: 1 }], "arguments_malformed", {}],
      [[{ ...trust, place: line(99) }], "place_outside", { position: 1 }],
      [[{ ...trust, quote: "the harbor trust" }], "quote_not_there", { position: 1 }],
      [[{ ...trust, place: line(2) }], "quote_not_there", { position: 1 }],
      [[{ ...contract, key: "C-2211" }], "key_not_in_quote", { position: 1 }],
      // A piece of an identifier is none that the document states.
      [[{ ...contract, key: "C-22" }], "key_not_in_quote", { position: 1 }],
      [[{ ...trust, facts: { call: "510-555-1234" } }], "phone_in_text", { position: 1, field: "facts" }],
      [[{ ...trust, facts: { call: 5105551234 } }], "phone_in_text", { position: 1, field: "facts" }],
      // A number written as a figure is, by the name it is given under.
      [[{ ...trust, facts: { phone: "612 345 678" } }], "phone_in_text", { position: 1, field: "facts" }],
      [
        [{ ...trust, kind: "person", label: "Jane Doe, 12 Elm Street" }],
        "street_address_in_text",
        { position: 1, field: "label" },
      ],
    ];
    for (const [given, code, facts] of refused) {
      const asked = { document, names: given as readonly NameStated[], justification: "She told me." };
      assert.deepEqual(told(await w.ask("ann", stateReading, asked)), [code, facts], code);
      const proposal = sent(document, { of: "names", names: given } as Proposes);
      assert.deepEqual(
        told(await w.ask("assistant", proposeReading, { request: null, proposal })),
        [code, facts],
        code,
      );
    }
    // An agenda's own streets stay in what is named of it, a person's excepted; and the quote is the document's.
    const street = { ...trust, label: "12 Elm Street", quote: SPEAKER };
    await propose(w, document, names(street), "bo");
    const { ok, ...unnamed } = await w.ask("assistant", proposeReading, {
      request: null,
      proposal: { ...sent(document, names(trust)), machine: null },
    });
    const bare = { request: null, proposal: sent(document, names({ ...trust, key: "Harbor Trust" })) };
    assert.deepEqual((await w.done("assistant", proposeReading, bare)).grades, ["C"], "a name sent as a key is a name");
    assert.deepEqual([ok, "code" in unnamed && unnamed.code], [false, "program_misstated"]);
    const claimed = await w.ask("ann", proposeReading, { request: null, proposal: sent(document, names(trust)) });
    assert.deepEqual(told(claimed), ["program_misstated", {}]);
  },
  // canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
  "a table is taken from a measured program alone, judged again as it is taken up, and refused by its cell": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const document = await w.bring("a table");
    await w.read(document, "pdf", ["Street paving 100 200 Telephone Account 1354679"], {
      machine: [0],
      measured: true,
    });
    const place = { kind: "pdf-page", ref: "p. 1", page: 0, rect: [0, 0, 612, 792] };
    const cell = (row: number, column: number, text: string, columns = 1) => ({ row, column, rows: 1, columns, text });
    const table = (...cells: readonly ReturnType<typeof cell>[]) =>
      ({ of: "table", place, rows: 1, columns: 3, cells }) as const;
    const good = table(cell(1, 1, "Street paving"), cell(1, 2, "100"), cell(1, 3, "200"));
    const ask = (proposes: Proposes) =>
      w.ask("assistant", proposeReading, { request: null, proposal: sent(document, proposes) });
    assert.deepEqual(told(await ask(good)), ["table_engine_unmeasured", {}]);
    let isMeasured = true;
    registerAbove(w.kinds, { measured: (engine) => isMeasured && engine === "a-model", serves: () => null });
    for (const [proposes, code, facts] of [
      [{ ...good, place: { kind: "pdf-page", ref: "p. 1", page: 0 } }, "table_malformed", { field: "place" }],
      [table(cell(1, 1, "100", 2), cell(1, 2, "200")), "table_malformed", { row: 1, column: 2 }],
      [table(cell(1, 4, "100")), "table_malformed", { row: 1, column: 4 }],
      [table(cell(1, 1, "100"), cell(1, 2, "300")), "quote_not_there", { row: 1, column: 2 }],
      // What its own word says is an account's is no telephone's, whatever begins the row: the next cell alone is refused.
      [
        table(cell(1, 1, "Telephone"), cell(1, 2, "Account 1354679"), cell(1, 3, "300")),
        "quote_not_there",
        { row: 1, column: 3 },
      ],
    ] as const)
      assert.deepEqual(told(await ask(proposes)), [code, facts]);
    const proposal = await propose(w, document, good);
    // A member's own rests on no program, and so on the chain of the page alone.
    await propose(w, document, good, "bo");
    assert.deepEqual(
      (await open(w, "ann")).map(({ cap }) => cap),
      [{ letter: "B" }, { letter: null, undetermined: "unmeasured_step", step: "ai" }],
    );
    isMeasured = false;
    const taking = { proposal, taken: AS_PROPOSED };
    assert.deepEqual(told(await w.ask("ann", acceptReading, taking)), ["table_engine_unmeasured", {}]);
    isMeasured = true;
    assert.equal((await open(w, "ann")).length, 2, "one refused waits still");
    const { holds } = stated(await w.done("ann", acceptReading, taking));
    assert.ok(holds.of === "table" && holds.still === true);
    assert.deepEqual(holds.stands, {
      on: "text",
      cap: { letter: null, undetermined: "unmeasured_step", step: "ai" },
    });
  },
  // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
  "a cleaned text is taken up only while the words it was made of stand": async (state, env) => {
    const w = await world(state, env, { text: true });
    const document = await read(w);
    const cleaned = (text: string) => ({ of: "cleaned", place: line(2), text }) as const;
    const long = "x".repeat(CLEANED_MAX + 1);
    const ask = (text: string) =>
      w.ask("assistant", proposeReading, { request: null, proposal: sent(document, cleaned(text)) });
    assert.deepEqual(told(await ask(long)), ["cleaned_malformed", { size: CLEANED_MAX + 1, bound: CLEANED_MAX }]);
    assert.deepEqual(told(await ask("Paving, 510-555-1234")), ["phone_in_text", {}]);
    const first = await propose(w, document, cleaned("Subject: street paving."));
    const second = await propose(w, document, cleaned("Street paving."));
    const { holds } = stated(await w.done("ann", acceptReading, { proposal: first, taken: AS_PROPOSED }));
    assert.ok(holds.of === "cleaned" && holds.still === true);
    await w.read(document, "text", TEXT.replace("Street paving", "Trees"), { build: "b2" });
    const taking = { proposal: second, taken: AS_PROPOSED };
    assert.deepEqual(told(await w.ask("ann", acceptReading, taking)), ["quote_not_there", {}]);
    assert.equal((await open(w, "ann")).length, 1);
    const [reading] = (await w.done("ann", statedReadings, { document, after: null, limit: 9 })).items;
    assert.ok(reading?.holds.of === "cleaned" && reading.holds.still === false);
  },
  // canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "parts proposed for a project are told to its members alone, and are asked for by whoever accepts them": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const document = await read(w);
    const parts = { of: "parts", for: TIP, parts: [{ part: line(2), quote: "Street paving" }] } as const;
    const nothing = { ...parts, for: { question: null, project: null } };
    const proposed = (proposes: Proposes, who: Who) =>
      w.ask(who, proposeReading, { request: null, proposal: sent(document, proposes, who) });
    assert.deepEqual(told(await proposed(nothing, "assistant")), ["parts_malformed", { field: "for" }]);
    assert.deepEqual(told(await proposed(parts, "cy")), ["purpose_unknown", {}]);
    const proposal = await propose(w, document, parts);
    assert.deepEqual([(await open(w, "bo")).map(({ cap }) => cap), await open(w, "cy")], [[null], []]);
    const taking = { proposal, taken: AS_PROPOSED };
    assert.deepEqual(told(await w.ask("cy", acceptReading, taking)), ["proposal_unknown", {}]);
    const interpreted = async () => (await w.done("bo", interpretedParts, { document, after: null, limit: 9 })).items;
    assert.deepEqual(await interpreted(), []);
    const taken = await w.done("bo", acceptReading, taking);
    assert.ok(taken.taken === "parts" && taken.parts.length === 1);
    const [part] = await interpreted();
    const [reason] = part?.for ?? [];
    assert.ok(reason?.how === "asked" && reason.by === "bo");
    assert.deepEqual([part?.part, reason.for, reason.from], [line(2), TIP, { proposal, uptake: "as_proposed" }]);
  },
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a proposal set aside is open no more, stands apart and may be taken up later, also set aside while its document is out of use":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const document = await read(w);
      const [first, second] = [await propose(w, document, names(trust)), await propose(w, document, names(contract))];
      w.clock.advance(MINUTE);
      await w.alter(document);
      assert.deepEqual(await open(w, "ann"), []);
      const accepting = (proposal: WorkProposalId) => w.ask("ann", acceptReading, { proposal, taken: AS_PROPOSED });
      assert.deepEqual(await accepting(second), {
        ok: false,
        code: "document_not_in_use",
        items: [document],
        heldFor: "file_altered",
      });
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      const paid = { proposal: first, reason: "https://records.example/search?q=trust" };
      assert.deepEqual(told(await w.ask("ann", declineReading, paid)), ["words_malformed", {}]);
      const aside = await w.done("ann", declineReading, { proposal: first, reason: "It is another trust." });
      assert.deepEqual([aside.proposal, aside.by, aside.reason], [first, "ann", "It is another trust."]);
      await w.mend(document);
      assert.deepEqual(await open(w, "ann"), [], "what was quoted of altered bytes waits for a new reading");
      assert.equal(told(await accepting(second))[0], "text_waiting");
      await w.read(document, "text", TEXT);
      assert.deepEqual(
        (await open(w, "ann")).map(({ id }) => id),
        [second],
      );
      const again = await w.ask("ann", declineReading, { proposal: first, reason: null });
      assert.deepEqual(told(again), ["proposal_unknown", {}]);
      assert.equal(stated(await w.done("ann", acceptReading, { proposal: second, taken: AS_PROPOSED })).by, "ann");

      // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
      const apart = async (who: Who, about: readonly string[] | null = null) =>
        (
          await w.done(who, openReadingProposals, {
            request: null,
            document,
            after: null,
            limit: 9,
            aside: true,
            about,
          })
        ).items.map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]);
      assert.deepEqual(await apart("bo"), [[first, "ann", "It is another trust.", undefined]]);
      await w.done("bo", acceptReading, { proposal: first, taken: AS_PROPOSED });
      assert.deepEqual(told(await accepting(first)), ["proposal_unknown", {}]);
      const ofFirst = [first, "ann", "It is another trust.", "bo"];
      assert.deepEqual([await apart("ann"), await open(w, "ann")], [[ofFirst], []]);
      const parts = { of: "parts", for: TIP, parts: [{ part: line(2), quote: "Street paving" }] } as const;
      const tip = await propose(w, document, parts, "ann");
      await w.done("ann", declineReading, { proposal: tip, reason: null });
      assert.deepEqual(await apart("bo", [TIPS]), [[tip, "ann", null, undefined]]);
      assert.deepEqual([await apart("cy", [TIPS]), await apart("cy")], [[], [ofFirst]], "nothing of a hidden project");
    },
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "work asked for goes to the members' list, and what answers it is told as such to who asked, and to no run the words of a text kept inside the team":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const document = await read(w);
      const asked = { document, part: null, seeks: "names", for: null } as const;
      assert.deepEqual(told(await w.ask("dee", askForReading, asked)), ["capability_missing", {}]);
      const aimless = await w.ask("bo", askForReading, { ...asked, seeks: "parts" });
      assert.deepEqual(told(aimless), ["arguments_malformed", {}]);
      const { request } = await w.done("bo", askForReading, asked);
      assert.deepEqual(
        w.requests.map(({ id, ask, subject }) => [id, ask, subject]),
        [[request, asked, document]],
      );
      // A run over the record could propose nothing for a project.
      await w.done("bo", askForReading, { ...asked, seeks: "parts", for: TIP });
      assert.equal(w.requests.at(-1)?.subject, TIPS);
      w.requests.splice(1);
      await propose(w, document, names(trust));
      await w.done("assistant", proposeReading, { request, proposal: sent(document, names(contract)) });
      const answering = async (who: Who, of: WorkRequestId | null, after: string | null = null, limit = 9) =>
        w.done(who, openReadingProposals, { request: of, document: null, after, limit });
      assert.deepEqual(
        (await answering("bo", request)).items.map((one) => one.request),
        [request],
      );
      assert.deepEqual(
        (await answering("ann", null)).items.map((one) => one.request),
        [null, null],
      );
      // Whoever took the work from who asked knows the request, and asks by it.
      assert.deepEqual(
        (await answering("ann", request)).items.map((one) => one.request),
        [request],
      );
      const page = await answering("ann", null, null, 1);
      const rest = await answering("ann", null, page.next, 1);
      assert.deepEqual([rest.items.map(({ proposal }) => proposal.proposes), rest.next], [[names(trust)], null]);

      // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
      w.route.ends = true;
      await assert.rejects(w.ask("bo", askForReading, asked), /the program ended/);
      const unanswered = w.requests[1]?.id ?? assert.fail("nobody was asked");
      await w.done("assistant", proposeReading, { request: unanswered, proposal: sent(document, names(contract)) });
      assert.deepEqual(
        (await answering("bo", unanswered)).items.map((one) => one.request),
        [unanswered],
      );

      // What the speaker says is kept inside the team from here on. Only what a member asked for is held to its words.
      w.keptIn.set(document, (place) => place.kind !== "doc-para" || place.para === 5);
      for (const quote of [trust.quote, "the Harbor Bank"]) {
        const proposal = sent(document, names({ ...trust, quote }));
        assert.deepEqual(told(await w.ask("assistant", proposeReading, { request: null, proposal })), KEPT);
      }
      await w.done("assistant", proposeReading, { request, proposal: sent(document, names(trust)) });
      w.route.ends = false;
      for (const other of [
        { ...asked, part: line(2) },
        { ...asked, seeks: "cleaned" },
      ] as const) {
        const { request: elsewhere } = await w.done("bo", askForReading, other);
        const proposal = sent(document, names(trust));
        assert.deepEqual(told(await w.ask("assistant", proposeReading, { request: elsewhere, proposal })), KEPT);
      }
      const mine = (await answering("assistant", null)).items.length;
      const theirs = await propose(w, document, names(trust), "bo");
      const [now, all] = [await answering("assistant", null), await answering("bo", null)];
      assert.deepEqual([now.items.length, now.membersOnly], [mine, true], "a run's own stays, and no other is given");
      assert.deepEqual([all.items[0]?.id, all.items.length, all.membersOnly], [theirs, mine + 1, undefined]);

      const states = { document, justification: "I read it." };
      await w.done("ann", stateReading, { ...states, names: [trust] });
      const list = { document, after: null, limit: 9 } as const;
      assert.deepEqual(told(await w.ask("assistant", statedReadings, list)), KEPT);
      const paving = { ...trust, kind: "item", label: "Street paving", quote: "Street paving", place: line(2) };
      await w.done("ann", stateReading, { ...states, names: [paving] });
      const readings = async (who: Who) => {
        const { items, membersOnly } = await w.done(who, statedReadings, list);
        const labels = items.map(({ holds }) => holds.of === "names" && holds.names[0]?.label);
        return [labels, membersOnly];
      };
      assert.deepEqual(await readings("assistant"), [["Street paving"], true]);
      assert.deepEqual(await readings("ann"), [["Street paving", "Harbor Trust"], undefined]);
      const naming = async (who: Who, label: string) =>
        (await w.done(who, documentsNaming, { names: { label }, after: null, limit: 9 })).items.length;
      assert.deepEqual([await naming("ann", "harbor"), await naming("assistant", "harbor")], [1, 0]);
      assert.equal(await naming("assistant", "paving"), await naming("ann", "paving"));

      const says = async (who: Who) => {
        const { items, facts, membersOnly } = await w.done(who, contentOf, list);
        return [items.map(({ key }) => key), Object.keys(facts).length > 0, membersOnly];
      };
      assert.deepEqual(
        [await says("ann"), await says("assistant")],
        [
          [["25-0457"], true, undefined],
          [["25-0457"], false, true],
        ],
      );
      // What is said of an item stands on other lines than its number does.
      w.keptIn.set(document, (place) => place.kind !== "doc-para" || place.para === 2);
      assert.deepEqual(told(await w.ask("assistant", contentOf, list)), KEPT);
      assert.deepEqual([await naming("ann", "paving"), await naming("assistant", "paving")], [2, 0]);

      const rows = "Fund,Amount\nGeneral,100\nRoads,250";
      const sheet = await w.bring(rows);
      await w.read(sheet, "delimited", rows);
      const part = { kind: "sheet-range", ref: "A1:B2", sheet: "csv", range: "A1:B2" };
      await w.done("ann", openPart, { document: sheet, part });
      const cells = async (who: Who, fromRow: number | null = null) => {
        const { cells: given, membersOnly } = await w.done(who, cellsIn, { document: sheet, part, fromRow });
        return [given.map(({ text }) => text), membersOnly];
      };
      w.keptIn.set(sheet, (place) => place.kind !== "sheet-cell" || place.cell === "B2");
      assert.deepEqual(await cells("assistant"), [["Fund", "Amount", "General"], true]);
      assert.deepEqual(await cells("ann"), [["Fund", "Amount", "General", "100"], undefined]);
      w.keptIn.set(sheet, () => true);
      assert.deepEqual(told(await w.ask("assistant", cellsIn, { document: sheet, part, fromRow: null })), KEPT);
      // Whether any cell of it holds something, or how far it goes, isn't told either.
      assert.deepEqual(told(await w.ask("assistant", cellsIn, { document: sheet, part, fromRow: 3 })), KEPT);
      assert.deepEqual(await cells("ann", 3), [[], undefined]);

      const at = "https://www.oaklandca.gov/agenda";
      const captured = async (text: string) => {
        const one = await w.capture(at, `at one address: ${text}`, "text/plain");
        await w.read(one, "text", text);
        return one;
      };
      const two = {
        before: await captured(TEXT),
        after: await captured(`${TEXT}\nSubject: Trees\nRecommendation: Receive\n25-0458`),
      };
      w.keptIn.set(two.after, () => true);
      const changed = async (who: Who) => {
        const { changes, verdict, membersOnly, trail } = await w.done(who, compareCaptures, two);
        const told_ = [changes, trail].map((one) => JSON.stringify(one)).join();
        return [verdict, changes.map(({ type }) => type), told_.includes("Trees"), membersOnly];
      };
      assert.deepEqual(await changed("ann"), ["routine", ["item_added"], true, undefined]);
      assert.deepEqual(await changed("assistant"), ["routine", ["item_added"], false, true]);
    },
  "a document expunged takes its proposals and stated readings with it": async (state, env) => {
    const w = await world(state, env, { text: true });
    const document = await read(w);
    await propose(w, document, names(trust));
    await w.done("ann", stateReading, { document, names: [contract], justification: "The clerk said so." });
    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "confidential" },
      reason: "It was given in confidence.",
    });
    assert.deepEqual([await open(w, "ann"), await found(w, "harbor")], [[], []]);
    const gone = await w.ask("ann", statedReadings, { document, after: null, limit: 9 } satisfies JsonValue);
    assert.deepEqual(told(gone), ["document_unknown", {}]);
    assert.ok(!w.holdsWords(SPEAKER) && !w.holdsWords("Harbor Trust"), "no row of the package keeps its words");
  },
});
