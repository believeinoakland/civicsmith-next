// What is proposed for a draft: held apart, seen only by who sees all it names, taken up or set aside once, and closed
// for a sentence that changed.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { publish } from "./editions.ts";
import { type CallerName, factsOf, id, MINE, onFinding, says, TIPS, type World, world } from "./support.ts";

const fact = (text: string, given: object = {}) => says(text, { as: "fact", ...given }) as never;
const account = (draft: string, ...sentences: readonly never[]) =>
  ({ project: TIPS, draft: draft as string, is: "account", framing: "in_time", sentences }) as const;
const propose = (w: World, who: CallerName, proposal: object) =>
  w.ask(who, C.proposeDrafting, { request: null, proposal } as never);
async function held(w: World, who: CallerName, proposal: object): Promise<string> {
  const answer = await propose(w, who, proposal);
  return answer.ok ? String(answer.value.proposal) : assert.fail(JSON.stringify(answer));
}
const code = (answer: Awaited<ReturnType<typeof propose>>) => (answer.ok ? "accepted" : answer.code);
const open = (w: World, who: CallerName = "bo", given: object = {}) =>
  w.done(who, C.openDraftings, { project: TIPS, request: null, after: null, limit: 100, ...given });
const AS_PROPOSED = { uptake: "as_proposed" } as const;
/** Takes a proposal up over the part as it stands. */
async function take(
  w: World,
  draft: string,
  proposal: string,
  taken: object,
  part: "account" | "what_changed" = "account",
  who: CallerName = "bo",
) {
  const over = (await w.shown(draft)).parts[part].stamp;
  return w.ask(who, C.takeUpDrafting, { project: TIPS, proposal, taken, over } as never);
}

