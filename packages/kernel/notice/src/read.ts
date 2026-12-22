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
  ItemsReading,
  ProducerReading,
} from "../contract.ts";
import { type Producer, Reader } from "./catalog.ts";
import { judgePage } from "./judge.ts";
import type { DeclaredKind } from "./kinds.ts";
import { accept, refuse } from "./outcome.ts";
import { isWords } from "./text.ts";

export const ITEMS_PAGE_MAX = 200 as const;

const OWN_FAILURES: readonly string[] = ["items_nonconforming", "item_producer_threw"];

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
): Promise<ProducerReading> {
  const failed = (failure: ItemsFailure): ProducerReading => ({ producer, answered: false, failure });
  let answer: Awaited<ReturnType<typeof read>>;
  try {
    answer = await read(ctx, after, limit);
  } catch {
    return failed("item_producer_threw");
  }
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
  kinds: readonly DeclaredKind[],
  asked: readonly { readonly producer: Producer; readonly reading: ProducerReading }[],
): ClassReading {
  const own = kinds.filter((kind) => kind.description.class === itemClass);
  const raisedBy = own.map((kind) => asked.find(({ producer }) => producer.kinds.has(kind))?.reading);
  if (raisedBy.some((reading) => reading?.answered === false)) return "failed";
  if (own.length === 0 || raisedBy.includes(undefined)) return "no_producer";
  return raisedBy.some((reading) => reading?.answered === true && reading.next !== null) ? "more" : "read";
}

export async function readItems(
  reader: ItemReader,
  ctx: CallContext,
  limit: number,
): Promise<Outcome<ItemsReading, ItemsLimitMalformed>> {
  const catalog = Reader.catalogOf(reader);
  if (!limitHolds(limit)) return refuse("items_limit_malformed");
  const kinds = catalog.kinds();
  const asked = await Promise.all(
    catalog.producers().map(async (producer) => ({ producer, reading: await ask(producer, ctx, null, limit) })),
  );
  return accept({
    producers: asked.map(({ reading }) => reading),
    unraised: kinds
      .filter((kind) => !asked.some(({ producer }) => producer.kinds.has(kind)))
      .map((kind) => kind.description.name),
    classes: {
      noticed: classReading("noticed", kinds, asked),
      to_do: classReading("to_do", kinds, asked),
      status: classReading("status", kinds, asked),
    },
  });
}

export async function readItemsAfter(
  reader: ItemReader,
  ctx: CallContext,
  name: string,
  after: string | null,
  limit: number,
): Promise<Outcome<ProducerReading, ItemProducerUnknown | ItemsLimitMalformed>> {
  const producer = Reader.catalogOf(reader).producer(name);
  if (producer === undefined) return refuse("item_producer_unknown");
  if (!limitHolds(limit)) return refuse("items_limit_malformed");
  return accept(await ask(producer, ctx, after, limit));
}
