// Reading the producers: each asked apart, its failure kept to itself and named, and how far each class was read.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type {
  ClassReading,
  ItemClass,
  ItemProducerUnknown,
  ItemReader,
  ItemsFailure,
  ItemsLimitMalformed,
  ItemsPatience,
  ItemsReading,
  ProducerReading,
} from "../contract.ts";
import { type Producer, Reader } from "./catalog.ts";
import { judgePage } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { isWords } from "./text.ts";

export const ITEMS_PAGE_MAX = 200 as const;

const OWN_FAILURES: readonly string[] = ["items_nonconforming", "item_producer_threw", "item_producer_unanswered"];

const UNANSWERED = Symbol("unanswered");

const limitHolds = (limit: number): boolean => Number.isSafeInteger(limit) && limit >= 1 && limit <= ITEMS_PAGE_MAX;

/** The producer's refusal, passed on when it is a code and not one of the reader's own, which would be taken for the
 *  reader's. */
const ownCode = (code: unknown): ItemsFailure =>
  isWords(code) && !OWN_FAILURES.includes(code) ? (code as ForeignCode) : "items_nonconforming";

// A producer's defect is caught here, and only here, so that it costs the member that producer's items and no other's.
// What it threw is dropped for its code: it may hold the record's words, which neither an answer nor a log may carry.
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
async function ask(
  { description: producer, kinds, read }: Producer,
  ctx: CallContext,
  after: string | null,
  limit: number,
  patience: ItemsPatience,
): Promise<ProducerReading> {
  const failed = (failure: ItemsFailure): ProducerReading => ({ producer, answered: false, failure });
  const waited = (): typeof UNANSWERED => UNANSWERED;
  let answer: Awaited<ReturnType<typeof read>> | typeof UNANSWERED;
  try {
    // The race also takes up a rejection that comes after the wait has ended.
    answer = await Promise.race([read(ctx, after, limit), patience.then(waited, waited)]);
  } catch {
    return failed("item_producer_threw");
  }
  if (answer === UNANSWERED) return failed("item_producer_unanswered");
  try {
    if (answer.ok === false) return failed(ownCode(answer.code));
    if (answer.ok !== true) return failed("items_nonconforming");
    return { producer, answered: true, ...judgePage(answer.value, kinds, ctx, after, limit) };
  } catch {
    return failed("items_nonconforming");
  }
}

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
function classReading(
  itemClass: ItemClass,
  catalog: ReturnType<typeof Reader.catalogOf>,
  latest: ReadonlyMap<string, ProducerReading>,
): ClassReading {
  const own = catalog.kinds().filter((kind) => kind.description.class === itemClass);
  const raisedBy = own.map((kind) => catalog.producers().find((producer) => producer.kinds.has(kind)));
  const readings = raisedBy.map((producer) => producer && latest.get(producer.description.name));
  if (readings.some((reading) => reading?.answered === false)) return "failed";
  if (own.length === 0 || raisedBy.includes(undefined)) return "no_producer";
  return readings.every((reading) => reading?.answered === true && reading.next === null) ? "read" : "more";
}

export function classesRead(reader: ItemReader, readings: readonly ProducerReading[]): ItemsReading["classes"] {
  const catalog = Reader.catalogOf(reader);
  const latest = new Map(readings.map((reading) => [reading.producer.name, reading]));
  return {
    noticed: classReading("noticed", catalog, latest),
    to_do: classReading("to_do", catalog, latest),
    status: classReading("status", catalog, latest),
  };
}

export async function readItems(
  reader: ItemReader,
  ctx: CallContext,
  limit: number,
  patience: ItemsPatience,
): Promise<Outcome<ItemsReading, ItemsLimitMalformed>> {
  const catalog = Reader.catalogOf(reader);
  if (!limitHolds(limit)) return refuse("items_limit_malformed");
  const producers = await Promise.all(catalog.producers().map((producer) => ask(producer, ctx, null, limit, patience)));
  return accept({
    producers,
    unraised: catalog
      .kinds()
      .filter((kind) => !catalog.producers().some((producer) => producer.kinds.has(kind)))
      .map((kind) => kind.description.name),
    classes: classesRead(reader, producers),
  });
}

export async function readItemsAfter(
  reader: ItemReader,
  ctx: CallContext,
  name: string,
  after: string | null,
  limit: number,
  patience: ItemsPatience,
): Promise<Outcome<ProducerReading, ItemProducerUnknown | ItemsLimitMalformed>> {
  const producer = Reader.catalogOf(reader).producer(name);
  if (producer === undefined) return refuse("item_producer_unknown");
  if (!limitHolds(limit)) return refuse("items_limit_malformed");
  return accept(await ask(producer, ctx, after, limit, patience));
}
