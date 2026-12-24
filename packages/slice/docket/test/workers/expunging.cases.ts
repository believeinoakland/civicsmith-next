import assert from "node:assert/strict";
import { expungeItem } from "@civicsmith/intake-sources";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, MINE, STRANGER, TIPS, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { concluded } from "@civicsmith/world/slice-inquiry";
import {
  DOCKET_PACKAGE,
  declineFiling,
  docketExpungedUnderHold,
  type ExpungedPlace,
  expungeFromDocket,
  type FilingStated,
  fileToDocket,
  markPressure,
  readFiling,
  restateFiling,
  sendToDocket,
  setClaimAside,
  suggestResponse,
  takeUpResponse,
} from "../../contract.ts";
import { runIn, State } from "../../src/state.ts";
import { UNDER_WAY } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { docketOf, world } from "./world.ts";

async function aCase(w: World) {
  const paper = await bring(w, "The Board approved the lease.\n");
  const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document as never);
  return (await published(w, { project: TIPS, question, papers: [paper] })).case;
}
const response = (of: string, over: object = {}) =>
  ({
    kind: "response",
    case: of,
    edition: 1,
    reason: "SECRET one",
    from: { who: "subject", name: "The Port Board" },
    received: "2026-12-22",
    origin: "A letter to the team",
    contests: true,
    namesPrivatePerson: false,
    where: { on: "public" },
    inPlaceOf: null,
    homeDetails: "none",
    ...over,
  }) as unknown as FilingStated & { readonly kind: "response" };
const stated = {
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
} as const;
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
  "all a filing said goes, and that it was filed, of what kind and that it is owed stays": async (s, env) => {
    const w = world(s, env);
    const of = await aCase(w);
    const item = await sends(w, of);
    const { filing } = await w.done("bo", fileToDocket, { states: response(of), rests: { item, stated } });
    const read = () => w.done("ann", readFiling, { filing });
    const restated = { states: response(of, { reason: "SECRET two" }), why: "SECRET three", copy: null };
    await w.done("bo", restateFiling, { filing, seen: (await read()).seen, ...restated });
    await w.done("bo", markPressure, { filing, pressure: "legal", note: "NOTED" });

    // An owner signed it, and it is still on its way.
    const state = State.of(docketOf(w));
    const row = sql`INSERT INTO ${UNDER_WAY} (placing, case_id, entry, place, filing, asked, asked_sha256, entry_text, sha256, signature, signer, at) VALUES ('DPLC-1', ${of}, 1, 'filing', ${filing}, '{}', 'a', 'SECRET four', 'b', 'c', 'ann', '2026-12-22T10:00:00.000Z')`;
    state.transact(null, (tx) => accept(runIn(tx, row)));
    assert.equal((await read()).stands.is, "placing");

    const done = await w.done("bo", expungeFromDocket, asked([{ at: "filing", filing }]));
    assert.deepEqual(state.rows(sql`SELECT stopped FROM ${UNDER_WAY}`), [{ stopped: "filing_barred" }]);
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
  },

  "a hold stops the confidential ground alone, is kept of the others, and all named goes or nothing": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const of = await aCase(w);
    const files = async (text: string) => {
      const { document } = await bring(w, text);
      const { filing } = await w.done("bo", fileToDocket, { states: response(of), rests: { document } });
      return { document, filing, place: { at: "filing", filing } as const };
    };
    const [one, two, closed] = [await files("One."), await files("Two."), await files("Three.")];
    const alone = await bring(w, "Four.");
    await limit(w, alone.document, [TIPS]);
    const rests = { document: alone.document };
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

  "a suggestion goes with the filing it became, or by itself for who may see it; and why a claim was set aside": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const of = await aCase(w);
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
  },
});
