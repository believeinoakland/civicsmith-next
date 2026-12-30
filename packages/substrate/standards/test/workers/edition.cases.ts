// Which edition of a standard was in force for a body on a date, from the body's adoptions of every edition of its
// designation, with the adoption it rests on and the lag; undetermined, naming the adoptions, when none or two decide
// or a start cannot be read.
import assert from "node:assert/strict";
import type { EntityId } from "@civicsmith/substrate-entities";
import { recordAdoption, withdrawBinding } from "@civicsmith/substrate-norm-binding";
import type { Norm } from "@civicsmith/substrate-norms";
import { attest } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { editionAt, editionInForce } from "../../contract.ts";
import {
  act,
  attestedEvent,
  captured,
  entity,
  event,
  givesWay,
  norm,
  PROJECT_A,
  page,
  refusedWith,
  standard,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** A body's adopting resolution, its issuer the body, its text a fresh document, and each cited as one of its own. */
async function ordinance(w: World, body: string) {
  const doc = captured(w);
  return { act: await norm(w, { issuer: { entity: body }, citation: `Resolution of ${doc}` }, doc), doc };
}

/** Records the act's adoption of the standard's edition from the start given. */
function adopt(
  w: World,
  code: Norm,
  by: { readonly act: Norm; readonly doc: string },
  from: Record<string, unknown>,
  edition = (code.detail as { edition: string }).edition,
) {
  return wrote(w, recordAdoption, {
    takes: { whole: true },
    norm: code.id,
    body: null,
    act: { norm: by.act.id },
    cites: whole(by.doc),
    from,
    detail: { edition, localAmendments: [], mode: "by_reference" },
    reason: "The board adopted the code by ordinance.",
  });
}

const dated = (code: string, date: string) => ({ editionDate: { date, cites: page(code, 0) } });

export const Cases = casesObject({
  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  "the adoption that started last on or before the date decides, with the lag from the edition's own date": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const doc2020 = captured(w);
    const code2020 = await standard(w, dated(doc2020, "2020-01-01"), {}, doc2020);
    const code2023 = await standard(w, { edition: "2023" }, { citation: "MHS 101-2023" });
    const first = await adopt(w, code2020, await ordinance(w, board), { date: "2021-07-01" });
    const at = (date: string) =>
      value(editionAt(w.standards, w.ctx.ann, { designation: "MHS 101", body: board, date }));
    assert.deepEqual(at("2022-01-01"), {
      answer: "edition",
      standard: code2020.id,
      edition: "2020",
      adoption: first.id,
      through: null,
      lagDays: 547,
      removed: [],
    });
    assert.equal(at("2021-07-01").answer, "edition", "from the start's own day");
    assert.deepEqual(at("2021-06-30"), { answer: "undetermined", why: "none_decides", adoptions: [], removed: [] });
    const later = await adopt(w, code2023, await ordinance(w, board), { date: "2024-03-01" });
    assert.deepEqual(at("2025-01-01"), {
      answer: "edition",
      standard: code2023.id,
      edition: "2023",
      adoption: later.id,
      through: null,
      lagDays: null,
      removed: [],
    });
    assert.equal((at("2023-01-01") as { edition?: string }).edition, "2020");
    const byNorm = value(
      await act(w, editionInForce, { designation: null, standard: code2020.id, body: board, date: "2025-01-01" }),
    );
    assert.deepEqual(byNorm, at("2025-01-01"), "one of its editions' norms reads every edition of the designation");
    const byName = value(
      await act(w, editionInForce, { designation: " MHS 101 ", standard: null, body: board, date: "2023-01-01" }),
    );
    assert.deepEqual(byName, at("2023-01-01"));
    assert.deepEqual(
      value(editionAt(w.standards, w.ctx.ann, { designation: " MHS 101 ", body: board, date: "2023-01-01" })),
      at("2023-01-01"),
      "editionAt trims the designation as the op does",
    );
    // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
    const renamed = await entity(w);
    const ofRenamed = { designation: "MHS 101", body: renamed, date: "2025-01-01" };
    assert.equal(value(editionAt(w.standards, w.ctx.ann, ofRenamed)).answer, "undetermined");
    w.corrected.set(board, renamed);
    const both = [value(editionAt(w.standards, w.ctx.ann, ofRenamed)), at("2025-01-01")];
    assert.deepEqual(both, [byNorm, byNorm], "what an office adopted counts for the one it was corrected to");
    // canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
    await wrote(w, withdrawBinding, { fact: later.id, reason: "Recorded against the wrong board." });
    assert.equal((at("2025-01-01") as { edition?: string }).edition, "2020", "a withdrawn adoption decides nothing");
  },

  // canon:kbbgga — A law that a body passed and a standard that it adopted hold for its departments too, on the same terms as its policies
  "an edition that the city adopted holds for its departments; where a department adopted another, two decide, and of a body it is only perhaps part of it can't be told":
    async (s) => {
      const w = await world(s);
      const [city, department, office] = [await entity(w), await entity(w), await entity(w)];
      const [older, newer] = [await standard(w), await standard(w, { edition: "2023" }, { citation: "MHS 101-2023" })];
      const byCity = await adopt(w, older, await ordinance(w, city), { date: "2021-07-01" });
      w.parts.push({ line: "REL-2026-0001", from: department, of: city, to: "2030-12-31" });
      w.parts.push({ line: "REL-2026-0002", from: office, of: city, to: null });
      const at = (body: EntityId, date = "2024-01-01") =>
        value(editionAt(w.standards, w.ctx.ann, { designation: "MHS 101", body, date }));
      const through = { body: city, lines: ["REL-2026-0001"], part: "yes" };
      const its = at(department);
      assert.deepEqual(its.answer === "edition" && [its.edition, its.adoption, its.through], [
        "2020",
        byCity.id,
        through,
      ]);
      const open = { answer: "undetermined", why: "part_undetermined", adoptions: [byCity.id], removed: [] };
      assert.deepEqual(at(office), open);
      await adopt(w, older, await ordinance(w, office), { date: "2022-01-01" });
      assert.equal(at(office).answer, "edition", "the same edition, whatever the city's comes to");
      const own = await adopt(w, newer, await ordinance(w, department), { date: "2023-01-01" });
      const both = { answer: "undetermined", why: "two_decide", adoptions: [own.id, byCity.id], removed: [] };
      const [asked, told] = [at(department), both];
      assert.deepEqual(asked.answer === "undetermined" && { ...asked, adoptions: [...asked.adoptions].sort() }, {
        ...told,
        adoptions: [...told.adoptions].sort(),
      });
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "an older edition is answered with what went of the later one's adoption, to whoever may be told of the body": async (
    s,
  ) => {
    const w = await world(s);
    const [board, letter] = [await entity(w), captured(w)];
    const [older, later] = [await standard(w), await standard(w, { edition: "2023" }, { citation: "MHS 101-2023" })];
    await adopt(w, older, await ordinance(w, board), { date: "2021-07-01" });
    // The letter and a member's testimony both attest the vote, so the event stays once the letter's file gave way.
    const voted = await attestedEvent(w, letter, "2024-02-01", "vote", [board]);
    const attestation = { testimony: { basis: "I was there.", date: "2024-02-01" } };
    await wrote(w, attest, { event: voted.id, attestation });
    await wrote(w, recordAdoption, {
      takes: { whole: true },
      ...{ norm: later.id, body: board, act: { event: voted.id }, cites: page(letter, 0) },
      ...{ from: { date: "2024-03-01" }, reason: "The board voted it in." },
      detail: { edition: "2023", localAmendments: [], mode: "by_reference" },
    });
    const at = (ctx = w.ctx.ann) => {
      const read = value(editionAt(w.standards, ctx, { designation: "MHS 101", body: board, date: "2025-01-01" }));
      return [read.answer === "edition" ? read.edition : read.why, read.removed];
    };
    assert.deepEqual([at(), at(w.ctx.bo)], Array(2).fill(["2023", []]));
    await givesWay(w, letter);
    assert.deepEqual(at(), ["2020", [{ went: "passage", document: letter, on: "2026-12-21" }]]);
    assert.deepEqual(at(w.ctx.bo), ["2020", []]);
  },

  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  "two adoptions of different editions starting on one day are undetermined, naming both; of one edition, it decides":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const code2020 = await standard(w);
      const code2023 = await standard(w, { edition: "2023" }, { citation: "MHS 101-2023" });
      const one = await adopt(w, code2020, await ordinance(w, board), { date: "2024-03-01" });
      const again = await adopt(w, code2020, await ordinance(w, board), { date: "2024-03-01" });
      const at = (date: string) =>
        value(editionAt(w.standards, w.ctx.ann, { designation: "MHS 101", body: board, date }));
      assert.deepEqual(at("2025-01-01"), {
        answer: "edition",
        standard: code2020.id,
        edition: "2020",
        adoption: one.id,
        through: null,
        lagDays: null,
        removed: [],
      });
      const other = await adopt(w, code2023, await ordinance(w, board), { date: "2024-03-01" });
      assert.deepEqual(at("2025-01-01"), {
        answer: "undetermined",
        why: "two_decide",
        adoptions: [one.id, again.id, other.id],
        removed: [],
      });
    },

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "a start at an event with no date, or a band holding the date, is undetermined, naming it": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const code = await standard(w);
    const by = await ordinance(w, board);
    const plain = await adopt(w, code, by, { date: "2020-01-01" });
    const at = (date: string) =>
      value(editionAt(w.standards, w.ctx.ann, { designation: "MHS 101", body: board, date }));
    assert.equal(at("2025-06-15").answer, "edition");
    const month = await event(w, { value: "2025-06", precision: "edtf", zone: "America/Halifax" }, "vote");
    const banded = await adopt(w, code, by, { event: month.id });
    assert.deepEqual(at("2025-06-15"), {
      answer: "undetermined",
      why: "start_undetermined",
      adoptions: [banded.id],
      removed: [],
    });
    assert.deepEqual(at("2025-05-31"), {
      answer: "edition",
      standard: code.id,
      edition: "2020",
      adoption: plain.id,
      through: null,
      lagDays: null,
      removed: [],
    });
    assert.deepEqual(at("2025-07-01"), {
      answer: "edition",
      standard: code.id,
      edition: "2020",
      adoption: banded.id,
      through: null,
      lagDays: null,
      removed: [],
    });
    const undated = await event(w, null, "vote");
    const unread = await adopt(w, code, by, { event: undated.id });
    assert.deepEqual(at("2025-07-01"), {
      answer: "undetermined",
      why: "start_undetermined",
      adoptions: [unread.id],
      removed: [],
    });
  },

  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  "an adoption known only to have started by a day decides from that day": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const code = await standard(w);
    const by = await event(w, { value: "../2020-06-01", precision: "edtf", zone: "America/Halifax" }, "vote");
    const adopted = await adopt(w, code, await ordinance(w, board), { event: by.id });
    const at = (date: string) =>
      value(editionAt(w.standards, w.ctx.ann, { designation: "MHS 101", body: board, date }));
    assert.deepEqual(at("2020-05-31"), {
      answer: "undetermined",
      why: "start_undetermined",
      adoptions: [adopted.id],
      removed: [],
    });
    const { id: standardId } = code;
    const decided = {
      answer: "edition",
      standard: standardId,
      edition: "2020",
      adoption: adopted.id,
      through: null,
      lagDays: null,
      removed: [],
    };
    assert.deepEqual(at("2020-06-01"), decided);
  },

  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  "the lag is counted from a start at an event dated as one day, and is null for a start banded as several": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const code = await standard(w, dated(doc, "2020-01-01"), {}, doc);
    const at = (date: string) =>
      value(editionAt(w.standards, w.ctx.ann, { designation: "MHS 101", body: board, date }));
    const day = await event(w, "2021-06-15", "vote");
    const onDay = await adopt(w, code, await ordinance(w, board), { event: day.id });
    assert.deepEqual(at("2021-08-01"), {
      answer: "edition",
      standard: code.id,
      edition: "2020",
      adoption: onDay.id,
      through: null,
      lagDays: 531,
      removed: [],
    });
    const month = await event(w, { value: "2022-06", precision: "edtf", zone: "America/Halifax" }, "vote");
    const banded = await adopt(w, code, await ordinance(w, board), { event: month.id });
    assert.deepEqual(at("2022-08-01"), {
      answer: "edition",
      standard: code.id,
      edition: "2020",
      adoption: banded.id,
      through: null,
      lagDays: null,
      removed: [],
    });
  },

  // canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
  // canon:nxfm3b — An adoption cites the passage of the adopting act that states it, and the adopting body is that act's issuer
  "an adoption by an event whose attestation cites the passage decides the edition from the event's date": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const minutes = captured(w);
    const code = await standard(w);
    const meeting = await attestedEvent(w, minutes, "2022-01-01", "meeting", [board]);
    const adopted = await wrote(w, recordAdoption, {
      takes: { whole: true },
      norm: code.id,
      body: board,
      act: { event: meeting.id },
      cites: page(minutes, 0),
      from: { event: meeting.id },
      detail: { edition: "2020", localAmendments: [], mode: "voluntary" },
      reason: "The board adopted the code at its January meeting.",
    });
    const answer = value(editionAt(w.standards, w.ctx.bo, { designation: "MHS 101", body: board, date: "2024-06-01" }));
    assert.deepEqual([answer.answer, answer.answer === "edition" ? answer.adoption : null], ["edition", adopted.id]);
    assert.equal(
      value(editionAt(w.standards, w.ctx.bo, { designation: "MHS 101", body: board, date: "2021-06-01" })).answer,
      "undetermined",
    );
    refusedWith(
      await act(w, recordAdoption, {
        takes: { whole: true },
        norm: code.id,
        body: board,
        act: { event: meeting.id },
        cites: page(captured(w), 0),
        from: { event: meeting.id },
        detail: { edition: "2020", localAmendments: [], mode: "voluntary" },
        reason: "The board adopted the code at its January meeting.",
      }),
      "adopting_act_refused",
    );
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "an adoption whose act the caller may not see, and another body's, are neither read, named nor counted": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const county = await entity(w, "body", "Marlow County Commission");
    const code = await standard(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const order = await norm(
      w,
      { kind: "policy", citation: "HSO 4/21", issuer: { entity: board }, restrictedTo: [PROJECT_A] },
      hidden,
    );
    const secret = await adopt(w, code, { act: order, doc: hidden }, { date: "2022-01-01" });
    await adopt(w, code, await ordinance(w, county), { date: "2021-01-01" });
    const ask = { designation: "MHS 101", body: board, date: "2023-01-01" };
    assert.equal((value(editionAt(w.standards, w.ctx.ann, ask)) as { adoption: string }).adoption, secret.id);
    assert.deepEqual(value(editionAt(w.standards, w.ctx.bo, ask)), {
      answer: "undetermined",
      why: "none_decides",
      adoptions: [],
      removed: [],
    });
  },

  "the edition in force is refused an unknown body, a date not a date, and an ask naming neither or both": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const code = await standard(w);
    const law = await norm(w);
    refusedWith(
      editionAt(w.standards, w.ctx.ann, { designation: "MHS 101", body: "ENT-2026-9999" as never, date: "2023-01-01" }),
      "entity_unknown",
    );
    refusedWith(
      editionAt(w.standards, w.ctx.ann, { designation: "MHS 101", body: board, date: "2023-02-30" }),
      "date_malformed",
    );
    // With no edition of the designation held, none decides, and the body is not checked.
    assert.deepEqual(
      value(
        editionAt(w.standards, w.ctx.ann, {
          designation: "NFPA 1",
          body: "ENT-2026-9999" as never,
          date: "2023-01-01",
        }),
      ),
      { answer: "undetermined", why: "none_decides", adoptions: [], removed: [] },
    );
    const base = { designation: null, standard: null, body: board, date: "2023-01-01" };
    const cases: [Record<string, unknown>, string][] = [
      [{}, "arguments_malformed"],
      [{ designation: "MHS 101", standard: code.id }, "arguments_malformed"],
      [{ designation: "  " }, "arguments_malformed"],
      [{ date: 20230101 }, "arguments_malformed"],
      [{ standard: law.id }, "not_a_standard"],
      [{ standard: "STD-2026-9999" }, "norm_unknown"],
      [{ standard: code.id, body: "ENT-2026-9999" }, "entity_unknown"],
      [{ standard: code.id, date: "2023-1-1" }, "date_malformed"],
    ];
    for (const [over, code0] of cases)
      refusedWith(await act(w, editionInForce, { ...base, ...over }), code0, JSON.stringify(over));
  },
});
