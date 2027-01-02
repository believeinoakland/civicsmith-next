// A machine's own words in what it proposes: told by all that its run had read, and removed for good once something of
// that is expunged. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptMoneyProposal,
  createSet,
  MONEY_PACKAGE,
  moneyExpungedUnderHold,
  openMoneyProposals,
  proposeToMoney,
  readSet,
  setAsideMoneyProposal,
} from "../../contract.ts";
import { act, day, document, fact, looked, onPage, refusedWith, type World, world, wrote } from "./support.ts";

const AXES = { figure: "$71", kind: "payment", phase: "actual", stage: "paid", basis: "cash" };
const UNREAD = { standing: "undetermined", why: "not_read" };
/** The proposals that a call is told, open or set aside, each as it was proposed. */
const told = async (w: World, ctx: CallContext, aside = false) =>
  (await looked(w, openMoneyProposals, { request: null, after: null, limit: 9, aside }, ctx)).items;
const propose = async (w: World, proposal: unknown) =>
  (await looked(w, proposeToMoney, { request: null, proposal }, w.ctx.assistant)).proposal;
const trailOf = async (w: World) =>
  (
    await wrote(w, createSet, {
      ...{ purpose: "trail", label: "Paving", concerns: null, focus: null },
      reason: "To follow it.",
    })
  ).set;

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a machine's words are told to whoever may see all that its run had read, and the rest of what it proposes to everyone":
    async (s) => {
      const w = await world(s);
      w.reads.seen =
        ({ caller }) =>
        () =>
          caller !== "bo" || "gone";
      const doc = document(w);
      const [set, paid] = [await trailOf(w), await fact(w, doc)];
      const settled = { standing: "final", words: "as audited", passage: onPage(doc, 4) };
      const ofDay = { ...AXES, period: day("2026-03-01"), standing: settled, passage: onPage(doc, 3) };
      const ofYear = {
        ...{ ...AXES, standing: UNREAD, passage: onPage(doc, 5) },
        period: { period: null, fiscal: { label: "FY2026", body: null } },
      };
      const why = "The letter names the same job.";
      const inclusion = await propose(w, { inclusion: { set, fact: paid, reason: why } });
      const byDay = await propose(w, { fact: ofDay });
      const byYear = await propose(w, { fact: ofYear });
      const seen = async (ctx: CallContext) => (await told(w, ctx)).map(({ id, proposal }) => [id, proposal]);
      assert.deepEqual(await seen(w.ctx.ann), [
        [inclusion, { inclusion: { set, fact: paid, reason: why } }],
        [byDay, { fact: ofDay }],
        [byYear, { fact: ofYear }],
      ]);
      // A label that is no more than a text is the machine's own, and the fact is nothing without it.
      assert.deepEqual(await seen(w.ctx.bo), [
        [inclusion, { inclusion: { set, fact: paid, reason: "" } }],
        [byDay, { fact: { ...ofDay, standing: { ...settled, words: "" } } }],
      ]);
      const list = { request: null, after: byYear, limit: 9 };
      refusedWith(await act(w, openMoneyProposals, list, w.ctx.bo), "position_malformed");
      refusedWith(
        await act(w, setAsideMoneyProposal, { proposal: byYear, reason: null }, w.ctx.bo),
        "proposal_unknown",
      );
      const asProposed = { taken: { uptake: "as_proposed" }, reason: "It is so." };
      refusedWith(await act(w, acceptMoneyProposal, { proposal: byYear, ...asProposed }, w.ctx.bo), "proposal_unknown");
      refusedWith(await act(w, acceptMoneyProposal, { proposal: byDay, ...asProposed }, w.ctx.bo), "text_malformed");
      // Why one was set aside may quote what was proposed, and a member takes up what they were told.
      await wrote(w, setAsideMoneyProposal, { proposal: inclusion, reason: "The letter says another job." });
      const why2 = async (ctx: CallContext) => (await told(w, ctx, true)).map(({ aside }) => aside?.reason);
      assert.deepEqual([await why2(w.ctx.ann), await why2(w.ctx.bo)], [["The letter says another job."], [null]]);
      await wrote(w, acceptMoneyProposal, { proposal: inclusion, ...asProposed }, w.ctx.bo);
      assert.deepEqual(
        (await looked(w, readSet, { set, at: null })).included.map(({ reason, by }) => [reason, by]),
        [["It is so.", "bo"]],
      );
      // What they weren't told is not theirs, and is told to nobody by their taking up the rest.
      const why3 = async (ctx: CallContext) =>
        (await told(w, ctx, true)).map(({ proposal }) => "inclusion" in proposal && proposal.inclusion.reason);
      assert.deepEqual([await why3(w.ctx.ann), await why3(w.ctx.bo)], [[why], [""]]);
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a machine may give no reason, and a member never does; and what stands for an amount is one": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const [set, paid] = [await trailOf(w), await fact(w, doc)];
    const silent = { inclusion: { set, fact: paid, reason: "" } };
    refusedWith(await act(w, proposeToMoney, { request: null, proposal: silent }), "arguments_malformed");
    await propose(w, silent);
    const whole = { ...AXES, period: day("2026-03-01"), standing: UNREAD, passage: onPage(doc, 3) };
    const words = { period: { value: "when Pat was paid", precision: "day", zone: "UTC" }, fiscal: null };
    for (const wrong of [
      { figure: "Paid to Pat Smith" },
      { kind: "a gift to Pat" },
      { basis: "as Pat said" },
      { period: words },
    ]) {
      const proposal = { fact: { ...whole, ...wrong } };
      const refused = await act(w, proposeToMoney, { request: null, proposal }, w.ctx.assistant);
      refusedWith(refused, "arguments_malformed");
      // The machine is told which of them it has to put right.
      const [first] = (refused as { readonly facts?: readonly { readonly code?: string }[] }).facts ?? [];
      assert.equal(first?.code, Object.keys(wrong)[0]);
    }
    await propose(w, { fact: { ...whole, standing: { standing: "final", words: "", passage: onPage(doc, 4) } } });
    assert.equal((await told(w, w.ctx.ann)).length, 2);
  },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a machine's words go for good from an instant on, and what a member made their own stays": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const set = await trailOf(w);
    const facts = [
      await fact(w, doc),
      await fact(w, doc, { figure: "$7.00" }),
      await fact(w, doc, { figure: "$8.00" }),
      await fact(w, doc, { figure: "$9.00" }),
    ];
    const including = (n: number, reason: string) => ({ inclusion: { set, fact: facts[n], reason } });
    const before = await propose(w, including(0, "Said early on."));
    w.clock.advance(5);
    const from = new Date(w.clock.now()).toISOString() as never;
    const [open, asProposed, edited] = [
      await propose(w, including(1, "Hush one.")),
      await propose(w, including(2, "Hush two.")),
      await propose(w, including(3, "Hush three.")),
    ];
    const byYear = { period: null, fiscal: { label: "FY2026", body: null } };
    const label = { fact: { ...AXES, period: byYear, standing: UNREAD, passage: onPage(doc, 5) } };
    await propose(w, label);
    const reason = "It is so.";
    await wrote(w, setAsideMoneyProposal, { proposal: asProposed, reason: "It says hush." });
    await wrote(w, acceptMoneyProposal, { proposal: asProposed, taken: { uptake: "as_proposed" }, reason });
    const own = { uptake: "edited", content: including(3, "The same job.") };
    await wrote(w, acceptMoneyProposal, { proposal: edited, taken: own, reason });
    const [given] = wordsForgetters(w.work).filter(({ owner }) => owner === MONEY_PACKAGE.name);
    const forget = async (ground: ExpungeGround["ground"], by: string = w.ctx.assistant.caller) => {
      const went = await given?.forget({ by, from }, { ground: { ground } as ExpungeGround, by: w.ctx.ann.caller });
      return went?.ok ? went.value : went?.code;
    };
    w.holds.add("whole");
    assert.equal(await forget("confidential"), "hold_in_place");
    assert.deepEqual([await forget("unlawful_to_hold", "ann"), await forget("unlawful_to_hold")], [false, true]);
    assert.equal(await forget("unlawful_to_hold"), false);
    const [table] = s.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%money%\\_proposal' ESCAPE '\\'")
      .toArray();
    const rows = s.storage.sql.exec(`SELECT * FROM ${String(table?.name)} ORDER BY seq`).toArray();
    const words = (id: string) => {
      const row = rows.find((one) => one.id === id);
      return [JSON.parse(String(row?.proposal)).inclusion?.reason, row?.aside_reason, row?.taken_by];
    };
    assert.deepEqual([before, open, asProposed, edited].map(words), [
      ["Said early on.", null, null],
      ["", null, null],
      ["Hush two.", null, "ann"],
      ["", null, "ann"],
    ]);
    assert.equal(rows.length, 4, "a fact whose period is the machine's label went whole");
    const { expunged } = moneyExpungedUnderHold(w.money, null, 9);
    assert.deepEqual(
      expunged.map(({ over, by, hold }) => [over, by, hold]),
      [0, 1, 2, 3].map(() => [null, "ann", "in_place"]),
    );
    assert.deepEqual(
      (await told(w, w.ctx.ann)).map(({ id }) => id),
      [before, open],
    );
  },
});
