// The note a machine proposes a placement with: told, and found by, by all that its run had read, and removed for good
// once something of that is expunged. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import { findIn } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptThemeProposal,
  declareTheme,
  openThemeProposals,
  proposeForTheme,
  readTheme,
  setAsideThemeProposal,
  TIES_PACKAGE,
  tiesExpungedUnderHold,
  withdrawFromTheme,
} from "../../contract.ts";
import { act, capture, onPage, refusedWith, value, type World, world } from "./support.ts";

const themed = async (w: World) =>
  value(await act(w, declareTheme, { name: "Water", test: "It is about water." })).written.id as string;
const propose = (w: World, theme: string, target: unknown, note: string, ctx = w.ctx.assistant) =>
  act(w, proposeForTheme, { request: null, proposal: { theme, target, note } }, ctx);
const open = async (w: World, ctx: CallContext, aside = false) =>
  value(await act(w, openThemeProposals, { request: null, after: null, limit: 9, aside }, ctx)).items;
/** The hunches, by their notes, that a search for a word finds. */
const finds = (w: World, text: string, ctx: CallContext) =>
  value(
    findIn(w.reader, ctx, TIES_PACKAGE.name, {
      ...{ types: null, entities: null, documents: null, fields: [], on: null, order: null, after: null, limit: 9 },
      terms: { op: "term", text, prefix: false },
    }),
  ).items.length;

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a machine's note is told, and found by, by whoever may see all that its run had read, and not once some of that is gone":
    async (s) => {
      const w = await world(s);
      w.reads.seen =
        ({ caller }) =>
        () =>
          caller !== "bo" || "gone";
      const theme = await themed(w);
      const document = capture(w);
      const target = onPage(document, 1);
      const note = "The letter names the pump.";
      const { proposal } = value(await propose(w, theme, target, note));
      const read = async (ctx: CallContext) => {
        const { hunches, members, takenOut } = value(await act(w, readTheme, { theme, limit: 9 }, ctx));
        return {
          hunches: hunches.map((one) => one.note),
          members: members.map((one) => [one.note, one.byHandle]),
          out: takenOut.placements.map((one) => [one.placement.note, one.reason]),
        };
      };
      assert.deepEqual([(await read(w.ctx.ann)).hunches, (await read(w.ctx.bo)).hunches], [[note], [""]]);
      assert.deepEqual(
        [(await open(w, w.ctx.ann))[0]?.proposal, (await open(w, w.ctx.bo))[0]?.proposal],
        [
          { theme, target, note },
          { theme, target, note: "" },
        ],
      );
      assert.deepEqual([finds(w, "pump", w.ctx.ann), finds(w, "pump", w.ctx.bo)], [1, 0]);
      // Whoever proposes where one stands already is told that one, by the same rule.
      assert.equal(value(await propose(w, theme, target, "Mine.", w.ctx.bo)).note, "");
      // Why it was set aside may quote it; and it is placed as the member was told it, with no note.
      value(await act(w, setAsideThemeProposal, { proposal, reason: "The pump is another." }));
      const out = async (ctx: CallContext) => [(await read(ctx)).out, (await open(w, ctx, true))[0]?.aside?.reason];
      assert.deepEqual(
        [await out(w.ctx.ann), await out(w.ctx.bo)],
        [
          [[[note, "The pump is another."]], "The pump is another."],
          [[["", null]], null],
        ],
      );
      value(await act(w, acceptThemeProposal, { proposal, taken: { uptake: "as_proposed" } }, w.ctx.bo));
      assert.deepEqual((await read(w.ctx.ann)).members, [[null, "bo"]]);
      // The note they weren't told is not theirs, and is told to nobody by their placing it.
      const before = async (ctx: CallContext) => (await open(w, ctx, true)).map(({ proposal: one }) => one.note);
      assert.deepEqual([await before(w.ctx.ann), await before(w.ctx.bo)], [[note], [""]]);
      // Whoever set one aside is told why they did: its going would tell them that something is hidden.
      const reason = "It is no pump.";
      const { proposal: other } = value(await propose(w, theme, onPage(document, 2), note));
      value(await act(w, setAsideThemeProposal, { proposal: other, reason }, w.ctx.bo));
      assert.deepEqual((await read(w.ctx.bo)).out[0], ["", reason]);
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a machine may give no note, and a member never does": async (s) => {
    const w = await world(s);
    const theme = await themed(w);
    const document = capture(w);
    refusedWith(await propose(w, theme, onPage(document, 1), "", w.ctx.ann), "arguments_malformed");
    const { proposal } = value(await propose(w, theme, onPage(document, 1), "There."));
    const content = { theme, target: onPage(document, 1), note: "" };
    const taken = { uptake: "edited", content };
    refusedWith(await act(w, acceptThemeProposal, { proposal, taken }), "arguments_malformed");
    assert.equal(value(await propose(w, theme, onPage(document, 2), "")).note, "");
  },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a machine's note goes for good from an instant on, and what a member made their own stays": async (s) => {
    const w = await world(s);
    const theme = await themed(w);
    const document = capture(w);
    const proposed = async (page: number, note: string) =>
      value(await propose(w, theme, onPage(document, page), note)).proposal;
    await proposed(1, "Said early on.");
    w.clock.advance(5);
    const from = new Date(w.clock.now()).toISOString() as never;
    await proposed(2, "Hush two.");
    const [aside, taken, edited] = [
      await proposed(4, "Hush four."),
      await proposed(5, "Hush five."),
      await proposed(6, "Hush six."),
    ];
    await proposed(3, "Hush three.");
    const reason = "It says hush.";
    value(await act(w, withdrawFromTheme, { theme, target: onPage(document, 3), reason }));
    for (const proposal of [aside, taken]) value(await act(w, setAsideThemeProposal, { proposal, reason }));
    value(await act(w, acceptThemeProposal, { proposal: taken, taken: { uptake: "as_proposed" } }));
    const content = { theme, target: onPage(document, 6), note: "The same pump." };
    value(await act(w, acceptThemeProposal, { proposal: edited, taken: { uptake: "edited", content } }));
    const [given] = wordsForgetters(w.workKernel).filter(({ owner }) => owner === TIES_PACKAGE.name);
    const forget = async (ground: ExpungeGround["ground"], by: string = w.ctx.assistant.caller) => {
      const went = await given?.forget({ by, from }, { ground: { ground } as ExpungeGround, by: w.ctx.ann.caller });
      return went?.ok ? went.value : went?.code;
    };
    w.holds.add("whole");
    assert.equal(await forget("confidential"), "hold_in_place");
    assert.deepEqual([await forget("unlawful_to_hold", "ann"), await forget("unlawful_to_hold")], [false, true]);
    assert.equal(await forget("unlawful_to_hold"), false);
    const { expunged } = tiesExpungedUnderHold(w.ties, null, 9);
    assert.deepEqual(
      expunged.map(({ over, hold }) => [over, hold]),
      [1, 2, 3, 4, 5].map(() => [null, "in_place"]),
    );
    const read = value(await act(w, readTheme, { theme, limit: 9 }));
    assert.deepEqual(
      [read.hunches.map(({ note }) => note), read.members.map(({ note }) => note)],
      [
        ["Said early on.", ""],
        ["Hush five.", "The same pump."],
      ],
    );
    assert.deepEqual(read.takenOut.placements.map(({ placement, reason: why }) => [placement.note, why]).sort(), [
      ["", null],
      ["", null],
      ["Hush five.", null],
    ]);
  },
});
