// What a case may say of an act and of how its rule stood, by papers that may go and count in its project alone; and what
// is left out once no held paper shows it any more.
import assert from "node:assert/strict";
import { beginDetermination } from "@civicsmith/slice-determinations";
import { lay } from "@civicsmith/slice-norm-answers";
import { recordAdoption, recordOutside, recordReliance } from "@civicsmith/substrate-norm-binding";
import { declareNorm } from "@civicsmith/substrate-norms";
import { recordLine } from "@civicsmith/substrate-organisations";
import { addParticipant, askForDate, attest, holdEventFound, readEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { adopts, ruleOf } from "@civicsmith/world-determinations/cases";
import { carryOutcome } from "../../contract.ts";
import { caseOf, readsOf, rulesOf } from "./given.ts";
import {
  breach,
  carrying,
  cured,
  day,
  event,
  foundPublished,
  governs,
  harm,
  laidIn,
  piece,
  purge,
  putRight,
  rested,
  says,
} from "./support.ts";
import { world } from "./world.ts";

type Given = Awaited<ReturnType<ReturnType<typeof caseOf>["read"]>>;
/** How a paper attests an act, with the day that it gives. */
async function attestedIn(w: World, document: string, date: string) {
  const passage = { document, extent: paragraph(0) };
  const dated = { passage, kind: "meeting", value: day(date), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, dated);
  return { datedFact, passage };
}
const taking = (w: World, act: string, entity: string, attestation: string) =>
  w.done("ann", addParticipant, { event: act, entity, role: "decider", attestation, vote: null });
/** Attests an act, and answers the attestation that was added. */
async function added(w: World, act: string, attestation: Parameters<typeof governs>[2]): Promise<string> {
  const before = (await w.done("ann", readEvent, { event: act })).attestations.map(({ id }) => id);
  const held = await w.done("ann", attest, { event: act, attestation });
  return held.attestations.find(({ id }) => !before.includes(id))?.id ?? "";
}
const actsOf = (given: Given) => given?.determinations.map(({ act }) => act);

export const Cases = casesObject({
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  // canon:cg6zej — Publication ceremony
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "an act is told apart from what else its project sees, and another that comes to fit what is said voids what was prepared":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const [quay, pier] = [await entity(w, "contract", "The quay"), await entity(w, "contract", "The pier")];
      const { document } = await bring(w, "The quay was awarded on July 1, 2024.");
      const read = { document, extent: paragraph(0) };
      const { id: award } = await w.done("ann", holdEventFound, {
        ...{ kind: "award", status: "scheduled", passage: read, directness: "direct", where: null, concerns: [quay] },
        ...{ within: null, date: { passage: read, kind: "meeting", value: day("2024-07-01"), method: "read" } },
      } as never);
      const determination = await its.determined("noncompliant", award);
      const given = caseOf(w, its.found);
      given.chosen.rules = rulesOf(w, determination);
      assert.deepEqual((await given.read())?.acts, [
        { determination, event: award, from: [document], numbered: [], zone: "America/Halifax", fits: null },
      ]);
      await given.moved();
      await event(w, day("2024-07-01"), [pier]);
      assert.equal(await given.moved(), false, "what the case says it concerned tells another of its day apart");
      const other = await event(w, day("2024-07-01"), [quay]);
      assert.equal(await given.moved(), true);
      const [act] = (await given.read())?.acts ?? [];
      const lacks = ["number", "party", "within"];
      assert.deepEqual(act?.fits, { determination, lacks, alike: [other], mayBeMore: false });
      assert.equal(await given.moved(), false, "what fitted already when it was prepared is no change");
    },
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a hidden project's paper moves nothing in the case of another, whether its owner may see that project or not":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const before = await given.read("bo");
      assert.deepEqual([readsOf(before), actsOf(before)?.[0]?.when?.value], [[["not_followed"]], "2024-06-03"]);

      // It gives the act another day, which a member says governs, and names who took part.
      const { document } = await bring(w, "Ms Quill signed the lease on 5 June 2024.", { limitedTo: [MINE] });
      const by = await attestedIn(w, document, "2024-06-05");
      const attestation = await added(w, its.act, by);
      await taking(w, its.act, await entity(w, "office", "Quill"), attestation);
      const other = await attestedIn(w, document, "2024-06-06");
      await governs(w, its.act, other);
      // And that another text of the rule was in force by then, which leaves whoever reads both not knowing.
      const { document: text } = await bring(w, "A newer text of the rule.", { limitedTo: [MINE] });
      const cites = { document: text, extent: paragraph(0) };
      const bound = (date: string) => ({ stated: true, date: day(date), cites });
      await w.done("ann", declareNorm, {
        ...{ citation: its.citation, kind: "policy", issuer: { name: "The Selectboard" } },
        held: { state: "text", text: [cites] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: bound("2020-01-01"), end: bound("2027-12-31") },
        ...{ basis: null, supersedes: null, reason: "The paper says so.", inquiry: null, detail: null },
        restrictedTo: [MINE],
      } as never);
      await w.settle();

      assert.deepEqual(await given.read("bo"), before);
      assert.deepEqual(await given.read("ann"), before, "nor is anything told to one who sees that project");
      assert.equal(before?.unseen, false);
    },

  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "an adoption that an open paper shows and a confidential one too leaves the case as it is without the second": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const given = caseOf(w, its.found);
    const before = await given.read();
    const { document } = await bring(w, "The board adopts the bylaw, as was told us.", { limitedTo: [TIPS] });
    const cites = { document, extent: paragraph(0) };
    const { id: adopted } = await w.done("ann", holdEventFound, {
      ...{ kind: "award", status: "scheduled", passage: cites, directness: "direct", where: null, concerns: [] },
      ...{ within: null, date: { passage: cites, kind: "meeting", value: day("2021-01-04"), method: "read" } },
    } as never);
    await w.done("ann", recordAdoption, {
      takes: { whole: true },
      ...{ norm: its.norm, body: its.office, act: { event: adopted }, from: { event: adopted }, cites },
      ...{ detail: null, reason: "It says so." },
    } as never);
    given.kept.add(document);
    const { answer, asked } = await given.settle();
    assert.equal(asked.has(document), true, "it is asked about, so that somebody judges it");
    assert.deepEqual([answer?.brings.some((one) => one.document === document), answer?.holdBack], [false, []]);
    const after = await given.read();
    assert.deepEqual(after, before);
    const [rule] = after?.determinations[0]?.rules ?? [];
    assert.deepEqual([rule?.inForce.answer, rule?.binding.answer], ["in_force", "binds"]);
    assert.deepEqual(given.faults(after as never), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "a day, a kind or a name that only a paper which may not go gives, or a copy covers, stands nowhere in a case":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const [quill, reed] = [await entity(w, "office", "Quill"), await entity(w, "office", "Reed")];
      const [contract] = laidIn(w, its.id).filter(({ as }) => as === "signed_contract");
      const paper = contract?.document as string;
      // A member's word names both; the contract names one of them too.
      const { attestations } = await w.done("ann", readEvent, { event: its.act });
      const by = (what: string) => attestations.find((one) => JSON.stringify(one.by).includes(what))?.id ?? "";
      for (const one of [quill, reed]) await taking(w, its.act, one, by("testimony"));
      await taking(w, its.act, quill, by(paper));

      const open = await given.read();
      assert.deepEqual([...(actsOf(open)?.[0]?.actedBy ?? [])].sort(), ["Quill", "Reed"]);
      assert.equal(actsOf(open)?.[0]?.when?.value, "2024-06-03");
      const isSaid = (read: Given, words: string) => JSON.stringify(read?.determinations).includes(words);
      assert.deepEqual([isSaid(open, "3 June 2024"), isSaid(open, "2024-06-03")], [true, true]);
      // Two told by one title are two, and neither's name stands anywhere.
      for (const one of [quill, reed]) given.titles.set(one, "a member of the board");
      const titled = await given.read();
      assert.deepEqual(actsOf(titled)?.[0]?.actedBy, ["a member of the board", "a member of the board"]);
      assert.deepEqual([isSaid(titled, "Quill"), isSaid(titled, "Reed")], [false, false]);
      given.titles.clear();
      const holds = (read: Given) => ["2024-06-03", "3 June 2024", "Quill"].filter((words) => isSaid(read, words));

      given.kept.add(paper);
      const kept = await given.read();
      const [act] = actsOf(kept) ?? [];
      assert.deepEqual([act?.when, act?.actedBy, holds(kept)], [null, ["Reed"], []]);
      assert.deepEqual([kept?.unseen, readsOf(kept)], [false, [["held_back"]]]);
      assert.deepEqual(given.faults(kept as never), []);

      given.kept.clear();
      given.covers.set(paper, "3 June 2024");
      const covered = await given.read();
      assert.deepEqual([actsOf(covered)?.[0]?.when, holds(covered)], [null, []]);

      // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
      // Under a cover something else reads as missing: that would say that nothing shows what the paper does.
      const other = await event(w, day("2024-07-01"));
      const inPlaceOf = await its.determined("noncompliant", other);
      const unsure = await its.determined("unclear", other, its.findings, { inPlaceOf });
      given.covers.clear();
      const unclear = async () => readsOf(await given.read())?.[1];
      assert.deepEqual(await unclear(), ["undetermined"]);
      const [amount] = laidIn(w, unsure).filter(({ as }) => as === "signed_contract");
      given.covers.set(String(amount?.document), "£72,000");
      assert.deepEqual(await unclear(), ["held_back"]);
      assert.deepEqual(
        (await given.settle()).answer?.holdBack.map(({ document }) => document),
        [amount?.document],
      );
    },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "what says of which bodies an office is part is asked about for a rule without a list too, since a copy rests on it":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const { document } = await bring(w, "The harbour office is a part of the city, as was told us.");
      const city = await entity(w, "institution", "Port City");
      await w.done("ann", recordLine, {
        ...{ kind: "part_of", from: its.office, to: city, role: null, capacity: null, title: null },
        valid: { valid: { from: "2015-01-01", to: null, precision: "day", zone: "America/Halifax" } },
        basis: { passage: { document, extent: paragraph(0) } },
      } as never);
      const requires = await passage(w, its.shown.documents[1] as string, 0);
      const { determination } = await w.done("ann", beginDetermination, {
        ...{ project: TIPS, act: { event: its.act, office: its.office, shownBy: [its.minutes] } },
        ...{ findings: its.findings, cause: null, comparison: null },
        norms: [
          { norm: its.shown.adopting, portion: null, rows: [{ requires, did: { piece: its.minutes }, note: null }] },
        ],
      } as never);
      given.chosen.rules = rulesOf(w, determination);
      const before = await given.read();
      assert.deepEqual(readsOf(before), [["no_list"]]);
      const [rests] = given.slot.restsOn(TIPS, [{ determination }], given.of.rules);
      assert.equal(
        rests?.some((one) => "document" in one && one.document === document),
        true,
      );
      given.kept.add(document);
      const { answer, asked } = await given.settle();
      assert.deepEqual([asked.has(document), answer?.holdBack], [true, []]);
      assert.deepEqual(await given.read(), before, "and nothing is said of it");
    },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "that a rule binds the office as a part of another, not since it stands outside, or since it relied on the rule, is said in the case with that reason alone, by papers that may go":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const told = async () => {
        const read = await given.read();
        const { binding } = read?.determinations[0]?.rules?.[0] ?? assert.fail("no rule is stated");
        assert.deepEqual(given.faults(read as never), []);
        return [readsOf(read), binding.answer, binding.because];
      };
      const [acted] = (await given.offices())?.map((one) => one.acted) ?? [];
      assert.deepEqual([acted?.first, acted?.last], ["2024-06-03", "2024-06-03"]);
      assert.deepEqual([...(acted?.shownBy ?? [])].sort(), [...its.dating(its.act)].sort());

      await its.withdraw();
      const county = await entity(w, "office", "Port County");
      await adopts(w, its, county);
      const { document } = await bring(w, "The city is a part of the county.");
      await w.done("ann", recordLine, {
        ...{ kind: "part_of", from: its.office, to: county, role: null, capacity: null, title: null },
        valid: { valid: { from: "2015-01-01", to: "2030-12-31", precision: "day", zone: "America/Halifax" } },
        basis: { passage: { document, extent: paragraph(0) } },
      } as never);
      const part = [[["not_followed"]], "binds", "the office is part of a body that adopted it"];
      assert.deepEqual(await told(), part);
      given.kept.add(document);
      assert.deepEqual((await told()).slice(1), ["undetermined", "What this case carries doesn't show it."]);
      given.kept.clear();

      const { document: charter } = await bring(w, "The city stands outside the bylaw.");
      await w.done("ann", recordOutside, {
        ...{ of: { norm: its.norm }, body: its.office, from: null, to: null, reason: "It says so." },
        cites: { document: charter, extent: paragraph(0) },
      } as never);
      assert.deepEqual(await told(), [[["asked_nothing"]], "benchmark", "the office is recorded as outside it"]);

      const { document: vote } = await bring(w, "By the bylaw the city refused the lease on 1 March 2022.");
      const cites = { document: vote, extent: paragraph(0) };
      const { id: decision } = await w.done("ann", holdEventFound, {
        ...{ kind: "vote", status: "scheduled", passage: cites, directness: "direct", where: null },
        ...{ concerns: [its.office], within: null },
        date: { passage: cites, kind: "meeting", value: day("2022-03-01"), method: "read" },
      } as never);
      const relying = { norm: its.norm, body: its.office, decision, cites, reason: "It says so." };
      await w.done("ann", recordReliance, relying as never);
      const relied = "the office relied on it to justify a decision of its own";
      assert.deepEqual(await told(), [[["not_followed"]], "binds", relied]);
    },

  // canon:exh7c2 — Every world date-time is held with its precision and its zone
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  "where the outcomes of two rules go by other days, the act is told without any": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const given = caseOf(w, its.found);
    const board = await ruleOf(w, "board", its.office);
    const both = await its.determined("noncompliant", its.act, its.findings, {
      ...{ inPlaceOf: its.id, beside: [{ rule: board, outcome: "noncompliant" }] },
    });
    // Another copy of the contract gives a second day, and may go for one of the two rules alone.
    const { document } = await bring(
      w,
      "Signed on 5 June 2024.\n\nThe total price is £72,000.\n\nThe Supplier is a private company.",
    );
    await w.done("ann", attest, { event: its.act, attestation: await attestedIn(w, document, "2024-06-05") });
    const [mark, amount, supplier] = [
      await passage(w, document),
      await passage(w, document, 1),
      await passage(w, document, 2),
    ];
    for (const { norm } of rulesOf(w, both))
      for (const [question, shows] of [
        ["over_limit", amount],
        ["with_public_body", supplier],
      ] as const) {
        await rested();
        await w.done("ann", lay, {
          ...{ project: TIPS, event: its.act, office: its.office, norm, portion: null, question, drafted: null },
          lays: {
            lays: "passage",
            of: { document, as: "signed_contract", marks: [mark], dated: null },
            shows,
            day: null,
            votes: null,
          },
        } as never);
      }
    const told = async () => {
      const read = await given.read();
      assert.deepEqual(readsOf(read), [["not_followed", "not_followed"]]);
      assert.deepEqual(given.faults(read as never), []);
      return actsOf(read)?.[0];
    };
    assert.equal((await told())?.what.includes("2024-06-03"), true, "both go by the same days");
    given.kept.add(given.keptFrom(its.norm, document));
    const act = await told();
    assert.deepEqual([act?.when, /2024/.test(act?.what ?? "2024")], [null, false]);
  },

  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  // canon:tnxf4b — The removal of cited material is never silent
  "once what showed an act, a cause, a cure or a harm put right was purged, it is stated from what shows it still, or left out and said to be":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      given.cites.all = true;
      // Judged on a finding of another case, so that only the cure brings the later act into this one.
      const other = await foundPublished(w, "Was the vote recorded?");
      const on = [{ from: "published", ...other.edition, finding: other.question }] as const;
      const minutes = await piece(w, "The minutes of the later sitting.");
      const shownBy = [minutes.given.piece];
      const by = await its.determined("compliant", await event(w, day("2024-09-10")), on, { shownBy });
      const cure = await cured(w, its, by);
      given.chosen.also.add(by);
      const part = await harm(w, its);
      await putRight(w, its, part);
      const letter = await piece(w, "A letter: the clerk was away.");
      const cause = { says: says("The clerk was away."), shownBy: [letter.given.piece] };
      const third = await its.determined("noncompliant", await event(w, day("2024-07-01")), its.findings, { cause });
      const carried: string[] = [];
      for (const what of [{ addressed: part }, { cure }])
        carried.push((await w.done("ann", carryOutcome, carrying(what, its))).carried.carried);
      const [ofHarm, ofCure] = carried as [string, string];
      const stated = async () => {
        const [read, bo] = [await given.read("ann"), await given.read("bo")];
        assert.deepEqual(bo, read);
        assert.deepEqual([read?.unseen, read?.ended, read?.unbroken, read?.undetermined], [false, [], [], []]);
        assert.deepEqual(given.faults(read as never), []);
        return {
          acts: read?.determinations.map(({ determination }) => determination),
          carried: read?.carried,
          shownNoMore: read?.shownNoMore,
        };
      };
      assert.deepEqual(await stated(), { acts: [its.id, third, by], carried: [ofHarm, ofCure], shownNoMore: [] });

      await purge(w, letter.document);
      const noCause = [{ determination: third, what: "cause" }];
      assert.deepEqual((await stated()).shownNoMore, noCause);
      assert.equal((await given.read())?.determinations[1]?.cause, "not_established");

      // The pieces named for the acts go: each is shown still by what was laid before its rule's questions.
      await purge(w, its.minutes.document);
      await purge(w, minutes.document);
      const noHarm = [...noCause, { carried: ofHarm }];
      assert.deepEqual(await stated(), { acts: [its.id, third, by], carried: [ofCure], shownNoMore: noHarm });

      const laid = (of: string) => [...new Set(laidIn(w, of).map(({ document }) => String(document)))];
      for (const document of laid(by)) await purge(w, document);
      const noCure = [...noHarm, { carried: ofCure }];
      assert.deepEqual(await stated(), { acts: [its.id, third], carried: [], shownNoMore: noCure });
      for (const document of laid(third)) await purge(w, document);
      const left = await stated();
      assert.deepEqual(left.acts, [its.id]);
      assert.deepEqual(left.shownNoMore, [
        { determination: third, what: "act" },
        { carried: ofHarm },
        { carried: ofCure },
      ]);
    },
});
