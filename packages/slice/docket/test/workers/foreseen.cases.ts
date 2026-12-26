// A filing made by a package above: judged first, and again in that package's own transaction; and what somebody sent.
import assert from "node:assert/strict";
import { bindInboxKind, fileItem, receiveItem } from "@civicsmith/intake-inbox";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DUES, value } from "@civicsmith/world-docket";
import {
  arrivalsToName,
  type Filed,
  type FilingForeseen,
  type FilingToMake,
  fileFor,
  filingOfItem,
  foreseeFiling,
  takeBackFiling,
} from "../../contract.ts";
import { type World, world } from "./world.ts";

/** Files what was foreseen in the transaction of the package above, which keeps something of its own only if it may. */
function filedAbove(w: World, ctx: CallContext, foreseen: FilingForeseen): Outcome<Filed, string> {
  const above = { component: "@civicsmith/slice-above" as never, version: "1.0.0" };
  const by = { producedBy: above, actor: ctx.caller };
  return transact(w.aboveStore, by, (tx) => fileFor(w.docket, tx, ctx, foreseen) as Outcome<Filed, string>);
}
const codeOf = (outcome: Outcome<unknown, string>): string => (outcome.ok ? "filed" : outcome.code);

/** Has somebody outside send a letter, a member make a document of it, and answers how the filing is found. */
async function sent(w: World, hold: Parameters<typeof fileItem>[0], text: string) {
  const file = { file: bytesOf(text), name: "letter.txt", mediaType: null };
  const words = { words: "Please list this.", contact: "kim@example.org", file };
  const { receipt: item } = value(await receiveItem(hold, await w.as("guest-1"), w.edition.case, words, null));
  await w.settle();
  const stated = {
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
  } as const;
  const { document, arrival } = value(await fileItem(hold, await w.as("ann"), item, stated as never));
  await w.settle();
  return { document, item, found: { by: "sent", item, arrival } as const };
}
const kindOf = (w: World) =>
  value(
    bindInboxKind(w.inbox, {
      name: "docket_letter",
      bounds: { minutes: 10, perSender: 5, inAll: 10 },
      bytesMax: 1024 * 1024,
      discardable: true,
      seen: () => true,
    } as never),
  );

