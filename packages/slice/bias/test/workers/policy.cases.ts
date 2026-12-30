// Reading an outside policy: sentence by sentence by the machine, or as work whose proposal is held apart until a
// member takes it up in their own subjects and reasons, or sets it aside.

import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptStatements,
  askForPolicyReading,
  biasSetHistory,
  biasSets,
  lensFor,
  openStatementProposals,
  POLICY_TEXT_MAX,
  type PolicySentence,
  proposeStatements,
  readBiasSet,
  readPolicy,
  reviseBiasSet,
  setAsideStatements,
} from "../../contract.ts";
import { act, BUDGET, given, OVERSIGHT, portEllery, refusedWith, value, type World, world, wrote } from "./support.ts";

const SOURCE = {
  name: "The Press Council",
  address: "https://press.example.org/code",
  retrieved: "2026-12-01",
  sha256: null,
};

const proposed = (over: Record<string, unknown> = {}) => ({
  title: "What the Press Council asks",
  project: null,
  source: SOURCE,
  statements: [
    { kind: "scrutiny", effect: null, text: "Weigh a source's motive.", subject: null, justification: null },
    { kind: "inference", effect: "blocks", text: "Silence does not mean consent.", subject: null, justification: null },
  ],
  bars: ["Stories require more than one source."],
  doesNotEnforce: "Its rules on headlines.",
  ...over,
});
const propose = (w: World, proposal: unknown = proposed(), ctx = w.ctx.assistant) =>
  act(w, proposeStatements, { request: null, proposal }, ctx);
const held = async (w: World, over: Record<string, unknown> = {}, ctx = w.ctx.assistant) =>
  value(await propose(w, proposed(over), ctx)).proposal;
/** The proposal as a member takes it up: each statement said to be the one proposed, given a subject and a reason. */
const written = (over: Record<string, unknown> = {}, change: Record<string, unknown> = {}) =>
  proposed({
    statements: proposed().statements.map((one, from) => ({
      ...one,
      from,
      subject: "ENT-2026-0900",
      justification: "It has served others.",
      ...change,
    })),
    ...over,
  });
const WHY = "We hold to the Council's.";
const take = (w: World, proposal: string, taken: unknown, ctx = w.ctx.ann) =>
  act(w, acceptStatements, { proposal, taken, reason: WHY }, ctx);
const open = async (w: World, ctx = w.ctx.ann, over: Record<string, unknown> = {}) =>
  value(await act(w, openStatementProposals, { request: null, after: null, limit: 10, ...over }, ctx));
const NEVER = `proposal-${"0".repeat(32)}`;

