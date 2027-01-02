// What the assistant's tools say of the ops they stand for, which no type can hold them to.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { describeOp, type RunId } from "@civicsmith/kernel-ops";
import { REGISTER_WORK } from "@civicsmith/slice-register-imports";
import { PART_USES, type ToolGiven } from "@civicsmith/slice-run-kinds";
import { sharedWithReader } from "../src/asked.ts";
import { handOverJudge, WORK_TAKEN } from "../src/assisting.ts";
import { counting, type IdStands } from "../src/named.ts";
import { toolsGiven } from "../src/tools.ts";

const [HELD, GONE, LATE] = ["INFO-2026-aaaaaaaaaaaaaaaa", "INFO-2026-bbbbbbbbbbbbbbbb", "INFO-2026-cccccccccccccccc"];
const [PROJECT, OTHER] = ["PROJ-2026-aaaaaaaaaaaaaaaa", "PROJ-2026-bbbbbbbbbbbbbbbb"];
const [ENTITY, ACTION, STANCE] = [
  "ENT-2026-aaaaaaaaaaaaaaaa",
  "ACTN-2026-aaaaaaaaaaaaaaaa",
  "STANCE-2026-aaaaaaaaaaaaaaaa",
];
const PLAN = "PLAN-2026-aaaaaaaaaaaaaaaa";
const [TABLE, FILE] = ["a".repeat(64), "b".repeat(64)];
const TOOLS = toolsGiven(
  {
    isHeld: (id) => ([HELD, ENTITY] as readonly string[]).includes(id),
    workOf: (id) => (id === ACTION ? (OTHER as Id<string>) : null),
    goneLately: () => new Set([LATE]),
    limitAsGone: () => null,
    behindKey: (digest) => (digest === TABLE ? [{ project: OTHER as Id<string>, ids: [HELD as Id<string>] }] : []),
    holding: (file) => (file === FILE ? [HELD as Id<string>] : []),
  },
  () => "2026-12-26T12:00:00Z" as never,
);
const nameOf = (op: unknown) => describeOp(op as Parameters<typeof describeOp>[0]).name as string;
const tool = (name: string): ToolGiven => {
  const found = TOOLS.find(({ op }) => nameOf(op) === name);
  assert.ok(found, name);
  return found;
};
const reads = (name: string, asked: JsonValue, answered: JsonValue) => {
  const { reads: of } = tool(name);
  assert.ok(of !== null);
  return of(asked, answered);
};

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
test("no part is given more tools than every provider takes, each tells a model of itself, and all work can be handed in", () => {
  for (const uses of Object.values(PART_USES))
    assert.ok(TOOLS.filter(({ use }) => (uses as readonly string[]).includes(use)).length <= 128);
  // What only comes with the work that asks for it is offered to no part, nor what the program alone looks by.
  const alone = TOOLS.filter(({ parts }) => parts?.length === 0).map(({ op }) => nameOf(op));
  const asked = WORK_TAKEN.flatMap(({ kind, only }) => [kind.receiver.name as string, ...(only ?? []).map(nameOf)]);
  assert.deepEqual(
    alone.filter((name) => !asked.includes(name)),
    ["browse"],
  );
  for (const { op } of TOOLS) assert.notEqual(describeOp(op as Parameters<typeof describeOp>[0]).model, null);
  for (const { kind, only } of WORK_TAKEN) {
    tool(kind.receiver.name);
    for (const op of only ?? []) tool(nameOf(op));
  }
});

