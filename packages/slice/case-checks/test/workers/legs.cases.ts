// What a leg states of a thing that is no document: a standard, an occurrence of an obligation, and a connection the
// record derives.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { DraftCite } from "@civicsmith/slice-case-drafts";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import { drawCaseId } from "@civicsmith/slice-publication";
import { stateTableData } from "@civicsmith/substrate-datasets";
import { createEntity, testify } from "@civicsmith/substrate-entities";
import { declareBenchmark } from "@civicsmith/substrate-norm-binding";
import { holdPortion, recordKnownThrough } from "@civicsmith/substrate-norms";
import {
  declareObligation,
  linkUse,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  obligationKinds,
  occurrencesOf,
  withdrawObligation,
} from "@civicsmith/substrate-obligations";
import { confirmOffices, correctOffice, recordLine } from "@civicsmith/substrate-organisations";
import { chooseMention, connectionsOf, deriveThrough } from "@civicsmith/substrate-ties";
import { askForDate, holdEventFound, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import * as C from "../../contract.ts";
import { composerOf } from "../../src/composer.ts";
import {
  CODE,
  calculated,
  column,
  composed,
  drafted,
  finding,
  judged,
  kept,
  normIn,
  normOf,
  sheet,
  wants,
  worded,
} from "./support.ts";
import { checksOf, NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const portOf = async (w: World, label = "Port of Port Ellery") =>
  (await w.done("ann", createEntity, { kind: "office", label, aliases: [] })).entity;
/** The legs of a case's one finding, which rests on these targets. */
async function legsOf(
  w: World,
  targets: readonly object[],
  documents: readonly string[],
  about: readonly object[] = [],
) {
  const question = await finding(
    w,
    targets.map((target) => ({ target }) as never),
    { about: about as never },
  );
  const made = await composed(w, await drafted(w, [question], documents));
  const legs = made.evidence.facts.chain?.[0]?.legs ?? assert.fail(`no chain: ${wants(made).join(", ")}`);
  return { question, legs, materials: made.evidence.facts.materials ?? [] };
}
/** A duty of an office to inspect its piers once, under a norm or what else is said; or a power to let that be. */
const dutyOf = async (
  w: World,
  port: string,
  norm: string,
  given: object = { source: { kind: "norm", norm, path: null } },
): Promise<Id<"DUT">> =>
  (
    await w.done("ann", declareObligation, {
      clause: "each year",
      fields: {
        modality: "duty",
        obligor: port,
        obligee: null,
        actingFor: null,
        performance: { act: "Inspect every pier", moneyFacts: [], reaches: [] },
        commitsTo: null,
        trigger: { kind: "date", date: day("2026-11-01") },
        due: { basis: "window", date: day("2026-12-01") },
        exceptions: [],
        enforcer: null,
        observers: [],
        matter: null,
        reported: [],
        delegation: null,
        reviews: null,
        focus: null,
        ...given,
      },
    } as never)
  ).obligation as never;
/** Has a member say that an event met a duty's one occurrence. */
const matched = async (w: World, obligation: string, event: string) =>
  await w.done("ann", matchOccurrence, {
    ...{ obligation, occurrence: await occurrenceOf(w, obligation), event, exception: null, payment: null },
    reason: "It is the one visit of the year.",
  });
/** The connection that the record derives now of a duty that was met, or a power that was used, as a leg names it. */
async function derivedOf(w: World, obligation: string, is: "metBy" | "usedIn"): Promise<object> {
  await w.pass(SECOND);
  const relationship = obligationKinds(obligationsOf(w))[is];
  const ask = { node: obligation, kinds: [relationship], at: at(w.clock.now()), after: null, limit: 10 } as const;
  const owner = OBLIGATIONS_PACKAGE.name;
  const { items } = value(neighbours(everyDimension(w), await w.as("ann"), owner, ask as never));
  const [one = assert.fail("nothing is derived of it")] = items;
  return { kind: "derived_connection", id: one.id, relationship, from: one.from, to: one.to, ...one.derivation };
}
/** The case of one finding on these targets as it is prepared and kept, and how to compose and judge it again. */
async function preparedOn(w: World, targets: readonly object[], documents: readonly string[]) {
  const question = await finding(
    w,
    targets.map((target) => ({ target }) as never),
  );
  const draft = await drafted(w, [question], documents);
  await w.pass(SECOND);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const again = async () => {
    const made = await composed(w, draft, { as }, "ann", worded(question));
    return { made, legs: made.evidence.facts.chain?.[0]?.legs ?? [] };
  };
  const { made } = await again();
  const of = kept(made);
  const moved = async () => [
    C.whatMoved(checksOf(w), of, null).causes,
    (await judged(w, of)).faults.flatMap(({ check, leg }) => (check === "finding_moved" ? [leg] : [])),
  ];
  assert.deepEqual(await moved(), [[], []]);
  return { question, made, again, moved };
}
/** The one occurrence of a duty. */
async function occurrenceOf(w: World, obligation: string): Promise<string> {
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const all = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const [first] = (all as unknown as { readonly occurrences: readonly { readonly key: string }[] }).occurrences;
  return first?.key ?? assert.fail("the duty has no occurrence");
}
/** An inspection that a document states on a day, held as an event concerning a body. */
async function inspectedOn(
  w: World,
  document: string,
  about: string,
  value: string,
  kind = "inspection",
): Promise<string> {
  const passage = { document, extent: paragraph(0) };
  const when = value.endsWith("Z")
    ? { value: value.slice(0, -1), precision: "second", zone: "UTC" }
    : { value, precision: "day", zone: "America/Los_Angeles" };
  const date = { passage, kind: "meeting", value: when, method: "read" };
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind, status: "scheduled", passage, date, directness: "direct" },
    ...{ where: null, concerns: [about], within: null },
  } as never);
  return id;
}
type Leg<Key extends string> = Extract<ChainFinding["legs"][number], Readonly<Record<Key, unknown>>>;

