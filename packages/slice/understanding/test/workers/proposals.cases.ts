import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { neighbours } from "@civicsmith/kernel-dimension";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, aiIn, DUES, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  askForHypotheses,
  FALSE_ALARMS_MAX,
  HYPOTHESIS_WORK,
  openHypothesisProposals,
  proposeHypothesis,
  readHypothesis,
  readHypothesisProposal,
  registerFalseAlarms,
  setHypothesisAside,
  takeUpHypothesis,
  takeUpHypothesisForTeam,
  UNDERSTANDING_PACKAGE,
} from "../../contract.ts";
import { idOf, row, said, understandingOf, world } from "./world.ts";

/** The assistant in a run over the team's record, which no project keeps to itself. */
const AI: Who = { ai: "ann", over: { kind: "record" } };
/** A world whose AI was measured well enough to propose. */
const measured: typeof world = (state, env, given) => {
  const w = world(state, env, given);
  assert.equal(registerFalseAlarms(understandingOf(w), () => FALSE_ALARMS_MAX).ok, true);
  return w;
};
type Proposal = ArgsOf<typeof proposeHypothesis>["proposal"];
const proposal = (w: World, question: string, given: Partial<Proposal> = {}): Proposal => ({
  question,
  project: null,
  kind: "other",
  statement: "The money went to the clerk.",
  joins: null,
  about: [],
  how: "Two payments follow the vote.",
  from: [{ matter: { record: row(w, "payment") }, contributes: "It was paid the day after." }],
  ...given,
});
const proposed = async (w: World, who: Who, question: string, given: Partial<Proposal> = {}) => {
  const held = await w.done(who, proposeHypothesis, { request: null, proposal: proposal(w, question, given) });
  assert.ok(held.proposal);
  return held.proposal;
};
const openTo = async (w: World, who: Who, question: string | null, request: string | null = null) =>
  w.done(who, openHypothesisProposals, { question, request, after: null, limit: 50 });
/** Those a reader is told were set aside: by whom, why, and who took each up since. */
const apart = async (w: World, who: Who, about: readonly string[] | null = null) =>
  (
    await w.done(who, openHypothesisProposals, {
      question: null,
      request: null,
      after: null,
      limit: 50,
      aside: true,
      about,
    })
  ).map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]);
const read = (w: World, who: Who, id: string) => w.done(who, readHypothesisProposal, { proposal: id });
/** How a proposal stands for a reader: whether it is open, and what they are told was decided; or that it is unknown. */
const stands = async (w: World, who: Who, id: string): Promise<string> => {
  const answer = await w.ask(who, readHypothesisProposal, { proposal: id });
  const isOpen = (await openTo(w, who, null)).some((one) => one.id === id);
  if (!answer.ok) return isOpen ? "open, and yet refused" : answer.code;
  return [isOpen ? "open" : "closed", ...answer.value.decided.map(({ did }) => did)].join(" ");
};
const AS_PROPOSED = { taken: { uptake: "as_proposed" }, acknowledged: [] } as const;
const NAMED_NOTHING = "proposal_unknown";