export const Cases = casesObject({
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  "what is proposed is held apart, labeled as whose it is, and changes nothing of the draft": async (state, env) => {
    const w = await world(state, env);
    const question = await w.question("Was it leased?");
    const draft = await w.start();
    const at = { project: TIPS, draft };
    const { request } = await w.done("bo", C.askForDrafting, {
      ...at,
      is: "account",
      framings: ["in_time", "by_rule"],
    });
    assert.deepEqual(
      [w.requests[0]?.id, w.requests[0]?.kind, w.requests[0]?.ask],
      [request, "case_drafting", { ...at, is: "account", framings: ["in_time", "by_rule"] }],
    );
    const before = await w.shown(draft);
    const proposal = account(draft, fact("It was leased.", { cites: [onFinding(question)] }));
    const answered = await w.done("run", C.proposeDrafting, { request, proposal } as never);
    const members = await held(w, "dee", account(draft, fact("They leased it.")));
    assert.deepEqual(await w.shown(draft), before);
    const listed = await open(w);
    assert.deepEqual(
      listed.map((one) => [one.id, one.request, one.by, one.machine, one.proposal]),
      [
        [answered.proposal, request, "ai-1", true, proposal],
        [members, null, "dee", false, account(draft, fact("They leased it."))],
      ],
    );
    assert.deepEqual(await open(w, "run"), listed);
    assert.deepEqual((await open(w, "bo", { request })).length, 1);
    assert.deepEqual(await open(w, "bo", { after: listed[0]?.id, limit: 1 }), listed.slice(1));
    for (const who of ["cy", "eve", "team"] as const) {
      assert.equal(
        await w.refused(who, C.openDraftings, { project: TIPS, request: null, after: null, limit: 9 }),
        "project_unknown",
      );
      assert.equal(code(await propose(w, who, proposal)), "draft_unknown");
    }
    assert.equal(
      await w.refused("bo", C.askForDrafting, { ...at, is: "account", framings: [] }),
      "arguments_malformed",
    );
    assert.equal(await w.refused("bo", C.askForDrafting, { ...at, is: "what_changed" }), "first_edition");
    assert.equal(await w.refused("cy", C.askForDrafting, { ...at, is: "flags" }), "draft_unknown");
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", C.askForDrafting, { ...at, is: "flags" }), "capability_missing");
  },

  // canon:5sn82d — The assistant never writes a member's reason, and tells why it thought there was one only to a member who may see what that rests on
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  // canon:581nzs — The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a member's reason
  "a proposal states facts and questions, and a member's an opinion, and of nothing the draft has not": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const hidden = await w.question("Who tipped us?", MINE);
    const draft = await w.start();
    const lens = await w.scrutiny(TIPS);
    for (const as of ["opinion", "own_reason", "commentary", "narrative"])
      assert.equal(code(await propose(w, "run", account(draft, fact("So.", { as })))), "stated_as_refused");
    assert.equal(code(await propose(w, "dee", account(draft, fact("So.", { as: "own_reason" })))), "stated_as_refused");
    assert.equal(code(await propose(w, "dee", account(draft, fact("So.", { as: "opinion" })))), "accepted");
    assert.equal(code(await propose(w, "run", account(draft, fact("So.", { framedBy: lens })))), "stated_as_refused");
    for (const cite of [onFinding(hidden), { to: "previous_edition" }, { to: "exclusion", key: "entry-1" }])
      assert.equal(code(await propose(w, "run", account(draft, fact("So.", { cites: [cite] })))), "cite_unknown");
    assert.equal(code(await propose(w, "run", account(draft, fact(" ")))), "text_malformed");
    assert.equal(code(await propose(w, "run", account(draft))), "arguments_malformed");
    const many = Array.from({ length: C.DRAFT_LIMITS.sentences + 1 }, () => fact("One."));
    assert.equal(code(await propose(w, "run", account(draft, ...many))), "too_many");
    const kept = account(draft, fact("So.", { cites: [{ keep: { in: 0, cite: 0 } }] }));
    assert.equal(code(await propose(w, "run", kept)), "arguments_malformed");
    const changed = { project: TIPS, draft, is: "what_changed", sentences: [fact("We added a paper.")] };
    assert.equal(code(await propose(w, "run", changed)), "first_edition");

    const about = { project: TIPS, question: await w.question("Was it?"), papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")] };
    const { case: of } = await publish(w, about);
    const next = await w.start({ case: of });
    const proposal = await held(w, "run", { ...changed, draft: next });
    const taken = await take(w, next, proposal, AS_PROPOSED, "what_changed");
    assert.equal(taken.ok, true);
    const { what_changed: part } = (await w.shown(next)).parts;
    assert.deepEqual(
      [part.words?.[0]?.text, part.by, part.began],
      ["We added a paper.", "bo", { proposal, edited: false }],
    );
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  // canon:m115rj — The system may draft a case's account in more than one framing; the member writes the account, and it is published as theirs
  "a member takes a proposal up as it is, edited, or writes their own, and the part says which": async (state, env) => {
    const w = await world(state, env);
    const question = await w.question("Was it leased?");
    const draft = await w.start();
    const words = account(draft, fact("It was leased.", { cites: [onFinding(question)] }));
    const part = async () => {
      const { account: held } = (await w.shown(draft)).parts;
      return [held.words?.map(({ text }) => text), held.by, held.began];
    };
    const one = await held(w, "run", words);
    assert.deepEqual(await take(w, draft, one, AS_PROPOSED), {
      ok: true,
      value: { draft, stamps: [{ part: "account", stamp: (await w.shown(draft)).parts.account.stamp }], drawn: true },
    });
    assert.deepEqual(await part(), [["It was leased."], "bo", { proposal: one, edited: false }]);
    assert.deepEqual(w.held(draft).began, [{ part: "account", then: "adopted" }]);
    assert.deepEqual(await take(w, draft, one, AS_PROPOSED), { ok: false, code: "drafting_unknown" });

    const two = await held(w, "run", words);
    const edited = { uptake: "edited", content: account(draft, fact("The harbor was leased.")) };
    const reason = { uptake: "edited", content: account(draft, fact("We care.", { as: "own_reason" })) };
    const refusal = await take(w, draft, two, reason);
    assert.deepEqual(
      [refusal.ok ? "" : refusal.code, factsOf(refusal)],
      ["stated_as_refused", { part: "account", place: 0 }],
    );
    assert.equal((await take(w, draft, two, edited)).ok, true);
    assert.deepEqual(await part(), [["The harbor was leased."], "bo", { proposal: two, edited: true }]);

    // Words of the member's own are judged as any they write, and carry no mark.
    const three = await held(w, "run", words);
    const mine = { uptake: "own_words", content: account(draft, fact("They hid it.", { as: "narrative" })) };
    assert.equal((await take(w, draft, three, mine)).ok, true);
    assert.deepEqual(await part(), [["They hid it."], "bo", null]);
    // Nor does what a member proposed.
    const four = await held(w, "dee", words);
    assert.equal((await take(w, draft, four, AS_PROPOSED)).ok, true);
    assert.deepEqual(await part(), [["It was leased."], "bo", null]);

    const five = await held(w, "run", words);
    const other = await w.start();
    for (const content of [account(other, fact("So.")), { ...account(draft), is: "says" }, { nothing: true }])
      assert.deepEqual(await take(w, draft, five, { uptake: "own_words", content }), {
        ok: false,
        code: "arguments_malformed",
      });
    const refused = async (sentence: never) => {
      const answer = await take(w, draft, five, { uptake: "own_words", content: account(draft, sentence) });
      return answer.ok ? "accepted" : answer.code;
    };
    const framedBy = { set: "BIAS-2026-aaaaaaaaaaaaaaaa", statement: "s0001" };
    assert.equal(await refused(fact("So.", { framedBy })), "framing_undeclared");
    assert.equal(await refused(fact("")), "text_malformed");
    assert.equal(await refused(fact("So.", { cites: [onFinding("INQ-2026-0000-none")] })), "cite_unknown");
    assert.equal(await refused(fact("So.", { cites: [onFinding(question), onFinding(question)] })), "too_many");
    const stale = { project: TIPS, proposal: five, taken: AS_PROPOSED, over: "x" } as never;
    assert.equal(await w.refused("bo", C.takeUpDrafting, stale), "draft_moved");
    assert.equal(await w.refused("cy", C.takeUpDrafting, stale), "draft_unknown");
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", C.takeUpDrafting, stale), "capability_missing");
    w.here.idle.clear();
    await w.done("ann", C.setDraftAside, { project: TIPS, draft });
    assert.deepEqual(await take(w, draft, five, AS_PROPOSED), { ok: false, code: "draft_aside" });
    assert.equal((await open(w)).length, 1);
  },

  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "the machine's words sent as a member's own keep its mark, whole or one sentence of them": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const [a, b] = [fact("It was leased."), fact("Nobody voted.")];
    const own = (...sentences: readonly never[]) => ({ uptake: "own_words", content: account(draft, ...sentences) });
    const began = async () => [(await w.shown(draft)).parts.account.began, w.held(draft).began];
    const whole = await held(w, "run", account(draft, a, b));
    assert.equal((await take(w, draft, whole, own(fact(" It was leased. "), b))).ok, true);
    assert.deepEqual(await began(), [{ proposal: whole, edited: false }, [{ part: "account", then: "adopted" }]]);
    // A member's proposal of the words that stand there takes no mark away from them.
    const members = await held(w, "dee", account(draft, a, b));
    assert.equal((await take(w, draft, members, AS_PROPOSED)).ok, true);
    assert.deepEqual((await began())[0], { proposal: whole, edited: false });
    const some = await held(w, "run", account(draft, a, b));
    assert.equal((await take(w, draft, some, own(fact("We saw the lease."), b))).ok, true);
    assert.deepEqual(await began(), [{ proposal: some, edited: true }, [{ part: "account", then: "revised" }]]);
    const none = await held(w, "run", account(draft, a, b));
    assert.equal((await take(w, draft, none, own(fact("We saw the lease.")))).ok, true);
    assert.deepEqual(await began(), [null, []]);
  },

  // canon:xx89t3 — Every authored act is attributed
  "a part taken up is the member's who took it up, though it held the same words": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const same = fact("It was leased.");
    await w.write(draft, { account: [same] });
    const { account: before } = (await w.shown(draft)).parts;
    for (const [proposer, who] of [
      ["run", "dee"],
      ["dee", "ann"],
    ] as const) {
      w.clock.advance(1000);
      const proposal = await held(w, proposer, account(draft, same));
      assert.equal((await take(w, draft, proposal, AS_PROPOSED, "account", who)).ok, true);
      const { account: part } = (await w.shown(draft)).parts;
      assert.equal(part.by, who);
      assert.ok(String(part.at) > String(before.at));
      assert.notEqual(part.stamp, before.stamp);
    }
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a proposal that names what a member may not see is left out for them, and set aside only by who sees it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start();
    const secret = { to: "calculation", calculation: "CALC-SECRET" };
    const hidden = await held(w, "run", account(draft, fact("It adds up.", { cites: [secret] })));
    const plain = await held(w, "run", account(draft, fact("It was leased.")));
    w.copies.hidden.add("CALC-SECRET");
    assert.deepEqual(
      (await open(w)).map((one) => one.id),
      [plain],
    );
    assert.deepEqual(await take(w, draft, hidden, AS_PROPOSED), { ok: false, code: "drafting_unknown" });
    const aside = (proposal: string, who: CallerName = "bo", reason: string | null = null) =>
      w.ask(who, C.setDraftingAside, { project: TIPS, proposal, reason } as never);
    assert.deepEqual(await aside(hidden), { ok: false, code: "drafting_unknown" });
    assert.deepEqual(await aside(plain, "cy"), { ok: false, code: "project_unknown" });
    w.here.idle.add("dee");
    assert.deepEqual(await aside(plain, "dee"), { ok: false, code: "capability_missing" });
    const done = await aside(plain, "bo", "It says too little.");
    assert.deepEqual(done.ok && [done.value.proposal, done.value.by, done.value.reason], [
      plain,
      "bo",
      "It says too little.",
    ]);
    assert.deepEqual(await aside(plain), { ok: false, code: "drafting_unknown" });
    w.copies.hidden.clear();
    assert.deepEqual(
      (await open(w)).map((one) => one.id),
      [hidden],
    );
    // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
    // Set aside, it stands apart by the same sight, and may be taken up later, once, both acts being kept.
    assert.equal((await aside(hidden, "ann")).ok, true);
    const apart = async (given: object = {}) =>
      (await open(w, "bo", { aside: true, ...given })).map((one) => [one.id, one.aside?.by, one.taken?.by]);
    assert.deepEqual([await open(w), await apart({ about: [MINE] })], [[], []]);
    assert.deepEqual(await apart(), [
      [hidden, "ann", undefined],
      [plain, "bo", undefined],
    ]);
    w.copies.hidden.add("CALC-SECRET");
    assert.deepEqual(await apart({ about: [TIPS] }), [[plain, "bo", undefined]]);
    assert.deepEqual(await take(w, draft, hidden, AS_PROPOSED), { ok: false, code: "drafting_unknown" });
    assert.equal((await take(w, draft, plain, AS_PROPOSED, "account", "ann")).ok, true);
    assert.deepEqual(await apart(), [[plain, "bo", "ann"]]);
    assert.equal((await open(w, "bo", { aside: true }))[0]?.aside?.reason, "It says too little.");
    assert.deepEqual(await take(w, draft, plain, AS_PROPOSED), { ok: false, code: "drafting_unknown" });
  },

  // canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
  "a flag is closed as its sentence changes, and follows one that only moves": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const [a, b, c] = ["The first.", "The second.", "The third."].map((text) => fact(text));
    await w.write(draft, { account: [a, b, c] });
    const over = async () => (await w.shown(draft)).parts.account.stamp;
    const flags = async (...sentences: readonly number[]) => ({
      project: TIPS,
      draft,
      is: "flags",
      over: await over(),
      flags: sentences.map((sentence) => ({ sentence, why: "Its cite does not say so." })),
    });
    assert.equal(code(await propose(w, "run", { ...(await flags(0)), over: "x" })), "draft_moved");
    assert.equal(code(await propose(w, "run", await flags(3))), "entry_unknown");
    assert.equal(code(await propose(w, "run", await flags(0, 0))), "too_many");
    assert.equal(code(await propose(w, "run", await flags())), "arguments_malformed");
    const blank = { ...(await flags()), flags: [{ sentence: 0, why: "" }] };
    // An AI may give no reason; a member may not, and a blank one is none.
    assert.equal(code(await propose(w, "dee", blank)), "text_malformed");
    const spaced = { ...blank, flags: [{ sentence: 0, why: " " }] };
    assert.equal(code(await propose(w, "run", spaced)), "text_malformed");
    const flagged = await held(w, "run", await flags(0, 2));
    assert.deepEqual(await take(w, draft, flagged, AS_PROPOSED), { ok: false, code: "drafting_unknown" });
    const standing = async () => {
      const [one] = await open(w);
      return one?.proposal.is === "flags"
        ? [one.proposal.over, one.proposal.flags.map(({ sentence }) => sentence)]
        : null;
    };
    await w.write(draft, { account: [b, fact("One added."), a, c] });
    assert.deepEqual(await standing(), [await over(), [2, 3]]);
    await w.write(draft, { account: [b, a, fact("The third.", { cites: [{ to: "level", level: "content" }] })] });
    assert.deepEqual(await standing(), [await over(), [1]]);
    await w.write(draft, { area: "Port" });
    assert.deepEqual(await standing(), [await over(), [1]]);
    await w.write(draft, { account: [b] });
    assert.equal(await standing(), null);
    const again = await held(w, "run", await flags(0));
    assert.equal(
      await w.refused("bo", C.setDraftingAside, { project: TIPS, proposal: again, reason: null } as never),
      "accepted",
    );
  },

  "a draft holds at most so many proposals nobody has decided on": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const most = C.DRAFT_LIMITS.openProposals;
    const first = await held(w, "run", account(draft, fact("Number 0.")));
    for (let n = 1; n < most; n += 1) await held(w, "run", account(draft, fact(`Number ${n}.`)));
    // The limit alone is told: how many there are would count one that the caller may not see.
    const past = await propose(w, "run", account(draft, fact("One more.")));
    assert.deepEqual([code(past), factsOf(past)], ["too_many", { bound: most }]);
    assert.equal((await open(w, "bo", { limit: 200 })).length, most);
    await w.done("bo", C.setDraftingAside, { project: TIPS, proposal: first, reason: null } as never);
    assert.equal(code(await propose(w, "run", account(draft, fact("One more.")))), "accepted");
  },
});
