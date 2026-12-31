// What a member's part of a copy holds of the links from sources to people, and what it puts back.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type LockedRow, purge } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  expungeOfPerson,
  linkSourceToPerson,
  peopleLocked,
  type SourceLink,
  type SourceLinkHeld,
  sourceLinksOf,
} from "../../contract.ts";
import { entity, looked, type Options, TEAM, value, type World, world, wrote } from "./support.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const OPENED = "2026-12-24T09:00:00.000Z" as Instant;

/** A world with one person and three sources that Ann and Bo may see. */
async function linking(s: DurableObjectState, options: Options = {}) {
  const w = await world(s, options);
  const pat = await entity(w, "person", "Pat Lee");
  for (const source of ["SRC-1", "SRC-2", "SRC-3"]) w.sources.set(source, ["ann", "bo"]);
  const link = async (source: string, evidence: string, sight: readonly string[], ctx = w.ctx.ann) => {
    w.clock.advance(1000);
    await wrote(w, linkSourceToPerson, { source, person: pat, evidence, sight }, ctx);
  };
  return { w, pat, link };
}

/** The links of a person that govern and that the member may read, as their part of a copy holds them, by their source:
 *  by the op each would be read, which is written down. The op tells of as many. */
async function linksOf(w: World, person: string, ctx: World["ctx"]["ann"]): Promise<readonly SourceLink[]> {
  const rows = peopleLocked(w.people)
    .seen(ctx)
    .filter(({ table, row }) => table === "source_link" && row.person === person)
    .map(({ row }) => ({ ...row, sight: JSON.parse(String(row.sight)) }) as unknown as SourceLink)
    .sort((a, b) => (a.source < b.source ? -1 : 1));
  const told = await looked<unknown, readonly SourceLinkHeld[], string>(
    w,
    sourceLinksOf,
    { source: null, person },
    ctx,
  );
  assert.equal(told.length, rows.length);
  return rows;
}

const evidence = (rows: readonly LockedRow[]) => rows.map(({ table, row }) => [table, row.evidence]);

const DAY = 86_400_000;
const evidenceOf = (links: readonly SourceLink[]) => links.map((one) => one.evidence);

/** A Civicsmith in which the two were linked, and another, with a key of its own and all that was in the first but its
 *  source part, in which they were linked again and that link expunged: Ann's part of each. */
async function removedSince(s: DurableObjectState) {
  const { w: first, pat, link } = await linking(s);
  const item = { source: "SRC-1", person: pat };
  await link("SRC-1", "The older one.", ["ann"]);
  const older = peopleLocked(first.people).seen(first.ctx.ann);
  await s.storage.deleteAll();
  const { w, pat: same, link: linkThere } = await linking(s, { linkKey: "the key of the second installation" });
  assert.equal(same, pat);
  w.clock.advance(DAY);
  await linkThere("SRC-1", "Linked again.", ["ann"]);
  const again = peopleLocked(w.people).seen(w.ctx.ann);
  await wrote(w, expungeOfPerson, { item, ground: UNLAWFUL });
  const since = peopleLocked(w.people).seen(w.ctx.ann);
  return { w, pat, older, again, since };
}

