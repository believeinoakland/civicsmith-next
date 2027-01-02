// What of the locked copies goes into the file, and what stays out of it.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { destroyLockedCopy } from "@civicsmith/slice-litigation-holds";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, TIPS, value, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { agreeToLockedCopies, askForLockedCopies } from "../../contract.ts";
import { lockOf, partFor, placed, read, removed, saysSize, world } from "./world.ts";

/** Has ann ask and eve agree, and lets the day pass. */
async function opened(w: World, hold: string) {
  const { taking } = (await w.done("ann", askForLockedCopies, { hold, reason: "Our lawyer needs them." })).taking;
  await w.done("eve", agreeToLockedCopies, { taking, lock: await lockOf(w) });
  w.clock.advance(DAY);
  return taking;
}

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "a row goes in unless it names a source, an item of the inbox or what a person gave, or can't be read": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, "They keep two sets of books.\n");
    const source = (await givenBySomeone(w, document)) ?? assert.fail("nobody was recorded");
    const hold = await placed(w, TIPS);
    const earlier = { plain: "The lease was signed in May." };
    await removed(w, earlier);
    await removed(w, {
      source: `Ask ${source} again.`,
      item: '["INBX-2026-0123456789abcdef"]',
      given: `It stands in ${document}.`,
      packed: new Uint8Array([0, 1, 2, 250]),
    });
    const taking = await opened(w, hold);
    // What is locked after the agreement is in no part of it.
    await removed(w, { late: "The lease ended in June." });
    const part = value(await partFor(w, "ann", taking));
    const { copies, files, left } = await read(part.entries);
    assert.deepEqual(
      copies.map(({ table, row }) => [table, row]),
      [["slice-elsewhere/things", { id: "plain", words: earlier.plain }]],
    );
    assert.equal(files.size, 0);
    assert.deepEqual(left, [{ is: "left", files: [], counts: { stayedOut: 3, giverUnknown: 0, unread: true } }]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a document goes in with its file, and with how it came only where no person gave it; what was given by one stays out whole":
    async (state, env) => {
      const w = world(state, env);
      const fetched = await capture(w, "https://port.example.gov/minutes", "The board met in May.\n");
      const brought = await bring(w, "A note on the lease.\n");
      const given = await bring(w, "They keep two sets of books.\n");
      const source = (await givenBySomeone(w, given.document)) ?? assert.fail("nobody was recorded");
      const hold = await placed(w, TIPS);
      for (const { document } of [fetched, brought, given])
        await w.done("ann", expungeDocument, {
          document,
          ground: { ground: "confidential" },
          reason: "It was given in confidence.",
        });
      await w.settle();
      const taking = await opened(w, hold);
      const file = async () => {
        const part = value(await partFor(w, "ann", taking));
        return { making: part.about.making, ...(await read(part.entries)) };
      };
      const first = await file();
      assert.deepEqual(
        [first.files.get(sha256(fetched.bytes)), first.files.get(sha256(brought.bytes))],
        ["The board met in May.\n", "A note on the lease.\n"],
      );
      for (const secret of [given.document, source, "two sets of books", sha256(given.bytes)])
        assert.ok(!first.all.includes(secret), `the file tells ${secret}`);
      const arrivals = first.copies.filter(({ table }) => table === "intake-capture/arrival");
      assert.deepEqual([...new Set(arrivals.map(({ row }) => row.document))], [fetched.document]);
      const counts = first.left[0]?.counts ?? assert.fail("no counts");
      assert.ok(counts.stayedOut >= 1);
      assert.equal(counts.giverUnknown, 1);

      // What is destroyed while a part is given breaks it off, as it is no more of the making that it names.
      const cut = value(await partFor(w, "ann", taking));
      await w.done("ann", destroyLockedCopy, {
        of: brought.document,
        ground: { ground: "unlawful_to_hold" },
        reason: "It names a child.",
      });
      await assert.rejects(read(cut.entries), /a copy went while/);
      const second = await file();
      assert.ok(!second.files.has(sha256(brought.bytes)));
      assert.ok(second.files.has(sha256(fetched.bytes)));
      assert.notEqual(second.making, first.making);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what is more than a part holds goes into the next, where a copy names each file, and the part before says so":
    async (state, env) => {
      const w = world(state, env);
      const both = [await bring(w, "A note on the lease.\n"), await bring(w, "A note on the pier.\n")];
      const [one, other] = both.map(({ bytes }) => sha256(bytes));
      assert.ok(one !== undefined && other !== undefined);
      const hold = await placed(w, TIPS);
      for (const { document } of both)
        await w.done("ann", expungeDocument, {
          document,
          ground: { ground: "confidential" },
          reason: "It was given in confidence.",
        });
      await w.settle();
      for (const digest of [one, other]) saysSize(w, digest, 150 * 1024 * 1024);
      const taking = await opened(w, hold);
      /** What a part has of files, none of which is read. */
      const part = async (n: number) => {
        const { about, entries } = value(await partFor(w, "ann", taking, n));
        const [named, given, elsewhere]: [string[], string[], unknown[]] = [[], [], []];
        for await (const entry of entries)
          if (entry.is === "copy") named.push(...entry.files.map(({ digest }) => digest));
          else if (entry.is === "file") given.push(entry.digest);
          else elsewhere.push(...entry.files);
        return { parts: about.parts, making: about.making, named, given, elsewhere };
      };
      const [first, second] = [await part(1), await part(2)];
      assert.deepEqual([first.parts, second.parts, second.making], [2, 2, first.making]);
      assert.deepEqual([first.given, second.given], [[one], [other]]);
      assert.deepEqual(first.elsewhere, [{ digest: other, why: "other_part", part: 2 }]);
      assert.ok(first.named.includes(other) && second.named.includes(other));
    },
});
