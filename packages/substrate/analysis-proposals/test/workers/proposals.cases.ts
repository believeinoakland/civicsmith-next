// What the assistant proposes in analysis: held apart until a member whose suggestions are on takes it up, performing
// the act it proposes as the member's own.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { addWorkbook, calculationsOf, readCalculation, readWorkbook } from "@civicsmith/substrate-analysis";
import { readTable } from "@civicsmith/substrate-datasets";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptAnalysisProposal,
  openAnalysisProposals,
  proposeToAnalysis,
  registerSuggestionsReader,
  setAsideAnalysisProposal,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  counting,
  erring,
  failUptakes,
  looked,
  page,
  refusedWith,
  requestId,
  rowsOf,
  spreadsheet,
  table,
  value,
  world,
  wrote,
  YEAR,
} from "./world.ts";

const CSV = "office,closed\r\nClerk,yes\r\nPorts,no\r\n";
const COLUMNS = [column("office"), column("closed")];

export const Cases = casesObject({
  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  "a proposal is refused for a member whose suggestions are off, and held apart for one who switched them on": async (
    s,
  ) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const types = { types: { table: t.key, columns: [column("office"), column("closed", "boolean")] } };
    refusedWith(await act(w, proposeToAnalysis, { request: requestId(1), proposal: types }), "suggestions_off");
    w.suggesting.add("ann");
    await looked(w, proposeToAnalysis, { request: requestId(1), proposal: types });
    await looked(w, proposeToAnalysis, { request: requestId(2), proposal: types }, w.ctx.assistant);
    refusedWith(
      await act(w, proposeToAnalysis, {
        request: requestId(3),
        proposal: { types: { table: sha256("x"), columns: [] } },
      }),
      "table_unknown",
    );
    refusedWith(
      await act(w, proposeToAnalysis, {
        request: requestId(3),
        proposal: { structure: { capture: sha256("x"), extent: { whole: "file" }, header: ["a"] } },
      }),
      "capture_unknown",
    );
    refusedWith(
      await act(w, proposeToAnalysis, {
        request: requestId(3),
        proposal: { lint: { calculation: "CALC-2026-9999", kind: "error_value", sheet: "S", cell: "A1", words: "w" } },
      }),
      "workbook_unknown",
    );
    refusedWith(
      await act(w, proposeToAnalysis, { request: requestId(3), proposal: { figure: "42" } }),
      "arguments_malformed",
    );
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    const sourceDate = { date: YEAR, reason: "https://db.example.com/?q=jane doe" };
    const said = { standing: null, resolution: null, sourceDate };
    const structure = { capture: t.capture, extent: { whole: "file" }, header: ["office", "closed"], said };
    const dated = await act(w, proposeToAnalysis, { request: null, proposal: { structure } }, w.ctx.assistant);
    assert.deepEqual(
      dated.ok ? null : [dated.code, (dated as { facts?: readonly { code?: string }[] }).facts?.[0]?.code],
      ["text_malformed", "reason"],
    );
    // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
    const standing = { standing: "final", words: "Call 510-555-0123", passage: page(captured(w)) };
    const quoted = { structure: { ...structure, said: { standing, resolution: null, sourceDate: null } } };
    assert.deepEqual(await act(w, proposeToAnalysis, { request: null, proposal: quoted }, w.ctx.assistant), {
      ok: false,
      code: "phone_in_text",
      facts: [{ name: "field", code: "words", owner: "@civicsmith/substrate-analysis-proposals" }],
    });
    // canon:z4kz1j — Product packages are written in strict TypeScript
    const recipe = {
      question: "How many?",
      kind: "count",
      terms: { counts: "requests", population: null, definition: null, measuresOn: null },
      period: YEAR,
      inputs: [{ name: "requests", ref: { table: t.key } }],
      recipe: {},
    };
    for (const proposal of [
      { types: { table: t.key, columns: [{ name: "office" }] } },
      { types: { table: t.key, columns: [column("office"), column("closed", "string", { locale: "de-DE" })] } },
      { recipe: { ...recipe, kind: "nonsense" } },
      { recipe: { ...recipe, terms: "requests" } },
      { recipe: { ...recipe, period: "2025" } },
    ])
      refusedWith(await act(w, proposeToAnalysis, { request: null, proposal }), "arguments_malformed");
  },

  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  "until the reader of members' suggestions is registered every member's are off, and it is registered once": async (
    s,
  ) => {
    const w = await world(s, { suggestionsReader: false });
    w.suggesting.add("ann");
    const t = value(await table(w, CSV, COLUMNS)).written;
    const types = { types: { table: t.key, columns: [column("office"), column("closed", "boolean")] } };
    refusedWith(await act(w, proposeToAnalysis, { request: null, proposal: types }), "suggestions_off");
    const { proposal } = await looked(w, proposeToAnalysis, { request: null, proposal: types }, w.ctx.assistant);
    assert.deepEqual((await looked(w, openAnalysisProposals, { request: null, after: null, limit: 10 })).items, []);
    refusedWith(
      await act(w, acceptAnalysisProposal, { proposal, taken: { uptake: "as_proposed" }, reason: "It is so." }),
      "proposal_unknown",
    );
    refusedWith(
      registerSuggestionsReader(w.proposals, () => true),
      "slot_closed",
    );
    refusedWith(
      registerSuggestionsReader((await world(s)).proposals, () => true),
      "slot_closed",
    );
  },

  // canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
  // canon:1jm62j — The assistant never accepts; every write it makes is a proposal
  // canon:mm1ddk — The assistant produces no figure from its own knowledge
  // canon:pzpn62 — A number a model states in conversation is labeled derived and is not stored
  "taking a proposal up performs its act as the member's own: a calculation, a table, or a note against lint": async (
    s,
  ) => {
    const w = await world(s);
    w.suggesting.add("ann");
    const t = value(await table(w, CSV, COLUMNS)).written;
    const recipe = {
      recipe: {
        question: "How many requests?",
        kind: "count",
        terms: { counts: "requests", population: null, definition: null, measuresOn: null },
        period: YEAR,
        inputs: [{ name: "requests", ref: { table: t.key } }],
        recipe: {
          method: "bio-calc/1",
          inputs: [{ name: "requests", kind: "table" }],
          steps: [{ as: "n", op: "count", from: "requests" }],
          output: "n",
        },
      },
    };
    const propose = async (n: number, proposal: unknown) =>
      (await looked(w, proposeToAnalysis, { request: requestId(n), proposal }, w.ctx.assistant)).proposal;
    const counted = await propose(1, recipe);
    refusedWith(
      await act(
        w,
        acceptAnalysisProposal,
        { proposal: counted, taken: { uptake: "as_proposed" }, reason: "It is so." },
        w.ctx.assistant,
      ),
      "assistant_fenced",
    );
    // A figure the model wrote is never proposed as an input; a member's own edit may cite one they read.
    const figured = {
      recipe: {
        ...recipe.recipe,
        kind: "total",
        inputs: [
          { name: "n", ref: { figure: { value: "999999", sign: "+", precision: "exact" }, cites: page(captured(w)) } },
        ],
        recipe: {
          method: "bio-calc/1",
          inputs: [{ name: "n", kind: "figure" }],
          steps: [{ as: "t", op: "difference", a: "n", b: "n" }],
          output: "t",
        },
      },
    };
    refusedWith(
      await act(w, proposeToAnalysis, { request: requestId(9), proposal: figured }, w.ctx.assistant),
      "arguments_malformed",
    );
    const toEdit = await propose(9, recipe);
    const gone = { recipe: { ...recipe.recipe, inputs: [{ name: "requests", ref: { table: "a".repeat(64) } }] } };
    const lost = await act(w, acceptAnalysisProposal, {
      proposal: toEdit,
      taken: { uptake: "edited", content: gone },
      reason: "It is so.",
    });
    refusedWith(lost, "input_unknown");
    assert.deepEqual((lost as { facts?: unknown }).facts, [{ name: "input", value: "requests" }]);
    const own = await wrote(w, acceptAnalysisProposal, {
      proposal: toEdit,
      taken: { uptake: "edited", content: figured },
      reason: "It is so.",
    });
    assert.equal((await looked(w, readCalculation, { calculation: own.made as string })).inputs[0]?.name, "n");
    const made = (
      await wrote(w, acceptAnalysisProposal, {
        proposal: counted,
        taken: { uptake: "as_proposed" },
        reason: "It is so.",
      })
    ).made;
    const calc = await looked(w, readCalculation, { calculation: made as string });
    assert.deepEqual([calc.by, calc.results.value], ["ann", { figure: { value: "2", sign: "+", precision: "exact" } }]);
    refusedWith(
      await act(w, acceptAnalysisProposal, {
        proposal: counted,
        taken: { uptake: "as_proposed" },
        reason: "It is so.",
      }),
      "proposal_unknown",
    );
    const types = { types: { table: t.key, columns: [column("office"), column("closed", "boolean")] } };
    const toType = await propose(2, types);
    const edited = { types: { table: t.key, columns: [column("office"), column("closed", "integer")] } };
    const key = (
      await wrote(w, acceptAnalysisProposal, {
        proposal: toType,
        taken: { uptake: "edited", content: edited },
        reason: "It is so.",
      })
    ).made as string;
    const typed = await looked(w, readTable, { table: key, after: null, limit: 1 });
    assert.deepEqual([typed.table.columns[1]?.type, typed.table.undetermined.count], ["integer", 2]);
    const structure = { structure: { capture: t.capture, extent: { whole: "file" }, header: ["office", "closed"] } };
    const structured = await propose(3, structure);
    const plain = (
      await wrote(w, acceptAnalysisProposal, {
        proposal: structured,
        taken: { uptake: "as_proposed" },
        reason: "It is so.",
      })
    ).made;
    assert.equal(plain, t.key);
    // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
    const named = {
      capture: capture(
        w,
        spreadsheet([{ name: "Lee 510-555-0123", rows: [[{ text: "510-555-0188" }], [{ text: "Ada Park" }]] }]),
      ),
      extent: { sheet: "Lee 510-555-0123", range: null },
      header: ["510-555-0188"],
    };
    const { proposal: sheet } = value(
      await act(w, proposeToAnalysis, { request: null, proposal: { structure: named } }),
    );
    const [open] = (await looked(w, openAnalysisProposals, { request: null, after: null, limit: 9 })).items;
    assert.ok(open && "structure" in open.proposal);
    assert.deepEqual(open.proposal.structure.extent, { sheet: "Lee [telephone number left out]", range: null });
    assert.deepEqual(open.proposal.structure.header, ["[telephone number left out]"]);
    const taking = { proposal: sheet, taken: { uptake: "as_proposed" as const }, reason: "It is so." };
    const from = (await wrote(w, acceptAnalysisProposal, taking)).made as string;
    assert.equal((await looked(w, readTable, { table: from, after: null, limit: 9 })).rows.items.length, 1);
    const cells = [[{ number: "1" }, { formula: "2*A1", cached: { number: "2" } }]];
    const two = spreadsheet(["Lee 510-555-0123", "Lee 510-555-0147"].map((name) => ({ name, rows: cells })));
    const { calculation } = await wrote(w, addWorkbook, {
      capture: capture(w, two),
      question: "How many?",
      period: YEAR,
      focus: null,
    });
    const finding = {
      calculation,
      kind: "constant_in_formula",
      sheet: "Lee 510-555-0147",
      cell: "B1",
      words: "Double.",
    };
    const { proposal: note } = value(
      await act(w, proposeToAnalysis, { request: null, proposal: { lint: finding } }, w.ctx.assistant),
    );
    const second = "Lee [telephone number left out] (2)";
    const waits = (await looked(w, openAnalysisProposals, { request: null, after: null, limit: 9 })).items;
    assert.ok(waits.some(({ proposal: one }) => "lint" in one && one.lint.sheet === second));
    const inFile = { uptake: "edited" as const, content: { lint: finding } };
    await wrote(w, acceptAnalysisProposal, { proposal: note, taken: inFile, reason: "It is so." });
    assert.deepEqual(
      (await looked(w, readWorkbook, { calculation })).lint.map(({ sheet, notes }) => [sheet, notes.length]),
      [
        ["Lee [telephone number left out] (1)", 0],
        [second, 1],
      ],
    );
    const book = (
      await wrote(w, addWorkbook, {
        capture: capture(w, erring(spreadsheet([{ name: "M", rows: [[{ text: "#N/A" }]] }]))),
        question: "q",
        period: YEAR,
        focus: null,
      })
    ).calculation;
    const lint = {
      lint: { calculation: book, kind: "error_value", sheet: "M", cell: "A1", words: "the lookup found no row" },
    };
    const explained = await propose(4, lint);
    assert.equal(
      (
        await wrote(w, acceptAnalysisProposal, {
          proposal: explained,
          taken: { uptake: "as_proposed" },
          reason: "It is so.",
        })
      ).made,
      null,
    );
    assert.deepEqual(
      (await looked(w, readWorkbook, { calculation: book })).lint[0]?.notes.map((one) => [one.note, one.by]),
      [["the lookup found no row", "ann"]],
    );
    const late = await propose(5, types);
    w.suggesting.delete("ann");
    refusedWith(
      await act(w, acceptAnalysisProposal, { proposal: late, taken: { uptake: "as_proposed" }, reason: "It is so." }),
      "proposal_unknown",
    );
    refusedWith(
      await act(w, acceptAnalysisProposal, { proposal: "nine", taken: { uptake: "as_proposed" }, reason: "It is so." }),
      "arguments_malformed",
    );
    refusedWith(
      await act(
        w,
        acceptAnalysisProposal,
        { proposal: late, taken: { uptake: "as_proposed" }, reason: "It is so." },
        w.ctx.sessionless,
      ),
      "not_a_member",
    );
  },

  // canon:3c03sk — Proposal
  "proposals of one request, or of none, are each held under their own id, and taking one up leaves the others": async (
    s,
  ) => {
    const w = await world(s);
    w.suggesting.add("ann");
    const t = value(await table(w, CSV, COLUMNS)).written;
    const kinds = ["boolean", "integer", "date"];
    const ids: string[] = [];
    for (const [n, kind] of kinds.entries()) {
      const request = n < 2 ? requestId(1) : null;
      const proposal = { types: { table: t.key, columns: [column("office"), column("closed", kind)] } };
      ids.push((await looked(w, proposeToAnalysis, { request, proposal }, w.ctx.assistant)).proposal);
    }
    assert.equal(new Set(ids).size, 3);
    for (const taken of [2, 1, 0]) {
      const { made } = await wrote(w, acceptAnalysisProposal, {
        proposal: ids[taken],
        taken: { uptake: "as_proposed" },
        reason: "It is so.",
      });
      const read = await looked(w, readTable, { table: made as string, after: null, limit: 1 });
      assert.equal(read.table.columns[1]?.type, kinds[taken]);
    }
  },

  // canon:3c03sk — Proposal
  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  "a proposal set aside writes nothing it proposes, stands apart until it is taken up, and only who could take it up sets it aside":
    async (s) => {
      const w = await world(s);
      w.suggesting.add("ann");
      const plain = value(await table(w, CSV, COLUMNS)).written.key;
      const secret = value(
        await table(w, "office\r\nClerk\r\n", [column("office")], {
          capture: capture(w, "office\r\nPorts\r\n", true),
        }),
      ).written.key;
      const types = { types: { table: plain, columns: [column("office"), column("closed", "boolean")] } };
      const send = async (proposal: unknown, ctx = w.ctx.assistant) =>
        (await looked(w, proposeToAnalysis, { request: null, proposal }, ctx)).proposal;
      const aside = (proposal: string, reason: string | null = null, ctx = w.ctx.ann) =>
        act(w, setAsideAnalysisProposal, { proposal, reason }, ctx);
      const take = (proposal: string) =>
        act(w, acceptAnalysisProposal, { proposal, taken: { uptake: "as_proposed" }, reason: "It is so." });
      const [first, second, taken] = [await send(types), await send(types), await send(types)];
      const own = await send(types, w.ctx.ann);
      const hidden = await send({ types: { table: secret, columns: [column("office")] } });
      refusedWith(await aside(first, null, w.ctx.bo), "proposal_unknown", "Bo's own suggestions are off");
      w.suggesting.add("bo");
      refusedWith(await aside(hidden, null, w.ctx.bo), "proposal_unknown", "one on a hidden capture");
      refusedWith(await aside(own, null, w.ctx.bo), "proposal_unknown", "another member's");
      refusedWith(await aside(first, null, w.ctx.sessionless), "not_a_member");
      refusedWith(await aside(first, " "), "arguments_malformed");
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      refusedWith(await aside(first, "https://db.example.com/?q=jane doe"), "text_malformed");
      const at = new Date(w.clock.now()).toISOString();
      assert.deepEqual(value(await aside(first, "The column is text.")).written, {
        proposal: first,
        by: "ann",
        at,
        reason: "The column is text.",
      });
      assert.equal(value(await aside(second)).written.reason, null);
      value(await take(taken));
      for (const decided of [first, second, taken]) refusedWith(await aside(decided), "proposal_unknown");
      // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
      value(await take(first));
      refusedWith(await take(first), "proposal_unknown");
      const apart = async (ctx = w.ctx.ann, about: readonly string[] | null = null) =>
        (
          await looked(w, openAnalysisProposals, { request: null, after: null, limit: 10, aside: true, about }, ctx)
        ).items.map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]);
      assert.deepEqual(await apart(), [
        [first, "ann", "The column is text.", "ann"],
        [second, "ann", null, undefined],
      ]);
      assert.deepEqual(await apart(w.ctx.ann, ["PRJ-2026-1"]), [], "made in no run over a project");
      const open = await looked(w, openAnalysisProposals, { request: null, after: null, limit: 10 });
      assert.deepEqual(
        open.items.map((one) => one.id),
        [own, hidden],
      );
      const both = await Promise.all([take(own), aside(own)]);
      assert.ok(both[0].ok, "whichever came first, the taking up holds");
    },

  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "open proposals are found and decided only by a member whose own suggestions are on, who sees what they rest on, and a member's only by them":
    async (s) => {
      const w = await world(s);
      const plain = value(await table(w, CSV, COLUMNS)).written.key;
      const secret = value(
        await table(w, "office\r\nClerk\r\n", [column("office")], {
          capture: capture(w, "office\r\nPorts\r\n", true),
        }),
      ).written.key;
      const types = { types: { table: plain, columns: [column("office"), column("closed", "boolean")] } };
      const hidden = { types: { table: secret, columns: [column("office", "string")] } };
      const walked = value(
        await table(
          w,
          "local,official\r\n1,2\r\n",
          [
            column("local", "string", { role: "crosswalk_from" }),
            column("official", "string", { role: "crosswalk_to" }),
          ],
          { capture: capture(w, "local,official\r\n1,2\r\n", true) },
        ),
      ).written.key;
      const payee = column("office", "string", { role: "payee", resolves: { crosswalk: walked } });
      const crossing = { types: { table: plain, columns: [payee, column("closed")] } };
      const send = async (proposal: unknown, ctx = w.ctx.assistant) =>
        (await looked(w, proposeToAnalysis, { request: requestId(1), proposal }, ctx)).proposal;
      const open = async (ctx = w.ctx.ann) =>
        (await looked(w, openAnalysisProposals, { request: requestId(1), after: null, limit: 10 }, ctx)).items;
      const accept = (proposal: string, taken: unknown, ctx = w.ctx.ann) =>
        act(w, acceptAnalysisProposal, { proposal, taken, reason: "It is so." }, ctx);
      const first = await send(types);
      const second = await send(hidden);
      const third = await send(crossing);
      w.suggesting.add("bo");
      assert.deepEqual(await open(), [], "Ann's own suggestions are off");
      refusedWith(await accept(first, { uptake: "as_proposed" }), "proposal_unknown");
      const [found, ...more] = await open(w.ctx.bo);
      assert.deepEqual(more, [], "neither the one on a hidden capture nor the one through a hidden crosswalk is found");
      refusedWith(
        await act(w, setAsideAnalysisProposal, { proposal: third, reason: null }, w.ctx.bo),
        "proposal_unknown",
      );
      assert.deepEqual([found?.id, found?.by, found?.machine, found?.proposal], [first, "ai-1", true, types]);
      refusedWith(await accept(second, { uptake: "edited", content: types }, w.ctx.bo), "proposal_unknown");
      w.suggesting.add("ann");
      const own = await send(types, w.ctx.ann);
      assert.deepEqual(
        (await open()).map((one) => [one.id, one.machine]),
        [
          [first, true],
          [second, true],
          [third, true],
          [own, false],
        ],
      );
      assert.deepEqual(
        (await open(w.ctx.bo)).map((one) => one.id),
        [first],
      );
      refusedWith(await accept(own, { uptake: "as_proposed" }, w.ctx.bo), "proposal_unknown");
      value(await accept(first, { uptake: "as_proposed" }, w.ctx.bo));
      assert.deepEqual(
        (await open()).map((one) => one.id),
        [second, third, own],
      );
    },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:1jm62j — The assistant never accepts; every write it makes is a proposal
  "a call of the assistant's is told the open proposals that it sent itself, whoever's suggestions are off, and no other":
    async (s) => {
      const w = await world(s);
      const plain = value(await table(w, CSV, COLUMNS)).written.key;
      const types = { types: { table: plain, columns: COLUMNS } };
      const send = async (n: number, ctx = w.ctx.assistant) =>
        (await looked(w, proposeToAnalysis, { request: requestId(n), proposal: types }, ctx)).proposal;
      const open = async (request: string | null, ctx = w.ctx.assistant, after: string | null = null) =>
        (await looked(w, openAnalysisProposals, { request, after, limit: 10 }, ctx)).items.map(({ id }) => id);
      const [first, second, others] = [await send(1), await send(2), await send(1, w.ctx.another)];
      w.suggesting.add("ann");
      await send(1, w.ctx.ann);
      w.suggesting.clear();
      assert.deepEqual([await open(null), await open(requestId(1))], [[first, second], [first]]);
      assert.deepEqual(
        [await open(null, w.ctx.assistant, first), await open(null, w.ctx.another)],
        [[second], [others]],
      );
      const beyond = { request: null, after: others, limit: 10 };
      refusedWith(await act(w, openAnalysisProposals, beyond, w.ctx.assistant), "position_malformed");
      w.suggesting.add("ann");
      value(await act(w, setAsideAnalysisProposal, { proposal: first, reason: null }));
      assert.deepEqual(await open(null), [second]);
    },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what the assistant proposes in a run over a project is told to and decided by those who see that project alone":
    async (s) => {
      const w = await world(s);
      for (const member of ["ann", "bo"]) w.suggesting.add(member);
      const plain = value(await table(w, CSV, COLUMNS)).written.key;
      const sent = { request: null, proposal: { types: { table: plain, columns: COLUMNS } } };
      const { proposal } = value(await act(w, proposeToAnalysis, sent, w.ctx.inRun));
      const told = async (ctx: typeof w.ctx.ann) =>
        (await looked(w, openAnalysisProposals, { request: null, after: null, limit: 9 }, ctx)).items.length;
      assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo), await told(w.ctx.inRun)], [1, 0, 1]);
      const taken = { proposal, taken: { uptake: "as_proposed" }, reason: "It is so." };
      refusedWith(await act(w, acceptAnalysisProposal, taken, w.ctx.bo), "proposal_unknown");
      refusedWith(await act(w, setAsideAnalysisProposal, { proposal, reason: null }, w.ctx.bo), "proposal_unknown");
      value(await act(w, acceptAnalysisProposal, taken));
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a table proposed from a capture not released for use is refused, naming it, and one held before is read and not taken up":
    async (s) => {
      const w = await world(s);
      w.suggesting.add("ann");
      const csv = capture(w, CSV);
      const document = w.fakes.captures.get(csv)?.document as string;
      const structure = { structure: { capture: csv, extent: { whole: "file" }, header: ["office", "closed"] } };
      const propose = () => act(w, proposeToAnalysis, { request: null, proposal: structure }, w.ctx.assistant);
      const { proposal } = value(await propose());
      w.fakes.notInUse.add(document);
      const refused = { ok: false, code: "document_not_in_use", items: [document], heldFor: "no_verdict" };
      assert.deepEqual(await propose(), refused);
      const { items } = await looked(w, openAnalysisProposals, { request: null, after: null, limit: 10 });
      assert.deepEqual(
        items.map(({ id }) => id),
        [proposal],
      );
      const taken = { proposal, taken: { uptake: "as_proposed" }, reason: "It is so." };
      refusedWith(await act(w, acceptAnalysisProposal, taken), "document_not_in_use");
    },

  // canon:2fvj3r — Expunging
  "a table proposed from a capture that goes while the proposal is judged is refused, and nothing of it is held":
    async (s) => {
      const w = await world(s);
      const csv = capture(w, CSV);
      const held = w.fakes.captures.get.bind(w.fakes.captures);
      let asked = 0;
      w.fakes.captures.get = (address) => (++asked > 1 ? undefined : held(address));
      const structure = { structure: { capture: csv, extent: { whole: "file" }, header: ["office", "closed"] } };
      const sent = { request: null, proposal: structure };
      refusedWith(await act(w, proposeToAnalysis, sent, w.ctx.assistant), "capture_unknown");
      assert.deepEqual([rowsOf(s, "proposal"), rowsOf(s, "held_json")], [[], []]);
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "until the record can judge a passage, no figure is cited in the place of what was proposed": async (s) => {
    const w = await world(s, { passageReader: false });
    w.suggesting.add("ann");
    const { key } = value(await table(w, CSV, COLUMNS)).written;
    const { proposal } = value(await act(w, proposeToAnalysis, { request: null, proposal: counting({ table: key }) }));
    const figure = { value: "1", sign: "+", precision: "exact" };
    const content = counting({ figure, cites: page(captured(w)) });
    const taken = { uptake: "edited", content };
    refusedWith(await act(w, acceptAnalysisProposal, { proposal, taken, reason: "It is so." }), "passages_unreadable");
  },

  // canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
  "a recipe proposed carries a longer period as a suggestion, never as one that somebody asked for": async (s) => {
    const w = await world(s);
    const { key } = value(await table(w, CSV, COLUMNS)).written;
    const { recipe } = counting({ table: key });
    const propose = (by: string) => {
      const figures = { resolution: { by, over: { unit: "year" } }, combining: "sum" };
      const proposal = { recipe: { ...recipe, terms: { ...recipe.terms, figures } } };
      return act(w, proposeToAnalysis, { request: null, proposal }, w.ctx.assistant);
    };
    refusedWith(await propose("asked"), "arguments_malformed");
    assert.ok((await propose("accepted")).ok);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "two acceptances at once make one act, and an act whose uptake is not kept is not kept either": async (s) => {
    const w = await world(s);
    w.suggesting.add("ann");
    const t = value(await table(w, CSV, COLUMNS)).written;
    const book = (
      await wrote(w, addWorkbook, {
        capture: capture(w, erring(spreadsheet([{ name: "M", rows: [[{ text: "#N/A" }]] }]))),
        question: "q",
        period: YEAR,
        focus: null,
      })
    ).calculation;
    const typed = [column("office"), column("closed", "boolean")];
    const proposals = [
      {
        recipe: {
          question: "How many requests?",
          kind: "count",
          terms: { counts: "requests", population: null, definition: null, measuresOn: null },
          period: YEAR,
          inputs: [{ name: "requests", ref: { table: t.key } }],
          recipe: {
            method: "bio-calc/1",
            inputs: [{ name: "requests", kind: "table" }],
            steps: [{ as: "n", op: "count", from: "requests" }],
            output: "n",
          },
        },
      },
      { types: { table: t.key, columns: typed } },
      { lint: { calculation: book, kind: "error_value", sheet: "M", cell: "A1", words: "no row was found" } },
    ];
    const held = async () => [
      (await looked(w, calculationsOf, { focus: null, input: t.key, after: null, limit: 10 })).items.length,
      (await looked(w, readWorkbook, { calculation: book })).lint[0]?.notes.length,
    ];
    const made: unknown[] = [];
    for (const proposal of proposals) {
      const id = (await looked(w, proposeToAnalysis, { request: null, proposal }, w.ctx.assistant)).proposal;
      const accept = () =>
        act(w, acceptAnalysisProposal, { proposal: id, taken: { uptake: "as_proposed" }, reason: "It is so." });
      const before = await held();
      const mend = failUptakes(s);
      await assert.rejects(accept(), TypeError);
      mend();
      assert.deepEqual(await held(), before, `nothing of the act stands: ${Object.keys(proposal)}`);
      const both = await Promise.all([accept(), accept()]);
      assert.deepEqual(both.map((one) => (one.ok ? "taken" : one.code)).sort(), ["proposal_unknown", "taken"]);
      for (const one of both) if (one.ok) made.push(one.value.written.made);
    }
    assert.deepEqual(await held(), [1, 1]);
    const table_ = await looked(w, readTable, { table: made[1] as string, after: null, limit: 10 });
    assert.deepEqual([table_.table.columns[1]?.type, table_.rows.items.length], ["boolean", 2]);
  },
});
