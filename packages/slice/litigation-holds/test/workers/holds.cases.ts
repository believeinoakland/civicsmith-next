// Placing a hold and releasing it: who may, what each reads of it, and what then goes.
import assert from "node:assert/strict";
import { newDraftId } from "@civicsmith/kernel-work";
import { CASE_DRAFTS_PACKAGE, readDraft, startDraft, writeDraft } from "@civicsmith/slice-case-drafts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, MINE, member, passwordOf, TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-actions";
import {
  type HoldFromAsked,
  type HoldOnAsked,
  litigationHoldOf,
  litigationHolds,
  placeHold,
  recordHoldNotice,
  releaseLitigationHold,
  sayNoHoldNeeded,
} from "../../contract.ts";
import { action, holdsOf, placed, release, reply, takeBack, textsStorageOf, words, world } from "./world.ts";

const listed = (w: World, who: Who, on: HoldOnAsked | null = null, released = false) =>
  w.done(who, litigationHolds, { on, released, after: null, limit: 50 });
const refusedToPlace = (w: World, who: Who, on: HoldOnAsked, from: HoldFromAsked | null = null) =>
  w.refused(who, placeHold, {
    ...{ on, why: words("They threaten to sue."), from },
    ...{ dispute: words("The lease."), tell: [] },
  });
const why = words("It was settled.");