export const Cases = casesObject({
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "a standard that is sold goes along as the passages relied on, and says of the one body asked about whether it binds it":
    async (state, env) => {
      const w = world(state, env);
      const port = await portOf(w);
      const detail = { designation: "PC 7", edition: "2020", editionDate: null, access: "paywalled", target: null };
      const issuer = { name: "Pier Institute" };
      const { document, norm } = await normOf(w, { kind: "standard", citation: "PC 7-2020", issuer, detail });
      const target = { kind: "standard", norm, portion: null };
      const { legs, materials } = await legsOf(w, [target], [document], [{ entity: port }]);
      const { standard } = legs[0] as Leg<"standard">;
      const { binding, ...said } = standard;
      assert.deepEqual(said, {
        title: "PC 7, 2020",
        madeBy: "Pier Institute",
        citedAs: "PC 7-2020",
        access: "paywalled",
        text: null,
        heldIn: [materials[0]?.sha256],
      });
      assert.deepEqual([binding.answer, binding.body], ["undetermined", "Port of Port Ellery"]);
      assert.match(binding.because, /^as of \d{4}-\d\d-\d\d, what this case carries doesn't show it$/);
      const [material] = materials;
      assert.deepEqual(
        [material?.travels.as, material?.text, material?.travels.as === "passages_only" && material.travels.access],
        ["passages_only", null, "paywalled"],
      );
      // Its passages are quoted, so somebody looks first through one that wasn't public, as through any other.
      const { document: given } = await bring(w, `${CODE}\n\nKept at the counter.`);
      const ours = await normIn(w, given, { kind: "standard", citation: "PC 8-2020", issuer, detail });
      const question = await finding(w, [{ target: { ...target, norm: ours } } as never]);
      assert.ok(wants(await composed(w, await drafted(w, [question], []))).includes("home_details_check"));
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  "a case is void once an office that its rule names is found to be the one measured, for which the rule then counts":
    async (state, env) => {
      const w = world(state, env);
      const [port, other] = [await portOf(w), await portOf(w, "Pier Office")];
      const { document, norm } = await normOf(w, {});
      await w.done("ann", declareBenchmark, { norm, body: other, reason: "Others follow it." });
      await w.pass(SECOND);
      const answer = (of: C.CaseComposed) =>
        (of.evidence.facts.chain?.[0]?.legs[0] as Leg<"standard">).standard.binding.answer;
      const question = await finding(w, [{ target: { kind: "standard", norm, portion: null } } as never], {
        about: [{ entity: port }] as never,
      });
      const draft = await drafted(w, [question], [document]);
      const made = await composed(w, draft);
      const causes = () => C.whatMoved(checksOf(w), kept(made), null).causes;
      assert.deepEqual([answer(made), causes()], ["undetermined", []]);
      await w.done("ann", correctOffice, { office: other, to: port });
      const now = await composed(w, draft);
      assert.deepEqual([answer(now), causes()], ["benchmark", ["finding_moved"]]);
      const since = () => C.whatMoved(checksOf(w), kept(now), null).causes;
      const pier = await portOf(w, "Quay Office");
      await w.done("ann", correctOffice, { office: pier, to: await portOf(w, "Lock Office") });
      assert.deepEqual(since(), [], "an office that the rule isn't recorded for");
      await w.done("ann", confirmOffices, { offices: [other] });
      await w.done("ann", correctOffice, { office: other, to: port });
      assert.deepEqual(since(), ["finding_moved"], "it was another for a while");
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a law travels whole, and of a question about no one body it isn't told whether it binds the body measured": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document, norm } = await normOf(w, {});
    const passage = { document, extent: paragraph(1) };
    await w.done("ann", holdPortion, { norm, path: "1.01.2", passage, requires: [] } as never);
    const { legs, materials } = await legsOf(w, [{ kind: "standard", norm, portion: "1.01.2" }], [document]);
    const { standard } = legs[0] as Leg<"standard">;
    assert.deepEqual([standard.access, standard.binding.answer], ["free", "undetermined"]);
    assert.equal(standard.citedAs, "Port Ellery Municipal Code 1.01, 1.01.2");
    assert.equal(standard.text, "Every pier is inspected each year.");
    assert.equal(materials[0]?.travels.as, "whole");
  },

  // canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an occurrence says the duty, who owes it and when it fell due, and names what its rule is held in": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const port = await portOf(w);
    const { document, norm } = await normOf(w, {});
    const obligation = await dutyOf(w, port, norm);
    const target = { kind: "occurrence", obligation, occurrence: await occurrenceOf(w, obligation) };
    const { legs, materials } = await legsOf(w, [target], [document]);
    assert.deepEqual((legs[0] as Leg<"occurrence">).occurrence, {
      duty: "Inspect every pier",
      owedBy: "Port of Port Ellery",
      owedTo: null,
      due: day("2026-12-01"),
      heldIn: [materials[0]?.sha256],
    });

    // canon:xpbt1b — What would fall due after its source ended is no longer owed
    const end = { stated: true, date: day("2026-11-15"), cites: { document, extent: paragraph(0) } };
    const by = { citation: "Port Ellery Municipal Code 1.02", period: { start: { stated: false }, end } };
    const ended = await dutyOf(w, port, await normIn(w, document, by));
    const over = await legsOf(
      w,
      [{ kind: "occurrence", obligation: ended, occurrence: await occurrenceOf(w, ended) }],
      [document],
    );
    assert.equal((over.legs[0] as Leg<"occurrence">).occurrence.due, null, "its law ended first, so it never fell due");

    // canon:qv9g37 — An exception that lawfully discharges a duty is held with it
    const exceptions = [{ words: "a pier closed for the year", cites: { document, extent: paragraph(0) } }];
    const source = { kind: "norm", norm, path: null };
    const excused = await dutyOf(w, port, norm, { source, exceptions });
    const one = { obligation: excused, occurrence: await occurrenceOf(w, excused) };
    const why = { event: null, exception: 0, payment: null, reason: "It was closed all year." };
    await w.done("ann", matchOccurrence, { ...one, ...why } as never);
    const spared = await legsOf(w, [{ kind: "occurrence", ...one }], [document]);
    assert.deepEqual(
      (spared.legs[0] as Leg<"occurrence">).occurrence.due,
      day("2026-12-01"),
      "it was due all the same",
    );

    // Whose legs share an origin no mark tells here: whatever that turns on is told as untold until the case is judged,
    // as a line above whoever issued a rule that one of them names.
    const board = (await w.done("ann", createEntity, { kind: "body", label: "Harbor Board", aliases: [] })).entity;
    const rule = await normIn(w, document, { kind: "policy", citation: "Harbor rules 1", issuer: { entity: board } });
    const { question } = await legsOf(w, [target, { kind: "standard", norm: rule, portion: null }], [document]);
    const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
    const draft = await drafted(w, [question], [document]);
    await w.pass(SECOND);
    const of = kept(await composed(w, draft, { as }, "ann", worded(question)));
    const look = (after: C.MovedMark | null) => {
      const { causes, untold, mark } = C.whatMoved(checksOf(w), of, after);
      assert.deepEqual(causes, []);
      return { untold, mark };
    };
    assert.equal(look(null).untold, false);
    const [pier, city] = [
      (await w.done("ann", createEntity, { kind: "body", label: "Pier Board", aliases: [] })).entity,
      (await w.done("ann", createEntity, { kind: "institution", label: "Port City", aliases: [] })).entity,
    ];
    const line = async (from: string, basis: object) => {
      await w.done("ann", recordLine, {
        ...{ kind: "part_of", from, to: city, role: null, capacity: null, title: null },
        ...{ valid: { valid: {} }, basis },
      } as never);
      await w.settle();
    };
    const known = { testimony: { author: "ann", statement: "I know." } };
    await line(pier, known);
    assert.equal(look(null).untold, false, "a line above a body that issued none of its rules");
    const { document: letter } = await bring(w, "The Board is the City's.", { limitedTo: [DUES] });
    await line(board, { passage: { document: letter, extent: paragraph(0) } });
    assert.equal(look(null).untold, false, "one that only another project may see");
    await line(board, known);
    const second = look(null);
    assert.deepEqual([second.untold, look(second.mark).untold], [true, false]);
  },

  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  // canon:sxt8qr — What a leg may rest on, and nothing else
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "that an event met a duty is said by who matched them, over the documents of both, and is to be cited again once it is matched otherwise":
    async (state, env) => {
      const w = world(state, env);
      const port = await portOf(w);
      const { document: code, norm } = await normOf(w, {});
      const papers = await Promise.all(
        ["2026-11-20", "2026-11-25"].map(async (on, at) => {
          const text = `The piers were inspected on November ${on.slice(8)}, 2026.\n\nVisit ${at}.`;
          const { document } = await capture(w, `https://port.example.gov/visit-${at}`, text);
          return { document, event: await inspectedOn(w, document, port, on) };
        }),
      );
      const [first = assert.fail("no visit"), second = assert.fail("no second visit")] = papers;
      const duties = [await dutyOf(w, port, norm), await dutyOf(w, port, norm)];
      const targets: object[] = [];
      for (const duty of duties) {
        await matched(w, duty, first.event);
        targets.push(await derivedOf(w, duty, "metBy"));
      }
      const documents = [code, first.document];
      const { question, legs, materials } = await legsOf(w, targets, documents);
      const { target, connection } = legs[0] as Leg<"connection">;
      assert.match(target.kind === "derived_connection" ? target.asOf : "", /^\d{4}-\d\d-\d\d$/);
      assert.deepEqual(connection, {
        from: "the duty of Port of Port Ellery (Inspect every pier)",
        relationship: "was met by",
        to: "an inspection of 2026-11-20, concerning Port of Port Ellery",
        asserted: { by: "a member of the team", says: "This event met it." },
        heldIn: materials.map(({ sha256 }) => sha256),
      });

      const draft = await drafted(w, [question], documents);
      await w.pass(SECOND);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const of = kept(await composed(w, draft, { as }, "ann", worded(question)));
      assert.deepEqual(C.whatMoved(checksOf(w), of, null).causes, []);
      for (const duty of duties) await matched(w, duty, second.event);
      assert.deepEqual(C.whatMoved(checksOf(w), of, null).causes, ["finding_moved"]);
      // Everything that stands in the way is told at once, and each by its leg.
      // canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
      const again = await composed(w, draft);
      assert.deepEqual(
        again.wants.flatMap((want) => (want.want === "cited_again" ? [[want.finding, want.leg]] : [])),
        [
          [question, 0],
          [question, 1],
        ],
      );
      assert.ok(!wants(again).includes("readable materials"));
    },

  // canon:exh7c2 — Every world date-time is held with its precision and its zone
  "an event of an evening is told by its day in the team's zone, and not by the next day's elsewhere": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const port = await portOf(w);
    const { document: code, norm } = await normOf(w, {});
    const text = "The piers were inspected at 8:30 in the evening of November 20, 2026.";
    const { document } = await capture(w, "https://port.example.gov/visit", text);
    const duty = await dutyOf(w, port, norm);
    await matched(w, duty, await inspectedOn(w, document, port, "2026-11-21T00:30:00Z"));
    const { legs } = await legsOf(w, [await derivedOf(w, duty, "metBy")], [code, document]);
    const { connection } = legs[0] as Leg<"connection">;
    assert.equal(connection.to, "an inspection of 2026-11-20, concerning Port of Port Ellery");
  },

  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  "a standard that is sold goes along as the passages relied on where a duty rests on it, and no leg names it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const port = await portOf(w);
    const detail = { designation: "PC 7", edition: "2020", editionDate: null, access: "paywalled", target: null };
    const { document: code, norm } = await normOf(w, { kind: "standard", citation: "PC 7-2020", detail });
    const { document } = await capture(w, "https://port.example.gov/visit", "The piers were inspected.\n\nVisit.");
    const duty = await dutyOf(w, port, norm);
    const occurrence = { kind: "occurrence", obligation: duty, occurrence: await occurrenceOf(w, duty) };
    await matched(w, duty, await inspectedOn(w, document, port, "2026-11-20"));
    for (const [target, documents] of [
      [occurrence, [code]],
      [await derivedOf(w, duty, "metBy"), [code, document]],
    ] as const) {
      const { materials } = await legsOf(w, [target], documents);
      assert.deepEqual(
        materials.map((one) => [one.document, one.travels.as, one.text === null]),
        documents.map((one) => [one, one === code ? "passages_only" : "whole", one === code]),
      );
    }
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a use of a power that its member took back on a later day stands no more, and the case is told so": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const port = await portOf(w);
    const { document: code, norm } = await normOf(w, {});
    const { document } = await capture(w, "https://port.example.gov/waiver", "The visit was waived.\n\nWaiver.");
    const event = await inspectedOn(w, document, port, "2026-11-20", "waiver");
    const source = { kind: "norm", norm, path: null };
    const power = await dutyOf(w, port, norm, { modality: "power", source });
    const use = async (linked: boolean) =>
      await w.done("ann", linkUse, { obligation: power, event, linked, reason: "The waiver says so." });
    await use(true);
    const { again, moved } = await preparedOn(w, [await derivedOf(w, power, "usedIn")], [code, document]);
    await w.pass(3 * 24 * 60 * 60 * SECOND);
    await use(false);
    await w.pass(SECOND);
    assert.deepEqual((await moved())[0], ["finding_moved"]);
    assert.ok(wants((await again()).made).includes("cited_again"));
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a duty since withdrawn and an event since canceled are said to be so, and judging finds what the look finds": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const port = await portOf(w);
    const { document: code, norm } = await normOf(w, {});
    const { document } = await capture(w, "https://port.example.gov/visit", "The piers were inspected.\n\nVisit.");
    const event = await inspectedOn(w, document, port, "2026-11-20");
    const [first, second] = [await dutyOf(w, port, norm), await dutyOf(w, port, norm)];
    const occurrence = { kind: "occurrence", obligation: first, occurrence: await occurrenceOf(w, first) };
    for (const duty of [first, second]) await matched(w, duty, event);
    const targets = [occurrence, await derivedOf(w, first, "metBy"), await derivedOf(w, second, "metBy")];
    const { again, moved } = await preparedOn(w, targets, [code, document]);

    await w.done("ann", withdrawObligation, { obligation: first, reason: "It isn't owed." });
    await w.pass(SECOND);
    assert.deepEqual(await moved(), [["finding_moved"], [0, 1]]);
    const { legs } = await again();
    const since = "since withdrawn from the team's record";
    assert.equal((legs[0] as Leg<"occurrence">).occurrence.duty, `Inspect every pier (${since})`);
    assert.equal(
      (legs[1] as Leg<"connection">).connection.from,
      `the duty of Port of Port Ellery (Inspect every pier), ${since}`,
    );

    const attestation = { testimony: { basis: "It was called off." } };
    await w.done("ann", setStatus, { event, status: "canceled", attestation } as never);
    await w.pass(SECOND);
    assert.deepEqual(await moved(), [["finding_moved"], [0, 1, 2]]);
    const { to, relationship, asserted } = ((await again()).legs[2] as Leg<"connection">).connection;
    assert.deepEqual(
      [to, relationship, asserted.says],
      [
        "an inspection on a day not known, concerning Port of Port Ellery, canceled",
        "was matched to",
        "This event was said to meet it, and isn't known to have taken place.",
      ],
    );
  },

  // canon:fef1ad — The outside reviewer
  "a duty that stands on a member's word alone is told to no reader outside, and one a law states is": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const port = await portOf(w);
    const { norm } = await normOf(w, {});
    const { document } = await capture(w, "https://port.example.gov/visit", "The piers were inspected.\n\nVisit.");
    const event = await inspectedOn(w, document, port, "2026-11-20");
    const source = { kind: "dependency", why: "It has to come first." };
    const cites: DraftCite[] = [];
    for (const duty of [await dutyOf(w, port, norm), await dutyOf(w, port, norm, { source })]) {
      await matched(w, duty, event);
      const question = await finding(w, [{ target: await derivedOf(w, duty, "metBy") } as never]);
      cites.push({ to: "finding", question } as never);
    }
    const { mayShow } = composerOf(checksOf(w) as never);
    assert.deepEqual(mayShow(TIPS, cites), [true, false]);
  },

  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  "a connection of two documents that name one firm says so, by which rule, and that both are held": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { entity } = await w.done("ann", createEntity, { kind: "institution", label: "Acme Dredging", aliases: [] });
    const documents: Id<string>[] = [];
    for (const name of ["lease", "minutes"]) {
      const text = `The ${name} of the Board.\n\nAcme Dredging signed the lease.`;
      const { document } = await capture(w, `https://port.example.gov/${name}`, text);
      const passage = { document, extent: paragraph(1) as never };
      await w.done("ann", testify, {
        document,
        entity,
        basis: "I know the firm.",
        reference: { passage, text: "Acme Dredging", key: null, name: "Acme Dredging" },
      });
      documents.push(document);
    }
    await w.done("ann", deriveThrough, { entity, bound: null });
    const [document = assert.fail("no document")] = documents;
    const { items } = await w.done("ann", connectionsOf, { of: document, after: null, limit: 10 });
    const derived = items.find((one) => one.derivation !== null) ?? assert.fail("none was derived");
    const { id, kind: relationship, from, to, derivation } = derived;
    const target = { kind: "derived_connection", id, relationship, from, to, ...derivation };
    const { legs, materials } = await legsOf(w, [target], documents);
    const { connection } = legs[0] as Leg<"connection">;
    assert.deepEqual([connection.from, connection.to].sort(), [
      "https://port.example.gov/lease",
      "https://port.example.gov/minutes",
    ]);
    assert.deepEqual(
      [connection.relationship, connection.asserted.says],
      ["names Acme Dredging, as does", "Both documents name Acme Dredging."],
    );
    assert.deepEqual([...connection.heldIn].sort(), materials.map(({ sha256 }) => sha256).sort());
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "what a case rests on is told its owner where something of it went with a letter's old file, and is in no text and no mark":
    async (state, env) => {
      const w = world(state, env);
      lettersOf(w);
      const port = await portOf(w);
      const { document: code, norm } = await normOf(w, {});
      const page = async (name: string, text: string) =>
        (await capture(w, `https://port.example.gov/${name}`, text)).document;
      const letter = await page("letter", "Acme Dredging signed.\n\nAcme Dredging was paid, and the code stands.");
      const other = await page("minutes", "Acme Dredging signed the lease.");
      const bill = await page("bill", "The port is inspected in March 2026.");
      const place = (document: string, para = 0) => ({ document, extent: paragraph(para) as never });

      // Read in the letter: that the code stood, which mention is on point, how settled the figure is, and that a visit
      // was called off.
      const known = { norm, through: "2025-12-31", source: place(letter, 1), reason: "It says so." };
      await w.done("ann", recordKnownThrough, known);
      const { entity } = await w.done("ann", createEntity, {
        kind: "institution",
        label: "Acme Dredging",
        aliases: [],
      });
      const named = (document: string, para: number) => ({
        passage: place(document, para),
        text: "Acme Dredging",
        key: null,
        name: "Acme Dredging",
      });
      const joined = async (...of: readonly (readonly [string, number])[]) => {
        for (const [document, para] of of)
          await w.done("ann", testify, {
            document,
            entity,
            basis: "I know the firm.",
            reference: named(document, para) as never,
          });
        await w.done("ann", deriveThrough, { entity, bound: null });
        const { items } = await w.done("ann", connectionsOf, { of: letter, after: null, limit: 10 });
        const one = items.find(({ derivation }) => derivation !== null) ?? assert.fail("none was derived");
        const { id, kind: relationship, from, to, derivation } = one;
        return { kind: "derived_connection", id, relationship, from, to, ...derivation } as const;
      };
      const chosen = async ({ id, from }: { readonly id: string; readonly from: string }, para: number) => {
        const end = from === letter ? "from" : "to";
        await w.done("ann", chooseMention, { connection: id, end, reference: named(letter, para) as never });
      };
      await chosen(await joined([other, 0], [letter, 0], [letter, 1]), 1);
      const paid = await sheet(w, "paid.csv", [column("vendor")], ["Acme"], true);
      const standing = { standing: "final", words: "was paid", passage: place(letter, 1) };
      await w.done("ann", stateTableData, {
        ...{ table: paid.ref.table, capture: paid.capture, focus: null },
        said: { standing, resolution: null, sourceDate: null },
      });
      const visit = await inspectedOn(w, bill, port, "2026-03-02");
      // Another visit is known by the letter alone, so it goes with it.
      await inspectedOn(w, letter, port, "2026-03-05");
      const dated = { passage: place(letter, 1), kind: "meeting", value: day("2026-03-02"), method: "read" };
      const { id: datedFact } = await w.done("ann", askForDate, dated as never);
      const attestation = { datedFact, passage: null };
      await w.done("ann", setStatus, { event: visit, status: "canceled", attestation } as never);
      const asked = { kind: "dependency", why: "The audit needs it." };
      const obligation = await dutyOf(w, port, norm, { source: asked });
      await matched(w, obligation, visit);

      const note = await passageGone(w, letter);
      await w.settle();
      const connection = await joined([letter, 0]);
      const calculation = await calculated(w, { inputs: [{ name: "paid", ref: paid.ref }] });
      const slots = slotsOf(w);
      slots.determined = { ...NOTHING_DETERMINED, undetermined: ["DTM-1" as Id<string>] };
      slots.determined = { ...slots.determined, waiting: [{ determination: "DTM-2" as Id<string> }] };
      slots.removed = [note];
      const targets = [{ kind: "standard", norm, portion: null }, connection, { kind: "calculation", calculation }];
      targets.push({ kind: "occurrence", obligation, occurrence: await occurrenceOf(w, obligation) } as never);
      const about = [{ entity: port }] as never;
      const question = await finding(
        w,
        targets.map((target) => ({ target }) as never),
        { about },
      );
      const draft = await drafted(w, [question], [code, letter, other, paid.document]);
      await w.pass(SECOND);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const instant = at(w.clock.now());
      const read = async () => {
        const made = await composed(w, draft, { as, at: instant }, "ann", worded(question));
        const { notices } = await judged(w, made);
        const left = notices.flatMap((one) => (one.notice === "rests_on_what_is_left" ? [one] : []));
        for (const one of left) assert.deepEqual(one.removed, [note]);
        const { derived } = made.pins as unknown as { readonly derived: readonly { readonly mark: string }[] };
        assert.deepEqual(wants(made), []);
        assert.ok(!JSON.stringify(made).includes('"went"'));
        return { what: left.map(({ what }) => what), text: made.text, marks: derived.map(({ mark }) => mark) };
      };
      const told = await read();
      const met = { finding: question, leg: 3 };
      const rest = [
        ...[{ finding: question, leg: 0 }, met, { calculation }, { timelineOf: port }, { event: visit }],
        ...[{ determination: "DTM-1" }, { determination: "DTM-2" }],
      ];
      assert.deepEqual(told.what, [rest[0], { finding: question, leg: 1 }, ...rest.slice(1)]);
      // Once a member chose again nothing is told of the connection, and what the case says and seals of it is the same.
      await chosen(connection, 0);
      assert.deepEqual(await read(), { ...told, what: rest });
    },
});
const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
