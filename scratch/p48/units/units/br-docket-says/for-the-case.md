# What the case half needs for n5m1n1cf0 and n8ykmx9zm (written by br-docket-says, for br-case-public or whoever joins)

## What this branch gives
- `slice/import` `ImportChange`: where `happened` is `expunged` it has `act: { ground: { ground: "confidential" | "unlawful_to_hold" }, by } | null`.
- `slice/registers` `RowMoved`: where `did` is `removed` it has the same `act`. **Changed by the reader:** `origin_changed` has none, since it doesn't say which file of the register it is of, and a case quoting another file would go for good.
- `slice/success-records` `movedSince` answers `gone: readonly QuotedGone[]` (of `intake/withholding`) beside `expunged`: the determination or the carried act whose words went, when, and by which act. **Changed by the reader:** `gone` is left out where not all that went is known to be what the case states; `expunged` is `true` then, and the lines below take it as `isOfSlot`.
`act` is `null` where nothing tells it, and where a court's order or a demand required it (items 727, 731: nothing new destroys for that).

## slice/case-checks, contract.ts, `SlotMoved`
```ts
  /** Each thing that went, as `wayOfText` of `intake/withholding` takes it; left out by a slot that can't name them. */
  readonly gone?: readonly QuotedGone[];
```
with `import type { QuotedGone } from "@civicsmith/intake-withholding";`

## src/moved.ts
In `Looking`: `slotGone: QuotedGone[] = []` and `isOfSlot = false`. In `slotsMoved`, `told`, beside `looking.expunged ||= one.expunged`:
```ts
      if (one.expunged && (one.gone ?? []).length === 0) looking.isOfSlot = true;
      looking.slotGone.push(...(one.gone ?? []));
```
`goneOf` returns `isOfSlot: looking.isOfSlot` and `slotGone: looking.slotGone`, in place of `const isOfSlot = looking.expunged`.

## src/went.ts, `wentOf`
Take `slotGone` from `goneOf`; after `const before = things.length;`: `things.push(...slotGone);`. `isOfSlot` then says only that a slot told of something and didn't name it.
In the two readers, `add` takes the act as a third argument:
```ts
  const add = (of: string, when: Instant, act: QuotedGone["act"] = null) =>
    void things.push({ of: of as Id<string>, at: when, act, isWhole: false });
```
imports: `(one) => { if (one.happened === "expunged" && ...) add(one.edition, one.when, one.act); }`
rows: `if (one.did !== "removed" && one.did !== "origin_changed") return; ... add(one.material, one.at, one.did === "removed" ? one.act : null)`
The comment "No feed tells on what ground these went" goes.
