// The lanes: what each holds, how a part it does not hold is asked of a document, and what is undetermined.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { determineAuthority } from "@civicsmith/kernel-provenance";
import { markCitable, recordObservation, registerCited } from "@civicsmith/slice-content";
import { createEntity, resolve } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { countMatches, countValues, search, vocabulary } from "../../contract.ts";
import { asked, everyPage, hitsOf, idsOf, laneOf, searched, sorted } from "./asks.ts";
import { bytesOf, DUES, from, sha256Of, TIPS, value, type World, world } from "./support.ts";

const whole = (document: string) => ({ document: document as never, extent: { kind: "document", ref: "whole" } });
const para = (n: number) => ({ kind: "doc-para", para: n, ref: `paragraph ${n + 1}` });
const refusedWith = (w: World, query: string, more = {}) =>
  w.refused("ann", search, { ask: asked(query, more), after: null, limit: 10 });

export const Cases = casesObject({
  // canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
  // canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
  "the vocabulary names every lane, every field with the lanes that hold it, and what no search looks in": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const told = await w.done("ann", vocabulary, {});
    const lanes = told.lanes.map(({ lane, level, types }) => [lane, level, types]);
    assert.deepEqual(lanes.slice(0, 5), [
      ["documents", "documents", null],
      ["passages", "content", null],
      ["team", "meaning", ["observation", "note", "jot"]],
      ["content", "content", null],
      ["subjects", "meaning", null],
    ]);
    assert.deepEqual(
      lanes.find(([lane]) => lane === "tolls"),
      ["tolls", "meaning", ["toll", "waiver"]],
    );
    const of = (name: string) => told.fields.find((one) => one.name === name)?.of;
    assert.deepEqual(of("name"), ["documents", "team"]);
    assert.deepEqual(of("grade"), ["documents"]);
    assert.deepEqual(of("tolls.amount"), ["tolls"]);
    assert.deepEqual(of("note.priority"), ["team"]);
    assert.equal(of("about")?.includes("tolls" as never), true);
    assert.deepEqual(
      told.arms.map(({ name, bare }) => [name, bare]),
      [
        ["passage", "words"],
        ["content", "place"],
      ],
    );
    assert.deepEqual(
      told.notSearched.map(({ owner }) => owner),
      ["@civicsmith/substrate-silent"],
    );
  },

  // canon:421g38 — A source's address and authority are searchable
  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "a document is found by its name, address and issuing body, by each fact held of it, and in the order asked": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = "Minutes of March.\n";
    const minutes = await w.read(bytes, { name: "march-minutes.txt", ...from("https://city.example.org/clerk/m3") });
    w.clock.advance(60_000);
    const budget = await w.read("A budget.\n", { name: "Budget.txt", letter: "C" });
    const found = async (query: string) =>
      [...idsOf(await searched(w, query, { lanes: ["documents"], join: "all" }), "documents")].sort();
    assert.deepEqual(await found("march"), [minutes]);
    assert.deepEqual(await found("clerk"), [minutes]);
    assert.deepEqual(await found("site:city.example.org"), [minutes]);
    assert.deepEqual(await found("grade:C"), [budget]);
    assert.deepEqual(await found("grade:>=B"), [minutes]);
    assert.deepEqual(await found("-grade:C name:txt"), [minutes]);
    assert.deepEqual(await found("entered:2026-12-22 state:collected"), sorted(minutes, budget));
    assert.deepEqual(await found("entered:<2026-12-22"), []);
    assert.deepEqual(await found("set_aside:no text_state:whole"), sorted(minutes, budget));
    assert.deepEqual(await found("format:text type:document"), sorted(minutes, budget));
    assert.deepEqual(await found("source:not_looked newer:none"), sorted(minutes, budget));
    assert.deepEqual(await found("repair:none"), sorted(minutes, budget));
    assert.deepEqual(await found("march OR budget"), sorted(minutes, budget));
    assert.deepEqual(await found("march OR grade:C"), sorted(minutes, budget));
    const inOrder = async (query: string) => idsOf(await searched(w, query, { lanes: ["documents"] }), "documents");
    assert.deepEqual(await inOrder("name:txt sort:name:asc"), [budget, minutes]);
    assert.deepEqual(await inOrder("name:txt sort:-name"), [minutes, budget]);
    assert.deepEqual(await inOrder("name:txt sort:entered:asc"), [minutes, budget]);
    assert.deepEqual(await inOrder("name:txt sort:site:asc"), [minutes, budget], "what holds nothing comes last");
    assert.deepEqual(await inOrder("name:txt sort:-site"), [minutes, budget]);
    assert.deepEqual(await inOrder("state:collected"), [budget, minutes], "the last changed first");
    assert.deepEqual([...(await inOrder("name:txt sort:type"))].sort(), sorted(minutes, budget));
    for (const query of [
      "name:txt sort:type",
      "name:txt sort:name:asc",
      "name:txt sort:-site",
      "txt",
      "state:collected",
    ])
      assert.deepEqual(
        (await everyPage(w, query, "documents", {}, 1)).ids,
        await inOrder(query),
        `a page at a time: ${query}`,
      );

    // Who issued it, which nobody determined yet, and then a member did.
    const unsaid = await searched(w, "authority:harbor", { lanes: ["documents"] });
    assert.deepEqual(
      hitsOf(unsaid, "documents")
        .map(({ document, undetermined }) => [document, undetermined])
        .sort(),
      sorted(minutes, budget).map((id) => [id, ["authority"]]),
    );
    const outcome = { status: "determined", issuer: "Harbor Commission" } as const;
    await w.done("ann", determineAuthority, {
      capture: sha256Of(bytesOf("A budget.\n")),
      document: budget,
      outcome,
    });
    assert.deepEqual(await found("harbor"), [budget], "before the index has taken it in");
    await w.settle();
    assert.deepEqual(await found("harbor authority:commission"), [budget]);
  },

  // canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "the team's own text is found by its words, its fields and the documents it rests on, and apart from documents":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read("The culvert collapsed.\n", { name: "report.txt", letter: "C" });
      const plain = await w.note({
        title: "Culvert",
        body: "Ask who drafted the bid.",
        cites: [document],
        priority: "high",
      });
      const jot = await w.note({ title: "Ledger", body: "The culvert bid is odd.", project: TIPS, weight: 7 });
      const untold = await w.note({ title: "Later", body: "Nothing.", priority: "undetermined" });
      await w.note({ title: "Hidden", body: "keep out" });
      const found = async (query: string) =>
        [...idsOf(await searched(w, query, { lanes: ["team"], join: "all" }), "team")].sort();
      const check = async () => {
        assert.deepEqual(await found("culvert"), sorted(plain, jot));
        assert.deepEqual(await found("culvert odd"), [jot], "each word in any of an item's texts");
        assert.deepEqual(await found('"culvert ask"'), [], "a phrase is in one of them");
        assert.deepEqual(await found("name:culvert"), [plain]);
        assert.deepEqual(await found("type:jot"), [jot]);
        assert.deepEqual(await found(`project:${TIPS}`), [jot]);
        assert.deepEqual(await found("grade:C"), [plain], "asked of a document it rests on");
        assert.deepEqual(await found("culvert -grade:C"), [jot]);
        assert.deepEqual(await found("jot.weight:>5"), [jot]);
        assert.deepEqual(await found("awaits_review:yes"), sorted(plain, jot, untold));
        assert.deepEqual(await found("keep"), [], "what its owner keeps from every search");
      };
      await check();
      await w.settle();
      await check();
      const answer = await searched(w, "culvert");
      const [first] = hitsOf(answer, "team").filter(({ item }) => item === plain);
      assert.deepEqual([first?.title, first?.state, first?.project, first?.excerpt], ["Culvert", "draft", null, null]);
      const drafted = hitsOf(await searched(w, "drafted"), "team")[0]?.excerpt;
      assert.deepEqual(
        [drafted?.part, drafted?.machineWritten, drafted?.text],
        ["body", true, "Ask who drafted the bid."],
      );
      const priority = hitsOf(await searched(w, "note.priority:high", { lanes: ["team"] }), "team");
      assert.deepEqual(
        priority.map(({ item, undetermined }) => [item, undetermined]).sort(),
        [
          [plain, []],
          [untold, ["note.priority"]],
        ].sort(),
      );
      // The team's words alone, and documents' alone.
      const alone = await searched(w, "text:culvert");
      assert.deepEqual([idsOf(alone, "passages"), idsOf(alone, "team").length], [[], 2]);
      const passages = laneOf(alone, "passages");
      assert.deepEqual(!passages.searched && passages.not, { why: "asks_elsewhere" });
      const beside = await searched(w, "text:nowhere OR culvert");
      assert.deepEqual(idsOf(beside, "passages"), [document], "a part a lane can't hold is false there");
      assert.deepEqual(idsOf(await searched(w, "culvert -text:culvert"), "passages"), [document]);
      // Sorted by one type's own field, those without it last.
      await w.note({ title: "Heavy", body: "x", project: TIPS, weight: 90 });
      const byWeight = await everyPage(w, "type:jot sort:-jot.weight", "team", {}, 1);
      assert.equal(byWeight.ids[1], jot);
    },

  // canon:w5j55g — Search at content grain
  "pieces already marked are found by what they are, by what a member typed, and by their document": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("One stays.\n\nTwo goes.\n", { name: "a.txt", letter: "C" });
    await w.done("ann", markCitable, { document, place: para(1) as JsonValue, quote: "Two goes." } as never);
    const pieces = async (query: string) =>
      hitsOf(await searched(w, query, { lanes: ["content"], join: "all" }), "content").map(
        ({ piece }) => piece.place.kind,
      );
    assert.deepEqual(await pieces("content:doc-para"), ["doc-para"]);
    assert.deepEqual(await pieces("content:"), ["doc-para"]);
    assert.deepEqual(await pieces("content:sheet-cell"), []);
    assert.deepEqual(await pieces("content:made_by=member content:stale=no"), ["doc-para"]);
    assert.deepEqual(await pieces("content:stale=yes"), []);
    assert.deepEqual(await pieces("content:doc-para grade:C"), ["doc-para"]);
    assert.deepEqual(await pieces("content:doc-para grade:B"), []);
    // Asked of a document elsewhere.
    const elsewhere = await searched(w, "content:doc-para one", { lanes: ["passages"] });
    assert.deepEqual(idsOf(elsewhere, "passages"), [document]);
    // Whether a finding cites it nobody can tell yet, and the other lanes stand.
    const cited = await searched(w, "content:cited=yes");
    const lane = laneOf(cited, "content");
    assert.deepEqual(!lane.searched && lane.not, { why: "unreadable", code: "cited_unreadable" });
    assert.equal(laneOf(cited, "subjects").searched, false);
  },

  // canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
  "a member's own account is found by its words, and a piece of it with the account it is of, in a document's place":
    async (state, env) => {
      const w = await world(state, env);
      const shown = await w.done("ann", recordObservation, {
        words: "The crane swung over the street.",
        observedAt: "2026-12-20",
        where: "Third Street",
        basis: "I stood there",
        relays: null,
        draft: null,
        project: TIPS,
      } as never);
      const { observation } = shown;
      const answer = await searched(w, "crane");
      assert.deepEqual(idsOf(answer, "team"), [observation]);
      assert.equal(hitsOf(await searched(w, "third street"), "team")[0]?.excerpt?.part, "where");
      const pieces = await searched(w, `content:document type:observation`, { join: "all" });
      assert.deepEqual(idsOf(pieces, "content"), [observation]);
      const { words: _, ...account } = shown;
      assert.deepEqual([pieces.observations, pieces.documents], [[account], []]);
      w.slots.focus.set(TIPS, [observation]);
      const within = { in: "focus", project: TIPS } as const;
      assert.deepEqual(idsOf(await searched(w, "content:", { within }), "content"), [observation]);
      const outsider = await searched(w, "crane OR street", {}, "cy");
      assert.deepEqual([idsOf(outsider, "team"), idsOf(outsider, "content")], [[], []]);
    },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
  "a dimension's records are found by their own words and fields, and a document by the records that rest on it":
    async (state, env) => {
      const w = await world(state, env);
      const bridge = await w.read("The bridge toll rose.\n", { name: "bridge.txt" });
      const tunnel = await w.read("The tunnel toll rose.\n", { name: "tunnel.txt", letter: "C" });
      w.tolls.records = [
        { record: "TOLL-1", cites: [whole(bridge)], amount: 9_000, text: "bridge toll", day: "2026-12-20" },
        { record: "TOLL-2", cites: [whole(bridge), whole(tunnel)], amount: 100, text: "joint toll" },
        { record: "TOLL-3", cites: [whole(tunnel)], amount: null, text: "tunnel toll", day: null, type: "waiver" },
        { record: "TOLL-4", amount: 7_000, text: "a toll on no document" },
      ];
      const records = async (query: string, more = {}) =>
        hitsOf(await searched(w, query, { lanes: ["tolls"], join: "all", ...more }), "tolls").map(
          ({ found, undetermined }) => [String(found.record), ...undetermined],
        );
      assert.deepEqual(await records("toll"), [["TOLL-1"], ["TOLL-2"], ["TOLL-3"], ["TOLL-4"]]);
      assert.deepEqual(await records("tolls.amount:>5000"), [["TOLL-1"], ["TOLL-3", "tolls.amount"], ["TOLL-4"]]);
      assert.deepEqual(await records("type:waiver"), [["TOLL-3"]]);
      assert.deepEqual(await records("toll -type:waiver grade:C"), [["TOLL-2"]]);
      assert.deepEqual(await records("grade:B"), [["TOLL-1"], ["TOLL-2"]]);
      assert.deepEqual(await records("-grade:B toll"), [["TOLL-2"], ["TOLL-3"], ["TOLL-4"]]);
      assert.deepEqual(await records("joint OR grade:C"), [["TOLL-2"], ["TOLL-3"]], "each once, at the first it meets");
      assert.deepEqual(await records("toll sort:tolls.amount:asc"), [["TOLL-2"], ["TOLL-4"], ["TOLL-1"], ["TOLL-3"]]);
      const on = { on: { from: "2026-12-20", to: "2026-12-20" } };
      assert.deepEqual(await records("toll", on), [["TOLL-1"], ["TOLL-3", "on"]]);
      const days = await searched(w, "toll", on);
      const passages = laneOf(days, "passages");
      assert.deepEqual(!passages.searched && passages.not, { why: "asks_elsewhere" });

      // The narrower lane is run first, and a document undetermined in it is given marked.
      const joined = await searched(w, "rose tolls.amount:>5000");
      assert.deepEqual(
        hitsOf(joined, "passages")
          .map(({ document, undetermined }) => [document, ...undetermined])
          .sort(),
        [[bridge], [tunnel, "tolls.amount"]].sort(),
      );
      assert.deepEqual(idsOf(await searched(w, "tolls.amount:>5000 name:bridge"), "documents"), [bridge]);
      // Two of an owner's conditions are met by one record of its.
      assert.deepEqual(
        idsOf(
          await searched(w, "rose tolls.amount:<500 tolls.kind:waiver", { lanes: ["passages"], join: "all" }),
          "passages",
        ),
        [tunnel],
      );
      const counts = await w.done("ann", countMatches, {
        ask: asked("rose tolls.amount:>5000", { lanes: ["passages"] }),
      });
      assert.deepEqual(counts.lanes, [{ lane: "passages", searched: true, n: 1, undetermined: 1, looked: "whole" }]);
      const told = await searched(w, "toll");
      assert.deepEqual(
        told.notSearched.map(({ owner }) => owner),
        ["@civicsmith/substrate-silent"],
      );
      const meaning = told.levels.find(({ level }) => level === "meaning");
      assert.deepEqual(meaning, { level: "meaning", found: "some", whole: false });
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a lane whose owner refuses or breaks its promise says so by its code, and is never none; the others stand": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The bridge toll rose.\n");
    w.tolls.refuses = "ledger_closed";
    const answer = await searched(w, "bridge");
    const lane = laneOf(answer, "tolls");
    assert.deepEqual(!lane.searched && lane.not, { why: "unreadable", code: "ledger_closed" });
    assert.deepEqual(idsOf(answer, "passages"), [document]);
    const joined = laneOf(await searched(w, "bridge tolls.amount:>1", { join: "all" }), "passages");
    assert.deepEqual(!joined.searched && joined.not, { why: "unreadable", code: "ledger_closed" });
    // Nothing for all the words is then said only of the lanes that could be read.
    const widened = await searched(w, "bridge nowhere");
    assert.equal(widened.allFoundNone?.cut.includes("tolls" as never), true);
    w.tolls.refuses = null;
    w.tolls.breaks = true;
    w.tolls.records = [{ record: "TOLL-1", text: "bridge" }];
    const broken = laneOf(await searched(w, "bridge"), "tolls");
    assert.deepEqual(!broken.searched && broken.not, { why: "unreadable", code: "answer_nonconforming" });
  },

  // canon:mzcg54 — Subject registry
  "a subject is found by its label or an alias, by name, and what concerns it by its id": async (state, env) => {
    const w = await world(state, env);
    const make = async (kind: string, label: string, aliases: readonly string[] = []) =>
      String((await w.done("ann", createEntity, { kind, label, aliases } as never)).entity);
    const pat = await make("person", "Pat Lee", ["P. J. Lee"]);
    const lee = await make("body", "Lee Street Board");
    await make("office", "City Clerk");
    const answer = await searched(w, "lee");
    assert.deepEqual(
      hitsOf(answer, "subjects").map(({ subject, by }) => [subject.id, by]),
      [
        [lee, "Lee Street Board"],
        [pat, "Pat Lee"],
      ],
    );
    assert.equal(hitsOf(await searched(w, '"p j lee"'), "subjects")[0]?.by, "P. J. Lee");
    const field = laneOf(await searched(w, "name:lee"), "subjects");
    assert.deepEqual(!field.searched && field.not, { why: "asks_elsewhere" });

    const document = await w.read("Pat Lee spoke.\n", { name: "a.txt" });
    const other = await w.read("Nobody spoke.\n", { name: "b.txt" });
    const passage = { document, extent: para(0) };
    const references = [{ passage, text: "Pat Lee", key: null, name: "Pat Lee" }];
    await w.done("ann", resolve, { document, references } as never);
    const note = await w.note({ title: "On Lee", body: "x", about: [pat] });
    w.tolls.records = [{ record: "TOLL-1", about: [pat], cites: [whole(other)] }, { record: "TOLL-2" }];
    const about = await searched(w, `about:${pat}`);
    assert.deepEqual(
      [idsOf(about, "documents"), idsOf(about, "team"), idsOf(about, "tolls")],
      [[document], [note], ["TOLL-1"]],
    );
    assert.deepEqual(idsOf(await searched(w, `spoke about:${pat}`, { join: "all" }), "passages"), [document]);
  },

  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what was recorded for an office is found by each office read as the same one, in every lane, as it was recorded":
    async (state, env) => {
      const w = await world(state, env);
      const make = async (label: string) =>
        String((await w.done("ann", createEntity, { kind: "office", label, aliases: [] } as never)).entity);
      const [former, now, other] = [await make("Town Clerk"), await make("City Clerk"), await make("Treasurer")];
      const document = await w.read("The Town Clerk spoke.\n", { name: "a.txt" });
      const paid = await w.read("A receipt.\n", { name: "b.txt" });
      const references = [
        { passage: { document, extent: para(0) }, text: "Town Clerk", key: null, name: "Town Clerk" },
      ];
      await w.done("ann", resolve, { document, references } as never);
      const [first, second] = [
        await w.note({ title: "Former", body: "x", about: [former] }),
        await w.note({ title: "Now", body: "x", about: [now] }),
      ];
      w.tolls.records = [
        { record: "TOLL-1", about: [now] },
        { record: "TOLL-2", about: [former], payer: former, cites: [whole(paid)] },
        { record: "TOLL-3", about: [other], payer: other },
        { record: "TOLL-4", about: [now], payer: now },
        { record: "TOLL-5", about: [former], payer: former, seenBy: ["bo"] },
      ];
      const found = async (query: string, lane: string) =>
        [...idsOf(await searched(w, query, { lanes: [lane as never], join: "all" }), lane)].sort();
      const about = async (office: string) => [
        await found(`about:${office}`, "documents"),
        await found(`spoke about:${office}`, "passages"),
        await found(`about:${office}`, "team"),
        await found(`about:${office}`, "tolls"),
        await found(`tolls.payer:${office}`, "tolls"),
        await found(`tolls.payer:${office}`, "documents"),
      ];
      assert.deepEqual(await about(now), [[], [], [second], ["TOLL-1", "TOLL-4"], ["TOLL-4"], []]);
      w.slots.alike = [former, now];
      const both = [
        [document],
        [document],
        sorted(first, second),
        ["TOLL-1", "TOLL-2", "TOLL-4"],
        ["TOLL-2", "TOLL-4"],
        [paid],
      ];
      assert.deepEqual([await about(now), await about(former)], [both, both]);
      assert.deepEqual(await found(`-about:${now} type:toll`, "tolls"), ["TOLL-3"]);
      // In the dimension's own order, page after page, each naming the office it was recorded for.
      const paged = await everyPage(w, `about:${now}`, "tolls", {}, 1);
      assert.deepEqual(paged.ids, ["TOLL-1", "TOLL-2", "TOLL-4"]);
      const ask = asked(`about:${now}`, { lanes: ["tolls" as never] });
      const counted = await w.done("ann", countValues, { ask, lane: "tolls", field: "about" });
      assert.deepEqual(counted.counted, { lane: "tolls", searched: true, n: 3, undetermined: 0, looked: "whole" });
      assert.deepEqual(counted.values, [
        { value: now, n: 2 },
        { value: former, n: 1 },
      ]);
    },

  // canon:3qjs2b — A query needing more arms than one statement allows is refused, with the reason
  "each refusal is given by its code, and a query read in part is no refusal": async (state, env) => {
    const w = await world(state, env);
    await w.read("Something.\n");
    assert.equal(await refusedWith(w, "a".repeat(2_001)), "query_too_long");
    assert.equal(await refusedWith(w, Array.from({ length: 201 }, (_, n) => `w${n}`).join(" ")), "query_too_large");
    assert.equal(await refusedWith(w, Array.from({ length: 200 }, (_, n) => `w${n}`).join(" ")), "accepted");
    const groups = Array.from({ length: 8 }, (_, n) => `(name:a${n} OR address:b${n})`).join(" ");
    assert.equal(await refusedWith(w, groups), "query_too_large");
    for (const query of ["a OR tolls.amount:>5", "-tolls.amount:>5", "a -content:stale=yes", "content:image OR a"])
      assert.equal(await refusedWith(w, query), "join_unsupported", query);
    assert.equal(await refusedWith(w, "a tolls.amount:>5"), "accepted", "a wider reading is never refused so");
    assert.equal(await refusedWith(w, "a", { lanes: ["nowhere"] }), "lane_unknown");
    assert.equal(await refusedWith(w, "a", { on: { from: "2026-02-30", to: "2026-03-01" } }), "arguments_malformed");
    assert.equal(await refusedWith(w, "a", { on: { from: "2026-03-02", to: "2026-03-01" } }), "arguments_malformed");
    assert.equal(await refusedWith(w, "a", { only: { only: "changed_since", since: "soon" } }), "arguments_malformed");
    const many = Array.from({ length: 201 }, (_, n) => `INFO-${n}`);
    assert.equal(await refusedWith(w, "a", { within: { in: "documents", documents: many } }), "arguments_malformed");
    const read = await searched(w, "something grade:Z sort:nowhere");
    assert.deepEqual(
      read.read.warnings.map(({ code, dropped }) => [code, dropped]),
      [
        ["value_unreadable", true],
        ["sort_unknown", true],
      ],
    );
    assert.equal(idsOf(read, "passages").length, 1);
    const nothing = await searched(w, "  ");
    for (const one of nothing.lanes) assert.deepEqual(!one.searched && one.not, { why: "nothing_asked" });
    const field = laneOf(await searched(w, "grade:B"), "passages");
    assert.deepEqual(!field.searched && field.not, { why: "nothing_asked" });
  },

  // canon:1wby8k — The five things a search surface does
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "the matches of a lane are counted by the values of a field, those undetermined apart": async (state, env) => {
    const w = await world(state, env);
    for (const [n, letter] of ["B", "C", "C"].entries())
      await w.read(`Text ${n}.\n`, { name: `${n}.txt`, letter: letter as "B" });
    await w.note({ title: "a", priority: "high" });
    await w.note({ title: "b", priority: "undetermined" });
    await w.note({ title: "c", project: DUES });
    const by = (query: string, lane: string, field: string) =>
      w.done("ann", countValues, { ask: asked(query), lane, field });
    const grades = await by("text", "documents", "grade");
    assert.deepEqual(grades.values, [], "nothing of the lane is found by a word of its text");
    const all = await by("name:txt", "documents", "grade");
    assert.deepEqual(
      [all.values, all.undetermined, all.more],
      [
        [
          { value: "C", n: 2 },
          { value: "B", n: 1 },
        ],
        0,
        false,
      ],
    );
    const parts = await by("text", "passages", "passage:part");
    assert.deepEqual(parts.values, [{ value: "body", n: 3 }]);
    const types = await by("awaits_review:yes", "team", "type");
    assert.deepEqual(types.values, [
      { value: "note", n: 2 },
      { value: "jot", n: 1 },
    ]);
    const priority = await by("awaits_review:yes", "team", "note.priority");
    assert.deepEqual([priority.values, priority.undetermined], [[{ value: "high", n: 1 }], 1]);
    w.tolls.records = [
      { record: "TOLL-1", amount: 5 },
      { record: "TOLL-2", amount: 6, type: "waiver" },
    ];
    assert.deepEqual((await by("tolls.amount:>1", "tolls", "tolls.kind")).values, [
      { value: "toll", n: 1 },
      { value: "waiver", n: 1 },
    ]);
    const refusal = (lane: string, field: string) => w.refused("ann", countValues, { ask: asked("a"), lane, field });
    assert.equal(await refusal("documents", "name"), "field_uncounted");
    assert.equal(await refusal("documents", "entered"), "field_uncounted");
    assert.equal(await refusal("documents", "note.priority"), "field_uncounted");
    assert.equal(await refusal("tolls", "tolls.amount"), "field_uncounted");
    assert.equal(await refusal("nowhere", "grade"), "lane_unknown");
  },

  // canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
  // canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
  "a widened search that joins an owner's condition gives each thing once over all its pages": async (state, env) => {
    const w = await world(state, env);
    const documents: string[] = [];
    for (let n = 0; n < 6; n += 1) documents.push(await w.read(`Ferry page ${n}.\n`, { name: `${n}.txt` }));
    w.tolls.records = documents.slice(0, 4).map((document, n) => ({
      record: `TOLL-${n}`,
      cites: [whole(document)],
      amount: 10,
      text: n < 2 ? "ferry" : "",
    }));
    const query = "ferry absent tolls.amount:>5";
    const answer = await searched(w, query, { lanes: ["tolls", "documents", "passages"] });
    assert.equal(answer.joined, "any");
    const tolls = await everyPage(w, query, "tolls", { join: "any" }, 1);
    assert.deepEqual([...tolls.ids].sort(), ["TOLL-0", "TOLL-1", "TOLL-2", "TOLL-3"]);
    const held = await everyPage(w, query, "documents", { join: "any" }, 1);
    assert.deepEqual([...held.ids].sort(), [...documents.slice(0, 4)].sort());
    const passages = await everyPage(w, query, "passages", { join: "any" }, 4);
    assert.deepEqual([...passages.ids].sort(), [...documents].sort());
  },

  // canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
  "a thing met by several parts of a wider reading is given once, and one met by a document not looked in is not lost":
    async (state, env) => {
      const w = await world(state, env);
      const strong = await w.read("The strong toll rose.\n", { name: "b.txt" });
      const weak = await w.read("The weak toll rose.\n", { name: "c.txt", letter: "C" });
      w.tolls.records = [
        { record: "TOLL-1", text: "joint", cites: [whole(weak), whole(strong)], amount: 9 },
        { record: "TOLL-2", text: "joint", cites: [whole(strong)] },
      ];
      const within = { in: "documents", documents: [strong] } as const;
      const found = async (query: string) => [...(await everyPage(w, query, "tolls", { within }, 1)).ids].sort();
      assert.deepEqual(await found("joint"), ["TOLL-1", "TOLL-2"]);
      assert.deepEqual(await found("grade:C"), []);
      assert.deepEqual(await found("grade:C OR joint"), ["TOLL-1", "TOLL-2"]);
      const { lanes } = await w.done("ann", countMatches, {
        ask: asked("grade:C OR joint", { within, lanes: ["tolls"] }),
      });
      assert.deepEqual(lanes, [{ lane: "tolls", searched: true, n: 2, undetermined: 0, looked: "whole" }]);
      // A note met through one document by the first part, and through another by the second.
      w.tolls.records = [{ record: "TOLL-1", cites: [whole(strong)], amount: 9 }];
      const note = await w.note({ title: "Both", cites: [strong, weak] });
      assert.deepEqual((await everyPage(w, "grade:C tolls.amount:>5", "team", { join: "any" }, 1)).ids, [note]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "where one of two owners cannot answer, the search is answered, and its tally leaves the condition undetermined":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read("The bridge toll rose.\n");
      await w.read("Another page.\n", { name: "b.txt" });
      w.tolls.records = [{ record: "TOLL-1", cites: [whole(document)], amount: 9 }];
      const query = "absent tolls.amount:>5 content:cited=yes";
      const answer = await searched(w, query, { lanes: ["passages"], join: "all" });
      assert.deepEqual([idsOf(answer, "passages"), answer.tally?.inScope], [[], 1]);
      const counted = await w.done("ann", countMatches, { ask: asked(query, { lanes: ["passages"], join: "all" }) });
      assert.equal(counted.tally?.inScope, 1);
      const held = laneOf(await searched(w, query.replace("absent", "bridge"), { join: "all" }), "passages");
      assert.deepEqual(!held.searched && held.not, { why: "unreadable", code: "cited_unreadable" });
    },

  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  // canon:pbn3q9 — A bare string of several words means all of them
  "a piece whose cap is undetermined is given marked by a search for a cap, and two contrary parts find nothing":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read("One stays.\n\nTwo goes.\n", { name: "a.txt" });
      await w.done("ann", markCitable, { document, place: para(1) as JsonValue, quote: "Two goes." } as never);
      value(registerCited(w.contents, (_, pieces) => pieces.map(() => false)));
      const marks = async (query: string, lane: "content" | "documents") =>
        hitsOf(await searched(w, query, { lanes: [lane], join: "all" }), lane).map(({ undetermined }) => undetermined);
      for (const lane of ["content", "documents"] as const) {
        assert.deepEqual(await marks("content:cap=B", lane), [["content:cap"]], lane);
        assert.deepEqual(await marks("content:cap_under=A", lane), [["content:cap_under"]], lane);
        assert.deepEqual(await marks("content:cap=undetermined", lane), [[]], lane);
        assert.deepEqual(await marks("content:cap=does_not_apply", lane), [], lane);
        assert.deepEqual(await marks("content:cited=no", lane), [[]], lane);
        for (const query of ["content:cited=yes content:cited=no", "content:cited=no content:cited=yes"])
          assert.deepEqual(await marks(query, lane), [], `${lane} ${query}`);
      }
      const { lanes } = await w.done("ann", countMatches, { ask: asked("content:cap=B", { lanes: ["content"] }) });
      assert.deepEqual(lanes, [{ lane: "content", searched: true, n: 0, undetermined: 1, looked: "whole" }]);
    },

  // canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
  "a query of many parts is read by any of them too": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("Something.\n", { name: "n0.txt" });
    const parts = Array.from({ length: 65 }, (_, n) => `name:n${n}`).join(" ");
    for (const query of [parts, `${parts} -name:nowhere`]) {
      const answer = await searched(w, query, { lanes: ["documents"] });
      assert.deepEqual(
        [idsOf(answer, "documents"), answer.joined, answer.allFoundNone],
        [[document], "any", { cut: [] }],
      );
      const outright = await searched(w, query, { lanes: ["documents"], join: "any" });
      assert.deepEqual(idsOf(outright, "documents"), [document]);
    }
  },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "a dimension's records are put in the order of their types where that is asked": async (state, env) => {
    const w = await world(state, env);
    w.tolls.records = [
      { record: "TOLL-1", text: "toll", type: "waiver" },
      { record: "TOLL-2", text: "toll" },
      { record: "TOLL-3", text: "toll", type: "waiver" },
      { record: "TOLL-4", text: "toll" },
    ];
    for (const [order, expected] of [
      ["asc", ["TOLL-2", "TOLL-4", "TOLL-1", "TOLL-3"]],
      ["desc", ["TOLL-1", "TOLL-3", "TOLL-2", "TOLL-4"]],
    ] as const) {
      const query = `toll sort:type:${order}`;
      const lane = laneOf(await searched(w, query, { lanes: ["tolls"] }), "tolls");
      assert.deepEqual(lane.searched && lane.order, { by: "field", field: "type", descending: order === "desc" });
      for (const limit of [1, 50]) assert.deepEqual((await everyPage(w, query, "tolls", {}, limit)).ids, expected);
    }
    assert.deepEqual((await everyPage(w, "type:toll sort:type:asc", "tolls", {}, 1)).ids, ["TOLL-2", "TOLL-4"]);
  },
});
