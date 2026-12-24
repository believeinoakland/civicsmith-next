import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-capture";
import { expungeItem, fileItem } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DAY, MINE, MINUTE, STRANGER, TIPS, value, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import {
  DOCKET_PACKAGE,
  declineFiling,
  docketExpungedUnderHold,
  type ExpungedPlace,
  entryMoved,
  expungeFromDocket,
  type FilingId,
  fileToDocket,
  markPressure,
  readFiling,
  registerPlacings,
  restateFiling,
  sendToDocket,
  setClaimAside,
  suggestResponse,
  takeUpResponse,
} from "../../contract.ts";
import { State } from "../../src/state.ts";
import { aCase, response as anyResponse, docketOf, moves, NEIGHBOR, on, STATED as stated, world } from "./world.ts";

const response = (of: string, over: object = {}) => anyResponse(of, { reason: "SECRET one", ...over });

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const asked = (places: readonly ExpungedPlace[], ground: object = UNLAWFUL) => ({
  places,
  ground: ground as typeof UNLAWFUL,
  reason: "It may not be held.",
});
const sends = async (w: World, of: string) => {
  const letter = { case: of, edition: 1, as: "subject", name: "The Port Board", handed: { text: "We disagree." } };
  return (await w.done(STRANGER, sendToDocket, { ...letter, contact: null } as never)).receipt;
};
const underHold = (w: World) =>
  docketExpungedUnderHold(docketOf(w), null, 50).expunged.map(({ what, ground, hold }) => [what, ground, hold]);

