// Pages read while the record changes: nothing in the look is passed over or given again, and "find in this" says
// "nothing" of no kind it did not look for in every document.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type FindAsk, type FoundInThis, findInThis, type SearchAsk } from "../../contract.ts";
import { idsOf, laneOf, searched } from "./asks.ts";
import { type CallerName, DUES, TIPS, type World, world } from "./support.ts";

type Page = { readonly ids: readonly string[]; readonly next: string | null };
/** One page of a lane. */
async function page(
  w: World,
  query: string,
  lane: string,
  after: string | null,
  limit: number,
  more: Partial<SearchAsk> = {},
  who: CallerName = "ann",
): Promise<Page> {
  const answer = await searched(w, query, { lanes: [lane], ...more }, who, after, limit);
  const one = laneOf(answer, lane);
  return { ids: idsOf(answer, lane), next: one.searched ? one.next : null };
}
/** What is left of a lane after a page. */
async function rest(w: World, query: string, lane: string, { next }: Page, who: CallerName = "ann") {
  const ids: string[] = [];
  for (let after = next; after !== null; ) {
    const one = await page(w, query, lane, after, 2, {}, who);
    ids.push(...one.ids);
    after = one.next;
  }
  return ids;
}

const FOCUS = { in: "focus", project: TIPS } as const;
const find = (w: World, ask: Partial<FindAsk>, after: string | null = null, limit = 200): Promise<FoundInThis> =>
  w.done("ann", findInThis, {
    ask: { within: FOCUS, kinds: ["term"], term: null, ...ask },
    after,
    limit,
  }) as Promise<FoundInThis>;

export const Cases = casesObject({
  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "what was given last may be removed, closed or changed, and the next page passes over nothing and gives nothing again":
    async (state, env) => {
      const w = await world(state, env);
      // In the lane's own order, in a field's and by relevance.
      for (const query of ["state:draft", "state:draft sort:name:desc", "ferry"]) {
        for (const change of ["removed", "revised"] as const) {
          const notes = [];
          for (let n = 0; n < 6; n += 1) {
            notes.push(await w.note({ title: `Note ${n}`, body: `ferry ${"ferry ".repeat(n)}` }));
            w.clock.advance(1_000);
          }
          await w.settle();
          const first = await page(w, query, "team", null, 3);
          const last = first.ids.at(-1) as (typeof notes)[number];
          if (change === "removed") await w.remove(last);
          else await w.note({ revises: last, title: "Zebra", body: "ferry ferry ferry ferry ferry ferry ferry ferry" });
          const later = await rest(w, query, "team", first);
          assert.deepEqual([...first.ids, ...later].sort(), [...notes].sort(), `${query} ${change}`);
          for (const note of notes) if (change !== "removed" || note !== last) await w.remove(note);
        }
      }
      const documents: string[] = [];
      for (let n = 0; n < 5; n += 1) documents.push(await w.read(`The weir ${"weir ".repeat(n)}broke.\n`));
      const first = await page(w, "weir", "passages", null, 2, {}, "bo");
      await w.limit("ann", first.ids.at(-1) ?? "", [DUES]);
      const later = await rest(w, "weir", "passages", first, "bo");
      assert.deepEqual([...first.ids, ...later].sort(), [...documents].sort());
    },

  // canon:r36beb — "Find in this", and browse
  "a document that leaves the scope between two pages has no other passed over, and one that comes in is looked in":
    async (state, env) => {
      const w = await world(state, env);
      const documents: string[] = [];
      const words = new Map<string, string>();
      for (let n = 0; n < 53; n += 1) {
        const document = await w.bring("ann", `A paper, number n${n}x.\n`);
        documents.push(document);
        words.set(document, `n${n}x`);
      }
      await w.settle();
      const inOrder = [...documents].sort();
      const [joins = "", leaves = "", ...others] = inOrder;
      w.slots.focus.set(TIPS, [leaves, ...others]);
      // The only match is in the last document but one, and the first leaves after a page of fifty.
      for (const [term, at] of [
        [words.get(others.at(-2) ?? ""), others.at(-2)],
        [words.get(joins), joins],
      ] as const) {
        w.slots.focus.set(TIPS, [leaves, ...others]);
        const ask = { term: term ?? "" };
        const one = await find(w, ask);
        assert.deepEqual([one.matches, one.lookedIn, one.inScope], [[], 50, 52]);
        w.slots.focus.set(TIPS, at === joins ? [joins, leaves, ...others] : others);
        const two = await find(w, ask, one.next);
        assert.deepEqual(
          [two.matches.map(({ document }) => document), two.kinds, two.next],
          [[at], [{ kind: "term", cameOut: "found" }], null],
        );
        assert.equal(two.lookedIn, two.inScope);
      }
    },

  // canon:r36beb — "Find in this", and browse
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "a document read again between two pages is gone through again, and one put out of use is said not to be read":
    async (state, env) => {
      const w = await world(state, env);
      const lines = Array.from({ length: 450 }, (_, n) =>
        n === 250 || n === 251 ? `The pier rule ${n}` : n === 300 ? "It paid $5,000." : `Line ${n}`,
      );
      const document = await w.read(`${lines.join("\n\n")}\n`);
      w.slots.focus.set(TIPS, [document]);
      const ask = { kinds: ["money", "term"], term: "pier rule" };
      const first = await find(w, ask, null, 1);
      assert.equal(first.matches.length, 1);
      await w.again(document);
      const later = await find(w, ask, first.next);
      assert.deepEqual(
        later.matches.map(({ kind }) => kind),
        ["term", "term", "money"],
      );
      assert.equal(later.matches[0]?.key, first.matches[0]?.key, "what is given twice has one key");
      assert.deepEqual([later.next, later.kinds.map(({ cameOut }) => cameOut)], [null, ["found", "found"]]);
      // Held between two pages.
      const { capture } = later.documents[0] as { readonly capture?: string };
      await w.hold(String(capture));
      const held = await find(w, { kinds: ["money"] }, null);
      assert.deepEqual(held.notRead, [{ document, kinds: ["money"], why: "held" }]);
      const other = await w.read(`${lines.map((line) => `${line}.`).join("\n\n")}\n`, { name: "b.txt" });
      w.slots.focus.set(TIPS, [other]);
      const begun = await find(w, ask, null, 1);
      await w.hold(String((begun.documents[0] as { readonly capture?: string }).capture));
      const ended = await find(w, ask, begun.next);
      assert.deepEqual(ended.notRead, [{ document: other, kinds: ["money", "term"], why: "held" }]);
      assert.deepEqual(ended.kinds, [
        { kind: "money", cameOut: "none_so_far" },
        { kind: "term", cameOut: "found" },
      ]);
    },

  // canon:88715r — The index is maintained in the same write that changes what it indexes
  "a member finds what they just wrote, however much changed before it and wherever that was": async (state, env) => {
    const w = await world(state, env);
    for (let n = 0; n < 1_001; n += 1) await w.note({ title: `Jot ${n}`, project: TIPS });
    w.clock.advance(60_000);
    const note = await w.note({ title: "Lantern", body: "just written" });
    const answer = await searched(w, "lantern", { lanes: ["team"] });
    assert.deepEqual([idsOf(answer, "team"), answer.unread], [[note], true]);
  },
});
