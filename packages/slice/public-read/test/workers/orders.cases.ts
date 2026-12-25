// What a court order withholds, on every page and in every file that would tell of it, from the next request on.
import assert from "node:assert/strict";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type EntryBody, type OrderedPart } from "@civicsmith/slice-public-docket";
import { caseFileOf } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type CasePage,
  type FindingOpening,
  type PublicTarget,
  readPulledPage,
  type SignedStatement,
  type Withheld,
} from "../../contract.ts";
import {
  CLAIM,
  caseOf,
  DREDGING_Q,
  file,
  held,
  id,
  LEASE_Q,
  MINUTES,
  newCase,
  now,
  open,
  opened,
  order,
  page,
  place,
  publish,
  REPLY,
  refused,
  response,
  revised,
  settle,
  TWO_FINDINGS,
  unseal,
  value,
  type World,
  world,
} from "./support.ts";

const NEVER = id<"INQ">("INQ-2026-0009-never-asked");
const SECRET = "The dredging cost more than the Board was told";

/** A case of two findings, with an opened seal that names each question. */
async function published(w: World) {
  const of = newCase(w);
  await publish(w, caseOf(of, TWO_FINDINGS, [{ key: "lease" }, { key: "dredging", role: "supporting" }]));
  w.now.openings.push(opened(w, of, [LEASE_Q], 1), opened(w, of, [DREDGING_Q], 2));
  await settle(w);
  return of;
}

const field = (at: string): OrderedPart => ({ part: "field", edition: 1, at });
const ordered = (...parts: [OrderedPart, ...OrderedPart[]]): EntryBody => order("seal", parts);

const openingAt = (page: CasePage, at: number): FindingOpening => {
  assert.ok(Array.isArray(page.findings));
  const one = page.findings[at] as FindingOpening | Withheld | undefined;
  assert.ok(one !== undefined && "key" in one);
  return one;
};

/** The finding's page of a question, with what names the question itself taken out. */
const pageOf = async (w: World, question: typeof LEASE_Q): Promise<string> => {
  const found = await page(w, { at: "finding", question, after: null });
  return canonicalJson(found as unknown as JsonValue).replaceAll(question, "the question");
};

