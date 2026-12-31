// An entry whose document is public by a member's word alone: it says where anybody can get the original, and whoever
// signs it is told whose word that is.
import assert from "node:assert/strict";
import { fileToDocket, readFiling, restateFiling } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor } from "@civicsmith/world-docket";
import { published } from "@civicsmith/world-docket/cases";
import { placeEntry } from "../../contract.ts";
import { prepared, preparedAndSigned, signedFor, standing, stoppedAt, unplaced } from "./support.ts";
import { world } from "./world.ts";

const MINUTE = 60_000;

export const Cases = casesObject({
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "a document goes by a member's word that anybody can get it only where whoever signed was told of that word, and its entry says where":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const document = await w.fetched("roll?sig=1", "Kim Lee, 41, holds a berth.\n");
      const files = { kind: "disclosure", case: of, edition: 1, reason: "It bears on the lease." } as const;
      const states = { ...files, says: "We held this roll.", drafted: null, origin: "the city's roll" };
      const none = { ...states, printed: { is: "none" } } as const;
      const { filing } = await w.done("ann", fileToDocket, { states: none, rests: { document, came: null } });
      const asked = { place: "filing", filing } as const;
      const before = await preparedAndSigned(w, asked);

      // It is said since that anybody can get it, and the entry's text says where.
      const where = { office: "The clerk's counter, (510) 555-0143" };
      const { seen } = await w.done("ann", readFiling, { filing });
      const open = { ...states, printed: { is: "public", where, home: "none" } } as const;
      await w.done("ann", restateFiling, { filing, seen, states: open, why: "Anybody can get it.", copy: null });
      const now = await prepared(w, asked);
      assert.deepEqual([before.text.includes("clerk"), now.text.includes("clerk")], [false, true]);
      const differs = { code: "entry_differs", tells: [["entry", 1]] };
      assert.deepEqual(await unplaced(w, placeEntry, before), differs);
      const { copy, contacts, pointsToOriginal } = now.told;
      const told = copy?.publicBy ?? assert.fail("nobody's word is told");
      assert.deepEqual([told, copy?.printed], [{ member: actor("ann"), where }, open.printed]);
      // The number is told, though it is the office's own, and that the entry leads to the original is meant.
      assert.deepEqual(
        contacts.found.map(({ is, in: place }) => [is, place]),
        [["phone", "original"]],
      );
      assert.equal(pointsToOriginal, false);
      const signed = await signedFor(w, asked, now);
      const another = { ...signed, publicBy: { ...told, member: actor("bo") } };
      assert.deepEqual(await unplaced(w, placeEntry, another), differs);

      // Told of it, they sign, and a placing that a stop left goes on by the same word.
      await stoppedAt(w, 2, placeEntry, { ...signed, publicBy: told } as typeof signed);
      assert.deepEqual(await standing(w, of), [[1, "filing", "going_on"]]);
      await w.pass(2 * MINUTE);
      assert.deepEqual(await standing(w, of), [[1, "filing", "placed"]]);
    },
});
