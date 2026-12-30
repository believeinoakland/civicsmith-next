// Whose the words of a find are to read and to remove: Ann may see all that its AI had read, Bo and Dee may not, and Bo
// set it aside.
import assert from "node:assert/strict";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, MINE } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { ASSISTANT_PACKAGE, expungeFromAssistant, finds, setFindAside } from "../../contract.ts";
import { rest } from "../../src/read.ts";
import { runIn } from "../../src/state.ts";
import { FIND, FIND_WORDS } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { driver, PAID } from "./driver.ts";

/** Finds of one question, each of a document of its own, whose AI had read what only some may see. */
async function foundIn({ w, own, begin, kept }: ReturnType<typeof driver>, ids: readonly string[]) {
  await w.ready();
  const { document: secret } = await bring(w, "Told in confidence.");
  await limit(w, secret, [MINE]);
  const documents = new Map<string, string>();
  for (const find of ids) documents.set(find, (await bring(w, `${PAID} ${find}`)).document);
  const question = await opened(w, "What did the audit cost?");
  const run = kept(await begin());
  for (const [find, document] of documents)
    own.transact(null, (tx) => {
      const now = own.instant();
      runIn(
        tx,
        sql`INSERT INTO ${FIND} (find, question, found, bears, false_alarms, at) VALUES (${find}, ${question}, ${document}, 'unclear', '{}', ${now})`,
      );
      runIn(
        tx,
        sql`INSERT INTO ${FIND_WORDS} (find, question, how) VALUES (${find}, ${question}, 'It was judged so.')`,
      );
      const of = { documents: [id(document), id(secret)], things: [], work: [] };
      return accept(rest(tx, run, 1, { role: "found", id: find }, of, now));
    });
  const told = async (who: string) => {
    const { items } = await w.done(who, finds, { questions: [question], aside: true, after: null, limit: 9 });
    return items.map(({ signal, setAside }) => [signal.how, setAside?.by, setAside?.reason]);
  };
  const removing = (find: string) =>
    ({ what: { find }, ground: { ground: "confidential" }, reason: "It names a source." }) as const;
  return { told, removing };
}

export const Cases = casesObject({
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a find's words are removed only by whoever is told them, and who set it aside reads their own reason": async (
    state,
    env,
  ) => {
    const driven = driver(state, env);
    const { w } = driven;
    const find = "AFIND-1";
    const { told, removing } = await foundIn(driven, [find]);

    const aside = await w.done("bo", setFindAside, { find, why: "We knew of it." });
    assert.deepEqual([aside.signal.how, aside.setAside?.reason], [null, "We knew of it."]);
    assert.deepEqual(
      [await told("ann"), await told("bo"), await told("dee")],
      [[["It was judged so.", "bo", "We knew of it."]], [[null, "bo", "We knew of it."]], [[null, "bo", null]]],
    );

    const refused = (who: string) => w.refused(who, expungeFromAssistant, removing(find));
    w.here.hold = true;
    assert.deepEqual([await refused("dee"), await refused("bo")], ["nothing_there", "hold_in_place"]);
    w.here.hold = false;
    assert.equal(await refused("dee"), "nothing_there");
    await w.done("ann", expungeFromAssistant, removing(find));
    assert.deepEqual([w.keeps(ASSISTANT_PACKAGE, "judged so"), w.keeps(ASSISTANT_PACKAGE, "We knew")], [[], []]);
    assert.deepEqual([await refused("dee"), await refused("bo")], ["nothing_there", "nothing_there"]);
    await w.done("ann", expungeFromAssistant, removing(find));
    assert.deepEqual([await told("ann"), await told("bo")], [[[null, "bo", null]], [[null, "bo", null]]]);
  },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "who set a find aside, untold its AI's words, removes their own reason alone, and learns nothing of the rest": async (
    state,
    env,
  ) => {
    const driven = driver(state, env);
    const { w } = driven;
    const [stands, gone] = ["AFIND-1", "AFIND-2"] as const;
    const { told, removing } = await foundIn(driven, [stands, gone]);
    await w.done("ann", expungeFromAssistant, removing(gone));
    for (const find of [stands, gone]) {
      await w.done("bo", setFindAside, { find, why: "We knew of it." });
      assert.deepEqual(await w.done("bo", expungeFromAssistant, removing(find)), { expunged: true });
      assert.equal(await w.refused("bo", expungeFromAssistant, removing(find)), "nothing_there");
    }
    assert.deepEqual(w.keeps(ASSISTANT_PACKAGE, "We knew"), []);
    const untold = [null, "bo", null];
    assert.deepEqual(
      [await told("ann"), await told("bo")],
      [
        [untold, ["It was judged so.", "bo", null]],
        [untold, untold],
      ],
    );
  },
});
