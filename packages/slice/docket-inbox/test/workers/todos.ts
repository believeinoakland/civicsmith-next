// What the cases read of what members are told.
import assert from "node:assert/strict";
import {
  type ItemReader,
  itemProducers,
  type ProducerReading,
  type ReadItem,
  readItemsAfter,
} from "@civicsmith/kernel-notice";
import { type CallerName, value } from "@civicsmith/world-docket";
import { DOCKET_INBOX_PACKAGE } from "../../contract.ts";
import type { World } from "./world.ts";

/** Nothing here is slow, so nobody stops waiting. */
const NEVER = new Promise<never>(() => undefined);
/** Every item this package's producer answers a caller, one item asked for at a time. */
export async function readAll(w: World, reader: ItemReader, who: CallerName): Promise<readonly ReadItem[]> {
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