// canon:m3dd1t — The assistant, where enabled, proposes people, roles and lines, labeled, only at a member's request
test("people and lines are taken to be proposed, and never whether two records are of one person", () => {
  const taken = WORK_TAKEN.filter(({ kind }) => kind.receiver.name === "propose_to_organisations");
  assert.deepEqual(
    taken.map(({ kind }) => kind.name),
    ["organisations_person_proposal", "organisations_line_proposal"],
  );
});

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
test("what is sought in the registers for a project is its members' to do, and a search is the asker's alone", async () => {
  // Nothing of the record is asked for these: the project is named, or there is none.
  const shared = sharedWithReader({} as never);
  const whose = (ask: JsonValue, subject: string | null) =>
    shared({} as never, { kind: REGISTER_WORK.name, ask, subject } as never);
  assert.deepEqual(await whose({ want: "matches", registers: null, project: PROJECT }, PROJECT), [PROJECT]);
  assert.deepEqual(await whose({ want: "watches", project: PROJECT }, PROJECT), [PROJECT]);
  assert.deepEqual(await whose({ want: "matches", registers: null, project: null }, null), []);
  assert.equal(await whose({ want: "search", registers: null, words: "A pier" }, null), null);
});

// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
test("an answer's words are of what it names by id: held, just removed, and of whose work", () => {
  const { documents, things, work, own } = reads(
    "project_stances",
    { project: PROJECT },
    { items: [{ id: STANCE, rests: [HELD, GONE, LATE], about: ENTITY, words: `see ${HELD} there` }] },
  );
  assert.deepEqual([documents, things, own], [[HELD, LATE], [ENTITY], null]);
  assert.deepEqual(
    work.map(({ project, what }) => [project, what]),
    [PROJECT, STANCE, HELD, GONE, LATE, ENTITY].map((what) => [PROJECT, what]),
  );
  assert.deepEqual(reads("actions", { project: null }, [{ action: ACTION }]).work, [{ project: OTHER, what: ACTION }]);
});

// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
test("what the team has published is of nothing that is judged, whatever it names, and another team's case of its documents", () => {
  const nothing = { documents: [], things: [], work: [], own: null, look: null };
  assert.deepEqual(
    reads("list_cases", { project: null }, { items: [{ project: PROJECT, on: HELD, question: ENTITY }] }),
    nothing,
  );
  const edition = { documents: [HELD, LATE], questions: [ENTITY], project: PROJECT, over: { material: TABLE } };
  assert.deepEqual(reads("read_case_words", { edition: null }, edition), nothing);
  assert.deepEqual(reads("imported_findings", {}, edition), { ...nothing, documents: [HELD, LATE] });
});

// canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
test("a table, by its key, and a file, by its digest, are of the documents they are seen by", () => {
  const { documents, work } = reads("read_table", { table: TABLE }, { table: { key: TABLE } });
  assert.deepEqual([documents, work], [[HELD], [TABLE, HELD].map((what) => ({ project: OTHER, what }))]);
  const names = (proposal: JsonValue) => tool("propose_to_analysis").proposes?.names({ request: null, proposal });
  assert.deepEqual(names({ types: { table: TABLE, columns: [] } })?.documents, [HELD]);
  assert.deepEqual(names({ structure: { capture: FILE, extent: { whole: "file" }, header: [] } })?.documents, [HELD]);
  // canon:4xadaf — A workbook whose capture, or any bound source, the viewer may not see is withheld whole
  assert.deepEqual(reads("read_workbook", { calculation: "CALC-1" }, { capture: FILE }).documents, [HELD]);
  assert.deepEqual(reads("read_calculation", { calculation: "CALC-1" }, { workbook: FILE }).documents, [HELD]);
});

// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
test("of several ways to see a table, one stands for the rest only where it is open to everybody", () => {
  const stand: { readonly [id: string]: IdStands } = { open: "open", limited: "held", gone: "gone" };
  const way = (id: string, project: string | null = null) => ({
    project: project as Id<string>,
    ids: [id as Id<string>],
  });
  const counts = (...ways: ReturnType<typeof way>[]) => counting(ways, (id) => stand[id] ?? "gone");
  const [open, limited, gone] = [way("open"), way("limited"), way("gone")];
  assert.deepEqual(counts(limited, open), [open]);
  assert.deepEqual(counts(way("open", OTHER), limited, gone), [way("open", OTHER), limited]);
  assert.deepEqual(counts(gone), [gone]);
});

// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
test("work in analysis is handed over only by a member to whom it may be suggested, and none of it looks for more than it is handed", async () => {
  const kinds = WORK_TAKEN.filter(({ kind }) => kind.receiver.name === "propose_to_analysis");
  assert.equal(kinds.length, 3);
  const judge = handOverJudge(
    ...([null as never, null as never, () => ({ projects: [OTHER as Id<string>] }) as never] as const),
    (member) => (member as string) === "ann",
    // Whether what was chosen is still there is asked in the run's sight, of what is kept from AI too.
    async ({ sight }, project, ask) => ask === "there" && project === PROJECT && sight.keptAway?.[0] === OTHER,
    () => null,
    async () => false,
  );
  for (const { kind, only } of kinds) {
    const over = (caller: string, ask = "there") =>
      judge({ caller, sight: {} } as never, { kind: kind.name, ask } as never, PROJECT as Id<string>);
    assert.deepEqual(
      [await over("ann"), await over("ben"), await over("ann", "gone")],
      [true, false, false],
      kind.name,
    );
    assert.ok(only !== null && only.every((op) => tool(nameOf(op)).use === "read"));
    const finds = ["search", "tables_held", "calculations_of", "money_of", "subjects_named"].map(
      (name) => tool(name).op,
    );
    assert.ok(!finds.some((op) => (only as readonly unknown[]).includes(op)));
  }
});

// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:px4gjz — In a planning run the assistant drafts no letter
test("options are looked for only in a run asked for them, for a plan not closed that the member may act on", async () => {
  const [work, ...more] = WORK_TAKEN.filter(({ kind }) => kind.receiver.name === "propose_option");
  assert.ok(work !== undefined && more.length === 0);
  assert.deepEqual(tool("propose_option").parts, []);
  const sent = { request: null, proposal: { plan: "PLAN-2026-another", why: "It is open." } };
  assert.deepEqual(tool("propose_option").proposes?.ofAsk?.(sent, { plan: PLAN, reply: null }), {
    ...sent,
    proposal: { ...sent.proposal, plan: PLAN },
  });
  assert.ok((work.only ?? []).every((op) => tool(nameOf(op)).use === "read"));
  assert.ok((work.only ?? []).some((op) => nameOf(op) === "read_action_plan"));
  const plans: { readonly [plan: string]: object } = {
    open: { state: "open", acts: { may: true } },
    paused: { state: "paused", acts: { may: true } },
    closed: { state: "closed", acts: { may: true } },
    theirs: { state: "open", acts: { may: false, why: "not_a_participant" } },
  };
  const nothing = null as never;
  const judge = handOverJudge(
    nothing,
    nothing,
    nothing,
    nothing,
    nothing,
    (_ctx, plan) => (plans[plan] ?? null) as never,
    nothing,
  );
  const over = (plan: string) => judge(nothing, { kind: work.kind.name, ask: { plan, reply: null } } as never, null);
  assert.deepEqual(
    [await over("open"), await over("paused"), await over("closed"), await over("theirs"), await over("unseen")],
    [true, true, false, false, false],
  );
});