export const Cases = casesObject({
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what the assistant proposes in a run over a project is that project's, though it says otherwise": async (state) => {
    const w = await world(state);
    const id = await held(w, {}, w.ctx.inRun);
    const seen = async (ctx: CallContext) => (await open(w, ctx)).items.map((one) => [one.id, one.proposal.project]);
    assert.deepEqual([await seen(w.ctx.ann), await seen(w.ctx.bo)], [[[id, OVERSIGHT]], []]);
  },

  // canon:r3byxf — Reading an outside organization's policy produces a proposal only
  // canon:mj223e — A statement carrying a required-strength or bar field is refused
  "a policy is read sentence by sentence: statements, bars, and what is left over and why": async (state) => {
    const w = await world(state);
    const text = [
      "Verify every claim with",
      "direct knowledge of it. Mr. Lee's silence does not mean consent.",
      "",
      "- Stories require more than one source before they run.",
      "- Everything from the Tribune is false.",
      "2. The agency routinely ignores requests.",
      "3. We meet on Tuesdays.",
      "",
      "—",
    ].join("\n");
    const { sentences, total } = value(await act(w, readPolicy, { text, after: null, limit: 500 }));
    const expected: readonly PolicySentence[] = [
      { reads: "statement", text: "Verify every claim with direct knowledge of it.", kind: "scrutiny", effect: null },
      { reads: "statement", text: "Mr. Lee's silence does not mean consent.", kind: "inference", effect: "blocks" },
      { reads: "bar", text: "Stories require more than one source before they run." },
      { reads: "left_over", text: "Everything from the Tribune is false.", why: "verdict" },
      { reads: "left_over", text: "The agency routinely ignores requests.", why: "pattern" },
      { reads: "left_over", text: "We meet on Tuesdays.", why: "neither" },
    ];
    assert.deepEqual(sentences, { items: expected, next: null });
    assert.equal(total, 6);
    const pages: PolicySentence[] = [];
    let after: string | null = null;
    do {
      const args = { text, after, limit: 4 };
      const page: { readonly items: readonly PolicySentence[]; readonly next: string | null } = value(
        await act(w, readPolicy, args, w.ctx.assistant),
      ).sentences;
      pages.push(...page.items);
      after = page.next;
    } while (after !== null);
    assert.deepEqual(pages, expected);
    assert.deepEqual(value(await act(w, biasSets, { project: null, after: null, limit: 5 })).items, []);
    assert.deepEqual((await open(w)).items, []);
  },

  "a policy too long, a position past its end and a language with no phrases are refused": async (state) => {
    const w = await world(state);
    const read = (over: Record<string, unknown>) =>
      act(w, readPolicy, { text: "Verify it. Ask twice.", after: null, limit: 5, ...over });
    refusedWith(await read({ text: "x".repeat(POLICY_TEXT_MAX + 1) }), "policy_over");
    assert.equal(value(await read({ text: "Verify it. ".repeat(45_000) })).total, 45_000);
    assert.equal(value(await read({ text: "x ".repeat(POLICY_TEXT_MAX / 2) })).total, 1);
    for (const after of ["3", "0", "x"]) refusedWith(await read({ after }), "position_malformed");
    refusedWith(await read({ limit: 501 }), "arguments_malformed");
    w.setJurisdiction(portEllery({ language: { value: "cy", basis: "TEST" }, language_words: undefined }));
    refusedWith(await read({}), "language_not_held");
  },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "a policy's reading is asked for as work, which goes to the member's route": async (state) => {
    const w = await world(state);
    const ask = (over: Record<string, unknown> = {}, ctx = w.ctx.ann) =>
      act(w, askForPolicyReading, { text: "Verify it.", source: SOURCE, project: null, ...over }, ctx);
    const { request } = value(await ask({ project: OVERSIGHT })).written;
    assert.deepEqual(
      w.requests.map((one) => [one.id, String(one.receiver), one.ask]),
      [[request, "propose_statements", { text: "Verify it.", source: SOURCE, project: OVERSIGHT }]],
    );
    const answer = { request, proposal: proposed({ project: OVERSIGHT }) };
    const { proposal } = value(await act(w, proposeStatements, answer, w.ctx.assistant));
    assert.deepEqual(
      (await open(w, w.ctx.ann, { request })).items.map((one) => one.id),
      [proposal],
    );
    refusedWith(await ask({}, w.ctx.sessionless), "not_a_member");
    refusedWith(await ask({}, w.ctx.cy), "capability_missing");
    refusedWith(await ask({ project: BUDGET }), "project_absent");
    refusedWith(await ask({ project: OVERSIGHT }, w.ctx.eve), "not_a_participant");
    refusedWith(await ask({ text: "x".repeat(POLICY_TEXT_MAX + 1) }), "policy_over");
    refusedWith(await ask({ text: " " }), "arguments_malformed");
    refusedWith(await ask({ text: "\u200b" }), "arguments_malformed");
    refusedWith(await ask({ source: { ...SOURCE, retrieved: "last week" } }), "arguments_malformed");
  },

  // canon:tm2t8x — The assistant works under the lens in force and adopts, resolves and writes nothing
  "a proposal holds no pattern, verdict, threshold, subject or reason": async (state) => {
    const w = await world(state);
    const one = (change: Record<string, unknown>) => ({ statements: [{ ...proposed().statements[0], ...change }] });
    for (const over of [
      one({ kind: "pattern" }),
      one({ effect: "blocks" }),
      one({ kind: "inference" }),
      one({ text: "The spokesman is a liar." }),
      one({ text: "Every finding needs 3 or more sources." }),
      one({ subject: "ENT-2026-0900" }),
      one({ justification: "It seems wise." }),
      one({ text: "x".repeat(1001) }),
      one({ text: "\u200b" }),
      one({ text: "a\ud800b" }),
      { title: "a\ud800b" },
      { bars: ["\u200b"] },
      { bars: new Array(51).fill("x".repeat(10_000)) },
      { title: "" },
      { source: null },
      { bars: "none" },
      { extra: true },
    ])
      refusedWith(await propose(w, proposed(over)), "statements_refused", JSON.stringify(over).slice(0, 80));
    refusedWith(await propose(w, "words"), "arguments_malformed");
    refusedWith(await propose(w, proposed({ project: BUDGET }), w.ctx.ann), "project_absent");
    // The same sent twice is held twice.
    assert.notEqual(await held(w), await held(w));
    assert.equal((await open(w)).items.length, 2);
  },

  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "open proposals are listed oldest first, labeled, and only where the caller sees their project": async (state) => {
    const w = await world(state);
    const first = await held(w);
    const ours = await held(w, { project: OVERSIGHT }, w.ctx.inRun);
    const theirs = await held(w, { title: "By hand" }, w.ctx.ann);
    const all = await open(w);
    assert.deepEqual(
      all.items.map((one) => [one.id, one.machine, one.by]),
      [
        [first, true, "ai-1"],
        [ours, true, "ai-1"],
        [theirs, false, "ann"],
      ],
    );
    assert.deepEqual(all.items[0]?.proposal, proposed());
    assert.deepEqual(
      (await open(w, w.ctx.bo)).items.map((one) => one.id),
      [first, theirs],
    );
    const page = await open(w, w.ctx.bo, { limit: 1 });
    assert.deepEqual(
      (await open(w, w.ctx.bo, { after: page.next })).items.map((one) => one.id),
      [theirs],
    );
    const after = { request: null, after: ours, limit: 1 };
    refusedWith(await act(w, openStatementProposals, after, w.ctx.bo), "position_malformed");
    refusedWith(await act(w, openStatementProposals, { ...after, after: NEVER }), "position_malformed");
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  "a proposal taken up edited opens a draft that says which of its texts were the machine's": async (state) => {
    const w = await world(state);
    const id = await held(w);
    const content = written({ title: "Our reading of the Council" });
    const statements = [content.statements[0], { ...content.statements[1], text: "Silence is not consent." }];
    const made = value(await take(w, id, { uptake: "edited", content: { ...content, statements } })).written;
    assert.deepEqual([made.revision, made.standsAt], [1, "draft"]);
    const read = value(await act(w, readBiasSet, { set: made.set, revision: null }));
    const mark = (edited: boolean) => ({ proposal: id, edited });
    assert.deepEqual(read.content.drafted, { title: mark(true), opening: null, doesNotEnforce: mark(false) });
    assert.deepEqual(
      read.content.statements.map((one) => [one.id, one.text, one.subject, one.drafted]),
      [
        ["s0001", "Weigh a source's motive.", "ENT-2026-0900", { text: mark(false), justification: null }],
        ["s0002", "Silence is not consent.", "ENT-2026-0900", { text: mark(true), justification: null }],
      ],
    );
    assert.deepEqual(read.content.source, SOURCE);
    const history = value(await act(w, biasSetHistory, { set: made.set, after: null, limit: 5 })).items;
    const taken = history.find((one) => one.entry === "taken_up");
    assert.deepEqual(taken, {
      entry: "taken_up",
      proposal: id,
      uptake: "edited",
      by: "ann",
      at: taken?.at,
      reason: WHY,
    });
    // It offers and adopts nothing.
    assert.equal(lensFor(w.bias, w.ctx.ann, null).inForce, false);
    assert.deepEqual((await open(w)).items, []);
    refusedWith(await take(w, id, { uptake: "edited", content }), "proposal_unknown");
    // A read's content is given back with its marks, and they go on with the text.
    const [first] = read.content.statements;
    const next = given(read.content, { statements: [{ ...first, text: "Weigh its motive." }] });
    await wrote(w, reviseBiasSet, { set: made.set, from: 1, content: next, standsAt: "draft", reason: null });
    const revised = value(await act(w, readBiasSet, { set: made.set, revision: null })).content;
    assert.deepEqual(revised.statements[0]?.drafted.text, mark(true));
  },

  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  "a statement a member adds to the machine's is not marked as its draft, unless its words are the machine's": async (
    state,
  ) => {
    const w = await world(state);
    const id = await held(w);
    const [one] = written().statements;
    const statements = [
      { ...one, text: "Weigh each source's motive." },
      { ...one, from: null, text: "Something the member alone wrote." },
      { ...one, from: null, text: "Silence does not mean consent." },
    ];
    const made = value(await take(w, id, { uptake: "edited", content: written({ statements }) })).written;
    assert.deepEqual(
      value(await act(w, readBiasSet, { set: made.set, revision: null })).content.statements.map(
        ({ drafted }) => drafted.text,
      ),
      [{ proposal: id, edited: true }, null, { proposal: id, edited: false }],
    );
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "a proposal as large as its limits allow is held, listed as it came and taken up": async (state) => {
    const w = await world(state);
    const [one] = written().statements;
    const full = {
      ...one,
      kind: "inference",
      effect: "blocks",
      from: 0,
      text: "\u{20000}".repeat(1000),
      justification: "\u{20000}".repeat(2000),
    };
    const { from: _, ...bare } = { ...full, subject: null, justification: null };
    const bars = Array.from({ length: 50 }, (_, n) => `${n} `.padEnd(10_000, "語"));
    const whole = proposed({ bars, statements: new Array(200).fill(bare) });
    const id = value(await propose(w, whole)).proposal;
    assert.deepEqual((await open(w)).items[0]?.proposal, whole);
    const statements = new Array(200).fill(full);
    const made = value(await take(w, id, { uptake: "edited", content: { ...whole, statements } })).written;
    const read = value(await act(w, readBiasSet, { set: made.set, revision: null })).content;
    assert.deepEqual([read.statements.length, read.statements[199]?.text], [200, full.text]);
  },

  "taken up in a member's own words, or from a member's own reading, nothing is marked as the machine's": async (
    state,
  ) => {
    const w = await world(state);
    for (const [id, uptake] of [
      [await held(w), "own_words"],
      [await held(w, {}, w.ctx.ann), "edited"],
    ] as const) {
      const made = value(await take(w, id, { uptake, content: written() })).written;
      const { drafted, statements } = value(await act(w, readBiasSet, { set: made.set, revision: null })).content;
      assert.deepEqual(drafted, { title: null, opening: null, doesNotEnforce: null });
      assert.ok(statements.every((one) => one.drafted.text === null));
    }
  },

  "a proposal is taken up only with every subject and reason written, by a member who may write there": async (
    state,
  ) => {
    const w = await world(state);
    const id = await held(w);
    refusedWith(await take(w, id, { uptake: "as_proposed" }), "statements_unwritten");
    refusedWith(await take(w, id, { uptake: "edited", content: proposed() }), "arguments_malformed");
    for (const from of [2, -1, 0.5, "0"])
      refusedWith(
        await take(w, id, { uptake: "edited", content: written({}, { from }) }),
        "arguments_malformed",
        `from ${from}`,
      );
    refusedWith(
      await take(w, id, { uptake: "edited", content: written({}, { subject: null }) }),
      "statements_unwritten",
    );
    refusedWith(
      await take(w, id, { uptake: "edited", content: written({}, { justification: " " }) }),
      "statements_unwritten",
    );
    refusedWith(await take(w, id, { uptake: "edited", content: { title: "x" } }), "arguments_malformed");
    refusedWith(await take(w, id, { uptake: "edited", content: written({}, { subject: "the clerk" }) }), "set_refused");
    const edited = { uptake: "edited", content: written() };
    refusedWith(await take(w, id, edited, w.ctx.sessionless), "not_a_member");
    refusedWith(await take(w, id, edited, w.ctx.assistant), "assistant_fenced");
    refusedWith(await take(w, id, edited, w.ctx.cy), "capability_missing");
    refusedWith(await take(w, NEVER, edited), "proposal_unknown");
    refusedWith(await take(w, id, { uptake: "edited", content: written({ project: BUDGET }) }), "project_absent");
    const ours = await held(w, { project: OVERSIGHT }, w.ctx.inRun);
    refusedWith(await take(w, ours, edited, w.ctx.bo), "proposal_unknown");
    refusedWith(await take(w, ours, edited, w.ctx.eve), "not_a_participant");
    assert.equal((await open(w)).items.length, 2);
    value(await take(w, id, edited));
  },

  // canon:3c03sk — Proposal
  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  "a proposal set aside is open no longer, stands apart with who and why, and may be taken up, both acts kept": async (
    state,
  ) => {
    const w = await world(state);
    const [id, ours, other] = [await held(w), await held(w, { project: OVERSIGHT }, w.ctx.inRun), await held(w)];
    const aside = (proposal: string, reason: string | null = "We wrote our own.", ctx = w.ctx.ann) =>
      act(w, setAsideStatements, { proposal, reason }, ctx);
    refusedWith(await aside(id, "x", w.ctx.sessionless), "not_a_member");
    refusedWith(await aside(id, "x", w.ctx.assistant), "assistant_fenced");
    refusedWith(await aside(id, "x", w.ctx.cy), "capability_missing");
    refusedWith(await aside(ours, "x", w.ctx.bo), "proposal_unknown");
    refusedWith(await aside(ours, "x", w.ctx.eve), "not_a_participant");
    refusedWith(await aside(NEVER), "proposal_unknown");
    refusedWith(await aside(id, " "), "arguments_malformed");
    const put = value(await aside(id)).written;
    assert.deepEqual(put, { proposal: id, by: "ann", at: put.at, reason: "We wrote our own." });
    assert.equal(value(await aside(other, null)).written.reason, null);
    assert.deepEqual(
      (await open(w)).items.map((one) => one.id),
      [ours],
    );
    refusedWith(await aside(id), "proposal_unknown");
    assert.deepEqual(value(await act(w, biasSets, { project: null, after: null, limit: 5 })).items, []);
    value(await aside(ours, "Not of ours."));
    const apart = async (ctx = w.ctx.ann, about: readonly string[] | null = null) =>
      value(
        await act(w, openStatementProposals, { request: null, after: null, limit: 9, aside: true, about }, ctx),
      ).items.map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]);
    const [first, second, third] = [
      [id, "ann", "We wrote our own.", undefined],
      [ours, "ann", "Not of ours.", undefined],
      [other, "ann", null, undefined],
    ];
    assert.deepEqual(
      [await apart(), await apart(w.ctx.bo)],
      [
        [first, second, third],
        [first, third],
      ],
    );
    assert.deepEqual([await apart(w.ctx.ann, [OVERSIGHT]), await apart(w.ctx.bo, [OVERSIGHT])], [[second], []]);
    const edited = { uptake: "edited", content: written() };
    value(await take(w, id, edited, w.ctx.bo));
    refusedWith(await take(w, id, edited), "proposal_unknown");
    assert.deepEqual([(await open(w)).items, (await apart())[0]], [[], [id, "ann", "We wrote our own.", "bo"]]);
  },
});
