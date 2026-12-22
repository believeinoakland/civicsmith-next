// Reading every producer: each failure named and kept to itself, and no class read as empty unless it was read.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import {
  classesRead,
  createItemCatalog,
  declareItemKind,
  ITEMS_PAGE_MAX,
  type ItemsRead,
  itemReader,
  readItems,
  readItemsAfter,
} from "../contract.ts";
import {
  answering,
  caller,
  item,
  NOTICED,
  noticedSpec,
  PATIENT,
  page,
  readerOf,
  readingOf,
  refusedWith,
  STATUS,
  TO_DO,
  value,
} from "./support.ts";

const BROKEN = "items_nonconforming";

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
test("with no producer registered, nothing reads as none", async () => {
  const empty = value(await readItems(itemReader(createItemCatalog()), await caller(), 10, PATIENT));
  const classes = { noticed: "no_producer", to_do: "no_producer", status: "no_producer" };
  assert.deepEqual(empty, { producers: [], unraised: [], classes });

  const none = answering(page([]));
  const reader = readerOf([TO_DO, NOTICED], { replies: { raises: [NOTICED], read: none } });
  const reading = value(await readItems(reader, await caller(), 10, PATIENT));
  assert.deepEqual(reading.unraised, ["reminder_due"]);
  assert.deepEqual(reading.classes, { noticed: "read", to_do: "no_producer", status: "no_producer" });
});

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
// canon:8dfj47 — An item's kind is registered before the system starts, so an unregistered kind cannot refuse a member's queue
test("a producer that refuses, throws or answers wrongly is named, and takes nothing from the others", async () => {
  const failing: readonly (readonly [ItemsRead, string])[] = [
    [answering({ ok: false, code: "register_unreadable" as ForeignCode }), "register_unreadable"],
    [answering({ ok: false, code: "The register could not be read." }), BROKEN],
    [answering({ ok: false, code: "item_producer_threw" }), BROKEN],
    [answering({ ok: false, code: "item_producer_unanswered" }), BROKEN],
    [answering(undefined), BROKEN],
    [answering({ ok: true, value: null }), BROKEN],
    [async () => Promise.reject(new Error("a word of the record")), "item_producer_threw"],
    [
      () => {
        throw new Error("a word of the record");
      },
      "item_producer_threw",
    ],
  ];
  for (const [read, failure] of failing) {
    const reader = readerOf([TO_DO, NOTICED, STATUS], {
      clocks: { raises: [TO_DO], read: answering(page([item(TO_DO)])) },
      sources: { raises: [NOTICED, STATUS], read },
    });
    const { producers, classes } = value(await readItems(reader, await caller(), 10, PATIENT));
    const [clocks, sources] = producers;
    assert.ok(clocks?.answered && clocks.items.length === 1);
    assert.equal(sources?.producer.name, "sources");
    assert.deepEqual(sources, { producer: sources?.producer, answered: false, failure });
    assert.deepEqual(classes, { noticed: "failed", to_do: "read", status: "failed" });
  }
});

test("one item that breaks the contract withholds its producer's page whole", async () => {
  const reading = await readingOf(NOTICED, page([item(NOTICED), item(NOTICED, { key: "" })]));
  assert.deepEqual(reading, { producer: reading.producer, answered: false, failure: BROKEN });
});

test("a producer answers only kinds it raises, each item once, and no more than it was asked", async () => {
  const reader = readerOf([TO_DO, NOTICED], {
    clocks: { raises: [TO_DO], read: answering(page([item(NOTICED)])) },
    replies: { raises: [NOTICED], read: answering(page([item(NOTICED), item(NOTICED)])) },
  });
  for (const reading of value(await readItems(reader, await caller(), 10, PATIENT)).producers)
    assert.equal(reading.answered ? "answered" : reading.failure, BROKEN, reading.producer.name);
  const two = readerOf([NOTICED], {
    replies: { raises: [NOTICED], read: answering(page([item(NOTICED), item(NOTICED, { key: "other" })])) },
  });
  assert.equal(value(await readItems(two, await caller(), 2, PATIENT)).classes.noticed, "read");
  assert.equal(value(await readItems(two, await caller(), 1, PATIENT)).classes.noticed, "failed");
});

