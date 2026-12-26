// What members are told of what was sent: a To-do for the owners of the case's project.
import assert from "node:assert/strict";
import { discardItems } from "@civicsmith/intake-inbox";
import {
  type ItemReader,
  itemProducers,
  itemReader,
  type ProducerReading,
  type ReadItem,
  readItemsAfter,
} from "@civicsmith/kernel-notice";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type CallerName, TIPS, value } from "@civicsmith/world-docket";
import { published } from "@civicsmith/world-docket/cases";
import { DOCKET_INBOX_PACKAGE, setClaimAside } from "../../contract.ts";
import { type World, world } from "./world.ts";

/** Nothing here is slow, so nobody stops waiting. */
const NEVER = new Promise<never>(() => undefined);
/** Every item this package's producer answers a caller, one item asked for at a time. */
async function readAll(w: World, reader: ItemReader, who: CallerName): Promise<readonly ReadItem[]> {
  const [producer] = itemProducers(reader).filter(({ owner }) => owner === DOCKET_INBOX_PACKAGE.name);
  assert.ok(producer !== undefined);
  const items: ReadItem[] = [];
  let after: string | null = null;
  do {
    const page: ProducerReading = value(await readItemsAfter(reader, await w.as(who), producer.name, after, 1, NEVER));
    assert.ok(page.answered, JSON.stringify(page));
    items.push(...page.items);
    after = page.next;
  } while (after !== null);
  return items;
}
const shown = ({ subject, summary, door }: ReadItem): string => {
  assert.ok(Array.isArray(door));
  return [subject.id, summary.code, ...door.map(({ op }) => op.name)].join(" ");
};

export const Cases = casesObject({
  // canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "each thing sent is a To-do of the owners of the case's project as they stand, until a member has dealt with it":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const claim = await w.sent(of, "We put it to a vote.");
      const none = await w.sent(of, "I was there.", "other", "A neighbor", "guest-2");
      const reader = itemReader(w.catalog);
      const told = async (who: CallerName) => (await readAll(w, reader, who)).map(shown).sort();
      const waits = [
        [claim, "claimed_response_waits", "file_submission", "set_claim_aside"].join(" "),
        [none, "submission_waits", "file_submission", "discard_items"].join(" "),
      ].sort();
      assert.deepEqual(await told("bo"), waits);
      const [first] = await readAll(w, reader, "bo");
      assert.deepEqual([first?.kind.class, first?.addressed], ["to_do", [{ to: "owners", project: TIPS }]]);
      for (const who of ["ann", "dee", "unsigned", "run"] as const) assert.deepEqual(await told(who), [], who);
      w.here.owners.set(TIPS, ["ann"]);
      assert.deepEqual([await told("bo"), await told("ann")], [[], waits]);
      w.here.owners.set(TIPS, ["bo"]);
      await w.done("bo", setClaimAside, { item: claim, because: "no_response", reason: "It is a sales letter." });
      await w.done("dee", discardItems, { items: [none], reason: "It is a sales letter." });
      assert.deepEqual(await told("bo"), []);
    },
});
