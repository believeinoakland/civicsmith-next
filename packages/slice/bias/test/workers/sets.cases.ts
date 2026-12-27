// Writing, moving and reading bias sets: what a set is refused for, who may do what, and what a revision keeps.
import assert from "node:assert/strict";
import { bundleHistory, focusOf, readBundle, readFile } from "@civicsmith/kernel-record";
import { newDraftId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type BiasSet,
  biasSetHistory,
  biasSets,
  biasSetText,
  CITATIONS_MAX,
  checkBiasSet,
  createBiasSet,
  JUSTIFICATION_MAX,
  type LensMoved,
  lensMovedAfter,
  moveBiasSet,
  readBiasSet,
  reviseBiasSet,
  type SetState,
  STATEMENT_TEXT_MAX,
  STATEMENTS_MAX,
  TITLE_MAX,
  withdrawBiasAdoption,
} from "../../contract.ts";
import {
  act,
  adopt,
  adoptedSet,
  BUDGET,
  captured,
  content,
  entity,
  expungeWords,
  given,
  inForce,
  nth,
  OVERSIGHT,
  passage,
  portEllery,
  refusedWith,
  statement,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** What checking a content answers, for a new set unless said otherwise. */
const checked = async (w: World, given: unknown, over: Record<string, unknown> = {}) =>
  value(await act(w, checkBiasSet, { set: null, project: null, content: given, standsAt: "adopted", ...over }));
/** The codes found, each as `code@position`. */
const codes = async (w: World, given: unknown, over: Record<string, unknown> = {}) =>
  (await checked(w, given, over)).findings.map(({ code, at }) => `${code}@${at ?? "set"}`);

const read = async (w: World, set: string, revision: number | null = null, ctx = w.ctx.ann): Promise<BiasSet> =>
  value(await act(w, readBiasSet, { set, revision }, ctx));

const make = (
  w: World,
  given: unknown = content(),
  standsAt = "draft",
  project: string | null = null,
  ctx = w.ctx.ann,
) => wrote(w, createBiasSet, { project, content: given, standsAt }, ctx);

const NEVER = "BIAS-2026-abcdefgh12345678";
const inference = (effect: string | null, over: Record<string, unknown> = {}) =>
  statement({ kind: "inference", effect, text: "Silence does not mean consent.", ...over });

export const Cases = casesObject({
  // canon:1rexzr — Every statement carries an id, its kind, its subject and a justification
  // canon:nkvnzq — There are three kinds of statement, a closed set
  // canon:8fbmdz — A statement's subject is a registry entry, never free text
  "a set's structure is refused for each fault by its own code, at the statement it concerns": async (state) => {
    const w = await world(state);
    const { id: document } = captured(w);
    assert.deepEqual(await codes(w, content()), []);
    const faults: readonly [string, unknown][] = [
      ["content_malformed@set", "not a set"],
      ["content_malformed@set", content([], { title: " " })],
      ["content_malformed@set", { ...content(), extra: 1 }],
      [
        "content_malformed@set",
        content([statement()], { source: { name: "", address: null, retrieved: null, sha256: null } }),
      ],
      ["content_malformed@1", content([statement(), "words"])],
      ["content_malformed@0", content([statement({ mood: "stern" })])],
      ["content_malformed@0", content([statement({ citations: [{ document, extent: { kind: "nowhere" } }] })])],
      [
        "content_malformed@0",
        content([statement({ drafted: { text: { draft: "x", edited: false }, justification: null } })]),
      ],
      ["content_over@set", content([statement()], { title: "x".repeat(TITLE_MAX + 1) })],
      ["content_over@set", content(new Array(STATEMENTS_MAX + 1).fill(statement()))],
      ["content_over@0", content([statement({ text: "x".repeat(STATEMENT_TEXT_MAX + 1) })])],
      ["content_over@0", content([statement({ justification: "x".repeat(JUSTIFICATION_MAX + 1) })])],
      ["content_over@0", content([statement({ citations: new Array(CITATIONS_MAX + 1).fill(passage(document)) })])],
      ["statements_missing@set", content([])],
      ["statement_id_refused@0", content([statement({ id: nth(1) })])],
      ["kind_unknown@0", content([statement({ kind: "standard" })])],
      ["effect_refused@0", content([inference(null)])],
      ["effect_refused@0", content([statement({ effect: "blocks" })])],
      ["justification_missing@0", content([statement({ justification: " " })])],
      ["statement_empty@0", content([statement({ text: "" })])],
      ["override_refused@0", content([statement({ overrides: { set: NEVER, statement: nth(1) } })])],
      ["pattern_uncited@0", content([statement({ kind: "pattern" })])],
      ["citation_unknown@0", content([statement({ citations: [passage("DOC-2026-0999")] })])],
      ["verdict_stated@0", content([statement({ text: "Everything from the Tribune is false." })])],
      ["threshold_stated@0", content([statement({ text: "Stories require more than one source before they run." })])],
      ["bar_carried@0", content([statement({ required_strength: "B" })])],
      ["bar_carried@0", content([statement({ bar: "two sources" })])],
      ["limits_unstated@set", content([statement()], { doesNotEnforce: null })],
    ];
    for (const [code, set] of faults)
      assert.deepEqual(await codes(w, set), [code], `${code}: ${JSON.stringify(set).slice(0, 90)}`);
    // Text that shows nothing is none, and half of a surrogate pair is no text that could be read back.
    const [nothing, half] = ["\u200b", "a\ud800b"];
    const source = { name: "The Press Council", address: null, retrieved: null, sha256: null };
    for (const [code, set] of [
      ["content_malformed@set", content([statement()], { title: nothing })],
      ["justification_missing@0", content([statement({ justification: nothing })])],
      ["statement_empty@0", content([statement({ text: nothing })])],
      ["limits_unstated@set", content([statement()], { doesNotEnforce: nothing })],
      ["content_malformed@set", content([statement()], { source: { ...source, name: nothing } })],
      ["content_malformed@set", content([statement()], { title: half })],
      ["content_malformed@set", content([statement()], { opening: half })],
      ["content_malformed@set", content([statement()], { doesNotEnforce: half })],
      ["content_malformed@set", content([statement()], { source: { ...source, name: half } })],
      ["content_malformed@0", content([statement({ text: half })])],
      ["content_malformed@0", content([statement({ justification: half })])],
    ] as const)
      assert.deepEqual(await codes(w, set), [code], JSON.stringify(set).slice(0, 90));
    for (const subject of ["the city attorney", "", "ENT-26-7", "ent-2026-0007", "ENT-2026-999", "REL-2026-0007"])
      assert.deepEqual(await codes(w, content([statement({ subject })])), ["subject_malformed@0"], subject);
    const wrote = await act(w, createBiasSet, {
      project: null,
      content: content([statement({ justification: "" })]),
      standsAt: "draft",
    });
    refusedWith(wrote, "set_refused");
    assert.deepEqual(value(await act(w, biasSets, { project: null, after: null, limit: 5 })).items, []);
  },

  // canon:g5c4mg — A pattern statement cites evidence in the record or stays in draft
  // canon:663dzs — An adopted bias set states what it does not enforce
  "what binds a set only from a state on is not asked of it before": async (state) => {
    const w = await world(state);
    const early = content([statement({ kind: "pattern" })], { doesNotEnforce: null });
    assert.deepEqual(await codes(w, early, { standsAt: "draft" }), []);
    assert.deepEqual(await codes(w, early, { standsAt: "proposed" }), ["pattern_uncited@0"]);
    assert.deepEqual(await codes(w, content([]), { standsAt: "draft" }), []);
    const { set } = await make(w, early);
    const move = (to: string) => act(w, moveBiasSet, { set, revision: 1, to, reason: "Ready." });
    refusedWith(await move("proposed"), "set_refused");
    // A draft that could not be offered can still be retired.
    assert.equal(value(await move("retired")).written.standsAt, "retired");
  },

  // canon:v3j2jh — A statement that assigns a truth value wholesale to a source is refused
  // canon:6pjqx3 — Strong scrutiny language without a verdict passes
  // canon:9ntqgt — A statement that sets a threshold is refused; that is the project's bar
  "a verdict and a threshold are told from strong language that states neither": async (state) => {
    const w = await world(state);
    const verdicts = [
      "Everything from the Tribune is false and should be ignored.",
      "All reports from this office are fabricated.",
      "The spokesman is a liar.",
      "The council members are never credible.",
      "The agency always lies about its budget.",
      "That official never tells the truth.",
      "Its minutes are often late. The clerk is a liar.",
    ];
    const bars = [
      "Stories require more than one source before they run.",
      "At least two independent sources are needed.",
      "A claim must reach grade B before we assert it.",
      "Every finding needs 3 or more sources.",
    ];
    const passes = [
      "Claims from this office need independent corroboration before they bear load, because its record is poor.",
      "Treat the agency's figures with heightened scrutiny: they have been revised twice this year.",
      "This source's reliability on budget matters is weak and each claim needs a second record.",
      "Weigh the source's track record, position and motive before relying on it.",
      "Sources close to the matter deserve a second look at what they could know.",
    ];
    const found = async (text: string) => codes(w, content([statement({ text })]));
    for (const text of verdicts) assert.deepEqual(await found(text), ["verdict_stated@0"], text);
    for (const text of bars) assert.deepEqual(await found(text), ["threshold_stated@0"], text);
    for (const text of passes) assert.deepEqual(await found(text), [], text);
  },

  "where no phrases are held for the team's language, no wording is judged and the check says so": async (state) => {
    const w = await world(state);
    const set = content([statement({ text: "The spokesman is a liar." })]);
    assert.equal((await checked(w, set)).wordingJudged, true);
    w.setJurisdiction(portEllery({ language: { value: "cy", basis: "TEST" }, language_words: undefined }));
    assert.deepEqual(await checked(w, set).then(({ findings, wordingJudged }) => ({ findings, wordingJudged })), {
      findings: [],
      wordingJudged: false,
    });
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a passage newly cited is asked of the record, and one cited already is not asked again": async (state) => {
    const w = await world(state);
    const document = captured(w);
    const cites = (id: string) => content([statement({ citations: [passage(id)] })]);
    w.passages.answer = "outside";
    assert.deepEqual((await checked(w, cites(document.id))).findings, [
      {
        code: "citation_outside",
        at: 0,
        cited: 0,
        outside: { code: "extent_outside", field: "page", value: 12, figure: 9 },
      },
    ]);
    w.passages.answer = "undetermined";
    const { set } = await make(w, cites(document.id));
    const unchecked = { within: "undetermined", level: "page_count", why: "not_held" };
    const held = await read(w, set);
    assert.deepEqual(held.content.statements[0]?.citations, [{ ...passage(document.id), unchecked }]);

    // Withdrawn from use, it holds what cites it already and takes nothing new.
    w.withdrawn.add(document.file);
    w.passages.answer = "outside";
    const again = { set, from: 1, content: given(held.content, { title: "Renamed" }), standsAt: "draft", reason: null };
    assert.equal((await wrote(w, reviseBiasSet, again)).revision, 2);
    assert.deepEqual((await read(w, set)).content.statements[0]?.citations, [{ ...passage(document.id), unchecked }]);
    assert.deepEqual((await checked(w, cites(document.id))).findings, [
      { code: "citation_not_in_use", at: 0, cited: 0, heldFor: "threat_found" },
    ]);
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
  "a passage of a document nothing can be cited from now is refused with why": async (state) => {
    const w = await world(state);
    const set = content([statement({ citations: [passage(captured(w).id)] })]);
    for (const why of ["not_citable_yet", "observation_withdrawn"] as const) {
      w.passages.answer = why;
      assert.deepEqual((await checked(w, set)).findings, [
        { code: "citation_not_in_use", at: 0, cited: 0, heldFor: why },
      ]);
    }
  },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "every passage refused is told, each by its place among those its statement cites": async (state) => {
    const w = await world(state);
    const { id } = captured(w);
    w.passages.answer = "outside";
    const cited = [passage("DOC-2026-0998"), passage(id, 11), passage("DOC-2026-0999"), passage(id, 12)];
    const outside = { code: "extent_outside", field: "page", value: 12, figure: 9 };
    assert.deepEqual((await checked(w, content([statement({ citations: cited })]))).findings, [
      { code: "citation_unknown", at: 0, cited: 0 },
      { code: "citation_outside", at: 0, cited: 1, outside },
      { code: "citation_unknown", at: 0, cited: 2 },
      { code: "citation_outside", at: 0, cited: 3, outside },
    ]);
  },

  "with nothing to read passages by, nothing new is cited": async (state) => {
    const w = await world(state, { passagesUnread: true });
    const { id } = captured(w);
    assert.deepEqual(await codes(w, content([statement({ citations: [passage(id)] })])), ["citation_unreadable@0"]);
  },

  "a document limited to projects is cited only by a set limited to one of them": async (state) => {
    const w = await world(state);
    const { id } = captured(w, [OVERSIGHT]);
    const set = content([statement({ citations: [passage(id)] })]);
    assert.deepEqual(await codes(w, set), ["citation_limited@0"]);
    assert.deepEqual(await codes(w, set, { project: OVERSIGHT }), []);
    // To who does not see the document, it is one not held.
    const bo = await act(w, checkBiasSet, { set: null, project: null, content: set, standsAt: "draft" }, w.ctx.bo);
    assert.deepEqual(value(bo).findings, [{ code: "citation_unknown", at: 0, cited: 0 }]);
  },

  // canon:b6h764 — Lock
  // canon:yekv4e — A project may add statements and override the team's, naming what it overrides
  "only the team's set locks, and only a project's set overrides, a statement of the team's": async (state) => {
    const w = await world(state);
    const team = await make(w);
    const own = await make(w, content(), "draft", OVERSIGHT);
    const over = (set: string, n = 1) => ({ overrides: { set, statement: nth(n) } });
    const project = { project: OVERSIGHT };
    assert.deepEqual(await codes(w, content([statement({ locked: true })])), []);
    assert.deepEqual(await codes(w, content([statement({ locked: true })]), project), ["lock_refused@0"]);
    assert.deepEqual(await codes(w, content([statement({ ...over(team.set), text: null })]), project), []);
    assert.deepEqual(await codes(w, content([statement(over(team.set))]), project), []);
    for (const overrides of [over(team.set, 2), over(own.set), over(NEVER), { overrides: "s0001" }])
      assert.deepEqual(await codes(w, content([statement(overrides)]), project), ["override_refused@0"]);
  },

  // canon:t6h33n — A statement may carry a measurable form, and none is forced to
  "a measure is taken only of a kind registered, that its owner can measure, on a statement with words": async (
    state,
  ) => {
    const w = await world(state);
    const team = await make(w);
    const measure = {
      kind: "late_stage",
      scope: { entity: "ENT-2026-0900", progression: null },
      since: null,
      asks: { days: 21 },
    };
    const asked = (over: Record<string, unknown>) => content([statement({ measure: { ...measure, ...over } })]);
    assert.deepEqual(await codes(w, asked({})), []);
    assert.deepEqual(await codes(w, asked({ kind: "early_stage" })), ["measure_refused@0"]);
    assert.deepEqual(await codes(w, asked({ scope: { entity: null, progression: null } })), ["measure_refused@0"]);
    assert.deepEqual(await codes(w, asked({ asks: { days: [21] } })), ["content_malformed@0"]);
    const nullified = statement({ measure, text: null, overrides: { set: team.set, statement: nth(1) } });
    assert.deepEqual(await codes(w, content([nullified]), { project: OVERSIGHT }), ["measure_refused@0"]);
    w.measures.judged = () => false;
    assert.deepEqual(await codes(w, asked({})), ["measure_refused@0"]);
  },

  // canon:8ja166 — A bias set moves only along its permitted states
  "a set moves only along its permitted states, and nothing leaves retired": async (state) => {
    const w = await world(state);
    const legal: Record<SetState, readonly SetState[]> = {
      draft: ["proposed", "retired"],
      proposed: ["draft", "adopted", "retired"],
      adopted: ["retired"],
      retired: [],
    };
    const path: Record<SetState, readonly SetState[]> = {
      draft: [],
      proposed: ["proposed"],
      adopted: ["proposed", "adopted"],
      retired: ["retired"],
    };
    for (const from of Object.keys(legal) as SetState[])
      for (const to of Object.keys(legal) as SetState[]) {
        const { set } = await make(w);
        const move = (to: string) => act(w, moveBiasSet, { set, revision: 1, to, reason: "Because." }, w.ctx.ada);
        for (const step of path[from]) value(await move(step));
        const moved = await move(to);
        if (legal[from].includes(to)) assert.equal(value(moved).written.standsAt, to, `${from} to ${to}`);
        else refusedWith(moved, "move_illegal", `${from} to ${to}`);
        assert.equal((await read(w, set)).state, legal[from].includes(to) ? to : from);
        // The record holds the bundle at the same state, with the reason of each move.
        const bundle = value(readBundle(w.record, w.ctx.ann, set));
        assert.equal(bundle.state, legal[from].includes(to) ? to : from);
      }
    const early = await act(w, createBiasSet, { project: null, content: content(), standsAt: "adopted" }, w.ctx.ada);
    refusedWith(early, "move_illegal");
    refusedWith(
      await act(w, createBiasSet, { project: null, content: content(), standsAt: "ready" }),
      "arguments_malformed",
    );
  },

  // canon:bczhmt — Whoever may adopt a set for the team or a project changes its adopted words, retires it, or takes its adoption back, with a reason
  // canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
  "who may write a set, and who may change what is adopted, is refused each by its own code": async (state) => {
    const w = await world(state);
    const create = (project: string | null, ctx = w.ctx.ann) =>
      act(w, createBiasSet, { project, content: content(), standsAt: "proposed" }, ctx);
    refusedWith(await create(null, w.ctx.sessionless), "not_a_member");
    refusedWith(await create(null, w.ctx.cy), "capability_missing");
    refusedWith(await create(OVERSIGHT, w.ctx.bo), "project_absent");
    refusedWith(await create("PROJ-2026-0999"), "project_absent");
    refusedWith(await create(OVERSIGHT, w.ctx.eve), "not_a_participant");
    refusedWith(await create(OVERSIGHT, w.ctx.ivy), "not_joined");

    const move = (set: string, to: string, ctx = w.ctx.ann, revision = 1) =>
      act(w, moveBiasSet, { set, revision, to, reason: "Agreed." }, ctx);
    const team = value(await create(null)).written.set;
    const own = value(await create(OVERSIGHT)).written.set;
    refusedWith(await move(team, "adopted", w.ctx.sessionless), "not_a_member");
    refusedWith(await move(team, "adopted"), "not_an_administrator");
    refusedWith(await move(own, "adopted"), "not_an_owner");
    refusedWith(await move(own, "adopted", w.ctx.bo), "set_unknown");
    refusedWith(await move(NEVER, "adopted"), "set_unknown");
    value(await move(team, "adopted", w.ctx.ada));
    value(await move(own, "adopted", w.ctx.ada));
    refusedWith(await move(team, "retired"), "not_an_administrator");
    refusedWith(await move(own, "retired"), "not_an_owner");

    const revise = (set: string, standsAt: string, ctx = w.ctx.ann) =>
      act(w, reviseBiasSet, { set, from: 1, content: content(), standsAt, reason: "Clearer." }, ctx);
    refusedWith(await revise(team, "proposed", w.ctx.sessionless), "not_a_member");
    refusedWith(await revise(team, "adopted"), "not_an_administrator");
    refusedWith(await revise(own, "adopted"), "not_an_owner");
    refusedWith(await revise(team, "proposed", w.ctx.cy), "capability_missing");
    // Any contributing member may offer a change, and withdraw it.
    assert.equal(value(await revise(team, "proposed")).written.standsAt, "proposed");
    assert.equal(value(await move(team, "retired", w.ctx.bo, 2)).written.standsAt, "retired");
  },

  "a reason is asked where a state changes or adopted words do, and kept within its length": async (state) => {
    const w = await world(state);
    const { set } = await make(w);
    const revise = (standsAt: string, reason: string | null, from = 1) =>
      act(w, reviseBiasSet, { set, from, content: content(), standsAt, reason }, w.ctx.ada);
    refusedWith(await revise("proposed", null), "reason_missing");
    refusedWith(await revise("draft", "x".repeat(2001)), "reason_over");
    refusedWith(await act(w, moveBiasSet, { set, revision: 1, to: "proposed", reason: " " }), "reason_missing");
    refusedWith(await act(w, moveBiasSet, { set, revision: 1, to: "proposed", reason: "\u200b" }), "reason_missing");
    const broken = await act(w, moveBiasSet, { set, revision: 1, to: "proposed", reason: "a\ud800b" });
    refusedWith(broken, "arguments_malformed");
    refusedWith(
      await act(w, moveBiasSet, { set, revision: 1, to: "proposed", reason: "x".repeat(2001) }),
      "reason_over",
    );
    value(await revise("draft", null));
    // A reason of several lines is kept whole here, and as one line beside the bundle's state.
    const long = `It is agreed.\n${"y".repeat(1500)}`;
    value(await revise("proposed", long, 2));
    value(await act(w, moveBiasSet, { set, revision: 3, to: "adopted", reason: "Yes." }, w.ctx.ada));
    refusedWith(await revise("adopted", null, 3), "reason_missing");
    const history = value(await act(w, biasSetHistory, { set, after: null, limit: 20 })).items;
    assert.deepEqual(
      history.map((one) => one.entry),
      ["moved", "moved", "revised", "revised", "revised"],
    );
    assert.equal(history[1]?.entry === "moved" && history[1].reason, long);
    const states = value(bundleHistory(w.record, w.ctx.ann, set, 0, 20)).states;
    assert.ok(states.some((one) => one.to === "proposed" && one.reason.startsWith("It is agreed. yyy")));
  },

  // canon:0c3kz4 — Front matter
  "a title or a reason the bundle's front matter cannot carry as written is taken, and kept whole in the set": async (
    state,
  ) => {
    const w = await world(state);
    const mixed = "\"a # b\" and 'c # d' # e";
    const { set } = await make(w, content(undefined, { title: mixed }));
    assert.equal((await read(w, set)).content.title, mixed);
    // The bundle's shorter copy would end between the halves of the first of these.
    const cut = `${"x".repeat(497)}${"\u{1f3db}".repeat(5)}`;
    value(await act(w, moveBiasSet, { set, revision: 1, to: "proposed", reason: mixed }));
    value(await act(w, moveBiasSet, { set, revision: 1, to: "retired", reason: cut }));
    const history = value(await act(w, biasSetHistory, { set, after: null, limit: 20 })).items;
    assert.deepEqual(
      history.flatMap((one) => (one.entry === "moved" ? [one.reason] : [])),
      [cut, mixed],
    );
    const { states } = value(bundleHistory(w.record, w.ctx.ann, set, 0, 20));
    assert.deepEqual(
      states.map((one) => one.reason).filter((reason) => reason !== ""),
      [`${"x".repeat(497)}…`, '"a # b" and \u2019c # d\u2019 # e'],
    );
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:7rne9a — Amending an adopted set makes a new revision of the same set
  "a change offered beside an adopted set waits, is replaced only by who read it, and is adopted or withdrawn": async (
    state,
  ) => {
    const w = await world(state);
    const { set } = await adoptedSet(w, [statement()]);
    const revise = (from: number, title: string, standsAt = "proposed", ctx = w.ctx.ann) =>
      act(
        w,
        reviseBiasSet,
        { set, from, content: content([statement({ id: nth(1) })], { title }), standsAt, reason: "Better." },
        ctx,
      );
    value(await revise(1, "Second"));
    let held = await read(w, set);
    assert.deepEqual(
      [held.state, held.standing, held.offered, held.content.title],
      ["adopted", 1, 2, "How we read the record"],
    );
    refusedWith(await revise(1, "Third"), "revision_stale");
    value(await revise(2, "Third"));
    assert.equal((await read(w, set, 2)).shown.standsAt, "superseded");
    assert.equal((await read(w, set, 3)).shown.standsAt, "proposed");
    refusedWith(
      await act(w, moveBiasSet, { set, revision: 2, to: "adopted", reason: "Yes." }, w.ctx.ada),
      "revision_stale",
    );
    refusedWith(await act(w, moveBiasSet, { set, revision: 3, to: "draft", reason: "No." }, w.ctx.ada), "move_illegal");
    value(await act(w, moveBiasSet, { set, revision: 3, to: "adopted", reason: "Yes." }, w.ctx.ada));
    held = await read(w, set);
    assert.deepEqual([held.standing, held.offered, held.content.title], [3, null, "Third"]);
    assert.equal((await read(w, set, 1)).shown.standsAt, "superseded");
    // The record's bundle holds the words that stand.
    assert.match(value(readFile(w.record, w.ctx.ann, set, "set.json")).text, /Third/);

    value(await revise(3, "Fourth"));
    value(await act(w, moveBiasSet, { set, revision: 4, to: "retired", reason: "Not now." }));
    held = await read(w, set);
    assert.deepEqual([held.state, held.standing, held.offered], ["adopted", 3, null]);
    assert.equal((await read(w, set, 4)).shown.standsAt, "retired");

    // An offer beside a set retired is superseded.
    value(await revise(3, "Fifth"));
    value(await act(w, moveBiasSet, { set, revision: 3, to: "retired", reason: "Done." }, w.ctx.ada));
    assert.equal((await read(w, set, 5)).shown.standsAt, "superseded");
    refusedWith(await revise(3, "Sixth"), "move_illegal");
    refusedWith(await act(w, readBiasSet, { set, revision: 9 }), "revision_unknown");
  },

  "a statement keeps its id through revisions, and an id is never given again": async (state) => {
    const w = await world(state);
    const { set } = await make(w, content([statement(), statement({ text: "Ask who else was told." })]));
    const first = await read(w, set);
    assert.deepEqual(
      first.content.statements.map((one) => one.id),
      [nth(1), nth(2)],
    );
    const [, second] = first.content.statements;
    const revise = (from: number, statements: readonly unknown[]) =>
      act(w, reviseBiasSet, { set, from, content: content(statements), standsAt: "draft", reason: null });
    value(await revise(1, [second, statement({ text: "Read the annexes." })]));
    assert.deepEqual(
      (await read(w, set)).content.statements.map((one) => one.id),
      [nth(2), nth(3)],
    );
    refusedWith(await revise(2, [statement({ id: nth(4) })]), "set_refused");
    refusedWith(await revise(2, [second, second]), "set_refused");
    // One removed comes back under the id it had.
    value(await revise(2, [statement({ id: nth(1) }), statement()]));
    assert.deepEqual(
      (await read(w, set)).content.statements.map((one) => one.id),
      [nth(1), nth(4)],
    );
  },

  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  "a text that began as a machine's draft says so until it is emptied or drafted anew": async (state) => {
    const w = await world(state);
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const [one, two] = [newDraftId(randomness), newDraftId(randomness)];
    const marked = (text: unknown) => ({ drafted: { text, justification: null } });
    const reasoned = { drafted: { text: null, justification: { draft: one, edited: false } } };
    assert.deepEqual(
      await codes(w, content([statement(reasoned)])),
      ["content_malformed@0"],
      "a reason is never drafted",
    );
    const { set } = await make(w, content([statement(marked({ draft: one, edited: false }))]));
    const revise = async (change: Record<string, unknown>) => {
      const held = await read(w, set);
      const [first] = held.content.statements;
      const next = given(held.content, { statements: [{ ...first, ...change }] });
      value(await act(w, reviseBiasSet, { set, from: held.standing, content: next, standsAt: "draft", reason: null }));
      return (await read(w, set)).content.statements[0]?.drafted.text;
    };
    assert.deepEqual(await revise({ justification: "Another reason." }), { draft: one, edited: false });
    // A mark left out is not a mark taken away.
    assert.deepEqual(await revise({ text: "Read them twice.", ...marked(null) }), { draft: one, edited: true });
    assert.deepEqual(await revise({ text: "Read them three times.", ...marked({ draft: two, edited: false }) }), {
      draft: two,
      edited: false,
    });
    const claimed = { proposal: `proposal-${"0".repeat(32)}`, edited: false };
    assert.deepEqual(await codes(w, content([statement(marked(claimed))])), ["content_malformed@0"]);
  },

  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  "a statement dropped and brought back has the mark it had when it was last held": async (state) => {
    const w = await world(state);
    const draft = newDraftId({ fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) });
    const drafted = { text: { draft, edited: false }, justification: null };
    const { set } = await make(w, content([statement({ drafted }), statement({ text: "Ask who signed." })]));
    const [first, second] = (await read(w, set)).content.statements;
    const revise = async (from: number, statements: readonly unknown[]) => {
      await wrote(w, reviseBiasSet, { set, from, content: content(statements), standsAt: "draft", reason: null });
      return (await read(w, set)).content.statements[0]?.drafted.text;
    };
    const unmarked = { text: null, justification: null };
    await revise(1, [second]);
    assert.deepEqual(await revise(2, [first, second]), { draft, edited: false });
    await revise(3, [second]);
    const reworded = { ...first, text: "Read them twice.", drafted: unmarked };
    assert.deepEqual(await revise(4, [reworded, second]), { draft, edited: true });
    await revise(5, [second]);
    assert.deepEqual(await revise(6, [{ ...first, drafted: unmarked }]), { draft, edited: true });
  },

  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "a justification held with a draft's mark, from before one was refused, keeps it and takes no other": async (
    state,
  ) => {
    const w = await world(state);
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const [draft, newer] = [newDraftId(randomness), newDraftId(randomness)];
    const { set } = await make(w);
    // Nothing writes such a row any more, and what is held is never written over: the guard is lifted to make one.
    const guards =
      "SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = 'meaning__slice_bias__statement'";
    for (const { name } of state.storage.sql.exec(guards).toArray()) state.storage.sql.exec(`DROP TRIGGER "${name}"`);
    state.storage.sql.exec(
      "UPDATE meaning__slice_bias__statement SET words = json_set(words, '$.drafted.justification', json(?))",
      JSON.stringify({ draft, edited: false }),
    );
    const { content: held } = await read(w, set);
    const [first] = held.statements;
    const other = { ...first, drafted: { text: null, justification: { draft: newer, edited: false } } };
    assert.deepEqual(await codes(w, given(held, { statements: [other] }), { set }), ["content_malformed@0"]);
    const next = given(held, { statements: [{ ...first, justification: "Another reason." }] });
    await wrote(w, reviseBiasSet, { set, from: 1, content: next, standsAt: "draft", reason: null });
    const [revised] = (await read(w, set)).content.statements;
    assert.deepEqual(revised?.drafted.justification, { draft, edited: true });
  },

  "a set whose words are no longer held is retired, and enters no other state": async (state) => {
    const w = await world(state);
    const { set } = await make(w, content(), "proposed");
    await expungeWords(w, set);
    const move = (to: string) =>
      act(w, moveBiasSet, { set, revision: 1, to, reason: "Its words are gone." }, w.ctx.ada);
    refusedWith(await move("adopted"), "set_refused");
    assert.equal(value(await move("retired")).written.standsAt, "retired");
  },

  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "a search is told the standing words of a set, whose each is and whom they are about, and none once they are gone":
    async (state) => {
      const w = await world(state);
      const draft = newDraftId({ fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) });
      const machine = { draft, edited: false };
      const clerk = await entity(w, "City Clerk");
      const words = content(
        [
          statement({ drafted: { text: machine, justification: null } }),
          statement({ subject: clerk, text: "Ask who signed." }),
          statement({ subject: clerk, text: "Ask when." }),
        ],
        {
          opening: "Who we are.",
          source: { name: "The Press Council", address: "https://press.example/", retrieved: null, sha256: null },
          drafted: { title: null, opening: machine, doesNotEnforce: null },
        },
      );
      const { set } = await make(w, words, "proposed");
      await wrote(w, moveBiasSet, { set, revision: 1, to: "adopted", reason: "Agreed." }, w.ctx.ada);
      const { type, read: told } = biasSetText(w.bias);
      const view = () => value(readBundle(w.record, w.ctx.ann, set));
      assert.equal(view().type, type);
      // A revision offered and not yet adopted is told to no search.
      const other = content([statement()], { title: "Other" });
      await wrote(w, reviseBiasSet, { set, from: 1, content: other, standsAt: "proposed", reason: "Clearer." });
      const justification = "Its figures were revised twice this year.";
      assert.deepEqual(told(view()), {
        title: "How we read the record",
        parts: [
          { part: "title", text: "How we read the record", machineWritten: false },
          { part: "opening", text: "Who we are.", machineWritten: true },
          { part: "statement", text: "Read this office's figures beside the audited ones.", machineWritten: true },
          { part: "justification", text: justification, machineWritten: false },
          { part: "statement", text: "Ask who signed.", machineWritten: false },
          { part: "justification", text: justification, machineWritten: false },
          { part: "statement", text: "Ask when.", machineWritten: false },
          { part: "justification", text: justification, machineWritten: false },
          { part: "not_enforced", text: "It checks no headline.", machineWritten: false },
          { part: "source", text: "The Press Council", machineWritten: false },
        ],
        about: ["ENT-2026-0900", clerk],
        values: {},
      });
      await expungeWords(w, set);
      assert.equal(told(view()), null);
    },

  // canon:67za9c — A project the viewer may not see answers as a project with no lens
  "a project's set is one not held to who does not see the project, in every read and in the record": async (state) => {
    const w = await world(state);
    const team = await make(w);
    const own = await make(w, content(), "draft", OVERSIGHT);
    const list = async (project: string | null, ctx = w.ctx.ann, after: string | null = null) =>
      act(w, biasSets, { project, after, limit: 1 }, ctx);
    assert.deepEqual(
      value(await list(OVERSIGHT)).items.map((one) => one.set),
      [own.set],
    );
    assert.deepEqual(value(await list(OVERSIGHT, w.ctx.bo)), value(await list("PROJ-2026-0999", w.ctx.bo)));
    refusedWith(await list(OVERSIGHT, w.ctx.bo, own.set), "position_malformed");
    refusedWith(await list(OVERSIGHT, w.ctx.ann, team.set), "position_malformed");
    for (const op of [readBiasSet, biasSetHistory] as const) {
      const args = op === readBiasSet ? { revision: null } : { after: null, limit: 5 };
      refusedWith(await act(w, op as never, { set: own.set, ...args }, w.ctx.bo), "set_unknown");
      refusedWith(await act(w, op as never, { set: NEVER, ...args }, w.ctx.bo), "set_unknown");
    }
    refusedWith(
      await act(w, checkBiasSet, { set: own.set, project: null, content: content(), standsAt: "draft" }, w.ctx.bo),
      "set_unknown",
    );
    refusedWith(readBundle(w.record, w.ctx.bo, own.set), "bundle_unknown");
    assert.deepEqual(value(focusOf(w.record, own.set)), [OVERSIGHT]);
    assert.deepEqual(value(focusOf(w.record, team.set)), []);
  },

  "the team's sets are listed newest first, a page at a time": async (state) => {
    const w = await world(state);
    const made: string[] = [];
    for (const title of ["One", "Two", "Three"]) made.unshift((await make(w, content([statement()], { title }))).set);
    const first = value(await act(w, biasSets, { project: null, after: null, limit: 2 }));
    assert.deepEqual(
      first.items.map((one) => one.title),
      ["Three", "Two"],
    );
    const rest = value(await act(w, biasSets, { project: null, after: first.next, limit: 2 }));
    assert.deepEqual(
      [...first.items, ...rest.items].map((one) => one.set),
      made,
    );
    assert.equal(rest.next, null);
    for (const limit of [0, 201, 1.5])
      refusedWith(await act(w, biasSets, { project: null, after: null, limit }), "arguments_malformed");
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "every act that may move a declared bias is told in order, one undone since included, and for which level": async (
    state,
  ) => {
    const w = await world(state);
    assert.deepEqual(lensMovedAfter(w.bias, null, 10), { moved: [], next: null });
    const { set } = await adoptedSet(w, [statement()]);
    const before = lensMovedAfter(w.bias, null, 10);
    assert.deepEqual(
      before.moved.map((one) => [one.did, one.set, one.revision]),
      [
        ["revised", set, 1],
        ["moved", set, 1],
      ],
    );
    assert.deepEqual(lensMovedAfter(w.bias, before.next, 10), { moved: [], next: before.next });
    await adopt(w, set);
    await adopt(w, set, BUDGET);
    await wrote(w, withdrawBiasAdoption, { set, project: null, reason: "It was too soon." }, w.ctx.ada);
    const { moved } = lensMovedAfter(w.bias, before.next, 10);
    assert.deepEqual(
      moved.map((one) => ["project" in one ? one.project : "every", one.did]),
      [
        [null, "adopted"],
        [BUDGET, "adopted"],
        [null, "withdrawn"],
      ],
    );
    assert.ok(moved.every(({ at }) => at.length > 0));
    // A page at a time gives the same.
    const paged: LensMoved[] = [];
    for (let next = before.next; ; ) {
      const page = lensMovedAfter(w.bias, next, 1);
      if (page.moved.length === 0) break;
      paged.push(...page.moved);
      next = page.next;
    }
    assert.deepEqual(paged, moved);
  },

  // canon:b8x4gp — A project statement on a team statement's subject is listed as an interaction
  // canon:8cnb7e — Introducing a new subject is a loud, disclosed act
  "checking a project's set tells beforehand what it would disclose beside the team's lens": async (state) => {
    const w = await world(state);
    const clerk = await entity(w, "City Clerk");
    const team = await inForce(w, [
      inference("blocks", { subject: clerk }),
      statement({ subject: clerk, text: "Ask for the sign-in sheet.", locked: true }),
    ]);
    const over = (n: number) => ({ overrides: { set: team.set, statement: nth(n) } });
    const notices = async (statements: readonly unknown[], project: string | null = OVERSIGHT) =>
      (await checked(w, content(statements), { project })).notices?.map(
        ({ code, team: of }) => `${code}:${of?.statement ?? ""}`,
      );
    assert.deepEqual(await notices([inference("licenses", { subject: clerk })]), [
      `loosens:${nth(1)}`,
      `subject_shared:${nth(2)}`,
    ]);
    assert.deepEqual(await notices([inference("licenses", { subject: clerk, ...over(1) })]), [
      `subject_shared:${nth(2)}`,
    ]);
    assert.deepEqual(await notices([statement({ subject: clerk, text: null, ...over(2) })]), [
      `override_locked:${nth(2)}`,
    ]);
    assert.deepEqual(await notices([statement()]), ["subject_new:"]);
    // What will never be in force is told of as an override alone.
    assert.deepEqual(await notices([statement({ text: null, ...over(1) })]), []);
    assert.deepEqual(await notices([statement(over(2))]), [`override_locked:${nth(2)}`]);
    assert.deepEqual(await notices([inference("licenses", { subject: clerk, ...over(2) })]), [
      `override_locked:${nth(2)}`,
    ]);
    assert.deepEqual(await notices([statement({ subject: clerk })], null), []);
    const idle = await make(w);
    const named = { overrides: { set: idle.set, statement: nth(1) }, text: null, subject: clerk };
    assert.deepEqual(await notices([statement(named)]), [`override_idle:${nth(1)}`]);
    // While the team's lens cannot be computed, what a set would disclose beside it is not told.
    await expungeWords(w, team.set);
    assert.equal((await checked(w, content(), { project: OVERSIGHT })).notices, null);
  },

  "checking is a member's own, writes nothing, and takes a set or a project, never both": async (state) => {
    const w = await world(state);
    const { set } = await make(w);
    const args = { set: null, project: null, content: content(), standsAt: "draft" };
    refusedWith(await act(w, checkBiasSet, args, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, checkBiasSet, args, w.ctx.assistant), "class_refused");
    refusedWith(await act(w, checkBiasSet, { ...args, set, project: OVERSIGHT }), "arguments_malformed");
    refusedWith(await act(w, checkBiasSet, { ...args, project: OVERSIGHT }, w.ctx.eve), "not_a_participant");
    refusedWith(await act(w, checkBiasSet, { ...args, project: BUDGET }), "project_absent");
    assert.equal((await checked(w, content([statement({ id: nth(1) })]), { set })).findings.length, 0);
    assert.equal((await read(w, set)).standing, 1);
  },

  "a set as large as its limits allow is written, read back whole, and shrinks again": async (state) => {
    const w = await world(state);
    const { id } = captured(w);
    const citations = Array.from({ length: CITATIONS_MAX }, (_, page) => passage(id, page));
    const full = (n: number) =>
      statement({ text: `${n} ${"語".repeat(900)}`, justification: "理".repeat(JUSTIFICATION_MAX), citations });
    const { set } = await make(w, content(Array.from({ length: STATEMENTS_MAX }, (_, n) => full(n))));
    const held = await read(w, set);
    assert.equal(held.content.statements.length, STATEMENTS_MAX);
    assert.match(held.content.statements[STATEMENTS_MAX - 1]?.text ?? "", /^199 語/);
    const [first] = held.content.statements;
    value(await act(w, reviseBiasSet, { set, from: 1, content: content([first]), standsAt: "draft", reason: null }));
    const files = value(readBundle(w.record, w.ctx.ann, set)).files.filter((file) =>
      file.path.startsWith("statements-"),
    );
    const texts = files.map(
      (file) => JSON.parse(value(readFile(w.record, w.ctx.ann, set, file.path)).text) as unknown[],
    );
    assert.ok(files.length > 1);
    assert.equal(texts.flat().length, 1);
  },
});