test("a producer is given the call's own context, the position and the limit, and is read page by page", async () => {
  const asked: unknown[] = [];
  const read: ItemsRead = async (ctx, after, limit) => {
    asked.push([ctx, after, limit]);
    if (after === null) return page([], "1");
    if (after === "1") return page([item(NOTICED)]);
    return { ok: false, code: "position_malformed" as ForeignCode };
  };
  const reader = readerOf([NOTICED], { replies: { raises: [NOTICED], read } });
  const ctx = await caller();
  const first = value(await readItems(reader, ctx, 5, PATIENT));
  assert.equal(first.classes.noticed, "more", "an empty page with more to read is not none");
  const second = value(await readItemsAfter(reader, ctx, "replies", "1", 7, PATIENT));
  assert.ok(second.answered && second.items.length === 1 && second.next === null);
  const other = value(await readItemsAfter(reader, ctx, "replies", "elsewhere", 7, PATIENT));
  assert.equal(other.answered ? null : other.failure, "position_malformed");
  assert.deepEqual(asked, [
    [ctx, null, 5],
    [ctx, "1", 7],
    [ctx, "elsewhere", 7],
  ]);
  assert.equal((asked[0] as [CallContext])[0], ctx);
});

test("a page whose next is the position just read is refused, since it would never end", async () => {
  const reader = readerOf([NOTICED], { replies: { raises: [NOTICED], read: answering(page([], "1")) } });
  const reading = value(await readItemsAfter(reader, await caller(), "replies", "1", 5, PATIENT));
  assert.equal(reading.answered ? null : reading.failure, BROKEN);
});

test("a limit out of range and a producer nobody registered are refused", async () => {
  const reader = readerOf([NOTICED], { replies: { raises: [NOTICED], read: answering(page([])) } });
  const ctx = await caller();
  for (const limit of [0, 1.5, ITEMS_PAGE_MAX + 1]) {
    refusedWith(await readItems(reader, ctx, limit, PATIENT), "items_limit_malformed");
    refusedWith(await readItemsAfter(reader, ctx, "replies", null, limit, PATIENT), "items_limit_malformed");
  }
  value(await readItems(reader, ctx, ITEMS_PAGE_MAX, PATIENT));
  refusedWith(await readItemsAfter(reader, ctx, "nobody", null, 5, PATIENT), "item_producer_unknown");
});

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
// canon:8dfj47 — An item's kind is registered before the system starts, so an unregistered kind cannot refuse a member's queue
test("a producer that never answers is named once the caller waits no longer, and takes nothing from the others", async () => {
  const reader = readerOf([TO_DO, NOTICED], {
    clocks: { raises: [TO_DO], read: answering(page([item(TO_DO)])) },
    sources: { raises: [NOTICED], read: () => new Promise(() => {}) },
  });
  const ctx = await caller();
  const later = () => new Promise((resolve) => setImmediate(resolve));
  const { producers, classes } = value(await readItems(reader, ctx, 10, later()));
  assert.ok(producers[0]?.answered && producers[0].items.length === 1);
  assert.equal(producers[1]?.answered === false && producers[1].failure, "item_producer_unanswered");
  assert.deepEqual(classes, { noticed: "failed", to_do: "read", status: "no_producer" });
  const failing = later().then(() => Promise.reject(new Error("the wait was cut short")));
  const alone = value(await readItemsAfter(reader, ctx, "sources", null, 10, failing));
  assert.equal(alone.answered === false && alone.failure, "item_producer_unanswered");
});

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
test("a class is read once its later pages are, and failed while the last of them is", async () => {
  let down = true;
  const read: ItemsRead = async (_ctx, after) => {
    if (after === null) return page([], "1");
    return down ? { ok: false, code: "register_unreadable" as ForeignCode } : page([]);
  };
  const reader = readerOf([NOTICED], { replies: { raises: [NOTICED], read } });
  const ctx = await caller();
  const next = async () => value(await readItemsAfter(reader, ctx, "replies", "1", 5, PATIENT));
  const readings = [...value(await readItems(reader, ctx, 5, PATIENT)).producers];
  assert.equal(classesRead(reader, []).noticed, "more", "nothing read yet");
  assert.equal(classesRead(reader, readings).noticed, "more");
  readings.push(await next());
  assert.equal(classesRead(reader, readings).noticed, "failed");
  down = false;
  readings.push(await next());
  assert.equal(classesRead(reader, readings).noticed, "read");
});

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
test("a class with a kind nobody raises says so beside one with more to read, and says failed beside one that failed", async () => {
  const other = value(declareItemKind(noticedSpec({ name: "source_changed", id: "action-9" })));
  const beside = async (answer: unknown) => {
    const reader = readerOf([other, NOTICED], { replies: { raises: [NOTICED], read: answering(answer) } });
    return value(await readItems(reader, await caller(), 5, PATIENT));
  };
  const more = await beside(page([], "1"));
  assert.equal(more.classes.noticed, "no_producer");
  assert.equal(more.producers[0]?.answered && more.producers[0].next, "1", "its own reading says there is more");
  assert.equal((await beside({ ok: false, code: "register_unreadable" })).classes.noticed, "failed");
});
