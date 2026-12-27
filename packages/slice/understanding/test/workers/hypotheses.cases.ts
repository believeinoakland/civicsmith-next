import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { findIn, neighbours } from "@civicsmith/kernel-dimension";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { newDraftId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, DAY, DUES, MINE, START, TIPS, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { passage } from "@civicsmith/world/slice-content";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  decideNoticed,
  holdHypothesis,
  hypotheses,
  readHypothesis,
  reviseHypothesis,
  sayBearing,
  takeUpHypothesisForTeam,
  UNDERSTANDING_PACKAGE,
  weighSideBySide,
  withdrawHypothesis,
} from "../../contract.ts";
import { held, idOf, row, rowsOf, said, stated, world } from "./world.ts";

const PAGE = { after: null, limit: 50 };
const listed = async (w: World, who: Parameters<World["done"]>[0], question: string) =>
  (await w.done(who, hypotheses, { question, withdrawn: true, ...PAGE })).items;
const read = (w: World, who: Parameters<World["done"]>[0], hypothesis: string) =>
  w.done(who, readHypothesis, { hypothesis, ...PAGE });
const found = async (w: World, who: Parameters<World["done"]>[0]) => {
  const ask = { types: null, terms: null, entities: null, documents: null, fields: [], on: null };
  const page = findIn(everyDimension(w), await w.as(who), UNDERSTANDING_PACKAGE.name, {
    ...ask,
    order: null,
    after: null,
    limit: 50,
  } as never);
  if (!page.ok) assert.fail(JSON.stringify(page));
  return page.value.items;
};
const walked = async (w: World, who: Parameters<World["done"]>[0], node: string, inquiry: string | null) => {
  const ask = { node: idOf(node), kinds: null, at: null, after: null, limit: 50, inquiry: inquiry as never };
  const page = neighbours(everyDimension(w), await w.as(who), UNDERSTANDING_PACKAGE.name, ask);
  if (!page.ok) assert.fail(JSON.stringify(page));
  return page.value.items;
};

