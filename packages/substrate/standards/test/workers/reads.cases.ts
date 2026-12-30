// Standards' reads: one standard with its detail, its text kept inside the team where its access says so, and a page
// of the standards held under a designation and edition.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { editionAt, readStandard, standardsByDesignation } from "../../contract.ts";
import { act, captured, entity, norm, page, refusedWith, standard, value, whole, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:qczjb6 — What members read of a norm
  "a standard is read with its detail; a norm of another kind is not a standard": async (s) => {
    const w = await world(s);
    const code = await standard(w, { access: "free" });
    const read = value(await act(w, readStandard, { standard: code.id }, w.ctx.bo));
    assert.equal(read.norm.id, code.id);
    assert.deepEqual(read.detail, {
      designation: "MHS 101",
      edition: "2020",
      editionDate: null,
      access: "free",
      target: null,
    });
    const law = await norm(w);
    refusedWith(await act(w, readStandard, { standard: law.id }), "not_a_standard");
    refusedWith(await act(w, readStandard, { standard: "STD-2026-9999" }), "norm_unknown");
    refusedWith(await act(w, readStandard, { id: code.id }), "arguments_malformed");
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a reading-room or paywalled standard's text is answered to members alone; its edition and access to every caller":
    async (s) => {
      const w = await world(s);
      for (const access of ["reading_room", "paywalled"]) {
        const doc = captured(w);
        const code = await standard(w, { access }, {}, doc);
        const member = value(await act(w, readStandard, { standard: code.id }, w.ctx.bo));
        assert.deepEqual(member.norm.held, { state: "text", text: [whole(doc)] });
        const machine = value(await act(w, readStandard, { standard: code.id }, w.ctx.assistant));
        assert.deepEqual(machine.norm.held, { state: "text", text: [] }, access);
        assert.deepEqual([machine.detail.edition, machine.detail.access], ["2020", access]);
      }
      const doc = captured(w);
      const free = await standard(w, { access: "free" }, {}, doc);
      const open = value(await act(w, readStandard, { standard: free.id }, w.ctx.assistant));
      assert.deepEqual(open.norm.held, { state: "text", text: [whole(doc)] });
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:b0cqe7 — Edition, citation, adoption and access are held whatever is held of the text
  "a target and an edition's date of a text kept inside the team are answered to members alone, and the lag so": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const target = {
      metric: { words: "minutes from dispatch to arrival on scene", cites: page(doc, 0) },
      threshold: { comparator: "at_most", figure: { value: "8", sign: "+", precision: "exact" }, cites: page(doc, 0) },
      period: { words: "ninety percent of calls", cites: page(doc, 0) },
      definition: { stated: false },
    };
    const editionDate = { date: "2020-01-01", cites: page(doc, 0) };
    const code = await standard(w, { access: "paywalled", target, editionDate }, {}, doc);
    const member = value(await act(w, readStandard, { standard: code.id }, w.ctx.bo));
    assert.deepEqual([member.detail.target, member.detail.editionDate], [target, editionDate]);
    const machine = value(await act(w, readStandard, { standard: code.id }, w.ctx.assistant));
    assert.deepEqual(machine.detail, {
      designation: "MHS 101",
      edition: "2020",
      editionDate: null,
      access: "paywalled",
      target: null,
    });
    const listed = value(
      await act(
        w,
        standardsByDesignation,
        { designation: "MHS 101", edition: null, after: null, limit: 10 },
        w.ctx.assistant,
      ),
    );
    assert.deepEqual(listed.items[0]?.detail, machine.detail, "a listing answers the detail as the read does");
    const actDoc = captured(w);
    const ordinance = await norm(w, { issuer: { entity: board } }, actDoc);
    await wrote(w, recordAdoption, {
      takes: { whole: true },
      norm: code.id,
      body: null,
      act: { norm: ordinance.id },
      cites: whole(actDoc),
      from: { date: "2021-01-01" },
      detail: { edition: "2020", localAmendments: [], mode: "by_reference" },
      reason: "The board adopted the code by ordinance.",
    });
    const ask = { designation: "MHS 101", body: board, date: "2022-01-01" };
    const lag = (ctx: CallContext) => (value(editionAt(w.standards, ctx, ask)) as { lagDays: number | null }).lagDays;
    assert.equal(lag(w.ctx.bo), 366);
    assert.equal(lag(w.ctx.assistant), null, "the edition's date rests on a text the assistant may not read");
  },

  // canon:4xfetv — A standard is held at its edition, with its designation as its issuer writes it, and an edition is never defaulted
  "standards are listed by designation and edition as written, every edition its own norm, a page at a time": async (
    s,
  ) => {
    const w = await world(s);
    const first = await standard(w, { edition: "2018" });
    const second = await standard(w, { edition: "2020" });
    const third = await standard(w, { edition: "2023" });
    const fire = await standard(w, { designation: "NFPA 1", edition: "2021" }, { citation: "NFPA 1" });
    await norm(w);
    const page = async (args: Record<string, unknown>) =>
      value(
        await act(w, standardsByDesignation, { designation: null, edition: null, after: null, limit: 10, ...args }),
      );
    const ids = (p: { items: readonly { norm: { id: string } }[] }) => p.items.map((one) => one.norm.id);
    assert.deepEqual(ids(await page({ designation: "MHS 101" })), [first.id, second.id, third.id]);
    assert.deepEqual(ids(await page({ designation: " MHS 101 ", edition: "2020" })), [second.id]);
    assert.deepEqual(ids(await page({})), [first.id, second.id, third.id, fire.id]);
    assert.deepEqual(ids(await page({ designation: "mhs 101" })), []);
    assert.deepEqual(ids(await page({ edition: "2021" })), [fire.id]);
    const one = await page({ designation: "MHS 101", limit: 2 });
    assert.deepEqual([ids(one), one.next], [[first.id, second.id], second.id]);
    const two = await page({ designation: "MHS 101", limit: 2, after: one.next });
    assert.deepEqual([ids(two), two.next], [[third.id], null]);
    for (const limit of [0, 201, 1.5])
      refusedWith(
        await act(w, standardsByDesignation, { designation: null, edition: null, after: null, limit }),
        "arguments_malformed",
      );
    refusedWith(
      await act(w, standardsByDesignation, { designation: null, edition: null, after: "STD-2026-9999", limit: 10 }),
      "position_malformed",
    );
    refusedWith(
      await act(w, standardsByDesignation, { designation: 101, edition: null, after: null, limit: 10 }),
      "arguments_malformed",
    );
  },
});
