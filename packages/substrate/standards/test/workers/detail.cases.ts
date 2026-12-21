// What standards' validators hold and refuse, seen through the core's acts: a standard's own detail, a clause's
// force, and a body's adoption of an edition; and an adoption's detail as standards reads it.
import assert from "node:assert/strict";
import {
  type Adoption,
  declareNorm,
  holdPortion,
  normsOfKinds,
  readNorm,
  recordAdoption,
  recordForce,
} from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { adoptionDetail, type StandardDetail } from "../../contract.ts";
import {
  act,
  attestedEvent,
  captured,
  declaration,
  detail,
  entity,
  norm,
  PROJECT_A,
  page,
  refusedWith,
  standard,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

const EXACT = { value: "48", sign: "+", precision: "exact", unit: "hours" };
const RANGE = { low: "40", high: "50", sign: "+", precision: "range", unit: "percent" };

/** A target set by the standard's issuer, each passage on the first page of the document given. */
const target = (doc: string, over: Record<string, unknown> = {}) => ({
  metric: { words: "response time", cites: page(doc, 0) },
  threshold: { comparator: "at_most", figure: EXACT, cites: page(doc, 0) },
  period: { words: "each calendar year", cites: page(doc, 0) },
  definition: { stated: false },
  ...over,
});

export const Cases = casesObject({
  // canon:4xfetv — A standard is held at its edition, with its designation as its issuer writes it, and an edition is never defaulted
  // canon:b0cqe7 — Edition, citation, adoption and access are held whatever is held of the text
  // canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
  "a standard holds its designation and edition as written, trimmed, its edition's date, its access and a target":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const held = await standard(
        w,
        {
          designation: "  MHSI Standard 101 ",
          edition: " 2020 edition ",
          editionDate: { date: "2020-01-01", cites: page(doc, 0) },
          access: "paywalled",
          target: target(doc),
        },
        {},
        doc,
      );
      const kept = held.detail as unknown as StandardDetail;
      assert.deepEqual(
        [kept.designation, kept.edition, kept.access],
        ["MHSI Standard 101", "2020 edition", "paywalled"],
      );
      assert.deepEqual(kept.editionDate, { date: "2020-01-01", cites: page(doc, 0) });
      assert.deepEqual(kept.target?.threshold, { comparator: "at_most", figure: EXACT, cites: page(doc, 0) });
      // canon:xxjdjy — Whether a target was met is a calculation, and the norm holds the target and never computes it
      assert.equal("met" in (kept.target as object), false);
      const within = await standard(
        w,
        {
          target: target(doc, {
            threshold: { comparator: "within", figure: RANGE, cites: page(doc, 0) },
            definition: { cites: page(doc, 0) },
          }),
        },
        {},
        doc,
      );
      assert.deepEqual((within.detail as unknown as StandardDetail).target?.definition, { cites: page(doc, 0) });
      const unrecorded = await standard(w, { access: null }, {}, doc);
      assert.equal((unrecorded.detail as unknown as StandardDetail).access, null);
    },

  // canon:b0cqe7 — Edition, citation, adoption and access are held whatever is held of the text
  "a standard held cited keeps its edition and access, and names no passage of a text it does not hold": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const cited = await wrote(
      w,
      declareNorm,
      declaration([], {
        kind: "standard",
        citation: "MHS 101",
        held: { state: "cited", citedBy: whole(doc) },
        detail: detail({ access: "reading_room" }),
      }),
    );
    assert.deepEqual(
      [(cited.detail as unknown as StandardDetail).edition, (cited.detail as unknown as StandardDetail).access],
      ["2020", "reading_room"],
    );
    refusedWith(
      await act(
        w,
        declareNorm,
        declaration([], {
          kind: "standard",
          citation: "MHS 101",
          held: { state: "cited", citedBy: whole(doc) },
          detail: detail({ editionDate: { date: "2020-01-01", cites: page(doc, 0) } }),
        }),
      ),
      "detail_refused",
    );
  },

  "a standard's detail is refused on each of its grounds, and nothing is held": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const other = captured(w);
    const cases: Record<string, unknown>[] = [
      { designation: "" },
      { designation: "x".repeat(201) },
      { designation: 101 },
      { edition: null },
      { edition: "  " },
      { edition: "x".repeat(51) },
      { editionDate: { date: "2020-02-30", cites: page(doc, 0) } },
      { editionDate: { date: "2020-01-01", cites: page(other, 0) } },
      { editionDate: "2020-01-01" },
      { access: "members_only" },
      { target: target(doc, { threshold: { comparator: "about", figure: EXACT, cites: page(doc, 0) } }) },
      { target: target(doc, { threshold: { comparator: "within", figure: EXACT, cites: page(doc, 0) } }) },
      { target: target(doc, { threshold: { comparator: "at_least", figure: RANGE, cites: page(doc, 0) } }) },
      {
        target: target(doc, { threshold: { comparator: "at_most", figure: { value: "4.8.1" }, cites: page(doc, 0) } }),
      },
      { target: target(doc, { metric: { words: "", cites: page(doc, 0) } }) },
      { target: target(doc, { period: { words: "yearly", cites: page(other, 0) } }) },
      { target: target(doc, { definition: { stated: true } }) },
      { target: "48 hours" },
      { family: "MHS" },
    ];
    for (const over of cases)
      refusedWith(
        await act(w, declareNorm, declaration(whole(doc), { kind: "standard", detail: detail(over) })),
        "detail_refused",
        JSON.stringify(over),
      );
    for (const given of [null, "MHS 101", [detail()]])
      refusedWith(
        await act(w, declareNorm, declaration(whole(doc), { kind: "standard", detail: given })),
        "detail_refused",
        JSON.stringify(given),
      );
    assert.deepEqual(
      value(normsOfKinds(w.norms, w.ctx.ann, { kinds: ["standard"], after: null, limit: 10 })).items,
      [],
    );
  },

  // canon:9qgwr6 — A clause's force is requires, recommends or allows, read from the text and cited
  "a clause's force is requires, recommends or allows, with no detail of its own": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const code = await standard(w, {}, {}, doc);
    for (const [path, force] of [
      ["4.1", "requires"],
      ["4.2", "recommends"],
      ["4.3", "allows"],
    ] as const) {
      await wrote(w, holdPortion, { norm: code.id, path, passage: page(doc, 0), requires: [] });
      const held = await wrote(w, recordForce, {
        norm: code.id,
        path,
        force,
        cites: page(doc, 0),
        detail: null,
        reason: "The clause says so.",
      });
      assert.equal(held.force, force);
    }
    await wrote(w, holdPortion, { norm: code.id, path: "4.4", passage: page(doc, 0), requires: [] });
    const base = { norm: code.id, path: "4.4", cites: page(doc, 0), detail: null, reason: "The clause says so." };
    refusedWith(await act(w, recordForce, { ...base, force: "mandatory" }), "detail_refused");
    refusedWith(await act(w, recordForce, { ...base, force: "discretionary" }), "detail_refused");
    refusedWith(await act(w, recordForce, { ...base, force: "requires", detail: { holder: "x" } }), "detail_refused");
    assert.equal(value(await act(w, readNorm, { norm: code.id })).forces.length, 3);
  },

  // canon:4w31cw — An adoption records who adopted which edition, by what act, from when, with which local amendments, and in which mode
  // canon:xy4gby — Local amendments are portions of the adopting act that amend the adopted edition
  // canon:7z5tac — Adoption, of a standard
  "an adoption holds the edition, its local amendments in the adopting act, and its mode, as standards reads it":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const actDoc = captured(w);
      const code = await standard(w);
      const ordinance = await norm(w, { issuer: { entity: board } }, actDoc);
      await wrote(w, holdPortion, { norm: ordinance.id, path: "§ 3(b)", passage: page(actDoc, 0), requires: [] });
      const adopted = await wrote(w, recordAdoption, {
        norm: code.id,
        body: null,
        act: { norm: ordinance.id },
        cites: page(actDoc, 0),
        from: { date: "2021-07-01" },
        detail: { edition: " 2020 ", localAmendments: [" § 3(b) "], mode: "by_reference" },
        reason: "The board adopted the code by ordinance.",
      });
      const expected = { edition: "2020", localAmendments: ["§ 3(b)"], mode: "by_reference" };
      assert.deepEqual(adopted.detail, expected);
      assert.deepEqual(adoptionDetail(w.standards, w.ctx.bo, adopted), expected);
      for (const mode of ["voluntary", "by_accreditation"]) {
        const again = await wrote(w, recordAdoption, {
          norm: code.id,
          body: null,
          act: { norm: ordinance.id },
          cites: page(actDoc, 0),
          from: { date: "2021-07-01" },
          detail: { edition: "2020", localAmendments: [], mode },
          reason: "Adopted.",
        });
        assert.equal((again.detail as { mode: string }).mode, mode);
      }
    },

  // canon:kxdy96 — A contract's signing is not an adopting act, and a contract's commitment to a standard never puts it in force for the body
  "an adoption is refused another edition, no edition, an unknown mode, an amendment not in the act, or a contract's signing":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const contract = await entity(w, "contract", "Harbour dredging contract");
      const actDoc = captured(w);
      const code = await standard(w);
      const ordinance = await norm(w, { issuer: { entity: board } }, actDoc);
      const base = {
        norm: code.id,
        body: null,
        act: { norm: ordinance.id },
        cites: page(actDoc, 0),
        from: { date: "2021-07-01" },
        detail: { edition: "2020", localAmendments: [], mode: "by_reference" },
        reason: "Adopted.",
      };
      const signing = await attestedEvent(w, actDoc, "2021-06-01", "signing", [contract]);
      const meeting = await attestedEvent(w, actDoc, "2021-06-01", "meeting", [contract]);
      const signed = await attestedEvent(w, actDoc, "2021-06-01", "signing", [board]);
      const cases: Record<string, unknown>[] = [
        { detail: { edition: "2018", localAmendments: [], mode: "by_reference" } },
        { detail: { edition: "", localAmendments: [], mode: "by_reference" } },
        { detail: { localAmendments: [], mode: "by_reference" } },
        { detail: null },
        { detail: { edition: "2020", localAmendments: [], mode: "by_osmosis" } },
        { detail: { edition: "2020", localAmendments: ["§ 9"], mode: "by_reference" } },
        { detail: { edition: "2020", localAmendments: "§ 3", mode: "by_reference" } },
        { detail: { edition: "2020", localAmendments: [], mode: "by_reference", family: "x" } },
        {
          act: { event: meeting.id },
          body: board,
          detail: { edition: "2020", localAmendments: ["§ 3"], mode: "voluntary" },
        },
        { act: { event: signing.id }, body: board },
      ];
      for (const over of cases)
        refusedWith(await act(w, recordAdoption, { ...base, ...over }), "detail_refused", JSON.stringify(over));
      assert.equal((await act(w, recordAdoption, { ...base, act: { event: meeting.id }, body: board })).ok, true);
      assert.equal(
        (await act(w, recordAdoption, { ...base, act: { event: signed.id }, body: board })).ok,
        true,
        "a signing that concerns no contract may adopt",
      );
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "an adoption's detail is answered only for a standard, and not where its act is a norm the call may not see": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const code = await standard(w);
    const order = await norm(
      w,
      { kind: "policy", citation: "HSO 4/21", issuer: { entity: board }, restrictedTo: [PROJECT_A] },
      hidden,
    );
    const adopted = await wrote(w, recordAdoption, {
      norm: code.id,
      body: null,
      act: { norm: order.id },
      cites: whole(hidden),
      from: { date: "2021-07-01" },
      detail: { edition: "2020", localAmendments: [], mode: "voluntary" },
      reason: "Adopted by the order.",
    });
    assert.deepEqual(adoptionDetail(w.standards, w.ctx.ann, adopted), adopted.detail);
    assert.equal(adoptionDetail(w.standards, w.ctx.bo, adopted), null);
    const actDoc = captured(w);
    const ordinance = await norm(w, { issuer: { entity: board } }, actDoc);
    const law = await norm(w, { citation: "P.E.B.L. § 14", issuer: { entity: board } }, captured(w));
    const ofLaw: Adoption = await wrote(w, recordAdoption, {
      norm: law.id,
      body: null,
      act: { norm: ordinance.id },
      cites: whole(actDoc),
      from: { date: "2021-07-01" },
      detail: null,
      reason: "Adopted.",
    });
    assert.equal(adoptionDetail(w.standards, w.ctx.ann, ofLaw), null);
  },
});
