// Themes: declared by a member with a test, shown with the declarer's handle; placed by members, graded as any
// connection is; proposed as hunches apart from membership and taken up by a member; withdrawn or rejected with the act
// kept; listed and read; and never the basis of a claim.
import assert from "node:assert/strict";
import { type CountAsk, countIn, recordedAtIn } from "@civicsmith/kernel-dimension";
import type { Id, Instant, ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { askForWork, parseWorkProposalId } from "@civicsmith/kernel-work";
import { walk } from "@civicsmith/substrate-traverse";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptThemeProposal,
  assertConnection,
  connectionKinds,
  declareTheme,
  editSystemRule,
  openThemeProposals,
  placeInTheme,
  proposeForTheme,
  readTheme,
  setAsideThemeProposal,
  THEME_PLACEMENT_WORK,
  TIES_PACKAGE,
  themes,
  withdrawConnection,
  withdrawFromTheme,
} from "../../contract.ts";
import { act, actor, capture, onPage, PROJECT_A, QUESTION, refusedWith, value, type World, world } from "./support.ts";

const TIES = TIES_PACKAGE.name;
/** The proposed placements, asked of a search. */
const PROPOSED: CountAsk = {
  types: ["theme_proposal" as ObjectTypeName],
  ...{ terms: null, entities: null, documents: null, fields: [], on: null },
};

const D = (who: string) => ({ scale: "testimony", letter: "D", author: actor(who) });

async function declared(w: World, name = "Water deals", test = "The passage concerns a water contract") {
  return value(await act(w, declareTheme, { name, test })).written;
}

/** A request for theme placements, as the member's route takes it. */
async function request(w: World, theme: string) {
  return value(await askForWork(w.work, w.ctx.ann, THEME_PLACEMENT_WORK, { theme }, null)).request;
}

