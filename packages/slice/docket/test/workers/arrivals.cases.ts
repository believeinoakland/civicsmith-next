// By which arrival a response came: chosen where it is certain, asked where it isn't, and what a withdrawal of its
// giver's does to the same sent again.
import assert from "node:assert/strict";
import { arrivalsOf } from "@civicsmith/intake-capture";
import { inboxItem, knock, pullItem, recordGiver, recordWithdrawal } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINUTE, STRANGER, type World } from "@civicsmith/world";
import { bring, capture, capturingOf } from "@civicsmith/world/intake-capture";
import {
  arrivalsToName,
  type CameNamed,
  declineFiling,
  fileToDocket,
  readFiling,
  sendToDocket,
  takeBackFiling,
} from "../../contract.ts";
import { filingHeld } from "../../src/filing.ts";
import { State } from "../../src/state.ts";
import { aCase, docketOf, NEIGHBOR, response, STATED, world } from "./world.ts";

const today = (w: World) => new Date(w.clock.now()).toISOString().slice(0, 10);
const asked = (of: string, document: string, came: CameNamed | null = null, over: object = {}) => ({
  states: response(of, over),
  rests: { document, came },
});
const cameOf = (w: World, filing: string) => filingHeld(State.of(docketOf(w)), filing)?.came;
/** The arrivals of a document as the record itself has them, the first first. */
const arrivals = (w: World, document: string) => arrivalsOf(capturingOf(w), document as never);
const nthOf = (w: World, document: string, nth: number) => {
  const { arrival, at } = arrivals(w, document)[nth] ?? assert.fail("it arrived so often");
  return { arrival, broughtAt: at };
};
/** Brings a text in again, some time after. */
const brings = async (w: World, text: string, who = "ann") => {
  w.clock.advance(MINUTE);
  return (await bring(w, text, {}, who)).document;
};
/** Has who brought one arrival in state who gave it, and that person take everything back. */
const withdraws = async (w: World, document: string, nth: number, who = "ann") => {
  const { at: arrived } = arrivals(w, document)[nth] ?? assert.fail("it arrived so often");
  const giver = { document, arrived, giver: "someone_new", reason: "I asked them." } as const;
  const { source } = await w.done(who, recordGiver, giver);
  w.clock.advance(MINUTE);
  const given = new Date(w.clock.now()).toISOString();
  const evidence = { words: "They wrote to us.", cites: null };
  await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
  w.clock.advance(MINUTE);
};

/** Has the team's copy put back: no table of `intake/sources` is in one, its items' neither. */
const forgetsItems = ({ storage: { sql } }: DurableObjectState) => {
  const items = sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table'")
    .toArray()
    .filter(({ name }) => /intake_sources.*[^a-z]item$/.test(String(name)));
  assert.equal(items.length, 1);
  for (const { name } of items) sql.exec(`DELETE FROM "${String(name)}"`);
};

