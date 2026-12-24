// What leaves: words expunged by a member's act, what an expunged document and a purge leave, and what limiting a
// document waits for.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type ArgsOf, type CallerName, DAY, MINE, PAGE, say, TIPS, value, type World, world } from "./support.ts";

type Expunging = ArgsOf<typeof C.expungeWords>;
const expunging = (given: Partial<Expunging>): Expunging => ({
  acts: [],
  proposals: [],
  ground: { ground: "unlawful_to_hold" },
  reason: "It names a child.",
  ...given,
});
const SECRET = "The child of the tenant told us.";
const aspired = async (w: World, scope: ArgsOf<typeof C.declareAspiration>["scope"], who: CallerName = "ann") =>
  (
    await w.done(who, C.declareAspiration, {
      scope,
      statement: say("Money goes where it was said to go."),
      entities: [],
      progressions: [],
      acknowledged: [],
    })
  ).aspiration.aspiration;
const proposing = (
  question: string,
  given: Partial<C.HypothesisProposal> = {},
): ArgsOf<typeof C.proposeHypothesis> => ({
  request: null,
  proposal: {
    ...{
      question,
      project: null,
      kind: "other",
      statement: SECRET,
      joins: null,
      about: [],
      how: "I heard it.",
      from: [],
    },
    ...given,
  },
});
const TAKING = { taken: { uptake: "as_proposed" }, acknowledged: [], project: null } as const;

