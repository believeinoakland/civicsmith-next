// What a source answers by their secret, as it waits here; and what `intake/sources` asks of senders and of items.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AnswerGiven,
  answersHeld,
  bindAnswers,
  bindInboxKind,
  cutInReasons,
  discardItems,
  expungeItem,
  type InboxId,
  inbox,
  inboxItem,
  itemSeen,
  itemsChanged,
  itemsKnown,
  makeSender,
  pullItem,
  recordAnswerItem,
  releaseSender,
  returnItem,
  type SourceFeedPosition,
  type SourceId,
  senderBySecret,
  senderOf,
  takeAnswer,
} from "../../contract.ts";
import {
  at,
  type CallerName,
  DAY,
  EVERYTHING,
  id,
  MINUTE,
  refusedWith,
  SECRET,
  STATED,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

/** A sender with a secret, who handed a memo in. */
async function sent(w: World, text = "a memo", own = SECRET) {
  const { receipt } = await w.knocked(text, { secret: { own } });
  return { receipt, source: (await w.sourceBy(receipt)) as SourceId };
}
const NAME = { detail: { entry: "entry-1" as never }, audience: "public" } as const;
const answer = async (w: World, ...given: readonly AnswerGiven[]) =>
  takeAnswer(w.answers, await w.as("operator"), given);
const record = async (w: World, item: InboxId, who: CallerName = "ann", reason = "I read it") => {
  const ctx = await w.as(who);
  return w.write((tx) => recordAnswerItem(w.answers, tx, ctx, item, reason));
};
const answersIn = (w: World, who: CallerName = "ann") => w.items(who, { kind: "answer" });
/** The items the feed names since a position, in order, and the position after them. */
function changesSince(w: World, after: SourceFeedPosition | null) {
  const { changed, next } = itemsChanged(w.inbox, after, 1000);
  return { items: changed.map(({ item }) => item), changed, next };
}
const discard = (w: World, item: string) => w.done("bo", discardItems, { items: [item], reason: "nothing in it" });

export const Cases = casesObject({
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:e7sb3z — A source with no account consents by presenting their secret
  // canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
  "a withdrawal is kept past every bound, once while it waits, and a consent or one not recognized is counted": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { source } = await sent(w);
    const consent = { source, to: NAME, answer: "consent" } as const;
    const withdrawal = { source, to: "everything", answer: "withdraw" } as const;
    // Five of each caller's are taken, recognized or not; the doorbell's own bound is another.
    for (let i = 0; i < 2; i += 1) value(await answer(w, consent));
    for (let i = 0; i < 3; i += 1) value(await answer(w));
    refusedWith(await answer(w, consent), "bound_reached_sender");
    refusedWith(await answer(w), "bound_reached_sender");
    assert.deepEqual((await answersIn(w)).map((one) => one.answer?.answer).sort(), ["consent", "consent"]);
    assert.deepEqual(answersHeld(w.answers, null), []);
    const first = at(w.clock.now());
    assert.equal(value(await answer(w, withdrawal)).received, first);
    w.clock.advance(MINUTE);
    const last = at(w.clock.now());
    value(await answer(w, withdrawal));
    // Another thing withdrawn is another item, however its parts are ordered, and once.
    const reordered = { audience: "public", detail: { entry: "entry-1" as never } } as const;
    value(await answer(w, { source, to: NAME, answer: "withdraw" }));
    value(await answer(w, { source, to: reordered, answer: "withdraw" }));
    const waiting = answersHeld(w.answers, null);
    assert.deepEqual(
      waiting.map(({ item: _, ...each }) => each),
      [
        { ...withdrawal, first, last, waits: true, opened: null },
        { source, to: NAME, answer: "withdraw", first: last, last, waits: true, opened: null },
      ],
    );
    const shown = await w.itemOf("cy", waiting[0]?.item ?? "");
    assert.deepEqual(
      [shown.received, shown.answer, shown.holdsPublication, shown.status],
      [first, { to: "everything", answer: "withdraw", at: last }, true, "new"],
    );
  },

  // canon:vh5cnx — A source's consent from outside enters the history only when a member records it
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
  "a withdrawal ends only by being recorded, and a consent may be discarded, returned and cleared": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { source } = await sent(w);
    const { next: start } = changesSince(w, null);
    value(await answer(w, { source, to: "everything", answer: "withdraw" }));
    w.clock.advance(MINUTE);
    value(await answer(w, { source, to: NAME, answer: "consent" }));
    const [withdrawal, consent] = (await answersIn(w)).map(({ item }) => item) as [InboxId, InboxId];
    for (const item of [withdrawal, consent])
      refusedWith(
        await w.ask("bo", expungeItem, { item, ground: { ground: "confidential" }, reason: "she asked" }),
        "item_standing",
      );
    refusedWith((await discard(w, withdrawal))[0]?.outcome ?? {}, "item_standing");
    refusedWith(await w.ask("bo", pullItem, { item: consent, stated: STATED, reason: "x" }), "item_standing");
    value((await discard(w, consent))[0]?.outcome as never);
    refusedWith(await record(w, consent), "item_standing");
    await w.done("bo", returnItem, { item: consent, reason: "again" });
    // The mark goes with the commit that it joins.
    const ctx = await w.as("ann");
    assert.throws(() =>
      w.write((tx) => {
        value(recordAnswerItem(w.answers, tx, ctx, withdrawal, "I read it"));
        throw new Error("the history was not written");
      }),
    );
    assert.equal(answersHeld(w.answers, null).length, 1);
    value(await record(w, withdrawal));
    refusedWith(await record(w, withdrawal), "item_standing");
    refusedWith(await record(w, (await w.knocked("a tip")).receipt), "item_standing");
    assert.deepEqual(answersHeld(w.answers, null), []);
    assert.equal(answersHeld(w.answers, withdrawal)[0]?.waits, false);
    const shown = await w.itemOf("cy", withdrawal);
    assert.deepEqual(
      [shown.status, shown.handled, shown.holdsPublication],
      ["handled", { act: "recorded", by: { member: "ann" }, at: at(w.clock.now()), reason: "I read it" }, false],
    );
    // Withdrawn again after that, it waits anew.
    value(await answer(w, { source, to: "everything", answer: "withdraw" }));
    assert.equal(answersHeld(w.answers, null).length, 1);
    value((await discard(w, consent))[0]?.outcome as never);
    await w.wait(8 * DAY);
    assert.deepEqual(answersHeld(w.answers, consent), []);
    assert.equal((await answersIn(w)).length, 2);
    // Each of these is told to whoever follows what is known of a source, in order.
    const { items, changed, next } = changesSince(w, start);
    const again = answersHeld(w.answers, null)[0]?.item;
    assert.deepEqual(items, [withdrawal, consent, consent, consent, withdrawal, again, consent, consent]);
    assert.ok(changed.every((one) => one.source === source && one.document === null));
    assert.deepEqual(itemsChanged(w.inbox, next, 9), { changed: [], next });
    assert.equal(itemsChanged(w.inbox, start, 1).changed.length, 1);
  },

  // canon:zs2kg2 — Inbox
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "an answer is seen as whoever bound the kind says, and until somebody has, no list of the inbox is told": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { answersUnbound: true });
    const { receipt } = await w.knocked("a tip", { secret: { own: SECRET } });
    await assert.rejects(async () => w.ask("ann", inbox, EVERYTHING));
    await assert.rejects(async () => w.ask("ann", inboxItem, { item: receipt }));
    const [source] = senderBySecret(w.inbox, SECRET) as [SourceId];
    const asked: object[] = [];
    const hold = value(
      bindAnswers(w.inbox, (ctx, of) => {
        asked.push(of);
        if (ctx.caller === "cy") throw new Error("the source can't be read");
        return ctx.caller === "ann";
      }),
    );
    refusedWith(
      bindAnswers(w.inbox, () => true),
      "inbox_kind_taken",
    );
    refusedWith(
      bindInboxKind(w.inbox, {
        name: "answer",
        bounds: { perSender: 1, inAll: 1, minutes: 1 },
        bytesMax: 0,
        discardable: true,
        seen: () => true,
      }),
      "inbox_kind_taken",
    );
    value(takeAnswer(hold, await w.as("operator"), [{ source, to: NAME, answer: "withdraw" }]));
    const [held] = answersHeld(hold, null);
    const item = held?.item ?? assert.fail("nothing waits");
    assert.equal((await answersIn(w, "ann")).length, 1);
    assert.deepEqual(asked.at(-1), { source, to: NAME });
    for (const who of ["bo", "cy"] as const) {
      assert.deepEqual(await answersIn(w, who), []);
      refusedWith(await w.ask(who, inboxItem, { item }), "item_unknown");
      assert.equal(itemSeen(w.inbox, await w.as(who), item), false);
    }
    assert.equal(itemSeen(w.inbox, await w.as("ann"), item), true);
    assert.equal(itemSeen(w.inbox, await w.as("ann"), id("INBX-none")), false);
    assert.equal(answersHeld(hold, null).length, 1, "what waits stays, whoever may see it");
  },

  // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
  // canon:d5fzkw — Source and disclosure
  // canon:m3nb22 — A count is a disclosure
  "a sender is known by their secret, one made for a giver has none, and one of whom nothing is left is let go": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { source } = await sent(w);
    assert.deepEqual(senderBySecret(w.inbox, SECRET), [source]);
    assert.deepEqual(senderBySecret(w.inbox, `${SECRET}!`), []);
    const made = w.write((tx) => makeSender(w.inbox, tx));
    const none = { pseudonym: null, answers: false, same: [], openly: false };
    assert.deepEqual(senderOf(w.inbox, made), { source: made, ...none });
    assert.equal(senderOf(w.inbox, source)?.answers, true);
    assert.equal(senderOf(w.inbox, id("SRC-none")), null);
    const { receipt } = await w.knocked("a scrap");
    const unnamed = (await w.sourceBy(receipt)) as SourceId;
    for (const each of [source, unnamed])
      assert.throws(() => w.write((tx) => releaseSender(w.inbox, tx, each, "nothing")));
    const { next } = changesSince(w, null);
    await discard(w, receipt);
    await w.wait(8 * DAY);
    assert.equal(senderOf(w.inbox, unnamed)?.openly, true, "every member could see what was cleared");
    assert.deepEqual(
      changesSince(w, next).changed.map((one) => [one.item, one.source]),
      [[receipt, unnamed]],
    );
    assert.deepEqual(itemsKnown(w.inbox, { item: receipt }), []);
    w.write((tx) => releaseSender(w.inbox, tx, unnamed, "unseen"));
    assert.equal(senderOf(w.inbox, unnamed)?.openly, false);
    w.write((tx) => releaseSender(w.inbox, tx, unnamed, "nothing"));
    assert.equal(senderOf(w.inbox, unnamed), null);
  },

  // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "an item is known by itself, its sender, its document and its arrival, the first first, also once it is emptied":
    async (state, env) => {
      const w = await world(state, env);
      const { receipt, source } = await sent(w);
      w.clock.advance(MINUTE);
      const second = await sent(w, "a list");
      w.clock.advance(MINUTE);
      const { next } = changesSince(w, null);
      const document = await w.pulled("bo", receipt, [TIPS]);
      assert.deepEqual(
        changesSince(w, next).changed.map((one) => [one.item, one.document]),
        [[receipt, document]],
      );
      const [known, other, ...more] = itemsKnown(w.inbox, { source });
      assert.deepEqual([other?.item, other?.filed, more], [second.receipt, null, []]);
      const { filed, fingerprint, ...rest } = known ?? assert.fail("it isn't known");
      const received = at(w.clock.now() - 2 * MINUTE);
      assert.deepEqual(rest, { item: receipt, kind: "knock", received, source, bySecret: true, gone: false });
      assert.match(String(fingerprint), /^[0-9a-f]{64}$/);
      assert.deepEqual([filed?.document, filed?.arrived, filed?.by], [document, at(w.clock.now()), "bo"]);
      const arrival = filed?.arrival ?? assert.fail("it has no arrival");
      value(await w.ask("bo", expungeItem, { item: receipt, ground: { ground: "unlawful_to_hold" }, reason: "x" }));
      for (const of of [{ item: receipt }, { document: id(document) }, { arrival }])
        assert.deepEqual(itemsKnown(w.inbox, of), [{ ...known, gone: true }]);
      assert.deepEqual(itemsKnown(w.inbox, { arrival: id("ARRV-none") }), []);
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut back is cut in each reason that is it and nothing more, with the commit it joins": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const PAGE = "https://people.example.com/search?name=Rosa+Diaz";
    const CUT = "https://people.example.com/search";
    const reasons = [`${PAGE}\r\n`, `I found it at ${PAGE}`, `${PAGE}&more=1`];
    const items: string[] = [];
    for (const reason of reasons) {
      const { receipt } = await w.knocked("a scrap");
      await w.done("bo", discardItems, { items: [receipt], reason });
      items.push(receipt);
    }
    w.write((tx) => cutInReasons(w.inbox, tx, PAGE, CUT));
    const kept = await Promise.all(items.map(async (item) => (await w.itemOf("cy", item)).handled?.reason));
    assert.deepEqual(kept, [CUT, reasons[1], reasons[2]]);
  },
});