export const Cases = casesObject({
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  // canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
  "each member's part holds the links of one person that they may see, and nothing that tells of the others": async (
    s,
  ) => {
    const { w, link } = await linking(s);
    await link("SRC-1", "Ann's word.", ["ann"]);
    await link("SRC-2", "Shared at first.", ["ann", "bo"]);
    await link("SRC-2", "Bo's alone.", ["bo"], w.ctx.bo);
    await link("SRC-2", "Shared again.", ["ann", "bo"]);
    await link("SRC-3", "Bo was named.", ["ann", "bo"]);
    await link("SRC-3", "Bo was dropped.", ["ann"]);
    const { seen } = peopleLocked(w.people);
    const ann = seen(w.ctx.away);
    const bo = seen(w.ctx.bo);
    assert.deepEqual(evidence(ann).sort(), [
      ["source_link", "Ann's word."],
      ["source_link", "Bo was dropped."],
      ["source_link", "Shared again."],
      ["source_link_replaced", "Bo was named."],
      ["source_link_replaced", "Shared at first."],
    ]);
    assert.deepEqual(evidence(bo).sort(), [
      ["source_link", "Shared again."],
      ["source_link_replaced", "Bo's alone."],
      ["source_link_replaced", "Shared at first."],
    ]);
    assert.deepEqual(seen(w.ctx.ann), ann, "a member who is away is answered as in their session");
    const both = bo.filter(({ key }) => ann.some((one) => one.key === key));
    assert.deepEqual(evidence(both).sort(), [
      ["source_link", "Shared again."],
      ["source_link_replaced", "Shared at first."],
    ]);
    for (const row of both)
      assert.deepEqual(
        ann.find(({ key }) => key === row.key),
        row,
      );
    assert.equal(new Set([...ann, ...bo].map(({ key }) => key)).size, 6);
    for (const ctx of [w.ctx.assistant, w.ctx.admin, w.ctx.sessionless, w.ctx.scheduler])
      assert.deepEqual(seen(ctx), []);
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  "parts put back twice change nothing the second time, and bring nothing back that was expunged": async (s) => {
    const { w: from, pat, link } = await linking(s);
    await link("SRC-1", "Shared at first.", ["ann", "bo"]);
    const early = peopleLocked(from.people).seen(from.ctx.bo);
    await link("SRC-1", "Ann's alone.", ["ann"]);
    await link("SRC-2", "Both.", ["ann", "bo"]);
    await link("SRC-3", "Expunged since.", ["ann", "bo"]);
    const bo = peopleLocked(from.people).seen(from.ctx.bo);
    await wrote(from, expungeOfPerson, { item: { source: "SRC-3", person: pat }, ground: UNLAWFUL });
    const ann = peopleLocked(from.people).seen(from.ctx.ann);
    const annReads = await linksOf(from, pat, from.ctx.ann);
    const boReads = await linksOf(from, pat, from.ctx.bo);
    // Ann dropped Bo here since, and what Bo's part had of that link brings them nothing back.
    assert.equal(peopleLocked(from.people).putBack(early, OPENED), 0);
    assert.deepEqual(await linksOf(from, pat, from.ctx.bo), boReads);

    await s.storage.deleteAll();
    const w = await world(s);
    const there = peopleLocked(w.people);
    assert.equal(there.putBack([...early, ...bo], OPENED), 0);
    assert.equal((await linksOf(w, pat, w.ctx.bo)).length, 3, "nothing opened yet says that one was expunged");
    assert.equal(there.putBack(ann, OPENED), 0);
    const counted = there.expungings();
    const held = [there.seen(w.ctx.ann), there.seen(w.ctx.bo)];
    assert.deepEqual([await linksOf(w, pat, w.ctx.ann), await linksOf(w, pat, w.ctx.bo)], [annReads, boReads]);
    for (const part of [ann, bo, early]) assert.equal(there.putBack(part, OPENED), 0);
    assert.deepEqual([there.seen(w.ctx.ann), there.seen(w.ctx.bo)], held);
    assert.equal(there.expungings(), counted);
    const [first] = there.seen(w.ctx.bo) as readonly [LockedRow];
    const altered = { ...first, row: { ...first.row, source: "SRC-9" } };
    assert.equal(there.putBack([altered], OPENED), 1, "another link under an id held here is left out");

    await wrote(w, expungeOfPerson, { item: { source: "SRC-2", person: pat }, ground: UNLAWFUL });
    assert.ok(there.expungings() > counted);
    assert.equal(there.putBack([...bo, { ...first, row: { version: "no id" } }], OPENED), 1);
    assert.deepEqual(await linksOf(w, pat, w.ctx.bo), []);

    // A part kept closed is opened again after a purge, which took what it had brought.
    assert.equal((await linksOf(w, pat, w.ctx.ann)).length, 1);
    value(await purge(w.database, TEAM, { form: "whole" }));
    for (const part of [ann, bo, early]) assert.equal(there.putBack(part, OPENED), 0);
    assert.deepEqual([await linksOf(w, pat, w.ctx.ann), await linksOf(w, pat, w.ctx.bo)], [[], []]);
  },

  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "whoever could read a link expunged keeps it out by their own part, and nobody else is told that there was one":
    async (s) => {
      const { w: from, pat, link } = await linking(s);
      await link("SRC-1", "Bo's alone.", ["bo"], from.ctx.bo);
      const { seen } = peopleLocked(from.people);
      const early = seen(from.ctx.bo);
      await link("SRC-1", "Ann's alone.", ["ann"]);
      const hidden = String(early[0]?.key);
      assert.ok(!JSON.stringify(seen(from.ctx.ann)).includes(hidden));
      await wrote(from, expungeOfPerson, { item: { source: "SRC-1", person: pat }, ground: UNLAWFUL });
      const [ann, bo] = [seen(from.ctx.ann), seen(from.ctx.bo)];
      assert.equal(ann.length, 1);
      assert.ok(!JSON.stringify(ann).includes(hidden));
      assert.deepEqual(
        bo.map(({ key }) => key),
        [hidden],
      );

      await s.storage.deleteAll();
      const w = await world(s);
      const there = peopleLocked(w.people);
      for (const part of [bo, early]) assert.equal(there.putBack(part, OPENED), 0);
      assert.deepEqual(await linksOf(w, pat, w.ctx.bo), []);
      assert.deepEqual(there.seen(w.ctx.bo), bo, "a further copy is told so too");
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "parts opened in either order leave the same link governing, which can be expunged": async (s) => {
    const { w: from, pat, link } = await linking(s);
    const { seen } = peopleLocked(from.people);
    const item = { source: "SRC-1", person: pat };
    await link("SRC-1", "Bo's, earlier.", ["bo"], from.ctx.bo);
    const earlier = seen(from.ctx.bo);
    await wrote(from, expungeOfPerson, { item, ground: UNLAWFUL }, from.ctx.bo);
    await link("SRC-1", "Ann's, later.", ["ann"]);
    const later = seen(from.ctx.ann);
    await wrote(from, expungeOfPerson, { item, ground: UNLAWFUL });
    const said = seen(from.ctx.ann);
    for (const parts of [
      [later, earlier],
      [earlier, later],
    ]) {
      await s.storage.deleteAll();
      const w = await world(s);
      const { putBack } = peopleLocked(w.people);
      for (const part of parts) assert.equal(putBack(part, OPENED), 0);
      assert.deepEqual(evidenceOf(await linksOf(w, pat, w.ctx.ann)), ["Ann's, later."]);
      assert.deepEqual(await linksOf(w, pat, w.ctx.bo), []);
      await wrote(w, expungeOfPerson, { item, ground: UNLAWFUL });
      assert.deepEqual(await linksOf(w, pat, w.ctx.ann), []);
    }
    // Ann's removal reaches Bo's link, which she never saw: it was made of the same two, and earlier.
    for (const parts of [
      [later, earlier, said],
      [said, later, earlier],
    ]) {
      await s.storage.deleteAll();
      const w = await world(s);
      for (const part of parts) assert.equal(peopleLocked(w.people).putBack(part, OPENED), 0);
      assert.deepEqual([await linksOf(w, pat, w.ctx.ann), await linksOf(w, pat, w.ctx.bo)], [[], []]);
    }
  },

  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "an older part doesn't bring back a link of two who were linked again and that link expunged": async (s) => {
    const { w, pat, older } = await removedSince(s);
    assert.equal(peopleLocked(w.people).putBack(older, OPENED), 0);
    assert.deepEqual(await linksOf(w, pat, w.ctx.ann), []);
  },

  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "nor does it after a second move, whichever part is opened first": async (s) => {
    const { pat, older, since } = await removedSince(s);
    for (const parts of [
      [older, since],
      [since, older],
    ]) {
      await s.storage.deleteAll();
      const w = await world(s, { linkKey: "the key of the third installation" });
      for (const part of parts) assert.equal(peopleLocked(w.people).putBack(part, OPENED), 0);
      assert.deepEqual(await linksOf(w, pat, w.ctx.ann), []);
    }
  },

  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  "a link of the same two made after the one expunged stays, whichever part is opened first": async (s) => {
    const { w, pat, older, since } = await removedSince(s);
    w.clock.advance(DAY);
    const later = { source: "SRC-1", person: pat, evidence: "Made knowing.", sight: ["ann"] };
    await wrote(w, linkSourceToPerson, later);
    assert.equal(peopleLocked(w.people).putBack(older, OPENED), 0);
    assert.deepEqual(evidenceOf(await linksOf(w, pat, w.ctx.ann)), ["Made knowing."]);
    const last = peopleLocked(w.people).seen(w.ctx.ann);
    for (const parts of [
      [older, last, since],
      [since, last, older],
    ]) {
      await s.storage.deleteAll();
      const there = await world(s);
      for (const part of parts) assert.equal(peopleLocked(there.people).putBack(part, OPENED), 0);
      assert.deepEqual(evidenceOf(await linksOf(there, pat, there.ctx.ann)), ["Made knowing."]);
    }
  },

  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  "a link made anew after the one expunged stays wherever it travels, though the clock says it is no later": async (
    s,
  ) => {
    for (const behind of [0, -5000]) {
      await s.storage.deleteAll();
      const { w: from, pat, link } = await linking(s);
      const item = { source: "SRC-1", person: pat };
      await link("SRC-1", "Expunged.", ["ann"]);
      await wrote(from, expungeOfPerson, { item, ground: UNLAWFUL });
      from.clock.advance(behind);
      await wrote(from, linkSourceToPerson, { ...item, evidence: "Made knowing.", sight: ["ann"] });
      const part = peopleLocked(from.people).seen(from.ctx.ann);
      await s.storage.deleteAll();
      const w = await world(s);
      assert.equal(peopleLocked(w.people).putBack(part, OPENED), 0);
      assert.deepEqual(evidenceOf(await linksOf(w, pat, w.ctx.ann)), ["Made knowing."]);
    }
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "a part with two thousand links and as many removals opens within what one storage operation may take": async (s) => {
    const { w, pat, link } = await linking(s);
    const { seen, putBack } = peopleLocked(w.people);
    await link("SRC-1", "Kept.", ["ann"]);
    const [kept] = seen(w.ctx.ann) as readonly [LockedRow];
    await link("SRC-2", "Expunged.", ["ann"]);
    await wrote(w, expungeOfPerson, { item: { source: "SRC-2", person: pat }, ground: UNLAWFUL });
    const removed = seen(w.ctx.ann).find(({ row }) => row.evidence === undefined) as LockedRow;
    const like = ({ table, key, row }: LockedRow, at: number, other: LockedRow["row"]): LockedRow => {
      const version = `${key.slice(0, -6)}${900_000 + at}`;
      return { table, key: version, row: { ...row, ...other, version } };
    };
    const many = Array.from({ length: 2000 }, (_, at) => at);
    const part = [
      ...many.map((at) => like(kept, at, { source: `SRC-${10 + at}` })),
      ...many.map((at) => like(removed, 2000 + at, { key: at.toString(16).padStart(64, "5") })),
    ];
    assert.equal(putBack(part, OPENED), 0);
    assert.equal((await linksOf(w, pat, w.ctx.ann)).length, 2001);
  },

  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  "once the installation's key was replaced a removal keeps out its own link alone, until a part brings its fingerprint":
    async (s) => {
      const { pat, older, again, since } = await removedSince(s);
      const w = await world(s, { linkKey: "a key in place of the second one" });
      const { seen, putBack } = peopleLocked(w.people);
      const unopened = seen(w.ctx.ann);
      assert.deepEqual(
        unopened.map(({ row }) => [row.print, row.key]),
        [[null, null]],
      );
      assert.equal(putBack(older, OPENED), 0);
      assert.deepEqual(evidenceOf(await linksOf(w, pat, w.ctx.ann)), ["The older one."]);
      for (const { parts, left } of [
        { parts: [unopened, again], left: [] },
        { parts: [unopened, older], left: ["The older one."] },
        { parts: [older, unopened], left: ["The older one."] },
      ]) {
        await s.storage.deleteAll();
        const last = await world(s);
        const there = peopleLocked(last.people);
        for (const part of parts) assert.equal(there.putBack(part, OPENED), 0);
        assert.deepEqual(evidenceOf(await linksOf(last, pat, last.ctx.ann)), left);
        assert.equal(there.putBack(since, OPENED), 0);
        assert.deepEqual(await linksOf(last, pat, last.ctx.ann), []);
      }
    },
});