export const Cases = casesObject({
  // canon:xwvn6w — A theme is declared by a member, never by a machine, and is never anonymous
  // canon:gq7zq1 — A theme carries its test, and cannot be declared without one
  // canon:8989en — Every reading of a theme shows the declarer's handle; member id and cover reach administrators alone
  // canon:qqtdmh — A theme is not an entity; the entity kinds stay named things
  "a theme is declared by a member with its test, and shows its declarer's handle, never a member id": async (
    state,
  ) => {
    const w = await world(state);
    const theme = await declared(w);
    assert.match(theme.id, /^THEME-2026-\d{4,}$/);
    assert.deepEqual(
      [theme.name, theme.test, theme.declarerHandle, "declarer" in theme],
      ["Water deals", "The passage concerns a water contract", "ann", false],
    );
    const read = value(await act(w, readTheme, { theme: theme.id, limit: 10 }, w.ctx.ada));
    assert.deepEqual([read.theme.declarerHandle, "declarer" in read.theme], ["ann", false]);
    refusedWith(await act(w, declareTheme, { name: "Ideas", test: "   " }), "text_malformed");
    refusedWith(await act(w, declareTheme, { name: "", test: "a test" }), "text_malformed");
    refusedWith(await act(w, declareTheme, { name: "x".repeat(201), test: "a test" }), "text_malformed");
    for (const ctx of [w.ctx.operator, w.ctx.sessionless])
      refusedWith(await act(w, declareTheme, { name: "Ideas", test: "a test" }, ctx), "not_a_member");
    refusedWith(await act(w, declareTheme, { name: "Ideas", test: "a test" }, w.ctx.assistant), "assistant_fenced");
    refusedWith(await act(w, declareTheme, { name: "Ideas" }), "arguments_malformed");
  },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refusal of a text says which it is, and of one past its limit its size and the limit, never the text": async (
    state,
  ) => {
    const w = await world(state);
    const theme = await declared(w);
    const target = onPage(capture(w), 1);
    const refusal = async (outcome: ReturnType<typeof act>, field: string, size?: number, bound?: number) =>
      assert.deepEqual(await outcome, {
        ok: false,
        code: "text_malformed",
        facts: [
          { name: "field", code: field },
          ...(size === undefined
            ? []
            : [
                { name: "size", value: size },
                { name: "bound", value: bound },
              ]),
        ],
      });
    const long = "x".repeat(4001);
    await refusal(act(w, declareTheme, { name: " ", test: "a test" }), "theme_name");
    await refusal(act(w, declareTheme, { name: ` ${"x".repeat(201)} `, test: "a test" }), "theme_name", 201, 200);
    await refusal(act(w, declareTheme, { name: "Ideas", test: long }), "theme_test", 4001, 4000);
    await refusal(act(w, placeInTheme, { theme: theme.id, target, note: long }), "theme_note", 4001, 4000);
    value(await act(w, placeInTheme, { theme: theme.id, target, note: null }));
    await refusal(act(w, withdrawFromTheme, { theme: theme.id, target, reason: long }), "reason", 4001, 4000);
    const ends = { from: target.document, to: capture(w), nature: "referential" };
    await refusal(act(w, assertConnection, { ...ends, basis: "" }), "basis");
    const connection = value(await act(w, assertConnection, { ...ends, basis: "Both name it." })).written.id;
    await refusal(act(w, withdrawConnection, { connection, reason: long }), "reason", 4001, 4000);
    const rule = { rule: "pair", enabled: true, pairBound: 1000, revises: 1, reason: "" };
    await refusal(act(w, editSystemRule, rule), "reason");
  },

  // canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
  "a member's placement is membership graded D on the placer's word; placing it again changes nothing": async (
    state,
  ) => {
    const w = await world(state);
    const theme = await declared(w);
    const document = capture(w);
    const target = onPage(document, 1);
    const placed = value(await act(w, placeInTheme, { theme: theme.id, target, note: "clause 4" })).written;
    assert.deepEqual(placed, {
      theme: theme.id,
      target,
      standing: "member",
      grade: D("ann"),
      byHandle: "ann",
      note: "clause 4",
      at: placed.at,
      proposal: null,
    });
    const again = value(await act(w, placeInTheme, { theme: theme.id, target, note: null }, w.ctx.bo)).written;
    assert.deepEqual(again, placed);
    refusedWith(await act(w, placeInTheme, { theme: "THEME-2026-9999", target, note: null }), "theme_unknown");
    refusedWith(
      await act(w, placeInTheme, { theme: theme.id, target: { document }, note: null }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, placeInTheme, { theme: theme.id, target: onPage("CAP-2026-9999"), note: null }),
      "passage_unknown",
    );
    refusedWith(await act(w, placeInTheme, { theme: theme.id, target, note: "  " }), "text_malformed");
    for (const ctx of [w.ctx.operator, w.ctx.sessionless])
      refusedWith(await act(w, placeInTheme, { theme: theme.id, target, note: null }, ctx), "not_a_member");
  },

  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  "a proposal is a hunch, ungraded and apart, never demoting membership; a member's placement there makes it membership":
    async (state) => {
      const w = await world(state);
      const theme = await declared(w);
      const document = capture(w);
      const proposal = (page: number) => ({ theme: theme.id, target: onPage(document, page), note: "mentions water" });
      const hunch = value(
        await act(w, proposeForTheme, { request: await request(w, theme.id), proposal: proposal(2) }, w.ctx.assistant),
      );
      assert.deepEqual(
        [hunch.standing, hunch.grade, hunch.byHandle, hunch.note, value(parseWorkProposalId(hunch.proposal))],
        ["hunch", null, "ai-1", "mentions water", hunch.proposal],
      );
      let read = value(await act(w, readTheme, { theme: theme.id, limit: 10 }));
      assert.deepEqual([read.members.length, read.hunches.length], [0, 1]);
      value(await act(w, placeInTheme, { theme: theme.id, target: onPage(document, 3), note: null }));
      const kept = value(
        await act(w, proposeForTheme, { request: await request(w, theme.id), proposal: proposal(3) }, w.ctx.assistant),
      );
      assert.deepEqual([kept.standing, kept.byHandle, kept.proposal], ["member", "ann", null], "nothing more is held");
      value(await act(w, placeInTheme, { theme: theme.id, target: onPage(document, 2), note: "checked" }, w.ctx.bo));
      read = value(await act(w, readTheme, { theme: theme.id, limit: 10 }));
      assert.deepEqual(
        read.members.map((p) => [p.target, p.byHandle, p.grade, p.proposal]),
        [
          [onPage(document, 2), "bo", D("bo"), hunch.proposal],
          [onPage(document, 3), "ann", D("ann"), null],
        ].sort((a, b) => JSON.stringify(a[0]).localeCompare(JSON.stringify(b[0]))),
      );
      assert.deepEqual(read.hunches, []);
      refusedWith(
        await act(
          w,
          proposeForTheme,
          { request: await request(w, theme.id), proposal: { theme: theme.id } },
          w.ctx.assistant,
        ),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, proposeForTheme, { request: "not-a-request", proposal: proposal(2) }, w.ctx.assistant),
        "arguments_malformed",
      );
      refusedWith(
        await act(
          w,
          proposeForTheme,
          { request: await request(w, theme.id), proposal: { ...proposal(2), theme: "THEME-2026-9999" } },
          w.ctx.assistant,
        ),
        "theme_unknown",
      );
      refusedWith(
        await act(
          w,
          proposeForTheme,
          { request: await request(w, theme.id), proposal: { ...proposal(2), target: onPage("CAP-2026-9999") } },
          w.ctx.assistant,
        ),
        "passage_unknown",
      );
    },

  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a member takes a proposal up as proposed or as edited, and it is placed as the member's act": async (state) => {
    const w = await world(state);
    const theme = await declared(w);
    const document = capture(w);
    const first = value(
      await act(
        w,
        proposeForTheme,
        { request: await request(w, theme.id), proposal: { theme: theme.id, target: onPage(document, 1), note: "a" } },
        w.ctx.assistant,
      ),
    ).proposal;
    const taken = value(
      await act(w, acceptThemeProposal, { proposal: first, taken: { uptake: "as_proposed" } }),
    ).written;
    assert.deepEqual([taken.standing, taken.byHandle, taken.grade, taken.note], ["member", "ann", D("ann"), "a"]);
    const second = value(
      await act(
        w,
        proposeForTheme,
        { request: await request(w, theme.id), proposal: { theme: theme.id, target: onPage(document, 2), note: "b" } },
        w.ctx.assistant,
      ),
    ).proposal;
    const edited = value(
      await act(w, acceptThemeProposal, {
        proposal: second,
        taken: { uptake: "edited", content: { theme: theme.id, target: onPage(document, 4), note: "page 5 instead" } },
      }),
    ).written;
    assert.deepEqual([edited.target, edited.note, edited.standing], [onPage(document, 4), "page 5 instead", "member"]);
    const read = value(await act(w, readTheme, { theme: theme.id, limit: 10 }));
    assert.deepEqual(read.hunches, [], "a hunch taken up elsewhere no longer stands");
    const third = value(
      await act(
        w,
        proposeForTheme,
        { request: await request(w, theme.id), proposal: { theme: theme.id, target: onPage(document, 3), note: "c" } },
        w.ctx.assistant,
      ),
    ).proposal;
    refusedWith(
      await act(w, acceptThemeProposal, { proposal: `proposal-${"0".repeat(32)}`, taken: { uptake: "as_proposed" } }),
      "proposal_unknown",
    );
    refusedWith(
      await act(w, acceptThemeProposal, { proposal: first, taken: { uptake: "shrug" } }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, acceptThemeProposal, { proposal: first, taken: { uptake: "edited", content: {} } }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, acceptThemeProposal, { proposal: first, taken: { uptake: "as_proposed" } }, w.ctx.operator),
      "not_a_member",
    );
    refusedWith(
      await act(w, acceptThemeProposal, {
        proposal: third,
        taken: { uptake: "own_words", content: { theme: "THEME-2026-9999", target: onPage(document, 4), note: "x" } },
      }),
      "theme_unknown",
    );
    refusedWith(
      await act(w, acceptThemeProposal, {
        proposal: third,
        taken: { uptake: "own_words", content: { theme: theme.id, target: onPage("CAP-2026-9999"), note: "x" } },
      }),
      "passage_unknown",
    );
  },

  // canon:3c03sk — Proposal
  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  "proposals of one request, or of none, are each held under their own id; a target already proposed holds no second":
    async (state) => {
      const w = await world(state);
      const theme = await declared(w);
      const document = capture(w);
      const asked = await request(w, theme.id);
      const propose = async (from: string | null, page: number, note: string) => {
        const proposal = { theme: theme.id, target: onPage(document, page), note };
        return value(await act(w, proposeForTheme, { request: from, proposal }, w.ctx.assistant));
      };
      const held = [await propose(asked, 1, "one"), await propose(asked, 2, "two"), await propose(null, 3, "three")];
      const ids = held.map((one) => one.proposal);
      assert.equal(new Set(ids).size, 3);
      assert.deepEqual(await propose(asked, 1, "one again"), held[0], "the hunch standing there is answered as it is");
      for (const [n, note] of [
        [2, "three"],
        [1, "two"],
      ] as const) {
        const taken = await act(w, acceptThemeProposal, { proposal: ids[n], taken: { uptake: "as_proposed" } });
        const { written } = value(taken);
        assert.deepEqual([written.target, written.note, written.proposal], [onPage(document, n + 1), note, ids[n]]);
      }
      const { hunches } = value(await act(w, readTheme, { theme: theme.id, limit: 10 }));
      assert.deepEqual(hunches, [held[0]]);
    },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a hunch of a run over a project is told, and decided, by those who see that project alone, until one takes it up":
    async (state) => {
      const w = await world(state);
      const { id: theme } = await declared(w);
      const document = capture(w);
      const propose = (ctx: CallContext, page: number, note: string) =>
        act(w, proposeForTheme, { request: null, proposal: { theme, target: onPage(document, page), note } }, ctx);
      const { ann, bo, inRun, onRecord } = w.ctx;
      const read = async (ctx: CallContext) => {
        const told = value(await act(w, readTheme, { theme, limit: 10 }, ctx));
        const extents = [{ kind: "document", ref: "the whole document" }] as never;
        const cited = value(
          recordedAtIn(w.reader, ctx, TIES, { document: document as Id<string>, extents, limit: 10 }),
        ).items.filter(({ type }) => type === "theme_proposal");
        const counted = value(countIn(w.reader, ctx, TIES, PROPOSED)).n;
        assert.equal(cited.length, counted);
        return [
          told.members.map(({ note }) => note),
          told.hunches.map(({ note }) => note),
          told.takenOut.placements.map(({ placement }) => placement.note),
          counted,
        ];
      };
      const inA = value(await propose(inRun, 1, "it bears on A"));
      const other = value(await propose(onRecord, 1, "it names water"));
      assert.notEqual(other.proposal, inA.proposal, "the team's run isn't told that one stands");
      assert.deepEqual(value(await propose(inRun, 1, "again")), inA);
      assert.deepEqual(await read(ann), [[], ["it bears on A"], [], 1]);
      assert.deepEqual(await read(bo), [[], ["it names water"], [], 1]);
      const { proposal } = inA;
      const whole = { proposal, taken: { uptake: "as_proposed" } };
      refusedWith(await act(w, acceptThemeProposal, whole, bo), "proposal_unknown");
      refusedWith(await act(w, setAsideThemeProposal, { proposal, reason: null }, bo), "proposal_unknown");

      // Set aside in the project, it bars that project's runs alone, and the team's stands for its members then.
      value(await act(w, setAsideThemeProposal, { proposal, reason: "not for A" }));
      assert.deepEqual(await read(ann), [[], ["it names water"], ["it bears on A"], 1]);
      assert.deepEqual(await read(bo), [[], ["it names water"], [], 1]);
      value(await act(w, setAsideThemeProposal, { proposal: other.proposal, reason: null }, bo));
      refusedWith(await propose(inRun, 1, "once more"), "proposal_set_aside");

      // A membership placed by whoever isn't told of the hunch stands in its place for all, till it is withdrawn.
      const second = value(await propose(inRun, 2, "A again"));
      const target = onPage(document, 2);
      const placed = value(await act(w, placeInTheme, { theme, target, note: "mine" }, bo)).written;
      assert.equal(placed.proposal, null);
      const taking = { proposal: second.proposal, taken: { uptake: "as_proposed" } };
      refusedWith(await act(w, acceptThemeProposal, taking), "proposal_unknown");
      assert.deepEqual((await read(ann)).slice(0, 2), [["mine"], []]);
      value(await act(w, withdrawFromTheme, { theme, target, reason: "wrong page" }, bo));
      value(await act(w, acceptThemeProposal, taking));
      assert.deepEqual(await read(bo), [["A again"], [], ["mine", "it names water"], 0]);

      // What the project set aside bars no proposal of a member's own, even one who sees it.
      const third = value(await propose(inRun, 3, "A's own")).proposal;
      value(await act(w, setAsideThemeProposal, { proposal: third, reason: null }));
      value(await propose(ann, 3, "for the team"));
      assert.deepEqual((await read(bo))[1], ["for the team"]);

      // Taken up since, its placement is the team's, and that the project had set it aside is told to nobody else.
      value(await act(w, acceptThemeProposal, whole));
      const [atAnn, atBo] = [await read(ann), await read(bo)];
      assert.deepEqual(
        [atAnn[0], atBo[0]],
        [
          ["it bears on A", "A again"],
          ["it bears on A", "A again"],
        ],
      );
      assert.deepEqual(atBo[2], ["mine", "it names water"]);
      assert.deepEqual(atAnn[2], ["A's own", "mine", "it names water", "it bears on A"]);

      // What was set aside is found by the project of its run, or by the question it was over, where the call sees that.
      const asked = { request: null, after: null, limit: 10 };
      const found = async (ctx: CallContext, about: string) =>
        value(await act(w, openThemeProposals, { ...asked, aside: true, about: [about] }, ctx)).items.map(
          ({ proposal }) => proposal.note,
        );
      assert.deepEqual(
        [
          await found(ann, PROJECT_A),
          await found(bo, PROJECT_A),
          await found(bo, QUESTION),
          await found(ann, QUESTION),
        ],
        [["it bears on A", "A's own"], [], ["it names water"], []],
      );
      const { items } = value(await act(w, openThemeProposals, asked, bo));
      assert.deepEqual(
        items.map(({ proposal, by, machine }) => [proposal.note, by, machine]),
        [["for the team", "ann", false]],
      );
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:y3drm9 — `kernel/work`: how a package asks for work that returns a proposal
  "one set aside is proposed again only once the text differs, by no document out of sight, and is taken up later with both acts told":
    async (state) => {
      const w = await world(state);
      const { id: theme, name } = await declared(w);
      const [document, twin, hidden] = [capture(w), capture(w), capture(w, { hidden: true })];
      for (const one of [document, twin, hidden]) w.marks.set(one, "as first read");
      const { ann, bo, assistant } = w.ctx;
      const propose = (target: string, page: number, ctx = assistant) =>
        act(
          w,
          proposeForTheme,
          { request: null, proposal: { theme, target: onPage(target as never, page), note: `page ${page}` } },
          ctx,
        );
      const held = async (...asked: Parameters<typeof propose>) => value(await propose(...asked)).proposal;
      const aside = async (proposal: unknown, reason: string | null, ctx: CallContext) =>
        value(await act(w, setAsideThemeProposal, { proposal, reason }, ctx));
      const accept = (proposal: unknown, taken: unknown = { uptake: "as_proposed" }) =>
        act(w, acceptThemeProposal, { proposal, taken });

      const first = await held(document, 1);
      await aside(first, "Another bridge.", bo);
      for (const one of [document, twin]) refusedWith(await propose(one, 1), "proposal_set_aside");
      w.marks.set(document, "as read anew");
      const second = await held(document, 1);
      refusedWith(await accept(first), "proposal_unknown");
      await aside(second, null, bo);
      refusedWith(await propose(document, 1), "proposal_set_aside");

      await aside(await held(hidden, 3), "Not public.", ann);
      refusedWith(await propose(twin, 3, ann), "proposal_set_aside");
      value(await propose(twin, 3, bo));

      value(await accept(first));
      refusedWith(await accept(first), "proposal_unknown");
      refusedWith(await accept(second), "proposal_unknown");
      const moved = await held(document, 6);
      value(await act(w, withdrawFromTheme, { theme, target: onPage(document, 6), reason: "Off by one." }, bo));
      const content = { theme, target: onPage(document, 7), note: "the next page" };
      value(await accept(moved, { uptake: "edited", content }));
      const { members, takenOut } = value(await act(w, readTheme, { theme, limit: 10 }, bo));
      assert.deepEqual(
        members.map(({ note }) => note),
        ["page 1", "the next page"],
      );
      const told = new Map(
        takenOut.placements.map((one) => [
          one.placement.proposal,
          [one.placement.standing, one.ended, one.endedByHandle, one.reason, one.taken?.byHandle],
        ]),
      );
      assert.deepEqual(told.get(first), ["hunch", "rejected", "bo", "Another bridge.", "ann"]);
      assert.deepEqual(told.get(second), ["hunch", "rejected", "bo", null, undefined]);
      assert.deepEqual(told.get(moved), ["hunch", "rejected", "bo", "Off by one.", "ann"]);
      assert.equal(told.size, 3);

      const page = async (after: string | null) =>
        value(await act(w, openThemeProposals, { request: null, after, limit: 2, aside: true }, bo));
      const [begun, rest] = [await page(null), await page(second)];
      assert.deepEqual([begun.next, rest.next], [second, null], "the one not public is neither listed nor counted");
      assert.deepEqual(
        [...begun.items, ...rest.items].map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]),
        [
          [first, "bo", "Another bridge.", "ann"],
          [second, "bo", null, undefined],
          [moved, "bo", "Off by one.", "ann"],
        ],
      );
      assert.deepEqual([rest.items[0]?.themeName, rest.items[0]?.proposal.note], [name, "page 6"]);
    },

  // canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  "its placer alone withdraws a membership, not an administrator; any member rejects a hunch; a later placement is afresh":
    async (state) => {
      const w = await world(state);
      const theme = await declared(w);
      const document = capture(w);
      const target = onPage(document, 1);
      value(await act(w, placeInTheme, { theme: theme.id, target, note: null }));
      refusedWith(
        await act(w, withdrawFromTheme, { theme: theme.id, target, reason: "no" }, w.ctx.bo),
        "not_the_placer",
      );
      refusedWith(await act(w, withdrawFromTheme, { theme: theme.id, target, reason: "" }), "text_malformed");
      refusedWith(
        await act(w, withdrawFromTheme, { theme: theme.id, target, reason: "x" }, w.ctx.operator),
        "not_a_member",
      );
      refusedWith(
        await act(w, withdrawFromTheme, { theme: theme.id, target, reason: "fails the test" }, w.ctx.ada),
        "not_the_placer",
      );
      assert.deepEqual(
        value(await act(w, withdrawFromTheme, { theme: theme.id, target, reason: "fails the test" })).written,
        { theme: theme.id },
      );
      refusedWith(await act(w, withdrawFromTheme, { theme: theme.id, target, reason: "again" }), "placement_absent");
      refusedWith(await act(w, withdrawFromTheme, { theme: "THEME-2026-9999", target, reason: "x" }), "theme_unknown");
      refusedWith(await act(w, withdrawFromTheme, { theme: theme.id, target: {}, reason: "x" }), "arguments_malformed");
      const hunch = onPage(document, 2);
      value(
        await act(
          w,
          proposeForTheme,
          { request: await request(w, theme.id), proposal: { theme: theme.id, target: hunch, note: "maybe" } },
          w.ctx.assistant,
        ),
      );
      value(await act(w, withdrawFromTheme, { theme: theme.id, target: hunch, reason: "not water" }, w.ctx.bo));
      const placed = value(
        await act(w, placeInTheme, { theme: theme.id, target, note: "after all" }, w.ctx.bo),
      ).written;
      assert.deepEqual([placed.byHandle, placed.note], ["bo", "after all"]);
      const read = value(await act(w, readTheme, { theme: theme.id, limit: 10 }));
      assert.deepEqual([read.members.length, read.hunches.length], [1, 0]);
      // canon:s58h2s — Themes
      const { placements, truncated } = read.takenOut;
      assert.deepEqual(
        placements
          .map(({ placement: { standing, byHandle, target: at }, ...one }) => [
            ...[standing, byHandle, at, one.ended, one.endedByHandle, one.reason],
          ])
          .sort((one, other) => String(one[0]).localeCompare(String(other[0]))),
        [
          ["hunch", w.ctx.assistant.caller, hunch, "rejected", "bo", "not water"],
          ["member", "ann", target, "withdrawn", "ann", "fails the test"],
        ],
      );
      assert.equal(truncated, false);
    },

  "themes are listed newest first, narrowed by words in the name or the test, page by page": async (state) => {
    const w = await world(state);
    const water = await declared(w, "Water deals", "Concerns a water contract");
    const parks = await declared(w, "Parks", "Concerns parkland");
    const pipes = await declared(w, "Pipes", "Concerns WATER mains");
    const all = value(await act(w, themes, { words: null, after: null, limit: 2 }, w.ctx.assistant));
    assert.deepEqual(
      all.items.map((t) => t.id),
      [pipes.id, parks.id],
    );
    assert.equal(all.next, parks.id);
    const rest = value(await act(w, themes, { words: null, after: all.next, limit: 2 }));
    assert.deepEqual([rest.items.map((t) => t.id), rest.next], [[water.id], null]);
    const narrowed = value(await act(w, themes, { words: "water", after: null, limit: 10 }));
    assert.deepEqual(
      narrowed.items.map((t) => t.id),
      [pipes.id, water.id],
    );
    refusedWith(await act(w, themes, { words: null, after: "THEME-2026-9999", limit: 2 }), "position_malformed");
    refusedWith(await act(w, themes, { words: null, after: null, limit: 2001 }), "arguments_malformed");
  },

  "a theme read leaves out, uncounted, each placement in a document the call cannot see, and bounds each list": async (
    state,
  ) => {
    const w = await world(state);
    const theme = await declared(w);
    const seen = capture(w);
    const hidden = capture(w, { hidden: true });
    for (const page of [0, 1, 2])
      value(await act(w, placeInTheme, { theme: theme.id, target: onPage(seen, page), note: null }));
    value(await act(w, placeInTheme, { theme: theme.id, target: onPage(hidden), note: null }));
    const bo = value(await act(w, readTheme, { theme: theme.id, limit: 3 }, w.ctx.bo));
    assert.deepEqual([bo.members.length, bo.truncated], [3, false]);
    const ann = value(await act(w, readTheme, { theme: theme.id, limit: 3 }));
    assert.deepEqual([ann.members.length, ann.truncated], [3, true]);
    for (const target of [onPage(seen, 0), onPage(seen, 1), onPage(hidden)])
      value(await act(w, withdrawFromTheme, { theme: theme.id, target, reason: "fails the test" }));
    const out = async (ctx: typeof w.ctx.ann, limit: number) => {
      const { truncated, takenOut } = value(await act(w, readTheme, { theme: theme.id, limit }, ctx));
      return [takenOut.placements.length, takenOut.truncated, truncated];
    };
    assert.deepEqual(
      [await out(w.ctx.bo, 2), await out(w.ctx.ann, 2)],
      [
        [2, false, false],
        [2, true, false],
      ],
    );
    refusedWith(await act(w, readTheme, { theme: "THEME-2026-9999", limit: 3 }), "theme_unknown");
    refusedWith(await act(w, readTheme, { theme: theme.id, limit: 0 }), "arguments_malformed");
  },

  // canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
  "a membership is walked as theme_member, graded, and a hunch is never walked": async (state) => {
    const w = await world(state);
    const theme = await declared(w);
    const member = capture(w);
    const proposed = capture(w);
    value(await act(w, placeInTheme, { theme: theme.id, target: onPage(member), note: null }));
    value(
      await act(
        w,
        proposeForTheme,
        { request: await request(w, theme.id), proposal: { theme: theme.id, target: onPage(proposed), note: "x" } },
        w.ctx.assistant,
      ),
    );
    const kinds = connectionKinds(w.ties);
    // canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
    for (const inquiry of [null, "QUES-2026-0001" as Id<string>]) {
      const walked = value(
        walk(w.traverse, w.ctx.ann, {
          from: theme.id,
          to: null,
          kinds: [kinds.theme_member, kinds.theme_hunch],
          at: "2026-12-21T10:00:00Z" as Instant,
          depth: 1,
          inquiry,
        }),
      );
      assert.deepEqual(
        walked.paths.map((path) => [path.hops[0]?.reaches, path.hops[0]?.presented]),
        [[member, { presented: "graded", grade: D("ann"), ends: null }]],
        `inquiry ${inquiry}`,
      );
    }
    assert.equal(heldAndVisible(w.captures.hold, w.ctx.ann, theme.id).ok, true);
  },

  // canon:3c03sk — Proposal
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a proposal is decided once, however it is decided, by a member who may see it, and its uptake is kept each time":
    async (state) => {
      const w = await world(state);
      const theme = await declared(w);
      const document = capture(w);
      const proposing = async (target: unknown) =>
        value(
          await act(
            w,
            proposeForTheme,
            { request: null, proposal: { theme: theme.id, target, note: "maybe" } },
            w.ctx.assistant,
          ),
        ).proposal as string;
      const accept = (proposal: string, content: unknown = null, ctx = w.ctx.ann) =>
        act(
          w,
          acceptThemeProposal,
          { proposal, taken: content === null ? { uptake: "as_proposed" } : { uptake: "edited", content } },
          ctx,
        );
      const to = (page: number) => ({ theme: theme.id, target: onPage(document, page), note: "there" });
      const kept = (proposal: string) => {
        const [table] = state.storage.sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%ties%placement'")
          .toArray();
        const row = state.storage.sql
          .exec(`SELECT standing, ended, uptake FROM "${table?.name}" WHERE proposal = ?`, proposal)
          .one();
        return [row.standing, row.ended, row.uptake === null ? null : JSON.parse(String(row.uptake))];
      };

      const rejected = await proposing(onPage(document, 1));
      value(await act(w, withdrawFromTheme, { theme: theme.id, target: onPage(document, 1), reason: "no" }, w.ctx.bo));
      assert.deepEqual(kept(rejected), ["hunch", "rejected", null]);

      const again = (page: number, note = "maybe") =>
        act(
          w,
          proposeForTheme,
          { request: null, proposal: { theme: theme.id, target: onPage(document, page), note } },
          w.ctx.assistant,
        );
      const aside = (proposal: string, reason: string | null, ctx = w.ctx.ann) =>
        act(w, setAsideThemeProposal, { proposal, reason }, ctx);
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      refusedWith(await again(8, "https://db.example.com/?q=jane doe"), "text_malformed");
      const wrong = await proposing(onPage(document, 8));
      refusedWith(await aside(wrong, null, w.ctx.assistant), "assistant_fenced");
      refusedWith(await aside(wrong, " "), "arguments_malformed");
      refusedWith(await aside(wrong, "https://db.example.com/?q=jane doe"), "text_malformed");
      refusedWith(await accept(wrong, { ...to(8), note: "https://db.example.com/?q=jane doe" }), "text_malformed");
      const set = value(await aside(wrong, null, w.ctx.bo)).written;
      assert.deepEqual(set, { proposal: wrong, by: "bo", at: set.at, reason: null });
      assert.deepEqual(kept(wrong), ["hunch", "rejected", null]);
      refusedWith(await aside(wrong, null), "proposal_unknown");
      // Neither the one rejected nor the one set aside comes back with the next run; a member may still place it.
      for (const page of [1, 8]) refusedWith(await again(page), "proposal_set_aside");
      const placed = await act(w, placeInTheme, { theme: theme.id, target: onPage(document, 8), note: null });
      assert.equal(value(placed).written.standing, "member");
      refusedWith(await accept(wrong), "proposal_unknown");

      const whole = await proposing(onPage(document, 2));
      value(await accept(whole));
      refusedWith(await accept(whole), "proposal_unknown");
      assert.deepEqual(kept(whole), ["member", null, { uptake: "as_proposed" }]);

      const moved = await proposing(onPage(document, 3));
      value(await accept(moved, to(4)));
      for (const who of [w.ctx.bo, w.ctx.ann]) refusedWith(await accept(moved, to(5), who), "proposal_unknown");
      assert.deepEqual(kept(moved), ["hunch", "taken_up", { uptake: "edited", content: to(4) }]);

      value(await act(w, placeInTheme, { theme: theme.id, target: onPage(document, 9), note: null }, w.ctx.bo));
      const onto = await proposing(onPage(document, 6));
      const answered = value(await accept(onto, to(9))).written;
      assert.equal(answered.byHandle, "bo", "a membership standing there is answered as it is");
      assert.deepEqual(kept(onto), ["hunch", "taken_up", { uptake: "edited", content: to(9) }]);

      const secret = await proposing(onPage(capture(w, { hidden: true }), 1));
      refusedWith(await accept(secret, null, w.ctx.bo), "proposal_unknown");
      refusedWith(await aside(secret, null, w.ctx.bo), "proposal_unknown");
      refusedWith(await accept(secret, to(7), w.ctx.bo), "proposal_unknown");
      value(await accept(secret));

      const read = value(await act(w, readTheme, { theme: theme.id, limit: 10 }));
      assert.deepEqual([read.members.length, read.hunches.length], [5, 0]);
    },
});