export const Cases = casesObject({
  "a registration refused is told with the package that refused it and its code": async (state, env) => {
    let answered: unknown = null;
    const first = (start: C.UnderstandingStart): void => {
      const read = async () => ({ ok: true, value: { items: [], next: null } }) as const;
      value(registerItemProducer(start.items, { name: "understanding", raises: [C.UNDERSTANDING_ITEMS[0]], read }));
      answered = C.startUnderstanding(start);
    };
    // The world's own start is refused too, by the first registration that stands.
    await assert.rejects(world(state, env, { first }));
    const refusal = { ok: false, code: "registration_refused" };
    assert.deepEqual(answered, { ...refusal, package: "kernel/notice", packageCode: "item_producer_taken" });
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "words expunged go wherever they show, and what was done, by whom and when stays": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open("Who told of the lease?");
    const { proposal } = await w.done("bo", C.proposeHypothesis, proposing(question));
    const { hypothesis } = await w.done("ann", C.takeUpHypothesis, { ...TAKING, proposal: proposal as never });
    const { act } = hypothesis.statement;
    const revised = {
      kind: "other",
      ...{ statement: say("Somebody told us."), joins: null, about: [], acknowledged: [] },
      ...{ hypothesis: hypothesis.hypothesis, reason: say(SECRET), was: act },
    } as const;
    await w.done("ann", C.reviseHypothesis, revised);
    assert.deepEqual(await w.ask("bo", C.expungeWords, expunging({ acts: [act, "none"] })), {
      ok: false,
      code: "nothing_there",
      items: ["none"],
    });
    const bad = expunging({
      acts: [act],
      ground: { ground: "lawful_demand", demandKind: "nobody", demand: "1" } as never,
    });
    assert.equal(await w.refused("bo", C.expungeWords, bad), "demand_kind_unlisted");
    assert.equal(await w.refused("bo", C.expungeWords, expunging({ acts: [act], reason: " " })), "text_malformed");
    await w.done("bo", C.expungeWords, expunging({ acts: [act] }));
    assert.deepEqual([w.keeps(SECRET), w.keeps("It names a child")], [[], []]);
    const { history } = await w.done("ann", C.readHypothesis, { hypothesis: hypothesis.hypothesis, ...PAGE });
    assert.deepEqual(
      history.items.map((one) => [one.did, one.by, one.why, one.said?.statement.words]),
      [
        ["revised", "ann", { act: history.items[0]?.why?.act, words: null, drafted: null }, "Somebody told us."],
        ["held", "ann", null, null],
      ],
    );
    const read = await w.done("ann", C.readHypothesisProposal, { proposal: String(proposal) });
    assert.deepEqual([read.proposed, read.decided.length], [null, 1]);
    assert.equal(await w.refused("bo", C.expungeWords, expunging({ acts: [act] })), "nothing_there");
  },

  "an open proposal whose words are expunged closes, and nobody takes it up": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open("Who told of the lease?");
    const { proposal } = await w.done("bo", C.proposeHypothesis, proposing(question));
    await w.done("bo", C.expungeWords, expunging({ proposals: [String(proposal)] }));
    const open = await w.done("ann", C.openHypothesisProposals, { question, request: null, after: null, limit: 9 });
    const taking = { ...TAKING, proposal: proposal as never };
    assert.deepEqual([open, await w.refused("ann", C.takeUpHypothesis, taking)], [[], "proposal_unknown"]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a litigation hold the confidential ground waits, and any other goes on and is told to the package that keeps the holds":
    async (state, env) => {
      const w = await world(state, env);
      const { statement } = await w.held(await w.open("Who told of the lease?"));
      const acts = [statement.act];
      w.here.hold = true;
      const confidential = expunging({ acts, ground: { ground: "confidential" } });
      assert.equal(await w.refused("ann", C.expungeWords, confidential), "hold_in_place");
      w.here.hold = null;
      assert.equal(await w.refused("ann", C.expungeWords, confidential), "hold_unknown");
      w.here.hold = true;
      await w.done("ann", C.expungeWords, expunging({ acts }));
      const { expunged, next } = C.understandingExpungedUnderHold(w.understanding, null, 10);
      assert.deepEqual(
        expunged.map(({ ground, by, hold }) => [ground, by, hold]),
        [["unlawful_to_hold", "ann", "in_place"]],
      );
      assert.deepEqual(C.understandingExpungedUnderHold(w.understanding, next, 10).expunged, []);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document expunged takes with it, at once for every reader and then for good, the words of all that names it":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read("A letter that gives a name.\n");
      const question = await w.open("Who told of the lease?");
      const leg = await w.cited(question, { document, place: null });
      const { hypothesis } = await w.held(question, {
        about: [{ record: document }],
        statement: say("The letter says who."),
      });
      const other = await w.held(question);
      const bearing = {
        hypothesis: other.hypothesis,
        weighed: { leg },
        bears: "for",
        why: say("The letter names him."),
      } as const;
      await w.done("ann", C.sayBearing, bearing);
      await w.done("bo", C.proposeHypothesis, proposing(question, { about: [{ record: document }] }));
      const found = {
        check: "names",
        version: 1,
        project: null,
        more: false,
        derivation: "A name.",
        denominator: null,
      } as const;
      const instance = { subject: document, rests: [document], at: null };
      const reader: C.NoticedReader = {
        findings: async (_ctx, { project }) => ({
          items:
            project === null ? [{ ...found, instances: [instance], falseAlarms: null, grade: null, level: null }] : [],
          next: null,
        }),
        instances: async () => null,
      };
      C.registerNoticedSource(w.understanding, "names", reader);
      const [noticed] = (await w.done("ann", C.noticedFindings, { project: null, states: null, ...PAGE })).items;
      await w.done("ann", C.decideNoticed, {
        finding: String(noticed?.finding),
        project: null,
        decide: "set_aside",
        reason: say("The letter is the clerk's."),
      });
      await w.quarantine("A letter that gives a name.\n");
      const causes = (await w.looked(question)).causes.map(({ cause }) => cause);
      await w.done("ann", C.recordReevaluation, { question, causes, note: say("The letter still names him.") });

      w.here.hold = true;
      await w.expunge(document);
      const seen = async () => {
        const held = await w.done("ann", C.hypotheses, { question, withdrawn: true, ...PAGE });
        const { items } = await w.done("ann", C.weighSideBySide, { question, hypotheses: [other.hypothesis], ...PAGE });
        const [decided] = (await w.done("ann", C.noticedDecisions, { project: null, finding: null, ...PAGE })).items;
        return [held.items.map((one) => one.hypothesis), items.flatMap((one) => one.bearings), decided?.said];
      };
      const without = [[other.hypothesis], [], null];
      assert.deepEqual(await seen(), without, "nobody is answered any of it from the moment it is gone");
      await w.settle();
      const words = [
        "The letter says who",
        "The letter names him",
        SECRET,
        "The letter is the clerk",
        "The letter still names",
      ];
      assert.deepEqual(
        words.map((one) => w.keeps(one)),
        [[], [], [], [], []],
      );
      assert.deepEqual(await seen(), without);
      assert.equal(C.hypothesisOf(w.understanding, await w.as("ann"), hypothesis).ok, false);
      assert.equal(C.understandingExpungedUnderHold(w.understanding, null, 10).expunged.length, 1);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a confidential document left waits for the release of a hold placed since": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("A letter that gives a name.\n");
    const about = [{ record: document }];
    await w.held(await w.open("Who told of the lease?"), { about, statement: say("The letter says who.") });
    await w.expunge(document, "confidential");
    w.here.hold = true;
    await w.settle();
    assert.deepEqual(w.keeps("The letter says who"), ["words"]);
    w.here.hold = false;
    await w.pass(2 * DAY);
    assert.deepEqual(w.keeps("The letter says who"), []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a document expunged takes no decision that rests on another, which waits under a hold": async (state, env) => {
    const w = await world(state, env);
    const [kept, other] = [await w.read("A letter that gives a name.\n"), await w.read("A second letter.\n")];
    const found = (check: string, document: string) => ({
      ...{ check, version: 1, project: null, more: false, derivation: "A name.", denominator: null },
      ...{ instances: [{ subject: null, rests: [document as Id<string>], at: null }], falseAlarms: null },
      ...{ grade: null, level: null },
    });
    const items = [found("first", kept), found("second", other)];
    C.registerNoticedSource(w.understanding, "names", {
      findings: async (_ctx, { project }) => ({ items: project === null ? items : [], next: null }),
      instances: async () => null,
    });
    const noticed = (await w.done("ann", C.noticedFindings, { project: null, states: null, ...PAGE })).items;
    for (const { finding, check } of noticed) {
      const reason = say(`We know of the ${check}.`);
      await w.done("ann", C.decideNoticed, { finding, project: null, decide: "set_aside", reason });
    }
    await w.expunge(kept, "confidential");
    w.here.hold = true;
    await w.settle();
    await w.expunge(other);
    await w.settle();
    assert.deepEqual([w.keeps("know of the first"), w.keeps("know of the second")], [["words"], []]);
    w.here.hold = false;
    await w.pass(2 * DAY);
    assert.deepEqual(w.keeps("know of the first"), []);
  },

  // canon:a19qth — Purge clears declared tables only, and names the store it clears
  "a question purged takes what is held on it, and a project what was decided, declared and held in it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.open("Who told of the lease?");
    await w.held(question, { project: MINE, statement: say("It was the clerk.") });
    await w.held(question, { statement: say("It was the tenant.") });
    const aspiration = await aspired(w, { of: "project", project: MINE });
    await w.done("ann", C.recordDeadEnd, { aspiration, project: null, note: say("The clerk is away.") });
    w.here.owners.delete(MINE);
    await w.cleared({ form: "bundle", bundle: MINE } as never);
    const words = ["It was the clerk", "Money goes where", "The clerk is away", MINE];
    assert.deepEqual(
      words.map((one) => w.keeps(one)),
      [[], [], [], []],
    );
    assert.deepEqual(w.keeps("It was the tenant"), ["words"]);
    await w.cleared({ form: "bundle", bundle: question } as never);
    assert.deepEqual([w.keeps("It was the tenant"), w.keeps(question)], [[], []]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a hypothesis somebody outside may see keeps its document from being limited, and one kept to the project does not":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read("A letter that gives a name.\n");
      const question = await w.open("Who told of the lease?");
      const about = [{ record: document }];
      const rests = () =>
        C.restingReader(w.understanding)(
          [document as Id<string>],
          [MINE] as readonly Id<string>[],
          [TIPS, MINE] as never,
        );
      await w.held(question, { about, project: MINE });
      assert.deepEqual(rests(), []);
      const { hypothesis } = await w.held(question, { about });
      assert.deepEqual(rests(), [hypothesis]);
      await w.done("ann", C.withdrawHypothesis, { hypothesis, reason: say("It was not so.") });
      assert.deepEqual(rests(), []);
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back without what never leaves works its own tables out again, and what was closed stays closed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("A letter that gives a name.\n");
    const question = await w.open("Who told of the lease?");
    await w.cited(question, { document, place: null });
    await w.version(question, "first", "The clerk told us.");
    await w.concluded(question);
    await w.quarantine("A letter that gives a name.\n");
    const [cause] = (await w.looked(question)).causes;
    await w.close(question, [String(cause?.cause)]);
    const { tables } = C.UNDERSTANDING_PACKAGE;
    const { sql } = state.storage;
    const named = sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'").toArray();
    for (const { name, exportClass, derivedFrom } of tables) {
      if (exportClass !== "never" && derivedFrom.length === 0) continue;
      const held = named.map((one) => String(one.name)).filter((one) => one.endsWith(`slice_understanding__${name}`));
      assert.equal(held.length, 1, `${name}: ${held}`);
      sql.exec(`DELETE FROM "${held[0]}"`);
    }
    await w.settle();
    assert.deepEqual([await w.causes(question), (await w.looked(question)).closed.length], [[], 1]);
    const reached = await w.done("ann", C.reevaluations, { project: null, ...PAGE });
    assert.deepEqual(reached.items, []);
  },
});