export const Cases = casesObject({
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "whoever sees a thing may hold it and release that, and one let in only by a published case may look and not act":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Harbour Master");
      const ours = await action(w, office);
      const letter = await reply(w, ours, null);
      const bo = w.here.members.get("bo");
      if (bo !== undefined) bo.contributes = false;
      const hold = await placed(w, { entry: letter }, null, "bo");
      assert.equal(await refusedToPlace(w, { unsigned: "bo" }, { action: ours }), "not_a_session");
      assert.notEqual(await refusedToPlace(w, aiIn(TIPS), { action: ours }), "accepted");

      const asDee = async () => [
        await refusedToPlace(w, "dee", { action: ours }),
        await refusedToPlace(w, "dee", { entry: letter }),
        await refusedToPlace(w, "dee", { project: TIPS }),
        await w.refused("dee", releaseLitigationHold, { hold, why }),
        await w.refused("dee", recordHoldNotice, { hold, on: "2026-05-30", held: { account: words("By mail.") } }),
      ];
      const unknown = ["action_unknown", "entry_unknown", "project_absent", "hold_not_found", "hold_not_found"];
      assert.deepEqual(await asDee(), unknown);
      assert.equal(
        await w.refused("dee", litigationHolds, { on: { action: ours }, released: true, after: null, limit: 9 }),
        "action_unknown",
      );
      aboveOf(w).opened.set(TIPS, "team");
      assert.deepEqual(await asDee(), unknown);
      assert.deepEqual(
        (await listed(w, "dee", { action: ours })).items.map((one) => one.why.words),
        ["They threaten to sue."],
      );

      // What would tell of a source is kept from one so let in, and said to be.
      const { act } = (await listed(w, "dee")).items[0]?.why ?? assert.fail();
      aboveOf(w).tells.add(act);
      const kept = (await listed(w, "dee")).items[0];
      assert.deepEqual([kept?.why.words, kept?.withheld], [null, true]);

      const password = { password: null };
      assert.notEqual(await w.refused("bo", releaseLitigationHold, { hold, why }, password), "accepted");
      const done = await release(w, hold, "bo");
      assert.deepEqual([done.hold.released?.by, done.hold.released?.why.words], ["bo", why.words]);
      assert.equal(await w.refused("bo", releaseLitigationHold, { hold, why }), "hold_released");
      assert.equal(
        await w.refused("bo", recordHoldNotice, { hold, on: "2026-05-30", held: { account: why } }),
        "hold_released",
      );

      // A published case is everybody's to see, and so to hold.
      const paper = await bring(w, "The lease was signed.\n");
      const { case: of } = await published(w, {
        project: TIPS,
        question: await opened(w, "Was it signed?"),
        papers: [paper],
      });
      aboveOf(w).opened.delete(TIPS);
      const onCase = await placed(w, { case: of, project: TIPS }, null, "dee");
      // Whoever sees the case and nothing of its project is kept from a source's trace like one let in.
      const shown = async (who: Who) => {
        const { why, withheld } = (await listed(w, who, { case: of, project: TIPS })).items[0] ?? assert.fail();
        return { act: why.act, words: why.words, withheld };
      };
      const open = await shown("dee");
      aboveOf(w).tells.add(open.act);
      assert.deepEqual([open.withheld, await shown("dee")], [false, { ...open, words: null, withheld: true }]);
      assert.deepEqual(await shown("ann"), open);
      assert.equal(await refusedToPlace(w, "dee", { case: of, project: DUES }), "case_unknown");
      await release(w, onCase, "dee");
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a hold on what a member can't see is nowhere told, but that an administrator learns whom to ask": async (
    state,
    env,
  ) => {
    const w = world(state, env, {
      members: { ann: member({ administers: true }), bo: member({ administers: true }), dee: member() },
    });
    const office = await entity(w, "office", "Harbour Master");
    const [ours, hidden] = [await action(w, office), await action(w, office, MINE)];
    const seen = await placed(w, { action: ours });
    const answers = async (who: Who) => ({
      all: (await listed(w, who, null, true)).items,
      of: (await listed(w, who, { action: ours }, true)).items,
      refused: [await refusedToPlace(w, who, { project: MINE }), await refusedToPlace(w, who, { action: hidden })],
    });
    const before = await answers("bo");
    assert.deepEqual((await listed(w, "bo")).unseen, []);
    const unseen = [await placed(w, { project: MINE }), await placed(w, { action: hidden })];
    assert.deepEqual(await answers("bo"), before);
    assert.deepEqual(before.refused, ["project_absent", "action_unknown"]);
    assert.equal(await refusedToPlace(w, "bo", { project: "PROJ-2026-zzzzzzzzzzzzzzzz" }), "project_absent");
    for (const hold of unseen) assert.equal(litigationHoldOf(holdsOf(w), await w.as("bo"), hold).ok, false);
    assert.deepEqual((await listed(w, "bo", { action: ours })).unseen, ["ann"]);
    assert.deepEqual([(await listed(w, "dee")).unseen, (await listed(w, "ann")).unseen], [[], []]);

    // Two pages in all, the newest first, and nothing of what was passed over in their length.
    const page = await w.done("ann", litigationHolds, { on: null, released: false, after: null, limit: 2 });
    const rest = await w.done("ann", litigationHolds, { on: null, released: false, after: page.next, limit: 2 });
    assert.deepEqual(
      [...page.items, ...rest.items].map((one) => one.hold),
      [...unseen.toReversed(), seen],
    );
    assert.equal(rest.next, null);
    assert.equal(
      await w.refused("ann", litigationHolds, { on: null, released: true, after: "nowhere", limit: 2 }),
      "position_malformed",
    );
  },

  // canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
  // canon:7vkb7r — Litigation hold
  "a hold names what prompted it and each notice recorded as sent, and says where one of them is withheld": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const theirs = await action(w, office, DUES);
    const entry = await reply(w, theirs, null, "legal");
    const plain = await reply(w, theirs, null);
    const ours = await action(w, office);
    assert.equal(await refusedToPlace(w, "ann", { action: ours }, { entry: plain }), "pressure_unknown");
    assert.equal(await refusedToPlace(w, "bo", { action: ours }, { entry }), "pressure_unknown");
    const hold = await placed(w, { action: ours }, { entry });
    const { document } = await bring(w, "Keep your messages.\n");
    await limit(w, document, [DUES]);
    const notice = { hold, on: "2026-05-30" };
    const told = await w.ask("ann", recordHoldNotice, { hold, on: "2999-01-01", held: { document } });
    assert.deepEqual(told, { ok: false, code: "day_malformed", facts: [{ name: "field", code: "on" }] });
    assert.equal(await w.refused("bo", recordHoldNotice, { ...notice, held: { document } }), "document_unknown");
    await w.done("bo", recordHoldNotice, { ...notice, held: { account: words("By hand, to each of us.") } });
    const { hold: whole } = await w.done("ann", recordHoldNotice, { ...notice, held: { document } });
    assert.deepEqual(whole.from, { entry, action: theirs });
    assert.deepEqual(
      whole.noticesSent.map((one) => [one.by, one.held]),
      [
        [
          "bo",
          {
            account: {
              ...words("By hand, to each of us."),
              act: (whole.noticesSent[0]?.held as { account: { act: string } }).account.act,
            },
          },
        ],
        ["ann", { document }],
      ],
    );
    assert.equal(whole.withheld, false);
    const part = (await listed(w, "bo")).items[0] ?? assert.fail();
    assert.deepEqual([part.from, part.noticesSent[1]?.held, part.withheld], [null, { document: null }, true]);
  },

  // canon:7vkb7r — Litigation hold
  "that no hold is needed is said of a legal threat alone, and not while a hold that the member sees stands": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const ours = await action(w, office);
    const [threat, slur, back] = [
      await reply(w, ours, null, "legal"),
      await reply(w, ours, null, "discrediting"),
      await reply(w, ours, null, "legal"),
    ];
    const say = (who: Who, entry: string) => w.refused(who, sayNoHoldNeeded, { from: { entry }, why });
    assert.deepEqual([await say("bo", slur), await say("dee", threat)], ["no_hold_to_decline", "pressure_unknown"]);
    await takeBack(w, back);
    assert.equal(await say("bo", back), "pressure_unknown");
    assert.equal(await say("bo", threat), "accepted");
    // A hold may still be placed, and ends that; one that bo can't see stops nothing of theirs, and tells them nothing.
    const hold = await placed(w, { project: MINE }, { entry: threat });
    assert.deepEqual([await say("ann", threat), await say("bo", threat)], ["no_hold_to_decline", "accepted"]);
    await release(w, hold);
    assert.equal(await say("ann", threat), "accepted");
    const long = await w.ask("ann", sayNoHoldNeeded, { from: { entry: threat }, why: words("a".repeat(2001)) });
    const facts = [
      { name: "field", code: "why" },
      { name: "size", value: 2001 },
      { name: "bound", value: 2000 },
    ];
    assert.deepEqual(long, { ok: false, code: "text_malformed", facts });
  },

  // canon:6v3f9w — Nothing named in a litigation hold is purged
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what was kept of a draft for a hold goes with its release, unless another covers it, and after a stop too": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { draft } = await w.done("bo", startDraft, { project: TIPS, case: null, title: "The lease" });
    const write = async (title: string) => {
      const { parts } = await w.done("bo", readDraft, { project: TIPS, draft });
      const part = { part: "title", words: title, over: parts.title.stamp, began: null } as const;
      await w.done("bo", writeDraft, { project: TIPS, draft, parts: [part] });
    };
    const isKept = (title: string) => w.keeps(CASE_DRAFTS_PACKAGE, title).length > 0;
    await write("The second lease");
    assert.equal(isKept("The lease"), false);
    const [one, other] = [await placed(w, { project: TIPS }), await placed(w, { project: TIPS })];
    await write("The third lease");
    await release(w, one);
    assert.equal(isKept("The second lease"), true);

    // The release stands, and what was cut off is done by the consumer.
    const storage = textsStorageOf(w);
    storage.fails = true;
    await assert.rejects(w.ask("ann", releaseLitigationHold, { hold: other, why }, { password: passwordOf("ann") }));
    assert.deepEqual((await listed(w, "ann")).items, []);
    storage.fails = false;
    await w.settle();
    assert.equal(isKept("The second lease"), false);
  },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "a reason that carries the mark of a machine's draft is refused, by every act that takes one": async (state, env) => {
    const w = world(state, env);
    const answers = (drafted: unknown) => {
      const drawn = { words: "It was drafted.", drafted } as never;
      return Promise.all([
        w.refused("ann", placeHold, {
          ...{ on: { action: "none" }, why: drawn, from: null },
          ...{ dispute: words("The lease."), tell: [] },
        }),
        w.refused("ann", releaseLitigationHold, { hold: "none", why: drawn }),
        w.refused("ann", sayNoHoldNeeded, { from: { pressure: "none" }, why: drawn }),
      ]);
    };
    assert.ok((await answers(null)).every((code) => code !== "arguments_malformed"));
    const marked = await answers({ draft: newDraftId(w.randomness), edited: true });
    assert.ok(marked.every((code) => code === "arguments_malformed"));
  },
});
