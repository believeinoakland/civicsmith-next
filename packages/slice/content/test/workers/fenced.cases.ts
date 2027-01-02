// That runs of the assistant marked a passage at all: told to whoever may see all that one of them had read, and to
// anybody else once a member uses it. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import { parseStoreName, purge, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attestText,
  type ContentSought,
  cite,
  contentOfDocument,
  contentWhere,
  markCitable,
  proposeCitable,
  readContent,
} from "../../contract.ts";
import { pdf, SCAN } from "./made.ts";
import { type CallerName, everyRow, fakeOcr, id, value, type World, world } from "./support.ts";

const PARA = (para: number) => ({ kind: "doc-para", ref: `¶${para + 1}`, para });
const THREE = "The council met on Tuesday.\n\nIt approved the lease by 5 to 2.\n\nNobody asked why.\n";
const QUOTES = ["The council", "the lease", "Nobody"] as const;

const ANY: ContentSought = {
  place: null,
  stale: null,
  madeBy: null,
  cap: null,
  how: null,
  cited: null,
  document: null,
  words: null,
};
const propose = async (w: World, document: string, para: 0 | 1 | 2, who: CallerName = "run"): Promise<string> =>
  (await w.done(who, proposeCitable, { document, place: PARA(para), quote: QUOTES[para] })).address;
const listed = async (w: World, document: string, who: CallerName): Promise<readonly string[]> =>
  (await w.done(who, contentOfDocument, { document, after: null, limit: 9 })).items.map(({ address }) => address);

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "a passage that a run marked is as one never marked to whoever something is kept from that it had read, until a member marks it":
    async (state, env) => {
      const w = await world(state, env);
      w.here.blind.add("bo RUN-1");
      const document = await w.read(THREE);
      const address = await propose(w, document, 0);
      const found = async (who: CallerName) =>
        value(contentWhere(w.contents, await w.as(who), ANY, null, 9)).items.map(({ piece }) => piece.address);
      assert.deepEqual([await listed(w, document, "ann"), await found("ann")], [[address], [address]]);
      assert.deepEqual([await listed(w, document, "bo"), await found("bo")], [[], []]);
      const after = { document, after: address, limit: 9 };
      assert.equal(await w.refused("ann", contentOfDocument, after), "accepted");
      assert.equal(await w.refused("bo", contentOfDocument, after), "position_malformed");
      const past = contentWhere(w.contents, await w.as("bo"), ANY, `${document} ${address}`, 9);
      assert.equal(!past.ok && past.code, "position_malformed");
      assert.equal((await w.done("bo", readContent, { document, address })).address, address, "by its address alone");

      const own = await w.done("ann", markCitable, { document, place: PARA(1), quote: null });
      const page = await w.done("bo", contentOfDocument, { document, after: null, limit: 1 });
      assert.deepEqual([page.items.map((one) => one.address), page.next], [[own.address], null]);

      const marked = await w.done("bo", markCitable, { document, place: PARA(0), quote: null });
      assert.deepEqual([marked.address, marked.madeBy], [address, "assistant"]);
      assert.deepEqual(await listed(w, document, "bo"), [address, own.address]);
      await propose(w, document, 0);
      assert.deepEqual(await listed(w, document, "bo"), [address, own.address], "the team's for good");
    },
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
  "one that a run cites is proposed alike; another run's, a member's citing and their attesting each tell of it":
    async (state, env) => {
      const w = await world(state, env);
      w.here.blind.add("bo RUN-1");
      const document = id(await w.read(THREE));
      const run = await w.as("run");
      const first = value(await cite(w.contents, run, document, PARA(0))).address;
      value(await cite(w.contents, run, document, PARA(0)));
      assert.deepEqual([await listed(w, document, "ann"), await listed(w, document, "bo")], [[first], []]);
      assert.equal(await propose(w, document, 0, "other"), first);
      assert.deepEqual(await listed(w, document, "bo"), [first], "the other run had read nothing kept from them");

      const second = await propose(w, document, 1);
      assert.deepEqual(await listed(w, document, "bo"), [first]);
      const { text } = await w.done("ann", readContent, { document, address: second });
      const shown = "digest" in text ? text.digest : "";
      await w.done("ann", attestText, { document, address: second, shown, compared: "Against the minutes." });
      assert.deepEqual(await listed(w, document, "bo"), [first, second]);

      const third = await propose(w, document, 2);
      assert.deepEqual(await listed(w, document, "bo"), [first, second]);
      assert.equal(value(await cite(w.contents, await w.as("ann"), document, PARA(2))).address, third);
      assert.deepEqual(await listed(w, document, "bo"), [first, second, third]);
    },
  // canon:0ksj1k — When a capture is read again, a reference keeps pointing at the content it pointed at
  "one of an earlier reading is the team's too, once a member uses its place as it reads now": async (state, env) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    w.here.blind.add("bo RUN-1");
    ocr.say("page 0", ["The fee is 40"]);
    const document = id(await w.read(pdf([SCAN])));
    const page = { kind: "pdf-page", ref: "page 1", page: 0 };
    const before = value(await cite(w.contents, await w.as("run"), document, page)).address;
    ocr.state.engine = { ...ocr.state.engine, version: "9.9.9" };
    await w.again(document, [0]);
    assert.deepEqual(await listed(w, document, "bo"), []);
    const now = value(await cite(w.contents, await w.as("ann"), document, page)).address;
    assert.notEqual(now, before);
    assert.deepEqual([...(await listed(w, document, "bo"))].sort(), [before, now].sort());
  },
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:ymz66d — Content is never rewritten, and is removed only when its record is purged
  "which run marked a passage goes with its document, expunged or purged": async (state, env) => {
    const w = await world(state, env);
    const [expunged, purged] = [await w.read(THREE), await w.read(`${THREE}\nAnd rose at nine.\n`)];
    await propose(w, expunged, 0);
    await propose(w, purged, 0);
    await w.expunge(expunged);
    assert.ok(!everyRow(w).includes(expunged));
    const left = tombstones(w.start.store, 0, 1000).tombstones.map(({ table }) => String(table));
    assert.ok(left.includes("proposed"), `a tombstone among ${left}`);
    assert.ok(everyRow(w).includes("RUN-1"));
    value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: id(purged) }));
    assert.ok(!everyRow(w).includes("RUN-1"));
  },
});
