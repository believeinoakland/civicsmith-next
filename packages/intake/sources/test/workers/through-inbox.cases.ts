// What is told of a source of what came through the inbox: who gave each arrival, how far they are known, and who
// answers as one.
import assert from "node:assert/strict";
import { fileItem, itemRecorded, pullItem, receiveItem } from "@civicsmith/intake-inbox";
import { casesObject } from "@civicsmith/workers-test/cases";
import { answerAsSource, givenBy, recordGiver, source } from "../../contract.ts";
import { at, bytesOf, HOUR, id, refusedWith, SECRET, STATED, TIPS, value, world } from "./support.ts";

const ids = (items: readonly { readonly item: string | null }[]) => items.map(({ item }) => item);

export const Cases = casesObject({
  // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
  // canon:hpw9ba — The capturing member is never recorded as the source
  "a pulled knock's sender is its giver, and an arrival of the same bytes before it is another": async (state, env) => {
    const w = await world(state, env);
    const { receipt } = await w.knocked("a memo", { secret: { own: SECRET } });
    w.clock.advance(HOUR);
    const { filed } = await w.done("bo", pullItem, { item: receipt, stated: STATED, reason: "worth reading" });
    const by = await w.sourceBy(receipt);
    const { arrivals } = await w.sourcesOf("bo", filed.document);
    const seen = { document: filed.document, arrived: at(w.clock.now()), own: true, source: by };
    assert.deepEqual(arrivals, [{ ...seen, gave: "person", office: null, wrote: null }]);
    const { pseudonym } = await w.itemOf("bo", receipt);
    assert.equal((await w.done("ann", source, { source: by })).pseudonym, pseudonym);
    const held = await w.bring("ann", "a list");
    await w.pulled("bo", (await w.knocked("a list")).receipt);
    assert.deepEqual(
      (await w.sourcesOf("bo", held)).arrivals.map(({ gave, own }) => [gave, own]),
      [
        ["unstated", false],
        ["person", true],
      ],
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:m3nb22 — A count is a disclosure
  "a knock pulled for named projects is absent for everyone else from its sender's other material": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const first = await w.knocked("one", { secret: { own: SECRET } });
    const second = await w.knocked("two", { secret: { own: SECRET } });
    const who = await w.sourceBy(first.receipt);
    await w.pulled("bo", first.receipt, [TIPS], TIPS);
    const gave = async (name: "bo" | "cy") =>
      ids((await w.done(name, givenBy, { source: who, after: null, limit: 9 })).items);
    assert.deepEqual(await gave("cy"), [second.receipt]);
    assert.deepEqual(await gave("bo"), [second.receipt, first.receipt]);
    assert.equal((await w.done("cy", source, { source: who })).rung, "unknown");
    assert.equal((await w.done("bo", source, { source: who })).rung, "same_knocker");
  },

  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  "the giver of a file of another kind of item is stated as an upload's is": async (state, env) => {
    const w = await world(state, env);
    const hold = w.bind();
    const file = { file: bytesOf("our reply"), name: "reply.txt", mediaType: null };
    const sent = { words: "from the mayor's office", contact: "a telephone", file };
    const { receipt } = value(await receiveItem(hold, await w.as("operator"), "case 1", sent, null));
    const { document } = value(await fileItem(hold, await w.as("bo"), id(receipt), STATED));
    value(itemRecorded(hold, await w.as("bo"), receipt));
    const [arrival] = (await w.sourcesOf("bo", document)).arrivals;
    assert.deepEqual([arrival?.gave, arrival?.own], ["unstated", true]);
    const giver = { document, arrived: arrival?.arrived ?? "", giver: "someone_new", reason: "they said so" } as const;
    refusedWith(await w.ask("ann", recordGiver, giver), "not_the_bringer");
    const { source: one } = await w.done("bo", recordGiver, giver);
    // It is no knock, so no receipt of one is told to who publishes.
    const { rests, sources } = await w.attribution(document);
    assert.deepEqual([rests, sources.map((each) => [each.source, each.receipts])], ["withheld", [[one, []]]]);
  },

  // canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
  "nobody signed in, and no machine, answers as a source": async (state, env) => {
    const w = await world(state, env);
    const answer = { secret: SECRET, ask: null, answer: "withdraw" } as const;
    for (const who of ["ann", "adm", "run", "scheduler", "operator"] as const)
      refusedWith(await w.ask(who, answerAsSource, answer), who === "run" ? "assistant_fenced" : "class_refused");
    assert.deepEqual(await w.items("ann"), []);
  },
});