export const Cases = casesObject({
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "all a filing said goes, and that it was filed, of what kind and that it is owed stays": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const item = await sends(w, of);
    const { filing } = await w.done("bo", fileToDocket, { states: response(of), rests: { item, stated } });
    const read = () => w.done("ann", readFiling, { filing });
    const restated = { states: response(of, { reason: "SECRET two" }), why: "SECRET three", copy: null };
    await w.done("bo", restateFiling, { filing, seen: (await read()).seen, ...restated });
    await w.done("bo", markPressure, { filing, pressure: "legal", note: "NOTED" });

    // An owner signed it, and it is still on its way.
    const docket = docketOf(w);
    const stopped: string[] = [];
    const placing = "DPLC-2026-aaaaaaaaaaaaaaaa" as never;
    const stop = (tx: unknown, its: FilingId) => {
      stopped.push(its);
      value(entryMoved(docket, tx as never, its, { did: "stopped", placing }));
    };
    value(registerPlacings(docket, stop));
    assert.equal(moves(w, filing, { did: "going_on", placing, seen: (await read()).seen }), "accepted");
    assert.equal((await read()).stands.is, "placing");

    const done = await w.done("bo", expungeFromDocket, asked([{ at: "filing", filing }]));
    assert.deepEqual(stopped, [filing]);
    assert.equal((await read()).stands.is, "to_place");
    assert.deepEqual(done.stillInInbox, [item]);
    assert.deepEqual(w.keeps(DOCKET_PACKAGE, "SECRET"), []);
    const now = await read();
    assert.deepEqual(
      [now.states, now.removed?.ground, now.owed, now.bars.includes("expunged")],
      [null, UNLAWFUL, true, true],
    );
    assert.equal(now.pressure?.note, "NOTED");
    assert.deepEqual(now.history.at(-1)?.reason, "It may not be held.");
    assert.deepEqual(underHold(w), []);
    // Of one with no entry under way words may be held still, of an entry that stopped before another was placed.
    const { filing: other } = await w.done("bo", fileToDocket, {
      states: response(of),
      rests: on((await bring(w, "Another letter.")).document),
    });
    await w.done("bo", expungeFromDocket, asked([{ at: "filing", filing: other }]));
    assert.deepEqual(stopped, [filing, other]);
    // Asked again there is nothing, though why it was expunged stays.
    assert.equal(await w.refused("bo", expungeFromDocket, asked([{ at: "filing", filing }])), "nothing_there");

    await w.done("ann", expungeItem, { item, ground: UNLAWFUL, reason: "It may not be held." } as never);
    const note = await w.done("bo", expungeFromDocket, asked([{ at: "pressure", filing }]));
    assert.deepEqual([note.stillInInbox, w.keeps(DOCKET_PACKAGE, "NOTED")], [[], []]);
    assert.equal((await read()).pressure?.note, null);

    const { seen } = await read();
    const because = { filing, seen, reason: "Nothing is left." };
    assert.equal(await w.refused("ann", declineFiling, { ...because, because: "redacted" }), "must_be_listed");
    assert.equal((await w.done("ann", declineFiling, { ...because, because: "expunged" })).stands.is, "declined");
    // Whose it was is told no more, so another's response on the same letter is no longer taken for it.
    const { document } = await read();
    const theirs = {
      states: anyResponse(of, NEIGHBOR),
      rests: { document: document ?? assert.fail("it is held"), came: "not_told" as const },
    };
    assert.notEqual((await w.done("bo", fileToDocket, theirs)).filing, filing);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold stops the confidential ground alone, is kept of the others, and all named goes or nothing": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const files = async (text: string) => {
      const { document } = await bring(w, text);
      const { filing } = await w.done("bo", fileToDocket, { states: response(of), rests: on(document) });
      return { document, filing, place: { at: "filing", filing } as const };
    };
    const [one, two, closed] = [await files("One."), await files("Two."), await files("Three.")];
    const alone = await bring(w, "Four.");
    await limit(w, alone.document, [TIPS]);
    const rests = on(alone.document);
    const hidden = (await w.done("bo", fileToDocket, { states: response(of), rests })).filing;
    const CONFIDENTIAL = { ground: "confidential" };
    const unseen = asked([one.place, { at: "filing", filing: hidden }]);
    assert.equal(await w.refused("dee", expungeFromDocket, unseen), "nothing_there");
    const demand = { ground: "lawful_demand", demandKind: "another", demand: "No. 4" };
    assert.equal(await w.refused("bo", expungeFromDocket, asked([one.place], demand)), "demand_kind_unlisted");

    w.here.hold = one.document;
    assert.equal(await w.refused("bo", expungeFromDocket, asked([one.place], CONFIDENTIAL)), "hold_in_place");
    assert.notEqual((await w.done("bo", readFiling, { filing: one.filing })).states, null);
    // The hold is over the other's document alone.
    await w.done("bo", expungeFromDocket, asked([two.place], CONFIDENTIAL));
    assert.deepEqual(underHold(w), []);
    await w.done("bo", expungeFromDocket, asked([one.place]));
    w.here.hold = null;
    assert.equal(await w.refused("bo", expungeFromDocket, asked([closed.place], CONFIDENTIAL)), "hold_unknown");
    await w.done("bo", expungeFromDocket, asked([closed.place]));
    assert.deepEqual(underHold(w), [
      [{ filing: one.filing }, "unlawful_to_hold", "in_place"],
      [{ filing: closed.filing }, "unlawful_to_hold", "unknown"],
    ]);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "why a claim was set aside goes in a team's copy put back too, and for nobody who may not see what was made of the item":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const item = await sends(w, of);
      // Its document was made, and the instance was stopped before it was filed.
      const purpose = { question: null, project: null };
      const hold = State.of(docketOf(w)).inbox?.response ?? assert.fail("it is bound");
      const made = value(await fileItem(hold, await w.as("ann"), item, { ...stated, purpose, limitedTo: null }));
      await w.done("ann", setClaimAside, { item, because: "no_response", reason: "SECRET three" });
      await limit(w, made.document, [TIPS]);
      const { sql } = s.storage;
      const inbox = sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%intake_sources%'");
      for (const { name } of inbox.toArray()) sql.exec(`DELETE FROM "${String(name)}"`);
      const claim = asked([{ at: "claim", item }]);
      assert.equal(await w.refused("dee", expungeFromDocket, claim), "nothing_there");
      await w.done("bo", expungeFromDocket, claim);
      assert.deepEqual(w.keeps(DOCKET_PACKAGE, "SECRET"), []);
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "a suggestion goes with the filing it became, or by itself for who may see it; and why a claim was set aside": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const suggests = async (text: string, who: Parameters<World["done"]>[0]) => {
      const { document } = await bring(w, text);
      const from = { who: "subject", name: "The Port Board" };
      const proposal = { case: of, edition: 1, document, kind: "response", from, why: `SECRET ${text}`, summary: null };
      const { proposal: held } = await w.done(who, suggestResponse, { request: null, proposal } as never);
      return held ?? assert.fail("it is held");
    };
    const taken = await suggests("one", aiIn(TIPS));
    const states = response(of);
    const { filing } = await w.done("bo", takeUpResponse, {
      proposal: taken,
      taken: { uptake: "as_proposed" },
      states,
      came: null,
    } as never);
    await w.done("bo", expungeFromDocket, asked([{ at: "filing", filing }]));
    assert.deepEqual(w.keeps(DOCKET_PACKAGE, "SECRET"), []);

    const hidden = asked([{ at: "suggestion", suggestion: await suggests("two", aiIn(MINE)) }]);
    assert.equal(await w.refused("bo", expungeFromDocket, hidden), "nothing_there");
    await w.done("ann", expungeFromDocket, hidden);

    const item = await sends(w, of);
    await w.done("ann", setClaimAside, { item, because: "no_response", reason: "SECRET three" });
    const claim = await w.done("bo", expungeFromDocket, asked([{ at: "claim", item }]));
    assert.deepEqual(claim.stillInInbox, [item]);
    assert.deepEqual(w.keeps(DOCKET_PACKAGE, "SECRET"), []);

    // What a hold stops is tried again a day later, whatever else goes meanwhile.
    const goes = async (text: string, isHeld: boolean) => {
      const { document } = await bring(w, text);
      await suggests(text, "bo");
      const removal = { document, ground: { ground: "confidential" }, reason: "It was told in confidence." };
      await w.done("ann", expungeDocument, removal as never);
      if (isHeld) w.here.hold = document;
      await w.settle();
    };
    await goes("three", true);
    assert.notDeepEqual(w.keeps(DOCKET_PACKAGE, "SECRET"), []);
    w.here.hold = false;
    await w.pass(DAY / 2);
    await goes("four", false);
    await w.pass(DAY / 2 + MINUTE);
    assert.deepEqual(w.keeps(DOCKET_PACKAGE, "SECRET"), []);

    // What was suggested of a document goes with it, by itself.
    const { document } = await bring(w, "five");
    await suggests("five", "bo");
    await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "It may not be held." } as never);
    await w.settle();
    assert.deepEqual(w.keeps(DOCKET_PACKAGE, "SECRET"), []);
  },
});
