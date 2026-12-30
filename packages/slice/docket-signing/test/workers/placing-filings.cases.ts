import assert from "node:assert/strict";
import { expungeFromDocket, fileToDocket, readFiling, restateFiling } from "@civicsmith/slice-docket";
import { docketEntryAt } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, DUES } from "@civicsmith/world-docket";
import { published } from "@civicsmith/world-docket/cases";
import { placeEntry, prepareEntry } from "../../contract.ts";
import {
  givenBack,
  letterFiled,
  placed,
  placedAside,
  prepared,
  preparedAndSigned,
  signedFor,
  standing,
  stoppedAt,
  unplaced,
} from "./support.ts";
import { type World, world } from "./world.ts";

const MINUTE = 60_000;
const stands = async (w: World, filing: string) => (await w.done("ann", readFiling, { filing })).stands;
const reason = "It names somebody who holds no office.";

export const Cases = casesObject({
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "a filing says what became of its entry, from its signing on, and may be placed again once that is taken back":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const { filing, document } = await letterFiled(w, of);
      const signed = await preparedAndSigned(w, { place: "filing", filing });
      await stoppedAt(w, 2, placeEntry, signed);
      assert.deepEqual(await standing(w, of), [[1, "filing", "going_on"]]);
      assert.equal((await stands(w, filing)).is, "placing");
      assert.equal(await w.refused("bo", prepareEntry, { place: "filing", filing }), "filing_settled");
      await w.pass(2 * MINUTE);
      assert.deepEqual(await stands(w, filing), { is: "placed", entry: 1, takenBackBy: null });
      await placed(w, { place: "take_back", case: of, entry: 1, reason: "The wrong letter was listed." });
      assert.equal((await placed(w, { place: "filing", filing })).entry, 3);
      assert.deepEqual(await stands(w, filing), { is: "placed", entry: 3, takenBackBy: null });

      // Of an entry that is public everybody is told who signed it, and of its filing only who may see that.
      await w.limit(document, [DUES]);
      assert.deepEqual((await standing(w, of, "bo"))[0], [3, "filing", "placed"]);
    },

  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  "a receipt, and the entry that a response was withdrawn, are said of their filings": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const named = await letterFiled(w, of, { namesPrivatePerson: true });
    await placed(w, { place: "receipt", filing: named.filing, reason });
    assert.deepEqual(await stands(w, named.filing), { is: "received", entry: 1, takenBackBy: null });

    const second = await published(w);
    const { filing, document } = await letterFiled(w, second.case, {}, "We answer in part.\n");
    await givenBack(w, document);
    await placed(w, { place: "response_withdrawn", filing });
    assert.deepEqual(await stands(w, filing), {
      is: "withdrawal_listed",
      entry: 1,
      day: w.today(),
      takenBackBy: null,
    });
  },

  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "a document goes by a member's word that anybody can get it only where whoever signed was told of that word": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const document = await w.fetched("roll?sig=1", "Kim Lee, 41, lives at 12 Elm Street.\n");
    const files = { kind: "disclosure", case: of, edition: 1, reason: "It bears on the lease." } as const;
    const states = { ...files, says: "We held this roll.", drafted: null, origin: "the city's roll" };
    const none = { ...states, printed: { is: "none" } } as const;
    const { filing } = await w.done("ann", fileToDocket, { states: none, rests: { document, came: null } });
    const asked = { place: "filing", filing } as const;
    const before = await preparedAndSigned(w, asked);

    // It is said since that anybody can get it: the entry's text is the same, and doesn't say so.
    const where = { office: "The clerk's counter" };
    const { seen } = await w.done("ann", readFiling, { filing });
    const open = { ...states, printed: { is: "public", where } } as const;
    await w.done("ann", restateFiling, { filing, seen, states: open, why: "It tells of a home.", copy: null });
    const now = await prepared(w, asked);
    assert.equal(now.text, before.text);
    const differs = { code: "entry_differs", tells: [["entry", 1]] };
    assert.deepEqual(await unplaced(w, placeEntry, before), differs);
    const told = now.told.copy?.publicBy ?? assert.fail("nobody's word is told");
    assert.deepEqual(told, { member: actor("ann"), where });
    const signed = await signedFor(w, asked, now);
    const another = { ...signed, publicBy: { ...told, where: { office: "A friend" } } };
    assert.deepEqual(await unplaced(w, placeEntry, another), differs);

    // Told of it, they sign, and a placing that a stop left goes on by the same word.
    await stoppedAt(w, 2, placeEntry, { ...signed, publicBy: told } as typeof signed);
    assert.deepEqual(await standing(w, of), [[1, "filing", "going_on"]]);
    await w.pass(2 * MINUTE);
    assert.deepEqual(await standing(w, of), [[1, "filing", "placed"]]);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "expunging a filing stops its entry while that isn't public, and leaves none of its words here": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const expunged = async (filing: string) =>
      w.done("ann", expungeFromDocket, {
        places: [{ at: "filing", filing }],
        ground: { ground: "unlawful_to_hold" },
        reason: "It may not be held by anyone.",
      });
    const first = await letterFiled(w, of);
    const signed = await preparedAndSigned(w, { place: "filing", filing: first.filing });
    await stoppedAt(w, 2, placeEntry, signed);
    await expunged(first.filing);
    assert.deepEqual(await standing(w, of), [[1, "filing", "stopped", "filing_barred"]]);
    await w.pass(2 * MINUTE);
    assert.equal(docketEntryAt(w.publicDocket, of, 1).ok, false);

    // One that is public already is followed all the same.
    const receipted = await letterFiled(
      w,
      (await published(w)).case,
      { namesPrivatePerson: true },
      "Mr. Hale knows.\n",
    );
    const receipt = await preparedAndSigned(w, { place: "receipt", filing: receipted.filing, reason });
    await stoppedAt(w, 2, placeEntry, receipt);
    await placedAside(w, receipt);
    await expunged(receipted.filing);
    await w.pass(2 * MINUTE);
    assert.equal((await stands(w, receipted.filing)).is, "received");
  },
});
