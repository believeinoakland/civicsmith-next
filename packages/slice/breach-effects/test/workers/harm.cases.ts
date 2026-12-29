// What a breach did: what a member may state of it, how each part reads and to whom, whether all of it was put right,
// and where it is read once another determination takes its determination's place.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { type EvidenceAsked, readDetermination } from "@civicsmith/slice-determinations";
import { reopenQuestion } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { reportWrongResolution, testify } from "@civicsmith/substrate-entities";
import { withdrawFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { judged, ruleOf } from "@civicsmith/world-determinations/cases";
import { concludedFor } from "@civicsmith/world-stances/cases";
import {
  breachEnded,
  type ConsequenceAsked,
  consequencesOf,
  recordConsequence,
  reviseConsequence,
  stateAddressed,
} from "../../contract.ts";
import { begun, entity, finding, looked, paid, partOf, recorded, revised, says, seenBy } from "./support.ts";
import { breachEffectsOf, world } from "./world.ts";

/** A breach a member determined, with what its harm is stated of. */
async function broken(w: World) {
  const all = await begun(w);
  const id = await judged(w, all.of, "noncompliant");
  return { ...all, id };
}
const harm = async (w: World, determination: string, who: Who = "ann") =>
  w.done(who, consequencesOf, { determination });
const ended = async (w: World, id: string, who: Who = "ann") => {
  const read = breachEnded(breachEffectsOf(w), await w.as(who), id as never, (await seenBy(w, id)).norms);
  if (read === null) return null;
  const { restored, addressed, addressedSeen } = read;
  assert.equal(addressedSeen, addressed);
  return { restored, addressed };
};
const stated = async (w: World, consequence: string, addressed: boolean, shownBy: readonly EvidenceAsked[] = []) =>
  (await w.done("bo", stateAddressed, { consequence, addressed, how: null, why: says("So we were told."), shownBy }))
    .consequence;

const assessed = (least: string, most = least): Pick<ConsequenceAsked, "extent"> => ({
  extent: { state: "assessed", least, most, how: says("Reckoned."), restsOn: [] },
});
const zero = assessed("0");
const unknown: Pick<ConsequenceAsked, "extent"> = {
  extent: { state: "undetermined", why: says("The ledger is lost.") },
};

export const Cases = casesObject({
  // canon:34yx72 — A consequence states who or what was affected, the measure and the period
  // canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
  // canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
  "a part states whom it reached, how much and when, and one that states anything else is refused": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { id, its, office, of, found } = await broken(w);
    const by = [{ question: found.question }];
    const part = await recorded(w, id, {
      ...partOf(its, { affected: { is: "service", says: says(" The ferry. "), entity: office } }),
      measure: { in: "services", each: says("crossings") },
      extent: { state: "assessed", least: "007", most: "9", how: says("Counted."), restsOn: by },
    });
    assert.deepEqual(
      [part.affected.is === "service" && [part.affected.says.words, part.affected.entity], part.norm, part.withheld],
      [["The ferry.", office], its.norm, false],
    );
    assert.ok(part.extent.state === "assessed" && "each" in part.measure);
    assert.deepEqual(
      [part.extent.least, part.extent.most, part.extent.restsOn, part.measure.each.words],
      ["7", "9", by, "crossings"],
    );
    assert.deepEqual([part.follows, part.addressed, part.stirred], [{ is: "unproven", question: null }, [], []]);

    const person = await entity(w, "person", "Ada Quill");
    const sides = { payer: office, payee: await entity(w, "institution", "Harbour Works") };
    const fact = await paid(w, "$4,100", sides, "final");
    const lost = await paid(w, "$10", sides, "final");
    await w.done("ann", withdrawFact, { fact: lost, reason: "It was misread." });
    const time = { in: "time", unit: "days" } as const;
    const computed = (from: { fact: string } | { calculation: string }) =>
      ({ extent: { state: "computed", from } }) as const;
    const unheld = { document: found.document, address: "nothing" };
    const bodies = { is: "body", entity: person } as const;
    const refused: readonly (readonly [string, Partial<ConsequenceAsked>])[] = [
      ["not_a_breach", { norm: "STD-nothing" }],
      ["not_a_breach", { portion: "3 (b)" }],
      ["entity_unknown", { affected: { is: "body", entity: "ENT-nothing" } }],
      ["person_not_named", { affected: bodies }],
      ["person_not_named", { affected: { is: "person", entity: office, namedIn: unheld } }],
      ["content_unknown", { affected: { is: "person", entity: person, namedIn: unheld } }],
      ["text_malformed", { affected: { is: "fund", says: says("x".repeat(501)), entity: null } }],
      ["amount_malformed", { measure: { in: "money", currency: "dollars" } }],
      ["amount_malformed", assessed("some")],
      ["amount_malformed", assessed("2", "1")],
      ["fact_unknown", computed({ fact: "MNY-nothing" })],
      ["fact_withdrawn", computed({ fact: lost })],
      ["calculation_unknown", computed({ calculation: "CALC-nothing" })],
      ["unit_differs", { ...computed({ fact }), measure: time }],
      ["unit_differs", { ...computed({ fact }), measure: { in: "money", currency: "EUR" } }],
      ["day_malformed", { period: { from: "2026-02-30", to: null } }],
      ["day_malformed", { period: { from: "2026-06-02", to: "2026-06-01" } }],
      ["day_malformed", { period: { from: null, to: "2199-01-01" } }],
      ["question_unknown", { followsBy: { question: "INQ-nothing", answer: null } }],
      ["too_many", { extent: { ...assessed("1").extent, restsOn: Array.from({ length: 51 }, () => by[0]) } as never }],
    ];
    const got: string[] = [];
    for (const [, given] of refused)
      got.push(await w.refused("ann", recordConsequence, { determination: id, states: partOf(its, given) }));
    assert.deepEqual(
      got,
      refused.map(([code]) => code),
    );
    const states = partOf(its);
    assert.equal(await w.refused("dee", recordConsequence, { determination: id, states }), "determination_unknown");
    const kept = await judged(w, of, "compliant");
    assert.equal(await w.refused("ann", recordConsequence, { determination: kept, states }), "not_a_breach");
  },

  // canon:5f7ksw — A consequence is computed from the record where it holds the figures, and otherwise assessed by a member
  // canon:swmen6 — A total is a calculation, never entered again as a money fact; a read answers facts, never a total
  // canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
  "assessed parts of one measure and one period are added up, and no other part is": async (state, env) => {
    const w = world(state, env);
    const { id, its, office } = await broken(w);
    const sides = { payer: office, payee: await entity(w, "institution", "Harbour Works") };
    const fact = await paid(w, "$4,100", sides, "final");
    const first = await recorded(w, id, partOf(its));
    const second = await recorded(w, id, partOf(its, assessed("0.75")));
    const year = { period: { from: "2025-01-01", to: "2025-12-31" } };
    const longer = await recorded(w, id, partOf(its, { ...year, ...assessed("5") }));
    await recorded(w, id, partOf(its, { period: { from: "2026-06-01", to: null } }));
    await recorded(w, id, partOf(its, unknown));
    const sum = await recorded(w, id, partOf(its, { extent: { state: "computed", from: { fact } } }));
    const replaced = await recorded(w, id, partOf(its));
    await revised(w, replaced.consequence, partOf(its, { measure: { in: "people" }, ...assessed("3") }));
    const read = await harm(w, id);
    assert.deepEqual(
      read.totals.map(({ least, most, parts, period }) => [least, most, parts, period.to]),
      [
        ["1000.75", "2501.25", [first.consequence, second.consequence], "2026-06-30"],
        ["5", "5", [longer.consequence], "2025-12-31"],
        ["3", "3", [read.parts.at(-1)?.consequence], "2026-06-30"],
      ],
    );
    assert.deepEqual([read.parts.length, read.undetermined, read.unproven], [8, 1, 7]);

    // A figure withdrawn has no amount any more, and says that it moved until a member looks.
    assert.ok(sum.extent.state === "computed" && sum.extent.from !== null && "fact" in sum.extent.from);
    assert.deepEqual([sum.extent.from.standing, sum.stirred], ["final", []]);
    await w.done("ann", withdrawFact, { fact, reason: "It was misread." });
    const now = async () => (await harm(w, id)).parts.find((one) => one.consequence === sum.consequence);
    const gone = await now();
    assert.deepEqual([gone?.extent.state === "computed" && gone.extent.value, gone?.stirred], [null, ["figure_moved"]]);
    assert.ok((await seenBy(w, id)).stirred.includes("figure_moved"));
    assert.ok((await looked(w, id)).ok);
    assert.deepEqual((await now())?.stirred, []);
  },

  // canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
  // canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
  // canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
  "the harm came of the act only by the very answer a member read, while it stands": async (state, env) => {
    const w = world(state, env);
    const { id, its } = await broken(w);
    const why = await finding(w, "Did the tenants lose by it?");
    const asking = await opened(w, "Did the ferry stop for it?");
    const by = (question: string, answer: string | null) => partOf(its, { followsBy: { question, answer } });
    const proven = await recorded(w, id, by(why.question, "first"));
    const read = { is: "established", question: why.question, answered: "team" };
    assert.deepEqual(proven.follows, read);
    const unproven = { is: "unproven", question: why.question };
    assert.deepEqual((await recorded(w, id, by(why.question, null))).follows, unproven);
    assert.deepEqual((await recorded(w, id, by(why.question, "second"))).follows, unproven);
    assert.deepEqual((await recorded(w, id, by(asking, "first"))).follows, { is: "unproven", question: asking });
    const none = { ...by(why.question, "first"), ...zero };
    assert.deepEqual((await recorded(w, id, none)).follows, { is: "not_applicable" });
    const now = async (part: string, who: Who = "ann") => {
      const found = (await harm(w, id, who)).parts.find((one) => one.consequence === part);
      assert.ok(found !== undefined);
      return found;
    };

    // The project's own answer goes before the team's; at the version that the member read it is the same answer.
    await concludedFor(w, TIPS, why.question);
    const { follows: still, stirred: moved } = await now(proven.consequence);
    assert.deepEqual([still, moved], [{ ...read, answered: "project" }, []]);
    const own = await revised(w, proven.consequence, by(why.question, "first"));
    assert.deepEqual(own.follows, { ...read, answered: "project" });

    const open = await finding(w, "Did the harbour lose by it?");
    const team = await recorded(w, id, by(open.question, "first"));
    const { seen } = await w.done("ann", readQuestion, { question: open.question });
    await w.done("ann", reopenQuestion, {
      question: open.question,
      seen,
      reason: "The books changed.",
      acknowledged: [],
    });
    await w.settle();
    const { follows, stirred } = await now(team.consequence);
    assert.deepEqual(
      [follows, stirred],
      [{ is: "unproven", question: open.question }, ["finding_reopened", "flagged"]],
    );
    // A statement settles nothing of that, and a part in its place does.
    await stated(w, team.consequence, false);
    assert.deepEqual((await now(team.consequence)).stirred, stirred);
    const anew = await revised(w, team.consequence, by(open.question, null));
    assert.deepEqual([anew.stirred, (await now(team.consequence)).stirred], [[], []]);
    assert.equal((await seenBy(w, id)).stirred.includes("flagged"), false);
  },

  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what stirred is settled only by whoever was told of it, by a look, a part or a determination in another's place":
    async (state, env) => {
      const w = world(state, env);
      const { id: first, its, of, office, found } = await broken(w);
      /** Cites a paper on a question, one that bo sees no more. */
      const citedUnseen = async (question: string, words: string) => {
        const { document } = await bring(w, words);
        await limit(w, document, [DUES]);
        await cited(w, question, { document, place: null }, { limited: true });
        await w.settle();
        return document;
      };
      const why = await opened(w, "Did the tenants lose by it?");
      const sides = { payer: office, payee: await entity(w, "institution", "Harbour Works") };
      const fact = await paid(w, "$4,100", sides, "final", DUES);
      /** What ann and bo are each told stirred under the determination, and under a part of its harm. */
      const read = async (id: string, part: string) => {
        const told = async (who: Who) => [
          (await seenBy(w, id, who)).stirred,
          (await harm(w, id, who)).parts.find(({ consequence }) => consequence === part)?.stirred,
        ];
        return [await told("ann"), await told("bo")];
      };
      const nothing = [[], []];

      // What a paper says that bo doesn't see is cited on the question that a part follows by.
      const follows = partOf(its, { followsBy: { question: why, answer: null } });
      const part = await recorded(w, first, follows);
      await citedUnseen(why, "The tenants kept their berths.");
      assert.deepEqual(await read(first, part.consequence), [[["flagged"], ["flagged"]], nothing]);
      const { seen } = await seenBy(w, first);
      const his = await revised(w, part.consequence, follows, "bo");
      assert.equal((await seenBy(w, first)).seen, seen, "what ann read of it stands");
      assert.deepEqual(await read(first, his.consequence), [[["flagged"], ["flagged"]], nothing]);
      assert.ok((await looked(w, first, null, "bo")).ok);
      assert.deepEqual(await read(first, his.consequence), [[["flagged"], ["flagged"]], nothing]);
      assert.ok((await looked(w, first)).ok);
      assert.deepEqual(await read(first, his.consequence), [nothing, nothing]);

      // So with a figure, and with what moved under a finding: by the causes that each is told of.
      const sum = await recorded(w, first, partOf(its, { extent: { state: "computed", from: { fact } } }));
      const secret = await citedUnseen(found.question, "The clerk's own note.");
      assert.ok((await looked(w, first)).ok);
      const goes = async (document: string) => {
        const ground = { ground: "unlawful_to_hold" } as const;
        await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
        await w.settle();
      };
      await w.done("ann", withdrawFact, { fact, reason: "It was read twice." });
      await goes(secret);
      const [told] = await read(first, sum.consequence);
      assert.deepEqual(told, [["finding_reopened", "figure_moved"], ["figure_moved"]]);
      assert.ok((await looked(w, first, null, "bo")).ok);
      assert.deepEqual(await read(first, sum.consequence), [told, nothing]);
      const second = await judged(w, { ...of, inPlaceOf: first }, "noncompliant", "bo");
      assert.deepEqual(await read(second, sum.consequence), [told, nothing]);
      assert.ok((await looked(w, second)).ok);
      assert.deepEqual(await read(second, sum.consequence), [nothing, nothing]);
    },

  // canon:1rd2xv — A harmed party may be a person, the record names a harmed person a document names, and a source or whistleblower stays protected
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a person is harmed by the piece that names them, and nobody who can't see that piece learns of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { id, its } = await broken(w);
    const person = await entity(w, "person", "Ada Quill");
    const { document } = await bring(w, "Ada Quill lost her berth.");
    await limit(w, document, [DUES]);
    const namedIn = await passage(w, document, 0);
    const states = partOf(its, { affected: { is: "person", entity: person, namedIn }, measure: { in: "people" } });
    const recording = { determination: id, states } as const;
    assert.equal(await w.refused("ann", recordConsequence, recording), "person_not_named");
    const reference = { passage: { document, extent: paragraph(0) }, text: "Ada Quill", key: null, name: "Ada Quill" };
    await w.done("ann", testify, { document, reference, entity: person, basis: "I know her." });
    const part = await recorded(w, id, states);
    assert.deepEqual(part.affected, { is: "person", entity: person, namedIn, gone: null });
    const [hidden] = (await harm(w, id, "bo")).parts;
    const nobody = { is: "person", entity: null, namedIn: null, gone: null };
    assert.deepEqual([hidden?.affected, hidden?.withheld], [nobody, true]);
    assert.equal(await w.refused("dee", consequencesOf, { determination: id }), "determination_unknown");
    const wrong = { document, reference, entity: person, reason: "It is another Ada Quill." };
    await w.done("ann", reportWrongResolution, wrong);
    assert.equal(await w.refused("ann", recordConsequence, recording), "person_not_named");
  },

  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  // canon:gaggfp — That the harm follows from the act is a finding of its own, never inferred from sequence
  "what the call may not see of a part is said to be withheld, and never that it is unproven": async (state, env) => {
    const w = world(state, env);
    const { id, its, office } = await broken(w);
    const asking = await opened(w, "Did the tenants lose by it?", { project: MINE });
    const sides = { payer: office, payee: await entity(w, "institution", "Harbour Works") };
    const fact = await paid(w, "$4,100", sides, "final", DUES);
    await recorded(w, id, partOf(its, { extent: { state: "computed", from: { fact } } }));
    const read = async (who: Who) => {
      const { parts, unproven, undetermined, addressed } = await harm(w, id, who);
      return {
        parts: parts.map((one) => [one.extent, one.follows.is, one.withheld]),
        unproven,
        undetermined,
        addressed,
      };
    };
    const nothing = { state: "computed", from: null, value: null, grade: null, removed: [] };
    assert.deepEqual(await read("bo"), {
      parts: [[nothing, "withheld", true]],
      unproven: 0,
      undetermined: 0,
      addressed: "undetermined",
    });
    assert.deepEqual((await read("ann")).unproven, 1);
    const states = partOf(its, { followsBy: { question: asking, answer: null } });
    assert.equal(await w.refused("bo", recordConsequence, { determination: id, states }), "question_unknown");
    await recorded(w, id, states);
    const { parts, unproven } = await read("bo");
    assert.deepEqual(
      [parts.map(([, follows, withheld]) => [follows, withheld]), unproven],
      [
        [
          ["withheld", true],
          ["withheld", true],
        ],
        0,
      ],
    );
    assert.equal((await read("ann")).unproven, 2);
  },

  // canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
  // canon:28jaft — A consequence part that measures zero has no cause to establish: it reads not applicable, never unproven
  "all was put right only where every part is known, came of the act and was said to be put right": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { id, its, found } = await broken(w);
    const why = await finding(w, "Did the tenants lose by it?");
    const followsBy = { question: why.question, answer: "first" };
    const shown = [{ question: found.question }];
    const both = async () => {
      const read = await harm(w, id);
      assert.equal((await ended(w, id))?.addressed, read.addressed);
      return read.addressed;
    };
    assert.equal(await both(), "none_recorded");
    const nothing = await recorded(w, id, partOf(its, zero));
    assert.equal(await both(), "addressed");
    // From nothing to something is no zero.
    const some = await recorded(w, id, partOf(its, { ...assessed("0", "5"), followsBy }));
    assert.equal(await both(), "not_addressed");
    const saying = { consequence: some.consequence, addressed: true, how: "compensated", why: says("Paid.") } as const;
    assert.equal(await w.refused("ann", stateAddressed, { ...saying, shownBy: [] }), "addressed_unshown");
    const { addressed } = await stated(w, some.consequence, true, shown);
    assert.deepEqual(
      addressed.map((one) => [one.addressed, one.why.words, one.shownBy, one.by]),
      [[true, "So we were told.", shown, "bo"]],
    );
    assert.equal(await both(), "addressed");
    const cause = await recorded(w, id, partOf(its));
    await stated(w, cause.consequence, true, shown);
    assert.equal(await both(), "undetermined");
    const known = await revised(w, cause.consequence, partOf(its, unknown));
    assert.equal(await both(), "undetermined");
    await stated(w, nothing.consequence, false);
    assert.equal(await both(), "not_addressed");
    const last = await stated(w, nothing.consequence, true, shown);
    assert.deepEqual(
      last.addressed.map((one) => one.addressed),
      [true, false],
    );
    // What was said of a part stays with it, and nothing more is said of one that was replaced.
    assert.deepEqual([known.addressed, known.replaces?.consequence], [[], cause.consequence]);
    const late = { ...saying, consequence: cause.consequence, shownBy: shown };
    assert.equal(await w.refused("ann", stateAddressed, late), "already_revised");
    const again = { consequence: cause.consequence, states: partOf(its), reason: says("Anew.") };
    assert.equal(await w.refused("ann", reviseConsequence, again), "already_revised");
    const old = (await harm(w, id)).parts.find((one) => one.consequence === cause.consequence);
    assert.deepEqual([old?.replacedBy, old?.addressed.length], [known.consequence, 1]);
  },

  // canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
  // canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "harm stays with the last determination of a line that names its rule, and shows as none while the rule reads kept":
    async (state, env) => {
      const w = world(state, env);
      const { id, its, of, office, found } = await broken(w);
      const other = await ruleOf(w, "replies", office);
      const shown = [{ question: found.question }];
      const part = await recorded(w, id, partOf(its, zero));
      const states = partOf(its);
      const under = async (one: string) => (await harm(w, one)).parts.map(({ consequence }) => consequence);

      const added = await recorded(w, id, states);
      const anew = await revised(w, added.consequence, partOf(its, assessed("7")));
      assert.equal(anew.determination, id);
      await stated(w, anew.consequence, true, shown);
      const all = [part.consequence, added.consequence, anew.consequence];
      assert.deepEqual(await under(id), all);
      const [norm, portion] = [its.norm, null];
      assert.deepEqual(await ended(w, id), { restored: [{ norm, portion, by: null }], addressed: "undetermined" });

      // The parts say that the rule reads kept. None is harm of any breach, and none is added to.
      const second = await judged(w, { ...of, inPlaceOf: id }, "compliant");
      assert.deepEqual([await under(id), await under(second)], [[], all]);
      const read = await harm(w, second);
      assert.deepEqual(
        [read.parts.map(({ breachReads }) => breachReads), read.totals, read.undetermined, read.unproven],
        [["followed", "followed", "followed"], [], 0, 0],
      );
      assert.deepEqual(await ended(w, id), {
        restored: [{ norm, portion, by: "determination" }],
        addressed: "undetermined",
      });
      assert.equal(await w.refused("ann", recordConsequence, { determination: second, states }), "not_a_breach");
      const revising = (given: ConsequenceAsked) =>
        w.refused("ann", reviseConsequence, {
          consequence: anew.consequence,
          states: given,
          reason: says("There was none."),
        });
      for (const given of [states, partOf(its, unknown), partOf(its, assessed("0", "1")), partOf(other, zero)])
        assert.equal(await revising(given), "not_a_breach");
      // What was recorded is settled as measuring zero, which asks for no cause.
      const settled = await revised(w, anew.consequence, partOf(its, zero));
      assert.deepEqual([settled.breachReads, settled.follows.is], ["followed", "not_applicable"]);
      assert.equal((await ended(w, id))?.addressed, "addressed");

      // While nobody can tell, not even that.
      const third = await judged(w, { ...of, inPlaceOf: second }, "unclear");
      assert.deepEqual((await harm(w, third)).parts.at(-1)?.breachReads, "undetermined");
      const last = { consequence: settled.consequence, states: partOf(its, zero), reason: says("Anew.") };
      assert.equal(await w.refused("ann", reviseConsequence, last), "not_a_breach");

      const beside = [{ rule: other, outcome: "unclear" }] as const;
      const fourth = await judged(w, { ...of, beside, inPlaceOf: third }, "noncompliant");
      assert.deepEqual([await under(third), await under(fourth)], [[], [...all, settled.consequence]]);
      const refused = await w.ask("ann", recordConsequence, { determination: id, states });
      assert.deepEqual(refused.ok ? [] : [refused.code, refused.items], ["determination_superseded", [fourth]]);
      const more = await recorded(w, fourth, partOf(its, assessed("7")));
      const said = await stated(w, more.consequence, true, shown);
      assert.deepEqual([said.determination, said.addressed.length, said.breachReads], [fourth, 1, "not_followed"]);
      // What was settled because there was no breach says nothing of how much this one did.
      const back = await harm(w, fourth);
      const before = back.parts.find(({ consequence }) => consequence === settled.consequence);
      assert.ok(before?.extent.state === "undetermined");
      assert.deepEqual([before.extent.why.words, back.undetermined], ["It was misread.", 1]);
      assert.deepEqual(
        (await harm(w, fourth)).totals.map(({ least }) => least),
        ["7"],
      );
      assert.equal(
        (await w.done("ann", readDetermination, { determination: fourth })).determination.act.office,
        office,
      );
    },
});