export const Cases = casesObject({
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what becomes of a proposal, for who is in the hidden project, in another, and in none": async (state, env) => {
    const w = measured(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const [tips, dues] = [w.here.projects.get(TIPS), w.here.projects.get(DUES)];
    assert.ok(tips && dues);
    tips.hidden = true;
    dues.hidden = true;
    /** What bo, who is in TIPS, cy, who is in DUES, and dee, who is in neither, are told of one. */
    const told = async (id: string) => [
      await stands(w, "bo", id),
      await stands(w, "cy", id),
      await stands(w, "dee", id),
    ];
    const takeUp = (who: Who, id: string, project: string | null) =>
      w.refused(who, takeUpHypothesis, { ...AS_PROPOSED, proposal: id as never, project });
    const forTeam = (who: Who, id: string) =>
      w.refused(who, takeUpHypothesisForTeam, { ...AS_PROPOSED, proposal: id as never, reason: said("All ask it.") });
    const setAside = (who: Who, id: string) =>
      w.refused(who, setHypothesisAside, { proposal: id as never, reason: "It is another payment." });

    // The team's.
    const toAll = await proposed(w, AI, question);
    assert.equal(await forTeam("dee", toAll), "proposal_not_kept");
    assert.deepEqual(await told(toAll), ["open", "open", "open"]);
    assert.equal(await takeUp("dee", toAll, null), "accepted");
    assert.deepEqual(await told(toAll), ["closed taken_up", "closed taken_up", "closed taken_up"]);
    const forTips = await proposed(w, AI, question);
    assert.equal(await takeUp("bo", forTips, TIPS), "accepted");
    assert.deepEqual(await told(forTips), ["closed taken_up", "open", "open"]);
    assert.equal(await takeUp("bo", forTips, TIPS), NAMED_NOTHING);
    const forBoth = await proposed(w, AI, question);
    assert.equal(await takeUp("bo", forBoth, TIPS), "accepted");
    assert.equal(await takeUp("cy", forBoth, DUES), "accepted");
    assert.deepEqual(await told(forBoth), ["closed taken_up", "closed taken_up", "open"]);
    assert.equal(await setAside("dee", forBoth), "accepted");
    assert.deepEqual(await told(forBoth), [
      "closed taken_up set_aside",
      "closed taken_up set_aside",
      "closed set_aside",
    ]);
    const aside = await proposed(w, AI, question);
    assert.equal(await setAside("dee", aside), "accepted");
    assert.deepEqual(await told(aside), ["closed set_aside", "closed set_aside", "closed set_aside"]);
    assert.equal(await setAside("bo", aside), NAMED_NOTHING);

    // Kept to a hidden project.
    const outside = [NAMED_NOTHING, NAMED_NOTHING];
    const kept = await proposed(w, aiIn(TIPS), question);
    assert.deepEqual(await told(kept), ["open", ...outside]);
    assert.deepEqual(
      [await takeUp("dee", kept, null), await setAside("dee", kept), await forTeam("dee", kept)],
      [NAMED_NOTHING, ...outside],
    );
    assert.deepEqual(
      [await takeUp("bo", kept, null), await takeUp("ann", kept, DUES)],
      ["proposal_kept", "proposal_kept"],
    );
    assert.equal(await takeUp("bo", kept, TIPS), "accepted");
    assert.deepEqual(await told(kept), ["closed taken_up", ...outside]);
    const keptAside = await proposed(w, aiIn(TIPS), question);
    assert.equal(await setAside("bo", keptAside), "accepted");
    assert.deepEqual(await told(keptAside), ["closed set_aside", ...outside]);
    // One that a member proposed from it is opened to the team, and tells nobody outside of the project.
    const toOpen = await proposed(w, "bo", question, { project: TIPS });
    assert.equal((await read(w, "bo", toOpen)).proposed?.keptTo, TIPS);
    assert.equal(await forTeam("bo", toOpen), "accepted");
    assert.deepEqual(await told(toOpen), ["closed taken_up", "closed taken_up", "closed taken_up"]);
    const [inside, dees] = [await read(w, "bo", toOpen), await read(w, "dee", toOpen)];
    assert.deepEqual([inside.proposed?.proposal.project, inside.proposed?.keptTo], [TIPS, null]);
    assert.deepEqual([dees.proposed?.proposal.project, dees.proposed?.keptTo], [null, null]);
    assert.equal(JSON.stringify(dees).includes(TIPS), false);
    const [decided] = dees.decided;
    assert.ok(decided?.did === "taken_up" && decided.hypothesis !== null);
    const opening = await w.done("dee", readHypothesis, { hypothesis: decided.hypothesis, after: null, limit: 5 });
    assert.deepEqual(
      [opening.hypothesis.keptTo, opening.history.items[0]?.why?.words, opening.hypothesis.fromSystem],
      [null, "All ask it.", null],
    );

    // Whether a project is hidden is asked at each reading, both ways.
    const stillOpen = await proposed(w, aiIn(TIPS), question);
    const hidden = [await told(forTips), await told(kept), await told(keptAside), await told(stillOpen)];
    tips.hidden = false;
    const all = (one: string) => [one, one, one];
    assert.deepEqual(
      [await told(forTips), await told(kept), await told(keptAside), await told(stillOpen)],
      [all("closed taken_up"), all("closed taken_up"), all("closed set_aside"), all("open")],
    );
    assert.equal(await forTeam("bo", stillOpen), "proposal_not_kept");
    tips.hidden = true;
    assert.deepEqual([await told(forTips), await told(kept), await told(keptAside), await told(stillOpen)], hidden);

    // A document it names is expunged, whoever could still take it up.
    const { document } = await bring(w, "The Board approved the lease.\n");
    const named = await proposed(w, AI, question, { about: [{ record: document }] });
    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "unlawful_to_hold" },
      reason: "It is unlawful.",
    });
    assert.deepEqual(await told(named), ["closed", "closed", "closed"]);
    assert.deepEqual(await read(w, "dee", named), { proposed: null, decided: [] });
    assert.deepEqual([await takeUp("bo", named, null), await setAside("bo", named)], outside);
  },

  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  // canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
  "one set aside stands apart, and may be taken up, as far as each may learn of the acts": async (state, env) => {
    const w = measured(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const tips = w.here.projects.get(TIPS);
    assert.ok(tips);
    tips.hidden = true;
    const setAside = (who: Who, id: string, reason: string) =>
      w.done(who, setHypothesisAside, { proposal: id as never, reason });
    const takeUp = (id: string, project: string | null) => ({ ...AS_PROPOSED, proposal: id as never, project });
    const first = await proposed(w, AI, question);
    w.clock.advance(1000);
    const second = await proposed(w, aiIn(TIPS), question);
    await setAside("dee", first, "Another payment.");
    await setAside("bo", second, "Not in June.");
    const told = async () => [await apart(w, "bo"), await apart(w, "dee")];
    const [ofFirst, ofSecond] = [
      [first, "dee", "Another payment."],
      [second, "bo", "Not in June."],
    ];
    const both = [
      [...ofFirst, undefined],
      [...ofSecond, undefined],
    ];
    assert.deepEqual(await told(), [both, [both[0]]]);
    assert.deepEqual(await openTo(w, "bo", question), []);
    assert.deepEqual([await apart(w, "bo", [TIPS]), await apart(w, "dee", [TIPS])], [[both[1]], []]);
    assert.deepEqual(await apart(w, "dee", [question]), [both[0]]);
    // Taken up for the hidden project, it stands set aside for everybody else, who may take it up too.
    await w.done("bo", takeUpHypothesis, takeUp(first, TIPS));
    assert.deepEqual(await told(), [[[...ofFirst, "bo"], both[1]], [both[0]]]);
    await w.done("dee", takeUpHypothesis, takeUp(first, null));
    assert.equal(await w.refused("dee", takeUpHypothesis, takeUp(first, null)), NAMED_NOTHING);
    assert.deepEqual((await told())[1], [[...ofFirst, "dee"]]);
    // Opened to the team, it isn't told that a hidden project had set it aside.
    await w.done("bo", takeUpHypothesisForTeam, { ...AS_PROPOSED, proposal: second, reason: said("All ask it.") });
    assert.deepEqual(await told(), [
      [
        [...ofFirst, "bo"],
        [...ofSecond, "bo"],
      ],
      [[...ofFirst, "dee"]],
    ]);
    assert.equal(await stands(w, "dee", second), "closed taken_up");
    assert.deepEqual(await apart(w, "dee", [TIPS]), []);
    // One whose document is gone is in neither, and isn't taken up.
    const { document } = await bring(w, "The Board approved the lease.\n");
    const third = await proposed(w, AI, question, { about: [{ record: document }] });
    await setAside("dee", third, "It says page 4.");
    assert.equal((await apart(w, "dee")).length, 2);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It is unlawful." });
    assert.deepEqual([(await apart(w, "dee")).length, await openTo(w, "dee", question)], [1, []]);
    assert.equal(await w.refused("dee", takeUpHypothesis, takeUp(third, null)), NAMED_NOTHING);
    const [decided] = (await read(w, "dee", third)).decided;
    assert.equal(decided?.did === "set_aside" ? decided.aside.reason : "taken up", null);
  },

  "the assistant's is held only where its AI was measured well enough, with how it was worked out": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const ask = (given: Partial<Proposal> = {}, who: Who = AI) =>
      w.ask(who, proposeHypothesis, { request: null, proposal: proposal(w, question, given) });
    const code = async (given: Partial<Proposal> = {}, who: Who = AI) => {
      const answer = await ask(given, who);
      return answer.ok ? "accepted" : answer.code;
    };
    assert.equal(await code(), "unmeasured");
    let share: string | null = null;
    assert.equal(registerFalseAlarms(understandingOf(w), () => share).ok, true);
    const again = registerFalseAlarms(understandingOf(w), () => "0");
    assert.equal(!again.ok && again.code, "false_alarms_registered");
    for (const one of [null, "0.21", "0.200000000000000000001", "unknown"]) {
      share = one;
      assert.equal(await code(), "unmeasured");
    }
    share = "0.2";
    assert.equal(await code({ project: TIPS }), "arguments_malformed");
    assert.equal(await code({ from: [] }), "arguments_malformed");
    const { document } = await bring(w, "The Board approved the lease.\n");
    const [lease, vote] = [row(w, "lease"), row(w, "vote")];
    const given = {
      about: [{ record: lease }, { record: lease }],
      from: [
        { matter: { record: vote }, contributes: "The vote came first." },
        { matter: { record: document }, contributes: "It names the clerk." },
      ],
    };
    const blank = await ask({
      ...given,
      from: [given.from[0] as never, { matter: { record: vote }, contributes: " " }],
    });
    assert.deepEqual(!blank.ok && [blank.code, blank.facts], [
      "text_malformed",
      [
        { name: "field", code: "contributes" },
        { name: "place", value: 3 },
      ],
    ]);
    const id = await proposed(w, AI, question, given);
    const { proposed: one } = await read(w, "dee", id);
    assert.deepEqual(
      [one?.machine, one?.falseAlarms, one?.proposal.how, one?.proposal.from, one?.proposal.about],
      [true, "0.2", "Two payments follow the vote.", given.from, [{ record: lease }]],
    );
    // A member's own needs no measuring, and is marked as nobody's machine work.
    share = null;
    const { proposed: members } = await read(w, "dee", await proposed(w, "bo", question));
    assert.deepEqual([members?.machine, members?.by, members?.falseAlarms], [false, "bo", null]);
  },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
  "one asked for joins nothing until a member takes it up, as proposed, edited or in their own words": async (
    state,
    env,
  ) => {
    const w = measured(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const { request } = await w.done("ann", askForHypotheses, { question });
    assert.deepEqual(
      w.requests.map((one) => [one.id, one.kind, one.subject]),
      [[request, HYPOTHESIS_WORK.name, question]],
    );
    const [from, to] = [row(w, "vote"), row(w, "lease")];
    const joining = { kind: "cause", joins: { from: { record: from }, to: { record: to } } } as const;
    const ids: string[] = [];
    for (let i = 0; i < 3; i += 1) {
      const sent = { request: request as never, proposal: proposal(w, question, joining) };
      ids.push((await w.done(AI, proposeHypothesis, sent)).proposal as string);
      w.clock.advance(1000);
    }
    await proposed(w, AI, question);
    assert.deepEqual(
      (await openTo(w, "ann", question, request)).map(({ id }) => id),
      ids,
    );
    const next = await w.done("ann", openHypothesisProposals, { question, request, after: ids[0] as string, limit: 1 });
    assert.deepEqual(
      next.map(({ id }) => id),
      [ids[1]],
    );
    const walked = async () => {
      const ask = { node: idOf(from), kinds: null, at: null, after: null, limit: 50, inquiry: question as never };
      const page = neighbours(everyDimension(w), await w.as("ann"), UNDERSTANDING_PACKAGE.name, ask);
      return page.ok ? page.value.items.length : page.code;
    };
    assert.equal(await walked(), 0);

    const person = await entity(w, "person", "Jo Barrow");
    const own = { kind: "other", statement: "Jo Barrow was paid.", joins: null, about: [{ record: person }] } as const;
    const take = (id: string | undefined, taken: ArgsOf<typeof takeUpHypothesis>["taken"], acknowledged = [person]) =>
      w.ask("ann", takeUpHypothesis, { proposal: id as never, taken, project: null, acknowledged });
    // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
    const unsaid = await take(ids[0], { uptake: "own_words", content: own }, []);
    assert.equal(!unsaid.ok && unsaid.code, "person_unacknowledged");
    const taken = [
      await take(ids[0], { uptake: "own_words", content: own }),
      await take(ids[1], { uptake: "edited", content: { ...own, ...joining, statement: "The vote led to it." } }),
    ];
    // The second of two that meet is refused by what the first left.
    const twice = await Promise.all([0, 1].map(() => take(ids[2], { uptake: "as_proposed" })));
    assert.deepEqual(twice.map((one) => (one.ok ? "accepted" : one.code)).sort(), ["accepted", NAMED_NOTHING]);
    taken.push(...twice.filter(({ ok }) => ok));
    assert.deepEqual(
      taken.map(
        (one) =>
          one.ok && [one.value.hypothesis.by, one.value.hypothesis.statement.words, one.value.hypothesis.fromSystem],
      ),
      [
        ["ann", "Jo Barrow was paid.", { proposal: ids[0], taken: "own_words" }],
        ["ann", "The vote led to it.", { proposal: ids[1], taken: "edited" }],
        ["ann", "The money went to the clerk.", { proposal: ids[2], taken: "as_proposed" }],
      ],
    );
    assert.equal(await walked(), 2);
    assert.equal((await openTo(w, "ann", question)).length, 1);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "one that names what a member may not see is to them as none at all": async (state, env) => {
    const w = measured(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const limited = row(w, "limited", [[MINE]]);
    const before = await openTo(w, "bo", question);
    const id = await proposed(w, AI, question, {
      from: [{ matter: { record: limited }, contributes: "It is there." }],
    });
    assert.deepEqual(await openTo(w, "bo", question), before);
    const missing = id.replace(/.{4}$/, (end) => (end === "0000" ? "1111" : "0000"));
    const both = async (ask: (proposal: string) => Promise<unknown>) =>
      assert.deepEqual(await ask(id), await ask(missing));
    await both((one) => w.ask("bo", readHypothesisProposal, { proposal: one }));
    await both((one) => w.ask("bo", setHypothesisAside, { proposal: one as never, reason: null }));
    await both((one) => w.ask("bo", takeUpHypothesis, { ...AS_PROPOSED, proposal: one as never, project: null }));
    await both((one) => w.ask("bo", openHypothesisProposals, { question, request: null, after: one, limit: 5 }));

    // What a member made of an open one may name what others may not see: that it was taken up is theirs to know, and as
    // what is not.
    const open = await proposed(w, AI, question);
    const content = { kind: "other", statement: "It went there.", joins: null, about: [{ record: limited }] } as const;
    const args = { proposal: open, project: null, acknowledged: [] };
    const { hypothesis } = await w.done("ann", takeUpHypothesis, { ...args, taken: { uptake: "edited", content } });
    const as = async (who: Who) =>
      (await read(w, who, open)).decided.map((one) => one.did === "taken_up" && one.hypothesis);
    assert.deepEqual([await as("ann"), await as("bo")], [[hypothesis.hypothesis], [null]]);
  },
});
