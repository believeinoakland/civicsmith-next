// What a leg states of a thing that is no document: a standard, an occurrence of an obligation, and a connection the
// record derives.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity, testify } from "@civicsmith/substrate-entities";
import { holdPortion } from "@civicsmith/substrate-norms";
import {
  declareObligation,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  obligationKinds,
  occurrencesOf,
} from "@civicsmith/substrate-obligations";
import { recordLine } from "@civicsmith/substrate-organisations";
import { connectionsOf, deriveThrough } from "@civicsmith/substrate-ties";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, SECOND, value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import * as C from "../../contract.ts";
import { composed, drafted, finding, kept, normOf, wants, worded } from "./support.ts";
import { checksOf, world } from "./world.ts";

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
/** A duty of an office to inspect its piers once, under a norm. */
const dutyOf = async (w: World, port: string, norm: string): Promise<Id<"DUT">> =>
  (
    await w.done("ann", declareObligation, {
      clause: "each year",
      fields: {
        modality: "duty",
        obligor: port,
        obligee: null,
        actingFor: null,
        performance: { act: "Inspect every pier", moneyFacts: [], reaches: [] },
        source: { kind: "norm", norm, path: null },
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
      },
    } as never)
  ).obligation as never;
/** The one occurrence of a duty. */
async function occurrenceOf(w: World, obligation: string): Promise<string> {
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const all = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const [first] = (all as unknown as { readonly occurrences: readonly { readonly key: string }[] }).occurrences;
  return first?.key ?? assert.fail("the duty has no occurrence");
}
/** An inspection that a document states on a day, held as an event concerning a body. */
async function inspectedOn(w: World, document: string, about: string, value: string): Promise<string> {
  const passage = { document, extent: paragraph(0) };
  const when = { value, precision: "day", zone: "America/Los_Angeles" };
  const date = { passage, kind: "meeting", value: when, method: "read" };
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind: "inspection", status: "scheduled", passage, date, directness: "direct" },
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
      const { question, legs, materials } = await legsOf(w, [target], [document], [{ entity: port }]);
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
      assert.deepEqual([binding.answer, binding.body], ["benchmark", "Port of Port Ellery"]);
      assert.match(binding.because, /^as of \d{4}-\d\d-\d\d, nothing in the team's record puts this in force for it$/);
      const [material] = materials;
      assert.deepEqual(
        [material?.travels.as, material?.text, material?.travels.as === "passages_only" && material.travels.access],
        ["passages_only", null, "paywalled"],
      );
      // Its passages are quoted, so somebody looks through it first as through any other.
      assert.ok(wants(await composed(w, await drafted(w, [question], []))).includes("home_details_check"));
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
  "an occurrence says the duty, who owes it and when it fell due, and names what its rule is held in": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const port = await portOf(w);
    const { document, norm } = await normOf(w, {});
    const obligation = await dutyOf(w, port, norm);
    const target = { kind: "occurrence", obligation, occurrence: await occurrenceOf(w, obligation) };
    const { question, legs, materials } = await legsOf(w, [target], [document]);
    assert.deepEqual((legs[0] as Leg<"occurrence">).occurrence, {
      duty: "Inspect every pier",
      owedBy: "Port of Port Ellery",
      owedTo: null,
      due: day("2026-12-01"),
      heldIn: [materials[0]?.sha256],
    });

    // Whose legs share an origin no mark tells here: whatever that turns on is told as untold until the case is judged.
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
    const board = (await w.done("ann", createEntity, { kind: "body", label: "Harbor Board", aliases: [] })).entity;
    const city = (await w.done("ann", createEntity, { kind: "institution", label: "Port City", aliases: [] })).entity;
    const line = {
      ...{ kind: "part_of", from: board, to: city, role: null, capacity: null, title: null },
      ...{
        valid: { valid: {} },
        basis: { testimony: { author: "ann", statement: "I know." } },
      },
    };
    await w.done("ann", recordLine, line as never);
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
      const match = async (obligation: string, event: string) =>
        await w.done("ann", matchOccurrence, {
          ...{ obligation, occurrence: await occurrenceOf(w, obligation), event, exception: null, payment: null },
          reason: "It is the one visit of the year.",
        });
      const { metBy } = obligationKinds(obligationsOf(w));
      const targets: object[] = [];
      for (const duty of duties) {
        await match(duty, first.event);
        await w.pass(SECOND);
        const owner = OBLIGATIONS_PACKAGE.name;
        const ask = { node: duty, kinds: [metBy], at: at(w.clock.now()), after: null, limit: 10 } as const;
        const { items } = value(neighbours(everyDimension(w), await w.as("ann"), owner, ask as never));
        const [met = assert.fail("nothing met the duty")] = items;
        targets.push({
          ...{ kind: "derived_connection", id: met.id, relationship: metBy, from: met.from, to: met.to },
          ...met.derivation,
        });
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
      for (const duty of duties) await match(duty, second.event);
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
});
const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
