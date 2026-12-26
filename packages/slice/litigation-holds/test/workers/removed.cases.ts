// What was removed under a hold and who is told of it; removing words of this package for good; and a copy put back.
import assert from "node:assert/strict";
import { instantAt } from "@civicsmith/kernel-grammar";
import { markPressure } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, id, MINE, member, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  expungeFromHolds,
  holdCheck,
  holdsExpungedUnderHold,
  LITIGATION_HOLDS_PACKAGE,
  litigationHoldOf,
  litigationHoldsRebuild,
  pressures,
  type RemovedUnderHold,
  recordHoldNotice,
  recordPressure,
  registerRemovedUnderHold,
  sayNoHoldNeeded,
} from "../../contract.ts";
import { action, askedOf, feedOf, filed, goneOf, holdsOf, placed, release, reply, words, world } from "./world.ts";

const told = async (w: World, who: Who, code: string) =>
  (await w.items(who, LITIGATION_HOLDS_PACKAGE)).filter(({ summary }) => summary.code.startsWith(code));
const PEOPLE = {
  ann: member({ administers: true }),
  bo: member({ administers: true }),
  cy: member(),
  dee: member(),
};

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "whoever placed a hold that reached what was removed is told once, and nothing of it that they may not see": async (
    state,
    env,
  ) => {
    const w = world(state, env, { members: PEOPLE });
    const office = await entity(w, "office", "Harbour Master");
    const [ours, hidden] = [await action(w, office), await action(w, office, MINE)];
    const byCy = await placed(w, { project: DUES }, null, "cy");
    const byAnn = await placed(w, { action: hidden });
    w.clock.advance(SECOND);
    const removed = (over: string | null, more: Partial<RemovedUnderHold> = {}): RemovedUnderHold => ({
      ...{ over: over === null ? null : id(over), project: null, ground: "unlawful_to_hold", by: "cy" as never },
      ...{ at: at(w.clock.now()) as never, hold: "in_place", ...more },
    });
    goneOf(w).push(
      removed(hidden),
      removed(null, { by: null, at: at(w.clock.now() + 1) as never }),
      removed(hidden, { ground: "court_order" }),
      removed(ours, { hold: "unknown" }),
    );
    w.clock.advance(SECOND);
    // Released before anything was read, it stood at the instant all the same.
    await release(w, byAnn);
    await w.settle();
    await w.settle();

    const toldOf = async (who: Who) =>
      (await told(w, who, "removed")).map((one) => [one.summary.code, one.summary.values.by, one.subject.id]);
    const all = await toldOf("ann");
    assert.deepEqual(all, [
      ["removed_under_hold", "cy", byAnn],
      ["removed_by_unsaid", undefined, byCy],
    ]);
    // Bo administers and sees neither project's hidden thing: that it happened, by whom and when.
    const bos = await toldOf("bo");
    assert.deepEqual(
      bos.map(([code, by]) => [code, by]),
      all.map(([code, by]) => [code, by]),
    );
    for (const secret of [hidden, byAnn, MINE])
      assert.equal(JSON.stringify(await told(w, "bo", "removed")).includes(secret), false);
    assert.deepEqual(await toldOf("cy"), [["removed_by_unsaid", undefined, byCy]]);
    assert.deepEqual(await toldOf("dee"), []);

    // The release itself is told to whoever placed it and to administrators who may see what it was on.
    const releases = async (who: Who) => (await told(w, who, "hold_released")).map(({ subject }) => subject.id);
    assert.deepEqual([await releases("ann"), await releases("bo"), await releases("cy")], [[byAnn], [], []]);

    // A copy put back begins at the end of each feed, and finds each marked filing again.
    const paper = await bring(w, "The lease was signed.\n");
    const about = { project: TIPS, question: await opened(w, "Was it signed?"), papers: [paper] as const };
    const filing = await filed(w, (await published(w, about)).case, paper.document);
    await w.done("ann", markPressure, { filing, pressure: "legal", note: "They threaten the team." });
    await w.settle();
    goneOf(w).push(removed(hidden));
    const { rebuild } = litigationHoldsRebuild(holdsOf(w));
    for (let after = rebuild(null); after !== null; ) after = rebuild(after);
    await w.settle();
    assert.equal((await toldOf("ann")).length, 2);
    const listed = await w.done("ann", pressures, {
      ...{ project: null, action: null, holdUnsaid: true, after: null, limit: 9 },
    });
    assert.deepEqual(
      listed.items.map(({ came }) => came),
      [
        {
          filing,
          case:
            listed.items[0]?.came !== undefined && "case" in listed.items[0].came ? listed.items[0].came.case : null,
        },
      ],
    );
    assert.deepEqual(
      registerRemovedUnderHold(holdsOf(w), "late", () => ({ removed: [], next: null })),
      {
        ok: false,
        code: "source_taken",
      },
    );
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a removal told in whole seconds reaches the hold placed within that second, and a feed that fails stops no other":
    async (state, env) => {
      const w = world(state, env);
      const { pressure } = await w.done("ann", recordPressure, {
        ...{ project: TIPS, on: "2026-05-30", held: { account: words("Rosa Quill rang us.") } },
        pressure: { kind: "legal", note: words("Rosa Quill will sue.") },
      });
      await w.done("ann", sayNoHoldNeeded, { from: { pressure }, why: words("Rosa Quill took it back.") });
      w.clock.advance(400);
      const hold = await placed(w, { project: TIPS });
      w.clock.advance(300);
      goneOf(w).push({
        ...{ over: id(TIPS), project: TIPS, ground: "unlawful_to_hold", by: "bo" as never, hold: "in_place" },
        at: instantAt(w.clock.now(), "second"),
      });
      // Named twice, and with the clock moving on while the hold is asked, it goes once.
      Object.defineProperty(w.here, "hold", { get: () => (w.clock.advance(1), true) });
      await w.done("ann", expungeFromHolds, {
        ...{ what: [{ notNeeded: { pressure } }, { pressure }], ground: { ground: "unlawful_to_hold" } },
        reason: "It names a private person.",
      });
      const own = holdsExpungedUnderHold(holdsOf(w))(null, 9).removed;
      assert.deepEqual(
        [own.map(({ over }) => over), w.keeps(LITIGATION_HOLDS_PACKAGE, "Rosa Quill")],
        [[pressure], []],
      );

      const byWhom = async () =>
        (await told(w, "ann", "removed")).map((one) => [one.summary.values.by, one.subject.id]);
      feedOf(w).fails = true;
      // It is told of all the same.
      await assert.rejects(w.settle(1), /a consumer threw/);
      assert.deepEqual(await byWhom(), [["ann", hold]]);
      feedOf(w).fails = false;
      await w.settle();
      assert.deepEqual((await byWhom()).toSorted(), [
        ["ann", hold],
        ["bo", hold],
      ]);
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "the words of pressure, of a hold and of a refusal go wherever they stand, and what was done stays": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const ours = await action(w, office);
    const entry = await reply(w, ours, null, "legal");
    const { pressure } = await w.done("bo", recordPressure, {
      ...{ project: TIPS, on: "2026-05-30", held: { account: words("Rosa Quill rang us.") } },
      pressure: { kind: "retaliation", note: words("Rosa Quill named a member.") },
    });
    const { hold } = (
      await w.done("bo", recordHoldNotice, {
        ...{ hold: await placed(w, { action: ours }, { pressure }, "bo"), on: "2026-05-30" },
        held: { account: words("Rosa Quill has it.") },
      })
    ).hold;
    await w.done("bo", sayNoHoldNeeded, { from: { entry }, why: words("Rosa Quill took it back.") });
    const all = { what: [{ pressure }, { hold }, { notNeeded: { entry } }], reason: "It names a private person." };
    const confidential = { ground: "confidential" } as const;
    const keeps = () => w.keeps(LITIGATION_HOLDS_PACKAGE, "Rosa Quill").length > 0;

    assert.equal(await w.refused("dee", expungeFromHolds, { ...all, ground: confidential }), "nothing_there");
    assert.equal(
      await w.refused("bo", expungeFromHolds, {
        ...{ ...all, ground: confidential, reason: "https://court.example/search?q=quill" },
      }),
      "text_malformed",
    );
    assert.equal(
      await w.refused("bo", expungeFromHolds, {
        ...{ ...all, ground: { ground: "lawful_demand", demandKind: "whim", demand: "7" } },
      }),
      "demand_kind_unlisted",
    );
    // While the hold stands its own words are held by it, whatever is asked first.
    assert.deepEqual(await w.ask("bo", expungeFromHolds, { ...all, ground: confidential }), {
      ok: false,
      code: "hold_in_place",
      items: [pressure],
    });
    await askedOf(w, pressure);
    assert.equal(w.here.hold, true);
    const without = { password: null };
    const unlawful = { ...all, ground: { ground: "unlawful_to_hold" } } as const;
    assert.notEqual(await w.refused("bo", expungeFromHolds, unlawful, without), "accepted");
    assert.equal(keeps(), true);
    await w.done("bo", expungeFromHolds, unlawful);
    assert.equal(keeps(), false);
    // Repeated, it passes over what is gone.
    await w.done("bo", expungeFromHolds, unlawful);

    const { removed, next } = holdsExpungedUnderHold(holdsOf(w))(null, 9);
    assert.deepEqual(
      removed.map((one) => [one.over, one.project, one.by, one.hold]),
      [pressure, hold, entry].map((over) => [over, TIPS, "bo", "in_place"]),
    );
    assert.deepEqual(holdsExpungedUnderHold(holdsOf(w))(next, 9), { removed: [], next });
    await w.settle();
    assert.deepEqual(
      (await told(w, "bo", "removed")).map(({ subject }) => subject.id),
      [hold, hold, hold],
    );

    const read = litigationHoldOf(holdsOf(w), await w.as("bo"), hold);
    if (!read.ok) assert.fail(read.code);
    const { why, noticesSent, by, withheld, from } = read.value;
    assert.deepEqual([why.words, by, withheld, noticesSent.length], [null, "bo", false, 1]);
    assert.equal(from !== null && "pressure" in from && from.pressure, pressure);
    assert.equal(await holdCheck(holdsOf(w))({ form: "bundle", bundle: pressure }), true);
  },
});
