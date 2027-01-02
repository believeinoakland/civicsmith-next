# `daysStated` (`substrate/time`): the optional parameter, read blind. This governs over paper.md's part on it

**Needed: yes.** `daysFound` of `intake/interpretation` comes later; nobody passes the parameter until then. `null` of `daysStated` means "no date" and "two that differ" alike, so its caller can't add a day by itself without telling one where two contradict each other. No read of time that `app/plane` may ask without waiting tells the two apart.

**Right: in one thing not, and the mend makes it smaller.** `datedAtAll` / `drawn` GOES OUT. The day found is one more date that the paper's text gives, judged by the one rule that stands; held dates that can't be told (stale, or not found in their passage) are passed over "as if they weren't there", as own-day.cases.ts says already. Reasons:
1. The paper would tell two things of one paper by whether somebody cited it. Held: a day that its passage wasn't found to give; found: the 4th. Paper: `null`; once the part is cited the 4th is held as well, and `daysStated` tells it. By the mend both tell the 4th.
2. Stale means that a later reading no longer gives that day; the day found comes from that later reading. Where the new day stands outside the cited part it is never drawn, so the paper would keep it untold for good.
3. The paper's words ("not at all where time holds any date that can't be told") and its code (only where nothing else is held) differ.
4. One query less.

**One slip in the paper's code:** a found day of a kind outside the list (`effective`, `edited`) would count as the document's own and could turn a told day into `null`. It is passed over.

## The code

`packages/substrate/time/src/dated-facts.ts`, `daysStatedRun` (today line 543), whole:
```ts
/** The one day that each document given may be told by, with the kind of date that gives it. A meeting's is none of the
 *  document's own, so that it counts only where the document states no such date, and by its kind. A day that a reader
 *  `found` in a document counts as one more date that its text gives. */
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
// canon:8ghvb1 — Undetermined is a first-class answer
export function daysStatedRun(
  state: TimeState,
  ctx: CallContext,
  documents: readonly DocumentId[],
  found: readonly ({ readonly kind: DatedFactKind; readonly day: string } | null)[] = [],
): readonly ({ readonly kind: DatedFactKind; readonly day: string } | null)[] {
  const kinds: readonly DatedFactKind[] = [...OWN, "meeting"];
  const stated = datesMade(state, ctx, documents, { kinds, isInText: true });
  return documents.map((document, n) => {
    const held = (stated.get(document) ?? []).map(({ kind, value }) => ({ kind, day: dayNamed(value) }));
    const one = found[n] ?? null;
    const all = one !== null && kinds.includes(one.kind) && state.sees(ctx, document) ? [...held, one] : held;
    const own = all.filter(({ kind }) => kind !== "meeting");
    const dates = own.length === 0 ? all : own;
    const kind = kinds.find((given) => dates.some((date) => date.kind === given));
    const [day = null, ...others] = new Set(dates.map((date) => date.day));
    return kind === undefined || day === null || others.length > 0 ? null : { kind, day };
  });
}
```
`state.sees` stays: a document out of the call's sight answers `null` whatever it is given, by time's own rule and not by the caller's care.

`src/handle.ts:239`:
```ts
export const daysStated = (
  time: Time,
  ctx: CallContext,
  documents: readonly DocumentId[],
  found?: Parameters<typeof daysStatedRun>[3],
) => daysStatedRun(TimeState.of(time).serve(), ctx, documents, found);
```
`contract.ts:1284`: the comment's last sentence ("`null` where they give two days, ... see the document.") stays; after it, and the parameter:
```ts
 *  `found`: of each, in the same order, the day that a reader found in its text, held or not, `null` for none. It counts as
 *  one more date that the text gives, where it is of one of these kinds, and is kept nowhere. */
...
  documents: readonly DocumentId[],
  found?: readonly ({ readonly kind: DatedFactKind; readonly day: string } | null)[],
) => ...
```
About 320 bytes; the contract stands at 98,604 of 100,000 on the branch now (not 98,306). Nobody who calls today changes: `app/plane` compose.ts:2940 and own-day.cases.ts give three arguments, and the answer is the same to the letter. (`slice/success-records` src/act-told.ts:79 has a function of its own by that name; leave it.)

On docs/engineering/slices/port/owed/sm-b32-known.md, one line:
- `substrate/time` `daysStated` -> none: it takes an optional `found` now, the days that a reader found in the documents' text; without it, it answers as before. `app/plane` hands it on with `n69k9gkve`.

## The cases

A small file of its own: `test/found-day.test.ts` (as own-day.test.ts, with the other path) and `test/workers/found-day.cases.ts`; imports and `world` as in own-day.cases.ts, `datedFact(w, doc, date, kind, null, page)` with pages from 1. Reader: `date.value === "2026-11-09" ? false : date.value === "2026-11-10" ? null : true`. One table, one document a row, all asked in ONE call as Ann. Days are of November 2026.

| Held | Found | Told | By |
|---|---|---|---|
| none | meeting 04 | meeting 04 | `all` = the one found, no own |
| published 04 | issued 04 | issued 04 | one day; `issued` stands before `published` in `OWN` |
| issued 04 | issued 05 | null | two days |
| issued 04 | meeting 05 | issued 04 | own before a meeting's |
| meeting 04 | issued 05 | issued 05 | the same |
| issued 04, issued 05 | issued 04 | null | two days held: what is found settles nothing |
| issued 09 (not in its passage) | issued 04 | issued 04 | passed over by `isInText` |
| issued 10 (can't be told) | issued 04 | issued 04 | the same |
| issued 04 | effective 05 | issued 04 | not of `kinds` |
| none | effective 05 | null | the same |
| none | null | null | nothing |

Then, as own-day.cases.ts does it: (a) a document with issued 04, marked stale by `markDatedFactsStale`, found issued 05: `{ issued, 05 }`; (b) `document(w, true)`, nothing held, found issued 20: Ann is told `{ issued, 20 }`, Bo `null`.
Run that file alone, once. own-day.cases.ts stays as it is; it runs with the package.

## What is asked of `daysFound` later for this to stay true
It tells a day only where the head of the text gives it by the same `dates` by which `givesDay` (app/plane src/in-text.ts:243) says "true"; so a day is found in a paper's text by one rule, drawn or not. Its answer stands in the order of the documents given.
