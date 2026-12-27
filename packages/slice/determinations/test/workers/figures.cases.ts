// How a figure reads and whether it moved since a member named it: of a money fact and of a calculation, to who sees
// what moved and to who doesn't.
import assert from "node:assert/strict";
import { expungeDocument, passageToldOf, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import { registerWentReader } from "@civicsmith/kernel-passages";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { sayWhetherSame, stateStanding, withdrawFact } from "@civicsmith/substrate-money";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { recordKnownThrough } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, withholdingOf } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import {
  consequencesOf,
  DETERMINATIONS_PACKAGE,
  determinationsOnFindings,
  determine,
  type FigureFrom,
  type FigurePin,
  figureNow,
} from "../../contract.ts";
import {
  adopts,
  day,
  determined,
  entity,
  event,
  finding,
  norm,
  paid,
  partOf,
  recorded,
  seenBy,
  stating,
  ZONE,
} from "./support.ts";
import { determinationsOf, world } from "./world.ts";

const now = async (w: World, from: FigureFrom, stood: FigurePin | null = null, who: Who = "ann") =>
  figureNow(determinationsOf(w), await w.as(who), TIPS, from, stood);

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "what went with a letter's old file is told beside a norm of an act with no exact day and beside a figure, and moves no case's check":
    async (state, env) => {
      const w = world(state, env);
      const acts = withholdingOf(w);
      value(registerSentLetters(acts, () => true));
      // What stands on a payment names its sides, so whoever is told of it is judged by the document removed too.
      value(registerWentReader(w.recordKernel, (ctx, letter, until) => passageToldOf(acts, ctx, letter, until)));
      const { document: source } = await bring(w, "The league's circular.");
      const { document: letter } = await bring(
        w,
        "To the league: your circular says that the rule stands, and is final.",
      );
      const cites = { document: letter, extent: paragraph(0) };
      const office = await entity(w, "office", "Port Ellery Board");
      const its = await norm(w, "LP 101");
      await adopts(w, its, office);
      // Neither bears on the act's day, so that nothing but the note comes of their going.
      const known = { through: "2024-12-31", source: cites, reason: "The circular says so." };
      await w.done("ann", recordKnownThrough, { norm: its.norm, ...known });
      const from = { date: "2027-01-01" };
      const by = await norm(w, "Resolution 8", undefined, office, null, "policy", [letter]);
      const more = { body: null, act: { norm: by.norm }, cites, from, detail: null, reason: "It was adopted again." };
      await w.done("ann", recordAdoption, { norm: its.norm, ...more } as never);
      const found = await finding(w);
      const findings = [{ from: "published", ...(await found.publish()), finding: found.question } as const];
      const act = await event(w, { value: "2024-06", precision: "edtf", zone: ZONE });
      const id = await determined(w, { event: act, office, findings, norms: [{ ...its, outcome: "noncompliant" }] });
      const fact = await paid(w, "$4,100", { payer: office, payee: office }, "preliminary");
      const said = { standing: "final", words: "is final", passage: cites } as const;
      await w.done("ann", stateStanding, { fact, standing: said } as never);
      await recorded(w, id, partOf(its, { extent: { state: "computed", from: { fact } } }));

      const mark = () => determinationsOnFindings(determinationsOf(w), TIPS, [found.question as never])[0]?.mark;
      const read = async () => {
        const { norms, standing } = await seenBy(w, id);
        const { parts } = await w.done("ann", consequencesOf, { determination: id });
        const [{ extent } = assert.fail("no part")] = parts;
        assert.ok(extent.state === "computed" && extent.from !== null && "fact" in extent.from);
        const [one] = norms;
        const answers = [one?.inForce?.answer, one?.binds?.answer, standing.is, extent.from.standing];
        return { answers, removed: [one?.inForce?.removed, one?.binds?.removed, extent.removed] };
      };
      const before = mark();
      assert.ok(before);
      assert.deepEqual(await read(), {
        answers: ["in_force", "binds", "live", "final"],
        removed: [undefined, [], []],
      });

      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document: source, ground, reason: "It may not be held." });
      const words = ["To the league: ", { of: source as never }];
      value(await removePassage(acts, await w.as("ann"), { document: letter as never, words }));
      const note = [{ went: "passage", document: letter, on: new Date(w.clock.now()).toISOString().slice(0, 10) }];
      const after = { answers: ["in_force", "binds", "live", "preliminary"], removed: [note, note, note] };
      assert.deepEqual(await read(), after);
      assert.equal(mark(), before);
      await w.settle();
      assert.deepEqual([await read(), mark()], [after, before]);
      // What the letter said of the figure's standing is in no pin.
      assert.deepEqual(w.keeps(DETERMINATIONS_PACKAGE, "final"), []);
    },

  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  // canon:rq3rct — Measuring conduct against a norm
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a figure says what stands behind it, and that it moved to whoever sees what did": async (state, env) => {
    const w = world(state, env);
    const sides = {
      payer: await entity(w, "office", "Port Board"),
      payee: await entity(w, "institution", "Harbour Works"),
    };
    const first = await paid(w, "$4,100", sides, "preliminary");
    const other = await paid(w, "$100", sides, "final");
    const { id } = await w.done("ann", createCalculation, {
      question: "How much more was paid at first?",
      terms: { counts: "dollars", population: null, definition: null, measuresOn: null },
      period: { value: "2026", precision: "edtf", zone: ZONE },
      kind: "difference",
      inputs: [
        { name: "a", ref: { moneyFacts: [first] } },
        { name: "b", ref: { moneyFacts: [other] } },
      ],
      recipe: null,
      threshold: null,
      methodNote: null,
      evidenceOf: [],
      focus: null,
    } as never);

    const named = value(await now(w, { fact: first }));
    const from = { fact: first, standing: "preliminary", why: null, otherStates: "none_said" };
    assert.deepEqual(named.figure.from, from);
    const sum = value(await now(w, { calculation: id }));
    const behind = sum.figure.from;
    assert.ok(behind !== null && "calculation" in behind);
    assert.deepEqual([behind.standings, behind.stale], [["final", "preliminary"], false]);
    assert.deepEqual([named.moved, sum.moved], [false, false]);
    for (const unheld of [{ fact: "MNY-nothing" }, { calculation: "CALC-nothing" }])
      assert.equal((await now(w, unheld)).ok, false);

    // What a calculation is out of has to be told for it to measure conduct.
    const its = await norm(w, "LP 101");
    const found = await finding(w);
    const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
    const did = { did: { calculation: id as string }, reading: "aligns", note: null } as const;
    const rows = [{ requires: await passage(w, its.document, 0), ...did }];
    const act = { event: await event(w, day("2024-06-03")), office: sides.payer, findings: [asked] };
    const states = await stating(w, { ...act, norms: [{ ...its, outcome: "compliant", rows }] });
    assert.equal(await w.refused("ann", determine, { project: TIPS, ...states }), "denominator_missing");

    // Another state of it, from a document that bo may not see, is told to ann alone.
    const later = await paid(w, "$4,250", sides, "final", DUES);
    await w.done("ann", sayWhetherSame, { facts: [first, later], same: true, reason: "Both name the March invoice." });
    const seen = async (who: Who) => {
      const { figure, moved } = value(await now(w, { fact: first }, named.pin, who));
      return [figure.from !== null && "otherStates" in figure.from ? figure.from.otherStates : null, moved];
    };
    assert.deepEqual(await seen("ann"), ["held", true]);
    assert.deepEqual(await seen("bo"), ["none_said", false]);
    // One who may not read the project's work is shown nothing of it.
    assert.deepEqual(await seen("dee"), [null, false]);

    const settled = value(await now(w, { fact: first })).pin;
    await w.done("ann", stateStanding, { fact: first, standing: { standing: "undetermined" } });
    const restated = value(await now(w, { fact: first }, settled, "bo"));
    assert.equal(restated.moved, true);

    await w.done("ann", withdrawFact, { fact: first, reason: "It was misread." });
    const gone = value(await now(w, { fact: first }, settled, "bo"));
    assert.deepEqual([gone.figure.value, gone.figure.grade, gone.moved], [null, null, true]);
    const anew = await now(w, { fact: first });
    assert.equal(anew.ok ? "accepted" : anew.code, "fact_withdrawn");
    const stale = value(await now(w, { calculation: id }, sum.pin));
    assert.equal(stale.moved, true);
    assert.equal(value(await now(w, { calculation: id }, stale.pin)).moved, false);
  },
});