export const Cases = casesObject({
  "what changed since a filing was foreseen is judged again as it is filed, and a refusal keeps nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ctx = await w.as("bo");
    const text = w.letter();
    const document = await w.read(text);
    const making = (over: object = {}): FilingToMake => ({
      states: w.states("response", over) as never,
      rests: w.on(document),
      found: { by: "assistant" },
    });
    const foresee = async (over?: object) => value(await foreseeFiling(w.docket, ctx, making(over)));

    const [idle, early, unclear, twice, limited] = [
      await foresee(),
      await foresee(),
      await foresee({ from: { who: "other", name: "Ana Ruiz" } }),
      await foresee(),
      await foresee({ from: { who: "subject", name: "Dana Whitfield" } }),
    ];
    // It is good in the call that asked, and in no other.
    const other = await w.as("bo");
    assert.throws(() => filedAbove(w, other, early));
    w.here.idle.add("bo");
    assert.equal(codeOf(filedAbove(w, ctx, idle)), "capability_missing");
    w.here.idle.delete("bo");
    // The two that were foreseen alike make one filing, and what was refused before left none.
    const filed = value(filedAbove(w, ctx, early));
    assert.equal(filed.stands.is, "to_place");
    assert.equal(codeOf(filedAbove(w, ctx, twice)), "filed_already");
    // The one arrival there was is that filing's now.
    assert.equal(codeOf(filedAbove(w, ctx, unclear)), "arrival_unclear");
    await w.limit(document, [DUES]);
    assert.equal(codeOf(filedAbove(w, ctx, limited)), "document_unknown");
  },

  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "two members who file one item that was sent make one filing, and nobody is asked by which arrival it came": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const hold = kindOf(w);
    const text = w.letter();
    // The team held the same letter already, twice, so that of a filing from the record a member would be asked.
    await w.read(text);
    await w.pass(1000);
    await w.read(text, {}, "bo");
    await w.pass(1000);
    const { document, item, found } = await sent(w, hold, text);
    assert.equal(await w.filing(w.states("response"), w.on(document)), "arrival_unclear");
    const [ann, bo] = [await w.as("ann"), await w.as("bo")];
    assert.deepEqual(filingOfItem(w.docket, ann, item), { ok: true, value: null });

    const making = (who: string): FilingToMake => ({
      states: w.states("response", { from: { who: "other", name: who } }) as never,
      rests: w.on(document),
      found,
    });
    const [first, second] = [
      value(await foreseeFiling(w.docket, ann, making("Kim Lee"))),
      value(await foreseeFiling(w.docket, bo, making("Kim Li"))),
    ];
    const filed = value(filedAbove(w, ann, first));
    // Whatever the other states of it, the filing that there is is answered, now and once it is foreseen anew.
    assert.deepEqual(value(filedAbove(w, bo, second)), filed);
    assert.deepEqual(value(filedAbove(w, bo, value(await foreseeFiling(w.docket, bo, making("Kim Li"))))), filed);
    assert.deepEqual(value(filingOfItem(w.docket, bo, item)), { ...filed, withdrawn: null });

    // The arrival it was sent by is that filing's, and a response from the record has the two others to choose from.
    const { arrivals } = await w.done("ann", arrivalsToName, { document });
    assert.deepEqual(
      arrivals.map(({ throughInbox }) => throughInbox),
      [false, false, true],
    );

    // Taken back and filed again from its document, it keeps the arrival it was sent by, and nobody is asked. Whether
    // what is from somebody else is that same sending is asked, and that the member can't tell is kept.
    const { seen } = await w.shown(filed.filing);
    await w.done("ann", takeBackFiling, { filing: filed.filing, seen, reason: "It is of another day." });
    const from = (name: string) => w.states("response", { from: { who: "other", name } });
    assert.equal(await w.filing(from("Lou Park"), w.on(document)), "arrival_unclear");
    const { filing: untold } = await w.file(from("Lou Park"), w.on(document, "not_told"));
    const { filing: again } = await w.file(from("Kim Lee"), w.on(document));
    const sender = await w.gave(document, arrivals[2]?.at ?? "");
    await w.pass(1000);
    await w.withdrew(sender);
    assert.deepEqual([(await w.shown(again)).withdrawn, (await w.shown(untold)).withdrawn], [w.today(), null]);

    await w.limit(document, [DUES]);
    const unseen = filingOfItem(w.docket, bo, item);
    assert.equal(codeOf(unseen), "filing_unknown");
    assert.equal(
      codeOf(filedAbove(w, bo, value(await foreseeFiling(w.docket, bo, making("Kim Li"))))),
      "document_unknown",
    );
  },

  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  "the day a sender withdrew is told by the arrival they sent it by, and by no other sending of the same": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const text = w.letter();
    const before = await w.read(text);
    const { arrivals } = await w.done("ann", arrivalsToName, { document: before });
    const neighbor = await w.gave(before, arrivals[0]?.at ?? "");
    await w.pass(1000);
    const { document, item, found } = await sent(w, kindOf(w), text);
    assert.equal(document, before);
    const ann = await w.as("ann");
    const making = { states: w.states("response") as never, rests: w.on(document), found };
    value(filedAbove(w, ann, value(await foreseeFiling(w.docket, ann, making))));
    const withdrawn = () => value(filingOfItem(w.docket, ann, item))?.withdrawn;
    await w.pass(1000);
    await w.withdrew(neighbor);
    assert.equal(withdrawn(), null);
    const all = await w.done("ann", arrivalsToName, { document });
    const sender = await w.gave(document, all.arrivals[1]?.at ?? "");
    assert.equal(withdrawn(), null);
    await w.withdrew(sender);
    assert.equal(withdrawn(), w.today());
  },
});