export const Cases = casesObject({
  // canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
  // canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
  "a hypothesis is held, revised and withdrawn, each act appended, and nothing leads back": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const { document } = await bring(w, "The Board approved the lease.\n");
    const lease = row(w, "lease");
    const id = await held(w, question, { kind: "cause", joins: { from: { record: document }, to: { record: lease } } });

    const first = await read(w, "dee", id);
    assert.deepEqual(
      {
        is: first.hypothesis.is,
        by: first.hypothesis.by,
        state: first.hypothesis.state,
        keptTo: first.hypothesis.keptTo,
      },
      { is: "hypothesis", by: "ann", state: "held", keptTo: null },
    );
    assert.equal("grade" in first.hypothesis, false);
    const was = first.hypothesis.statement.act;
    const revision = {
      ...stated({ statement: said("The clerk was paid.") }),
      hypothesis: id,
      reason: said("New ledger."),
    };
    assert.equal(await w.refused("bo", reviseHypothesis, { ...revision, was }), "not_the_holder");
    // canon:343836 — A write over a stale base is never silently applied
    const twice = await Promise.all([0, 1].map(() => w.ask("ann", reviseHypothesis, { ...revision, was })));
    assert.deepEqual(twice.map((one) => (one.ok ? "accepted" : one.code)).sort(), ["accepted", "moved"]);
    const { hypothesis } = await read(w, "ann", id);
    assert.deepEqual(
      [hypothesis.kind, hypothesis.statement.words, hypothesis.joins],
      ["other", "The clerk was paid.", null],
    );
    assert.equal(await w.refused("bo", withdrawHypothesis, { hypothesis: id, reason: said("No.") }), "not_the_holder");
    w.here.members.set("ann", { administers: false, contributes: true, active: false, cover: null });
    await w.done("bo", withdrawHypothesis, { hypothesis: id, reason: said("The ledger was another port's.") });
    assert.equal(
      await w.refused("bo", withdrawHypothesis, { hypothesis: id, reason: said("Again.") }),
      "hypothesis_withdrawn",
    );
    const after = await read(w, "dee", id);
    assert.equal(after.hypothesis.state, "withdrawn");
    assert.deepEqual(
      after.history.items.map(({ by, did, said, why }) => [did, by, why?.words ?? null, said?.statement.words ?? null]),
      [
        ["withdrawn", "bo", "The ledger was another port's.", null],
        ["revised", "ann", "New ledger.", "The clerk was paid."],
        ["held", "ann", null, "The money went to somebody at the port."],
      ],
    );
    assert.deepEqual((await w.done("dee", hypotheses, { question, withdrawn: false, ...PAGE })).items, []);
  },

  "what is stated amiss is refused, saying where": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const lease = row(w, "lease");
    const own = await held(w, question);
    const { document } = await bring(w, "The Board approved the lease.\n");
    const given = { question, project: null, fromFinding: null };
    const ask = async (more: Parameters<typeof stated>[0]) => {
      const answer = await w.ask("ann", holdHypothesis, { ...stated(more), ...given, ...more });
      return answer.ok ? "accepted" : { code: answer.code, facts: answer.facts };
    };
    const joins = { from: { record: lease }, to: { record: lease } };
    assert.deepEqual(await ask({ kind: "identity" }), { code: "ends_missing", facts: undefined });
    assert.deepEqual(await ask({ kind: "identity", joins }), { code: "ends_missing", facts: undefined });
    const place = (value: number) => ({ name: "place", value });
    // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
    assert.deepEqual(await ask({ joins: { ...joins, to: { record: own } }, about: [{ record: "ROW-2026-none" }] }), {
      code: "matter_unknown",
      facts: [place(1), place(2)],
    });
    assert.deepEqual(await ask({ about: [{ record: document }, { piece: { document, address: "none" } }] }), {
      code: "matter_unknown",
      facts: [place(1)],
    });
    assert.deepEqual(await ask({ statement: said("x".repeat(4001)) }), {
      code: "text_malformed",
      facts: [
        { name: "field", code: "statement" },
        { name: "size", value: 4001 },
        { name: "bound", value: 4000 },
      ],
    });
    // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
    const person = await entity(w, "person", "Jo Barrow");
    const named = { about: [{ record: person }], statement: said("Jo Barrow was paid.") };
    assert.equal(await w.refused("ann", holdHypothesis, { ...stated(named), ...given }), "person_unacknowledged");
    await held(w, question, { ...named, acknowledged: [person] });
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "one whose earlier form named what a member may not see is to them as none at all, in every read and refusal": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const { document } = await bring(w, "The Board approved the lease.\n", { limitedTo: [MINE] });
    const lease = row(w, "lease");
    const id = await held(w, question, { kind: "flow", joins: { from: { record: document }, to: { record: lease } } });
    const was = (await read(w, "ann", id)).hypothesis.statement.act;
    await w.done("ann", reviseHypothesis, { ...stated(), hypothesis: id, was, reason: said("Too narrow.") });

    const missing = id.replace(/.{4}$/, "zzzz");
    const both = async (ask: (hypothesis: string) => Promise<unknown>) => {
      assert.deepEqual(await ask(id), await ask(missing));
    };
    await both((hypothesis) => w.ask("bo", readHypothesis, { hypothesis, ...PAGE }));
    await both((hypothesis) => w.ask("bo", withdrawHypothesis, { hypothesis, reason: said("No.") }));
    await both((hypothesis) =>
      w.ask("bo", sayBearing, { hypothesis, weighed: { record: lease }, bears: "for", why: null }),
    );
    await both((hypothesis) => w.ask("bo", weighSideBySide, { question, hypotheses: [hypothesis], ...PAGE }));
    const bo = await w.as("bo");
    await both(async (hypothesis) => heldAndVisible(w.reader, bo, idOf(hypothesis)));
    assert.deepEqual([await listed(w, "bo", question), await found(w, "bo")], [[], []]);
    assert.deepEqual([(await listed(w, "ann", question)).length, (await found(w, "ann")).length], [1, 1]);

    // Once the document is gone, whoever could see it as it went still sees the hypothesis, and nobody its words.
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
    const left = await read(w, "ann", id);
    assert.equal(left.hypothesis.statement.words, null);
    assert.deepEqual(
      left.history.items.map(({ said, why }) => [why?.words, said?.statement.words]),
      [
        [null, null],
        [undefined, null],
      ],
    );
    await both((hypothesis) => w.ask("bo", readHypothesis, { hypothesis, ...PAGE }));
    // canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
    const next = { ...stated({ statement: said("Somebody else was paid.") }), hypothesis: id, reason: said("Anew.") };
    w.clock.advance(1000);
    await w.done("ann", reviseHypothesis, { ...next, was: null });
    assert.equal((await read(w, "ann", id)).hypothesis.statement.words, "Somebody else was paid.");
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "what names a purged thing is withheld from every member, whoever held it": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const { document } = await bring(w, "The Board approved the lease.\n");
    const id = await held(w, question, { about: [{ record: document }] });
    await w.purge(document);
    assert.equal(await w.refused("ann", readHypothesis, { hypothesis: id, ...PAGE }), "hypothesis_unknown");
    assert.deepEqual(await listed(w, "ann", question), []);
  },

  "a hypothesis on a row removed since is seen by whoever could see the row, and by nobody else": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const names = [
      ["open", null],
      ["tips", [[TIPS]]],
      ["both", [[TIPS, DUES]]],
      ["either", [[TIPS], [DUES]]],
    ] as const;
    const ids: string[] = [];
    const rows = names.map(([name, limited]) => row(w, name, limited));
    for (const record of rows) ids.push(await held(w, question, { about: [{ record }] }));
    const seenBy = async (who: string) => {
      const items = await listed(w, who, question);
      return names.flatMap(([name], i) => (items.some(({ hypothesis }) => hypothesis === ids[i]) ? [name] : []));
    };
    const before = [await seenBy("ann"), await seenBy("bo"), await seenBy("cy"), await seenBy("dee")];
    assert.deepEqual(before, [
      ["open", "tips", "both", "either"],
      ["open", "tips", "either"],
      ["open", "either"],
      ["open"],
    ]);
    for (const id of rows) rowsOf(w).delete(id);
    assert.deepEqual([await seenBy("ann"), await seenBy("bo"), await seenBy("cy"), await seenBy("dee")], before);
    await w.done("ann", withdrawHypothesis, { hypothesis: ids[2] as string, reason: said("It is gone.") });
  },

  // canon:wtjztg — The evidence stays shared, with named exceptions
  // canon:m3nb22 — A count is a disclosure
  "one held in a hidden project shows only there, and to everybody once the project isn't hidden": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    assert.equal(
      await w.refused("bo", holdHypothesis, { ...stated(), question, project: MINE, fromFinding: null }),
      "project_absent",
    );
    assert.equal(
      await w.refused("cy", holdHypothesis, { ...stated(), question, project: TIPS, fromFinding: null }),
      "not_a_participant",
    );
    const outside = await listed(w, "bo", question);
    const id = await held(w, question, { project: MINE });
    assert.deepEqual(await listed(w, "bo", question), outside);
    assert.equal((await read(w, "ann", id)).hypothesis.keptTo, MINE);
    const project = w.here.projects.get(MINE);
    if (project === undefined) assert.fail("the hidden project is not there");
    project.hidden = false;
    assert.equal((await read(w, "bo", id)).hypothesis.keptTo, null);
    project.hidden = true;
    assert.deepEqual(await listed(w, "bo", question), outside);
  },

  // canon:3ms3r3 — While open, a hunch links the evidence it joins
  // canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
  "it joins two things for a walk made in its question alone, ungraded, until it is withdrawn": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const other = await opened(w, "Who signed the lease?");
    const { document } = await bring(w, "The Board approved the lease.\n");
    const piece = await passage(w, document, 0);
    const lease = row(w, "lease", [[TIPS]]);
    const id = await held(w, question, { kind: "flow", joins: { from: { piece } as never, to: { record: lease } } });
    const [hop, ...more] = await walked(w, "bo", document, question);
    assert.deepEqual(more, []);
    assert.deepEqual(
      [hop?.from, hop?.to, hop?.grounds.grade, hop?.inquiry, hop?.undeterminedAt],
      [document, lease, null, question, false],
    );
    assert.equal((await walked(w, "bo", lease, question)).length, 1);
    assert.deepEqual(await walked(w, "bo", document, other), []);
    assert.deepEqual(await walked(w, "bo", document, null), []);
    assert.deepEqual(await walked(w, "cy", document, question), []);
    await w.done("ann", withdrawHypothesis, { hypothesis: id, reason: said("No.") });
    assert.deepEqual(await walked(w, "bo", document, question), []);
  },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
  "a search finds it by its fields and says that it is a hypothesis": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const lease = row(w, "lease");
    const id = await held(w, question);
    w.clock.advance(3 * DAY);
    await held(
      w,
      question,
      { kind: "cause", joins: { from: { record: lease }, to: { record: row(w, "vote") } } },
      "bo",
    );
    const ask = async (field: string, is: object) => {
      const conditions = {
        types: null,
        terms: null,
        entities: null,
        documents: null,
        fields: [{ field, ...is }],
        on: null,
      };
      const answer = findIn(everyDimension(w), await w.as(aiIn(TIPS)), UNDERSTANDING_PACKAGE.name, {
        ...conditions,
        order: null,
        after: null,
        limit: 50,
      } as never);
      if (!answer.ok) assert.fail(JSON.stringify(answer));
      return answer.value.items;
    };
    const [one, ...more] = await ask("held_by", { is: "=", value: "ann" });
    assert.deepEqual([one?.record, more.length], [id, 0]);
    assert.deepEqual(one?.shown.find(({ part }) => part === "is")?.value, "hypothesis");
    assert.equal(one?.grounds.grade, null);
    assert.equal((await ask("kind", { is: "=", value: "cause" })).length, 1);
    assert.deepEqual(
      await ask("held", { is: "<", value: at(START + DAY).slice(0, 10) }).then((all) => all.map((x) => x.record)),
      [id],
    );
  },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "a reason that carries the mark of a machine's draft is refused, by every act that takes one": async (state, env) => {
    const w = world(state, env);
    const [hypothesis, finding] = ["none", "none"];
    const taken = {
      proposal: `proposal-${"0".repeat(32)}` as never,
      taken: { uptake: "as_proposed" as const },
      acknowledged: [],
    };
    const answers = (drafted: unknown) => {
      const why = { words: "It was drafted.", drafted } as never;
      return Promise.all([
        w.refused("ann", reviseHypothesis, { ...stated({}), hypothesis, reason: why, was: null }),
        w.refused("ann", withdrawHypothesis, { hypothesis, reason: why }),
        w.refused("ann", sayBearing, { hypothesis, weighed: { leg: "none" }, bears: "for", why }),
        w.refused("ann", takeUpHypothesisForTeam, { ...taken, reason: why }),
        w.refused("ann", decideNoticed, { finding, project: null, decide: "set_aside", reason: why }),
      ]);
    };
    assert.ok((await answers(null)).every((code) => code !== "arguments_malformed"));
    const marked = await answers({ draft: newDraftId(w.randomness), edited: true });
    assert.ok(marked.every((code) => code === "arguments_malformed"));
  },
});