export const Cases = casesObject({
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "each part of a finding's opening that an order names is said as withheld by it in its place, and nothing else is":
    async (state, env) => {
      const w = await world(state, env);
      const of = await published(w);
      const target = { at: "case", case: of, edition: 1 } as const;
      const whole = openingAt(await page(w, target), 0);
      let entry = 0;
      for (const [at, differs] of [
        ["findings[0].key", { key: "by", question: "by" }],
        ["findings[0].role", { role: "by" }],
        ["findings[0].strength", { strength: "by", against: null }],
        ["findings[0].strength.testimony", { strength: { ...whole.strength, testimony: "by" }, against: null }],
        ["findings[0].strength.capture.letter", { strength: { ...whole.strength, capture: "by" }, against: null }],
        ["bar", { bar: "by", against: null }],
        ["bar.connection", { bar: { ...whole.bar, connection: "by" }, against: null }],
        ["bar.reason", {}],
        ["chain[0].inquiry", { question: "by" }],
        ["chain[0].key", { question: "by" }],
        ["chain[0]", { question: "by" }],
      ] as const) {
        entry = await place(w, of, ordered(field(at)));
        const withheld = { withheld: { case: of, entry } };
        const expected = JSON.parse(
          JSON.stringify({ ...whole, ...differs }).replaceAll('"by"', JSON.stringify(withheld)),
        );
        const its = await page(w, target);
        assert.deepEqual(openingAt(its, 0), expected, at);
        // Another team's copy reads the page as it is given.
        assert.deepEqual(value(readPulledPage(target, canonicalJson(its as unknown as JsonValue))), its, at);
        await place(w, of, unseal(entry));
      }
      assert.deepEqual(openingAt(await page(w, target), 0), whole);
      const one = await place(w, of, ordered(field("findings[0]")));
      const [first, second] = (await page(w, target)).findings as readonly unknown[];
      assert.deepEqual(first, { withheld: { case: of, entry: one } });
      assert.equal((second as FindingOpening).key, "dredging");
    },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "the list of cases gives the first finding each relies on, or the order that withholds it, and never a later one for it":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      const roles = [{ key: "dredging", role: "supporting" }, { key: "lease" }] as const;
      await publish(w, caseOf(of, TWO_FINDINGS, [...roles]));
      const first = async () => (await page(w, { at: "cases", after: null })).cases[0]?.firstReliedOn;
      assert.equal(await first(), CLAIM);
      const { chain } = caseOf(of, TWO_FINDINGS, [...roles]);
      const claim = `chain[${chain.findIndex(({ key }) => key === "lease")}].claim`;
      const key = claim.replace("claim", "key");
      for (const at of [claim, key, "findings[1].key", "findings[0].role", "findings[0]", "findings"]) {
        const entry = await place(w, of, ordered(field(at)));
        assert.deepEqual(await first(), { withheld: { case: of, entry } }, at);
        await place(w, of, unseal(entry));
      }
      const entry = await place(w, of, ordered({ part: "edition" }));
      assert.deepEqual(await first(), { withheld: { case: of, entry } });
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a signature that would tell a key or a question withheld is withheld, and the case's own with its text": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = await published(w);
    const by = await place(w, of, ordered(field("chain[1].inquiry")));
    const { signatures, edition } = await page(w, { at: "case", case: of, edition: 1 });
    assert.ok(Array.isArray(signatures));
    assert.deepEqual(signatures[2], { withheld: { case: of, entry: by } });
    assert.ok("over" in signatures[0] && signatures[0].signature === null);
    assert.ok("over" in signatures[1] && signatures[1].signature !== null);
    assert.equal(edition.document.shown, "in_part");
    assert.equal(JSON.stringify(signatures).includes(DREDGING_Q), false);
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "no signature is given that an order withholds, by itself or with the text it is over": async (state, env) => {
    const w = await world(state, env);
    const of = await published(w);
    const file = (path: string): OrderedPart => ({ part: "file", edition: 1, path });
    /** What the signatures given and withheld are over, in the page's order: the case, two findings, two documents. */
    const given = async (): Promise<readonly unknown[]> => {
      const { signatures } = await page(w, { at: "case", case: of, edition: 1 });
      assert.ok(Array.isArray(signatures));
      return signatures.map((one: SignedStatement) => one.signature !== null);
    };
    assert.deepEqual(await given(), [true, true, true, true, true]);
    for (const [part, expected] of [
      [{ part: "material", material: MINUTES }, [false, false, true, false, true]],
      [field("chain[1].claim"), [false, true, false, true, true]],
      [file("findings/dredging/finding.json.sig"), [true, true, false, true, true]],
      [file(`materials/${MINUTES}/material.sig`), [true, true, true, false, true]],
      [file("case.md.sig"), [false, true, true, true, true]],
    ] as const) {
      const entry = await place(w, of, ordered(part));
      assert.deepEqual(await given(), expected, JSON.stringify(part));
      await place(w, of, unseal(entry));
    }
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a finding's key or a document's digest withheld is in no file's name and no path a fingerprint gives": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = await published(w);
    const { manifest } = value(caseFileOf(w.publication, { case: of, edition: 1 }));
    const signature = `materials/${MINUTES}/material.sig`;
    /** What the door and the fingerprint's page say of the file at a path. */
    const told = async (path: string) => {
      const its = manifest.files.find((one) => one.path === path)?.sha256;
      assert.ok(its !== undefined);
      const { name } = await file(w, { at: "file", sha256: its });
      const found = await page(w, { at: "fingerprint", sha256: its });
      assert.ok(found.found === "published");
      return { its, name, places: found.places };
    };
    const at = { case: of, edition: 1 };
    const texts = ["findings/dredging/finding.json", "findings/dredging/finding.json.sig"] as const;
    for (const path of texts) {
      const { name, places } = await told(path);
      assert.deepEqual([name, places], [`${of}-1-${path.replace(/^.*finding/, "dredging")}`, [{ at, path }]]);
    }
    for (const [part, paths] of [
      [field("findings[1].key"), texts],
      [field("chain[1].key"), texts],
      [{ part: "file", edition: 1, path: "case.md" }, [texts[1], signature]],
      [field("materials[0].sha256"), [signature]],
    ] as const) {
      const entry = await place(w, of, ordered(part));
      for (const path of paths) {
        const { its, name, places } = await told(path);
        assert.equal(name, `${its}${path.slice(path.lastIndexOf("."))}`);
        assert.deepEqual(places, [{ at, path: { withheld: { case: of, entry } } }], JSON.stringify(part));
      }
      await place(w, of, unseal(entry));
    }
    // The other finding's keeps its own.
    await place(w, of, ordered(field("chain[1].key")));
    assert.equal((await told("findings/lease/finding.json")).name, `${of}-1-lease.json`);
  },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "of several orders the one placed first is named": async (state, env) => {
    const w = await world(state, env);
    const of = await published(w);
    const target = { at: "case", case: of, edition: 1 } as const;
    const first = { withheld: { case: of, entry: await place(w, of, ordered(field("findings[1]"))) } };
    await place(w, of, ordered(field("findings[0]")));
    const both = await page(w, target);
    assert.deepEqual([both.findings, both.signatures], [first, first]);
    const title = { withheld: { case: of, entry: await place(w, of, ordered(field("title"))) } };
    await place(w, of, ordered({ part: "edition" }));
    assert.deepEqual((await page(w, { at: "docket", case: of, after: null })).title, title);
  },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "of several orders that withhold an opened seal the one placed first is named": async (state, env) => {
    const w = await world(state, env);
    const of = await published(w);
    w.now.openings.push(opened(w, of, [LEASE_Q, DREDGING_Q], 3));
    await settle(w);
    const by = { case: of, entry: await place(w, of, ordered(field("chain[1]"))) };
    await place(w, of, ordered(field("chain[0]")));
    const { openings } = await page(w, { at: "seals", case: of, edition: 1, after: null });
    assert.deepEqual(Array.isArray(openings) && openings[2], { withheld: by });
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a feed says that what an order withholds changed when the order was placed, on whichever docket": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = await published(w);
    const other = newCase(w);
    await publish(w, caseOf(other));
    const placed = now(w);
    const reply = await place(w, of, response());
    await place(w, other, response());
    w.clock.advance(60_000);
    // The same letter was brought to both dockets, and the order is on the other's.
    const by = {
      case: other,
      entry: await place(w, other, order("seal", [{ part: "material", material: held(REPLY) }])),
    };
    const feed = await page(w, { at: "feed", case: of });
    assert.deepEqual(
      feed.entries.map(({ entry, updated }) => [entry.entry, entry.publishedAt, updated, entry.says]),
      [[reply, placed, now(w), { withheld: by }]],
    );
    assert.equal(feed.updated, now(w));
    w.clock.advance(60_000);
    await place(w, other, order("seal", [{ part: "field", edition: 1, at: "title" }]));
    const titled = await page(w, { at: "feed", case: of });
    assert.ok(typeof titled.title !== "string");
    assert.equal(titled.updated, now(w));
  },

  // canon:m3nb22 — A count is a disclosure
  "where all findings are withheld, or the whole edition, not even their number is told": async (state, env) => {
    const w = await world(state, env);
    const of = await published(w);
    const target = { at: "case", case: of, edition: 1 } as const;
    for (const parts of [
      [field("findings")],
      [field("findings[0]"), field("findings[1]")],
      [{ part: "edition" }],
      [{ part: "file", edition: 1, path: "case.md" }],
    ] as [OrderedPart, ...OrderedPart[]][]) {
      const entry = await place(w, of, ordered(...parts));
      const withheld = { withheld: { case: of, entry } };
      const { findings, signatures } = await page(w, target);
      assert.deepEqual([findings, signatures], [withheld, withheld], JSON.stringify(parts));
      await place(w, of, unseal(entry));
    }
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a finding's page leaves out an edition that may not be told to have the question, and reads as one never published":
    async (state, env) => {
      const w = await world(state, env);
      const of = await published(w);
      for (const parts of [
        [field("findings[1].key")],
        [field("chain[1].key")],
        [field("chain[1].inquiry")],
        [field("chain[1]")],
        [field("findings")],
        [field("chain")],
        [{ part: "edition" }],
      ] as [OrderedPart, ...OrderedPart[]][]) {
        const entry = await place(w, of, ordered(...parts));
        const never = await pageOf(w, NEVER);
        assert.equal(await pageOf(w, DREDGING_Q), never, JSON.stringify(parts));
        assert.match(never, /"someWithheld":true/);
        await place(w, of, unseal(entry));
      }
      assert.match(await pageOf(w, DREDGING_Q), /"someWithheld":false/);
      const claim = await place(w, of, ordered(field("chain[1].claim"), field("findings[1].edition"), field("title")));
      const { published: listed } = await page(w, { at: "finding", question: DREDGING_Q, after: null });
      const withheld = { withheld: { case: of, entry: claim } };
      assert.deepEqual(
        listed.map((one) => [one.claim, one.findingEdition, one.title]),
        [[withheld, withheld, withheld]],
      );
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "neither the length of a finding's page nor its next tells of an edition left out": async (state, env) => {
    const w = await world(state, env);
    const cases = [];
    for (let i = 0; i < 4; i++) {
      const of = newCase(w);
      await publish(w, caseOf(of));
      cases.push(of);
    }
    const [first, second, third, fourth] = cases as [never, never, never, never];
    // The second and the last are left out: a page of two is the first and the third, and none follows.
    await place(w, second, ordered(field("chain[0].inquiry")));
    await place(w, fourth, ordered({ part: "edition" }));
    const read = async (after: string | null, limit: number) => {
      const { serve } = await import("@civicsmith/kernel-ops");
      const args = { question: LEASE_Q, after, limit };
      const request = {
        op: "read_published_finding",
        args,
        credential: undefined,
        dryRun: undefined,
        target: undefined,
      };
      const found = value((await serve(w.ops, request)) as never) as {
        readonly published: readonly { readonly in: { readonly case: string } }[];
        readonly next: string | null;
      };
      return { cases: found.published.map((one) => one.in.case), next: found.next };
    };
    assert.deepEqual(await read(null, 2), { cases: [first, third], next: null });
    const { cases: page, next } = await read(null, 1);
    assert.deepEqual(page, [first]);
    assert.ok(next !== null);
    assert.deepEqual(await read(next, 1), { cases: [third], next: null });
  },

  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "a file withheld is refused with the order at the next request, one half read included, and its fingerprint says so":
    async (state, env) => {
      const w = await world(state, env);
      const of = await published(w);
      const files = value(caseFileOf(w.publication, { case: of, edition: 1 }));
      const minutes = await file(w, { at: "file", sha256: MINUTES });
      const complete = await file(w, { at: "complete_edition", case: of, edition: 1 });
      value(await minutes.read({ offset: 0, length: 4 }));
      const by = { case: of, entry: await place(w, of, ordered({ part: "material", material: MINUTES })) };
      refused(await minutes.read({ offset: 4, length: 4 }), "file_withheld", { order: by });
      refused(await complete.read({ offset: 4, length: 4 }), "file_withheld", { order: by });
      for (const target of [
        { at: "file", sha256: MINUTES },
        { at: "complete_edition", case: of, edition: 1 },
      ] as const) {
        refused(await open(w, target), "file_withheld", { order: by });
        // Nor is a tag held from before the order an answer.
        refused(await open(w, target, target.at === "file" ? MINUTES : files.completeEdition), "file_withheld", {
          order: by,
        });
      }
      const found = await page(w, { at: "fingerprint", sha256: MINUTES });
      assert.deepEqual(found.found === "withheld" && found.by, by);
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a document whose file an order withholds is told of in its place, by an entry of the docket that brings it too":
    async (state, env) => {
      const w = await world(state, env);
      const of = await published(w);
      const read = async () => (await page(w, { at: "case", case: of, edition: 1 })).documentsTaken;
      const entry = await place(w, of, response("the minutes of the port board"));
      assert.deepEqual(await read(), []);
      const by = { case: of, entry: await place(w, of, ordered({ part: "entry", entry })) };
      refused(await open(w, { at: "file", sha256: MINUTES }), "file_withheld", { order: by });
      assert.deepEqual(await read(), [{ at: 0, withheld: by }]);
      await place(w, of, unseal(by.entry));
      assert.deepEqual(await read(), []);
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an opened seal that names what an order withholds is withheld whole, its week unsaid, by its digest too": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = await published(w);
    const seals = { at: "seals", case: of, edition: 1, after: null } as const;
    const digest = sha256(w.now.openings[1]?.text ?? "");
    const served = await file(w, { at: "file", sha256: digest });
    // The claim's words name no record, so a seal that names the question stays open.
    const words = await place(w, of, ordered(field("chain[1].claim")));
    assert.ok(Array.isArray((await page(w, seals)).openings));
    assert.equal(JSON.stringify((await page(w, seals)).openings).includes("withheld"), false);
    await place(w, of, unseal(words));
    const by = { case: of, entry: await place(w, of, ordered(field("chain[1]"))) };
    const { openings } = await page(w, seals);
    assert.ok(Array.isArray(openings));
    assert.equal((openings[0] as { text: string }).text, w.now.openings[0]?.text);
    assert.deepEqual(openings[1], { withheld: by });
    refused(await open(w, { at: "file", sha256: digest }), "file_withheld", { order: by });
    refused(await served.read({ offset: 0, length: 1 }), "file_withheld", { order: by });
    const found = await page(w, { at: "fingerprint", sha256: digest });
    assert.deepEqual(found.found === "withheld" && found.by, by);
    await place(w, of, unseal(by.entry));
    const all = { case: of, entry: await place(w, of, ordered({ part: "edition" })) };
    const whole = await page(w, seals);
    assert.deepEqual([whole.openings, whole.next, whole.title], [{ withheld: all }, null, { withheld: all }]);
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "words an order withholds are in no page and no file of the case, its next edition, its docket or its feed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = await published(w);
    const two = [{ key: "lease" }, { key: "dredging", role: "supporting" }] as const;
    await publish(w, revised(w, of, TWO_FINDINGS, two));
    const everything = async (): Promise<string> => {
      const files = [1, 2].flatMap((edition) => {
        const { manifest, sha256: its } = value(caseFileOf(w.publication, { case: of, edition }));
        return [its, ...manifest.files.map((one) => one.sha256)];
      });
      const targets: PublicTarget[] = [
        { at: "team" },
        { at: "cases", after: null },
        ...[1, 2].map((edition) => ({ at: "case", case: of, edition }) as const),
        ...[LEASE_Q, DREDGING_Q].map((question) => ({ at: "finding", question, after: null }) as const),
        { at: "docket", case: of, after: null },
        { at: "feed", case: of },
        { at: "seals", case: of, edition: 1, after: null },
        ...files.map((its) => ({ at: "file", sha256: its }) as const),
      ];
      const answers = [];
      for (const target of targets) {
        const answer = await open(w, target);
        answers.push(JSON.stringify(answer));
        if (!answer.ok || answer.value.as !== "file") continue;
        const { file: served } = answer.value;
        answers.push(new TextDecoder().decode(value(await served.read({ offset: 0, length: served.size }))));
      }
      return answers.join("\n");
    };
    assert.equal((await everything()).includes(SECRET), true);
    await place(w, of, ordered(field("chain[1].claim")));
    const after = await everything();
    assert.equal(after.includes(SECRET), false);
    assert.equal(after.includes(CLAIM), true);
  },
});