export const Cases = casesObject({
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "a member is asked which arrival a response came by only where more than one fits, and may say that they can't tell":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const letter = await brings(w, "We disagree.");
      // The only one there is, and then the only one that nobody else's filing came by.
      const first = await w.done("bo", fileToDocket, asked(of, letter));
      assert.deepEqual(cameOf(w, first.filing), nthOf(w, letter, 0));
      await brings(w, "We disagree.", "bo");
      const second = await w.done("bo", fileToDocket, asked(of, letter, null, NEIGHBOR));
      assert.deepEqual(cameOf(w, second.filing), nthOf(w, letter, 1));

      // One letter of two people: both are taken, so neither is taken for the one.
      const third = { from: { who: "other", name: "Another neighbor" } };
      assert.equal(await w.refused("bo", fileToDocket, asked(of, letter, null, third)), "arrival_unclear");
      const { arrivals: told, whole } = await w.done("bo", arrivalsToName, { document: letter });
      assert.deepEqual(
        [whole, told.map(({ of: its, own }) => [its, own])],
        [
          true,
          [
            [letter, false],
            [letter, true],
          ],
        ],
      );
      const [one] = told;
      assert.ok(one !== undefined);
      const none = { of: one.of, at: "2026-12-01T00:00:00.000Z" };
      assert.equal(await w.refused("bo", fileToDocket, asked(of, letter, none, third)), "arrival_unknown");
      const named = await w.done("bo", fileToDocket, asked(of, letter, { of: one.of, at: one.at }, third));
      assert.deepEqual(cameOf(w, named.filing), nthOf(w, letter, 0));
      const fourth = { from: { who: "other", name: "A third neighbor" } };
      const untold = await w.done("bo", fileToDocket, asked(of, letter, "not_told", fourth));
      assert.equal(cameOf(w, untold.filing), "not_told");

      // One that reached the team before the day the response came isn't it; of what nobody gave, none is.
      const again = await brings(w, "Our answer.");
      await w.pass(2 * DAY);
      await brings(w, "Our answer.");
      const late = await w.done("bo", fileToDocket, asked(of, again, null, { received: today(w) }));
      assert.deepEqual(cameOf(w, late.filing), nthOf(w, again, 1));
      const { document: page } = await capture(w, "https://port.example.org/answer", "Our public answer.");
      const fetched = await w.done("bo", fileToDocket, asked(of, page));
      assert.equal(cameOf(w, fetched.filing), null);
      // Fetched before the day a response came, it isn't what that one came by; and that the member can't tell is kept.
      await w.pass(2 * DAY);
      const since = { ...NEIGHBOR, received: today(w) };
      assert.equal(await w.refused("bo", fileToDocket, asked(of, page, null, since)), "arrival_unclear");
      const unsaid = await w.done("bo", fileToDocket, asked(of, page, "not_told", since));
      assert.equal((await w.done("bo", readFiling, { filing: unsaid.filing })).senderUntold, true);
      // Once somebody brings the same, it may have come so too, whoever says that no one gave it.
      await brings(w, "Our public answer.");
      const other = { from: { who: "other", name: "Another neighbor" } };
      assert.equal(await w.refused("bo", fileToDocket, asked(of, page, null, other)), "arrival_unclear");
      const { arrivals: ways } = await w.done("bo", arrivalsToName, { document: page });
      assert.deepEqual(
        ways.map(({ gave }) => gave),
        ["no_one", "unstated"],
      );
    },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "the only arrival of a document is not taken for a response's where it was another's, or of before the day it came":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const letter = await brings(w, "We disagree.");
      const theirs = await w.done("bo", fileToDocket, asked(of, letter, null, NEIGHBOR));
      assert.equal(await w.refused("bo", fileToDocket, asked(of, letter)), "arrival_unclear");
      // The same person's is filed already, by whichever it came: nobody is asked.
      assert.equal(await w.refused("bo", fileToDocket, asked(of, letter, null, NEIGHBOR)), "filed_already");
      const { seen } = await w.done("bo", readFiling, { filing: theirs.filing });
      await w.done("bo", takeBackFiling, { filing: theirs.filing, seen, reason: "It is no response." });
      await withdraws(w, letter, 0);
      await w.pass(3 * DAY);
      const late = { received: today(w) };
      assert.equal(await w.refused("bo", fileToDocket, asked(of, letter, null, late)), "arrival_unclear");
      const { filing } = await w.done("bo", fileToDocket, asked(of, letter, "not_told", late));
      const { bars, senderUntold } = await w.done("ann", readFiling, { filing });
      assert.deepEqual([bars.includes("sender_withdrew"), senderUntold], [false, true]);
    },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "that no one gave a letter is asked anew each time, so that once its giver is stated their withdrawal holds it":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const letter = await brings(w, "We disagree.");
      const { at: arrived } = arrivals(w, letter)[0] ?? assert.fail("it arrived");
      const none = { document: letter, arrived, giver: "no_one", reason: "It lay on the counter." } as const;
      await w.done("ann", recordGiver, none);
      const { filing } = await w.done("bo", fileToDocket, asked(of, letter));
      assert.deepEqual(cameOf(w, filing), nthOf(w, letter, 0));
      const read = () => w.done("ann", readFiling, { filing });
      assert.equal((await read()).senderUntold, false);
      w.clock.advance(MINUTE);
      await withdraws(w, letter, 0);
      const { bars, seen } = await read();
      assert.ok(bars.includes("sender_withdrew"));
      const back = { filing, seen, because: "withdrawn", reason: "They took it back." } as const;
      assert.equal((await w.done("ann", declineFiling, back)).stands.is, "declined");
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "what its sender took back doesn't stand in the way of the same sent again, and a neighbor's withdrawal changes nothing of it":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const letter = await brings(w, "We disagree.");
      const theirs = await w.done("bo", fileToDocket, asked(of, letter, null, NEIGHBOR));
      await brings(w, "We disagree.");
      const subjects = await w.done("bo", fileToDocket, asked(of, letter));
      await withdraws(w, letter, 0);
      const states = async (over: object = {}, came: CameNamed | null = null) =>
        w.refused("bo", fileToDocket, asked(of, letter, came, over));
      await brings(w, "We disagree.");
      // The subject's stands, whoever else took the same words back; the neighbor's may be sent again.
      assert.equal(await states(), "filed_already");
      const [old] = (await w.done("bo", arrivalsToName, { document: letter })).arrivals;
      assert.ok(old !== undefined);
      // It is not sent again by the arrival that was taken back, nor by one that can't be told from it.
      assert.equal(await states(NEIGHBOR, { of: old.of, at: old.at }), "filed_already");
      assert.equal(await states(NEIGHBOR, "not_told"), "filed_already");
      const anew = await w.done("bo", fileToDocket, asked(of, letter, null, NEIGHBOR));
      assert.notEqual(anew.filing, theirs.filing);
      assert.deepEqual(cameOf(w, anew.filing), nthOf(w, letter, 2));
      assert.notEqual(anew.filing, subjects.filing);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "what came through the inbox is known by its own arrival, its item's or the doorbell's": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const words = { text: "We disagree." };
    const sends = async () => {
      const letter = { case: of, edition: 1, as: "other", name: "A neighbor", handed: words, contact: null };
      const { receipt: item } = await w.done(STRANGER, sendToDocket, letter as never);
      w.clock.advance(MINUTE);
      return { states: response(of, NEIGHBOR), rests: { item, stated: STATED } };
    };
    const first = await w.done("dee", fileToDocket, await sends());
    await w.settle();
    const letter = filingHeld(State.of(docketOf(w)), first.filing)?.document ?? assert.fail("it rests on one");

    const { receipt } = await w.done(STRANGER, knock, { material: words, note: null, contact: null, secret: null });
    const stated = { ...STATED, purpose: { question: null, project: null }, limitedTo: null };
    await w.done("dee", pullItem, { item: receipt, stated, reason: "It answers the case." } as never);
    w.clock.advance(MINUTE);
    const subjects = await w.done("bo", fileToDocket, asked(of, letter));
    const [items, knocks] = [cameOf(w, first.filing), cameOf(w, subjects.filing)];
    assert.deepEqual(
      [items, knocks],
      [0, 1].map((nth) => ({ ...nthOf(w, letter, nth), broughtAt: null })),
    );

    // Whoever knocked takes it back: the neighbor's stands, and the subject's may be sent again.
    const { source } = await w.done("dee", inboxItem, { item: receipt });
    const given = new Date(w.clock.now()).toISOString();
    const evidence = { words: "They wrote to us.", cites: null };
    await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
    assert.equal(await w.refused("dee", fileToDocket, await sends()), "filed_already");
    await brings(w, "We disagree.");
    const came = arrivals(w, letter).at(-1) ?? assert.fail("it came again");
    const again = await w.done("bo", fileToDocket, asked(of, letter, { of: letter, at: came.at }));
    assert.notEqual(again.filing, subjects.filing);
  },

  // canon:m99y27 — A source's disclosures, details, read log and marks are never exported
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "in a team's copy put back, an arrival whose day isn't known is never taken for the one, and is none where it entered the record before that day":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const { receipt } = await w.done(STRANGER, knock, {
        material: { text: "We disagree." },
        note: null,
        contact: null,
        secret: null,
      });
      const stated = { ...STATED, purpose: { question: null, project: null }, limitedTo: null };
      await w.pass(2 * DAY);
      const { filed } = await w.done("dee", pullItem, {
        item: receipt,
        stated,
        reason: "It answers the case.",
      } as never);
      const files = asked(of, filed.document, null, { received: today(w) });
      forgetsItems(s);
      assert.equal(await w.refused("bo", fileToDocket, files), "arrival_unclear");
      const letter = await brings(w, "We disagree.");
      const told = (await w.done("bo", arrivalsToName, { document: letter })).arrivals;
      assert.deepEqual(
        told.map(({ reached, throughInbox }) => [reached === null, throughInbox]),
        [
          [true, true],
          [false, false],
        ],
      );
      assert.equal(await w.refused("bo", fileToDocket, files), "arrival_unclear");
      await w.pass(2 * DAY);
      await brings(w, "We disagree.");
      const late = await w.done("bo", fileToDocket, asked(of, letter, null, { received: today(w) }));
      assert.deepEqual(cameOf(w, late.filing), nthOf(w, letter, 2));
    },

  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "an item that a member says no one gave is not taken for a response's that came after it": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const handed = { text: "We disagree." };
    const sent = { case: of, edition: 1, as: "other", name: "A neighbor", handed, contact: null };
    const { receipt: item } = await w.done(STRANGER, sendToDocket, sent as never);
    await w.pass(2 * DAY);
    const rests = { item, stated: STATED };
    const { filing } = await w.done("bo", fileToDocket, { states: response(of, NEIGHBOR), rests });
    const { seen, document } = await w.done("bo", readFiling, { filing });
    await w.done("bo", takeBackFiling, { filing, seen, reason: "It is no response." });
    const letter = document ?? assert.fail("it rests on one");
    const { at: arrived } = arrivals(w, letter)[0] ?? assert.fail("it arrived");
    const none = { document: letter, arrived, giver: "no_one", reason: "It lay on the counter." } as const;
    await w.done("bo", recordGiver, none);
    const subjects = asked(of, letter, null, { received: today(w) });
    assert.equal(await w.refused("bo", fileToDocket, subjects), "arrival_unclear");
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "in a team's copy put back, a withdrawal of before the day a response was sent isn't of it, and one of since is":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const before = new Date(w.clock.now()).toISOString();
      await w.pass(2 * DAY);
      const handed = { text: "We disagree." };
      const letter = { case: of, edition: 1, as: "subject", name: "The Port Board", handed, contact: null };
      const { receipt: item } = await w.done(STRANGER, sendToDocket, letter as never);
      w.clock.advance(MINUTE);
      const states = response(of, { received: today(w) });
      const { filing } = await w.done("bo", fileToDocket, { states, rests: { item, stated: STATED } });
      forgetsItems(s);
      const { document } = await w.done("bo", readFiling, { filing });
      const [came] = arrivals(w, document ?? assert.fail("it rests on one"));
      const giver = { document, arrived: came?.at, giver: "someone_new", reason: "I asked them." };
      const { source } = await w.done("bo", recordGiver, giver as never);
      const isWithdrawn = async (given: string) => {
        const evidence = { words: "They wrote to us.", cites: null };
        await w.done("dee", recordWithdrawal, { source, of: "everything", given, evidence } as never);
        return (await w.done("ann", readFiling, { filing })).bars.includes("sender_withdrew");
      };
      assert.equal(await isWithdrawn(before), false);
      w.clock.advance(MINUTE);
      assert.equal(await isWithdrawn(new Date(w.clock.now()).toISOString()), true);
    },
});