// canon:25zm7h — Extraction of facts is targeted, never a sweep of every reading
test("what a document says of acts is proposed for those that were asked about alone", async () => {
  const [work, ...more] = WORK_TAKEN.filter(({ kind }) => kind.receiver.name === "propose_to_office_acts");
  assert.ok(work !== undefined && more.length === 0);
  const { parts, proposes } = tool("propose_to_office_acts");
  assert.deepEqual(parts, []);
  const acts = [
    { power: "OBL-1", event: "EVT-1" },
    { obligation: "OBL-2", occurrence: "OCC-1" },
  ];
  const cites = { document: HELD, extent: { kind: "document", ref: "document" } };
  const sent = (act: object, from: object = cites) => ({ request: null, proposal: { act, cites: from, why: "So." } });
  const kept = (what: ReturnType<typeof sent>) => proposes?.ofAsk?.(what as never, { document: HELD, acts } as never);
  // The order of an act's fields is the AI's own.
  for (const act of [{ event: "EVT-1", power: "OBL-1" }, acts[1] as object])
    assert.deepEqual(kept(sent(act)), sent(act));
  const [asked, other] = [sent(acts[0] as object), sent({ power: "OBL-1", event: "EVT-2" })];
  assert.deepEqual(kept(other), { ...other, proposal: { ...other.proposal, act: null } });
  assert.deepEqual(kept(sent(acts[0] as object, { ...cites, document: GONE })), {
    ...asked,
    proposal: { ...asked.proposal, cites: null },
  });
  const only = (work.only ?? []).map(nameOf);
  assert.ok(only.includes("read_office_acts") && only.every((name) => tool(name).use === "read"));
  assert.ok(!["search", "find_in_this", "uses_of_power", "subjects_named"].some((name) => only.includes(name)));
  const nothing = null as never;
  const judge = handOverJudge(
    ...([nothing, nothing, () => ({ projects: [OTHER as Id<string>] }) as never, nothing, nothing, nothing] as const),
    async ({ sight }, project, ask) => ask === "there" && project === PROJECT && sight.keptAway?.[0] === OTHER,
  );
  const over = (ask: string) => judge({ sight: {} } as never, { kind: work.kind.name, ask } as never, PROJECT as never);
  assert.deepEqual([await over("there"), await over("gone")], [true, false]);
});

// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
test("what a member had done already is no proposal of a run's", () => {
  const made = (madeBy: string) => tool("propose_citable").proposes?.made({ madeBy, address: "CNT-1" }, {});
  assert.deepEqual([made("assistant"), made("member")], [{ thing: "CNT-1" }, null]);
  const suggested = (takenUp: boolean) =>
    tool("suggest_held_capture").proposes?.made({ suggestion: "SUG-1", takenUp }, {});
  assert.deepEqual([suggested(false), suggested(true)], [{ thing: "SUG-1" }, null]);
});

// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
test("a document's own words are given by the place a person reads, and a page is one", () => {
  const unit = (ref: string, text: string) => ({ place: { kind: "pdf-page", ref }, text });
  assert.deepEqual(
    reads(
      "read_text",
      { document: HELD },
      { items: [unit("page 1", "One."), unit("page 1", "Two."), unit("page 2", "Three.")] },
    ).own,
    {
      document: HELD,
      parts: [
        { address: "page 1", words: "One.\nTwo." },
        { address: "page 2", words: "Three." },
      ],
    },
  );
  const link = { written: "/minutes", address: "https://city.example/minutes" };
  assert.deepEqual(reads("links_of", { document: HELD }, { items: [link] }).own?.parts, [
    { address: "links", words: "/minutes\nhttps://city.example/minutes" },
  ]);
});

// canon:d7c9f2 — The observation log records where a search went, and is never a transcript
test("that no document names somebody is a look only where all were read, and says whether texts for members were counted", () => {
  const asked = { entity: ENTITY, after: null, limit: 10 };
  const look = (answer: JsonValue, more = {}) => {
    const given = reads("documents_naming", { ...asked, ...more }, answer).look;
    return given === null ? null : [given.state, given.condition];
  };
  assert.deepEqual(look({ items: [], next: null }), ["looked_absent", null]);
  assert.deepEqual(look({ items: [HELD], next: "more", membersOnly: true }), ["partial", null]);
  // So each answer to an AI reads, whether or not a text was left out.
  const uncounted = ["looked_indeterminate", "members_only_uncounted"];
  assert.deepEqual(look({ items: [], next: null, membersOnly: true }), uncounted);
  assert.equal(look({ items: [], next: "more", membersOnly: true }), null);
  assert.equal(look({ items: [], next: null, membersOnly: true }, { after: "a page" }), null);
});

// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
test("a proposal is made for its run's project and no other, wherever its form names one", () => {
  const made = (name: string, proposal: JsonValue, project: string | null = PROJECT) => {
    const { proposes } = tool(name);
    assert.ok(proposes !== null && proposes.ofProject !== null, name);
    return (proposes.ofProject({ request: null, proposal }, project as Id<string> | null) as { proposal: JsonValue })
      .proposal;
  };
  for (const name of ["theory", "standing", "follow", "comparison", "drafting", "statements"])
    assert.deepEqual(made(`propose_${name}`, { why: "Whether it was posted.", project: null }), {
      ...{ why: "Whether it was posted.", project: PROJECT },
    });
  assert.deepEqual(made("propose_theory", { project: OTHER }, null), { project: null });
  // A run says its project itself, and its owner refuses a hypothesis that names one.
  assert.deepEqual(made("propose_hypothesis", { project: OTHER }), { project: null });
  assert.deepEqual(made("propose_to_norms", { norm: { project: OTHER } }), { norm: { project: PROJECT } });
  assert.deepEqual(made("propose_to_norms", { force: { portion: "a" } }), { force: { portion: "a" } });
  assert.deepEqual(made("propose_to_obligations", { fields: { focus: null } }), { fields: { focus: PROJECT } });
  assert.deepEqual(made("propose_step", { place: { on: "project", project: OTHER } }), {
    place: { on: "project", project: PROJECT },
  });
  const onQuestions = { place: { on: "questions", questions: ["Q-1"] } };
  assert.deepEqual(made("propose_step", onQuestions), onQuestions);
  const parts = (project: string) => ({ proposes: { of: "parts", for: { question: null, project } } });
  assert.deepEqual(made("propose_reading", parts(OTHER)), parts(PROJECT));
});

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
test("what was sent before a stop is found among its owner's open ones by its content, and no other is", () => {
  const RUN = "run-1" as RunId;
  const opens = (name: string) => {
    const { proposes } = tool(name);
    assert.ok(proposes !== null && proposes.open !== null);
    return proposes.open;
  };
  const step = opens("propose_step");
  const sent = { request: null, proposal: { propose: "step", work: "Ask the clerk.", why: "Nobody has." } };
  const open = (id: string, at: string, more: object = {}) => ({
    ...{ id, request: null, proposal: { ...sent.proposal, kept: 1 }, machine: true, by: "ai:ours", at },
    ...more,
  });
  const listed = [
    open("new", "2026-12-26T11:00:00Z"),
    open("old", "2026-12-25T11:00:00Z"),
    open("another-run's", "2026-12-26T11:20:00Z", { by: "ai:theirs" }),
    open("a-member's", "2026-12-26T11:30:00Z", { machine: false }),
    open("asked", "2026-12-26T11:30:00Z", { request: "WR-1" }),
    open("other", "2026-12-26T11:30:00Z", { proposal: { ...sent.proposal, work: "Ask the mayor." } }),
  ];
  const isOurs = (_id: string, by: string | null) => by === "ai:ours";
  assert.deepEqual(step.same(listed, sent, RUN, isOurs), { as: { proposal: "new" } });
  assert.equal(step.same(listed.slice(2), sent, RUN, isOurs), null);
  const asked = (proposal: object) =>
    step.args({ request: null, proposal: { ...sent.proposal, ...proposal } }, RUN, null);
  const none = { request: null, after: null, limit: 200, question: null };
  assert.deepEqual(asked({}), none);
  assert.deepEqual(asked({ place: { on: "questions", questions: ["Q-1"] } }), { ...none, question: "Q-1" });
  assert.deepEqual(asked({ place: { on: "questions", questions: ["Q-1", "Q-2"] } }), none);

  // Words are kept in one spelling, and a proposal of the norms is listed by its run's project whatever it says.
  const words = (work: string) => ({ ...sent, proposal: { ...sent.proposal, work } });
  const spelt = [open("spelt", "2026-12-26T11:00:00Z", { proposal: { ...sent.proposal, work: "Ask\nJos\u00e9." } })];
  assert.deepEqual(step.same(spelt, words("Ask\r\nJose\u0301. "), RUN, isOurs), { as: { proposal: "spelt" } });
  assert.deepEqual(
    opens("propose_to_norms").args({ request: null, proposal: { force: {} } }, RUN, PROJECT as Id<string>),
    {
      ...{ project: PROJECT, state: "open", after: null, limit: 200 },
    },
  );

  // Against a benchmark a row that diverges reads otherwise once it is held.
  const compares = (reading: string, quote = "72 hours", portion = "§ 4", unanswered: string[] = []) => ({
    ...{ project: PROJECT, event: "EVT-1", office: ENTITY, unanswered },
    norms: [
      { norm: "NORM-1", portion, rows: [{ requires: { document: HELD, quote }, did: null, reading, note: null }] },
    ],
  });
  const comparison = opens("propose_comparison");
  const heldNow = [open("compared", "2026-12-26T11:00:00Z", { proposal: compares("below_benchmark") })];
  const again = (proposal: object) => comparison.same(heldNow, { request: null, proposal } as JsonValue, RUN, isOurs);
  assert.deepEqual(again(compares("diverges")), { as: { proposal: "compared" } });
  assert.deepEqual(again(compares("diverges", "72 hours", " § 4 ")), { as: { proposal: "compared" } });
  for (const other of [
    compares("diverges", "24 hours"),
    compares("aligns"),
    compares("diverges", "72 hours", "§ 5"),
    compares("diverges", "72 hours", "§ 4", ["Was it posted?"]),
  ])
    assert.equal(again(other), null);

  // Options proposed are listed by their plan and the run, each with what it states.
  const option = opens("propose_option");
  const states = { plan: PLAN, states: { summary: "Ask the office." }, why: "It is open.", from: [] };
  const proposed = { request: null, proposal: states };
  assert.deepEqual(option.args(proposed, RUN, null), { plan: PLAN, run: RUN });
  const of = (more: object) =>
    [{ proposals: [{ proposal: "WP-1", states, run: RUN, by: "ai:ours", ...more }] }] as const;
  assert.deepEqual(option.same(...of({}), proposed, RUN, isOurs), { as: { proposal: "WP-1" } });
  for (const more of [{ states: { ...states, why: "It is new." } }, { states: null }, { run: "run-2" }])
    assert.equal(option.same(...of(more), proposed, RUN, isOurs), null);

  // In analysis a sheet's name and headings are held without a telephone number, and a finding's sheet by another name.
  const analysis = opens("propose_to_analysis");
  const place = (sheet: string, header: string[], more = {}) => ({
    structure: { capture: FILE, extent: { sheet, range: null }, header, said: null, ...more },
  });
  const finding = (sheet: string, more = {}) => ({
    lint: { calculation: "CALC-1", kind: "range_short", sheet, cell: "B7", words: "Check the range.", ...more },
  });
  const same = (held: object, proposal: object) =>
    analysis.same(
      [open("held", "2026-12-26T11:00:00Z", { proposal: held })],
      { request: null, proposal } as never,
      RUN,
      isOurs,
    );
  const found = { as: { proposal: "held" } };
  assert.deepEqual(same(place("Call [phone]", ["Home [phone]"]), place("Call 555-0142", ["Home 555-0143"])), found);
  assert.deepEqual(same(finding("Fees (2)"), finding("Fees")), found);
  for (const [held, other] of [
    [place("Fees", ["One"]), place("Fees", ["One", "Two"])],
    [place("Fees", ["One"]), place("Fees", ["One"], { extent: { sheet: "Fees", range: "A1:B2" } })],
    [place("Fees", ["One"]), place("Fees", ["One"], { extent: { whole: "file" } })],
    [finding("Fees"), finding("Fees", { cell: "B8" })],
    [finding("Fees"), place("Fees", ["One"])],
  ] as const)
    assert.equal(same(held, other), null);
});
