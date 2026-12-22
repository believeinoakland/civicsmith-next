// The one catalog: binding packages with their kinds, and registering producers, all at startup.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bindItemPackage,
  createItemCatalog,
  declareItemKind,
  type ItemHold,
  itemKinds,
  itemProducers,
  itemReader,
  registerItemProducer,
} from "../contract.ts";
import { answering, NOTICED, noticedSpec, OWNER, page, pkg, refusedWith, STATUS, TO_DO, value } from "./support.ts";

const read = answering(page([]));

// canon:h2ks1f — Kinds of item have stable ids in one catalog, which the scheduler shares
test("one catalog lists every package's kinds and producers, and no name or id is held twice", () => {
  const catalog = createItemCatalog();
  const hold = value(bindItemPackage(catalog, OWNER, [TO_DO, NOTICED]));
  const other = pkg("slice-plans");
  const named = value(declareItemKind(noticedSpec({ owner: other, id: "plans-1" })));
  const numbered = value(declareItemKind(noticedSpec({ owner: other, name: "review_due" })));
  for (const kind of [named, numbered])
    assert.deepEqual(bindItemPackage(catalog, other, [kind]), { ok: false, code: "item_kind_taken", heldBy: OWNER });
  const own = value(declareItemKind(noticedSpec({ owner: other, name: "review_due", id: "plans-1" })));
  assert.deepEqual(bindItemPackage(catalog, other, [own, own]), { ok: false, code: "item_kind_taken", heldBy: other });
  value(bindItemPackage(catalog, other, [own]));
  value(registerItemProducer(hold, { name: "clocks", raises: [TO_DO, NOTICED], read }));

  const reader = itemReader(catalog);
  assert.deepEqual(itemKinds(reader), [TO_DO.description, NOTICED.description, own.description]);
  assert.deepEqual(itemProducers(reader), [
    { name: "clocks", owner: OWNER, raises: ["reminder_due", "reply_overdue"] },
  ]);
});

test("a package is bound once, and only with kinds of its own", () => {
  const catalog = createItemCatalog();
  refusedWith(bindItemPackage(catalog, pkg("slice-plans"), [TO_DO]), "item_kind_not_owned");
  value(bindItemPackage(catalog, OWNER, [TO_DO]));
  refusedWith(bindItemPackage(catalog, OWNER, [NOTICED]), "item_package_bound");
});

test("a producer has a name of its own and raises only bound kinds that no other producer raises", () => {
  const catalog = createItemCatalog();
  const hold = value(bindItemPackage(catalog, OWNER, [TO_DO, NOTICED]));
  refusedWith(registerItemProducer(hold, { name: "The clocks", raises: [TO_DO], read }), "item_producer_malformed");
  refusedWith(registerItemProducer(hold, { name: "clocks", raises: [], read }), "item_kind_unbound");
  refusedWith(registerItemProducer(hold, { name: "clocks", raises: [TO_DO, STATUS], read }), "item_kind_unbound");
  value(registerItemProducer(hold, { name: "clocks", raises: [TO_DO], read }));
  assert.deepEqual(registerItemProducer(hold, { name: "clocks", raises: [NOTICED], read }), {
    ok: false,
    code: "item_producer_taken",
    heldBy: OWNER,
  });
  assert.deepEqual(registerItemProducer(hold, { name: "replies", raises: [NOTICED, TO_DO], read }), {
    ok: false,
    code: "item_kind_raised",
    heldBy: OWNER,
  });
  value(registerItemProducer(hold, { name: "replies", raises: [NOTICED], read }));
});

// canon:8dfj47 — An item's kind is registered before the system starts, so an unregistered kind cannot refuse a member's queue
test("once the catalog has been read, no package is bound and no producer registered", () => {
  const catalog = createItemCatalog();
  const hold = value(bindItemPackage(catalog, OWNER, [TO_DO]));
  itemKinds(itemReader(catalog));
  assert.throws(() => bindItemPackage(catalog, pkg("slice-plans"), []), TypeError);
  assert.throws(() => registerItemProducer(hold, { name: "clocks", raises: [TO_DO], read }), TypeError);
});

test("a kind, a hold or a reader the kernel did not make is a defect", () => {
  const catalog = createItemCatalog();
  const forged = {} as never;
  assert.throws(() => bindItemPackage(catalog, OWNER, [{ description: TO_DO.description } as never]), TypeError);
  assert.throws(() => registerItemProducer(forged as ItemHold, { name: "clocks", raises: [TO_DO], read }), TypeError);
  assert.throws(() => itemReader(forged), TypeError);
  assert.throws(() => itemKinds(forged), TypeError);
});
