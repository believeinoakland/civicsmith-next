// What the record holds of a document: the versions of an address and what repeats what; and the captures still held,
// set aside and restored.
import assert from "node:assert/strict";
import { limitDocuments } from "@civicsmith/intake-capture";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  asideActsOf,
  documentStanding,
  heldAt,
  heldCaptures,
  heldDocument,
  heldDocuments,
  newerDocuments,
  repeatsOf,
  restoreDocuments,
  setAsideDocuments,
  stillWaiting,
  versionsServed,
} from "../../contract.ts";
import { zip } from "./archive.ts";
import { bytesOf, codeOf, DUES, MINUTE, stateful, TIPS, value, type Who, type World, world } from "./world.ts";

const AGENDA = "https://agendas.example.org/today";
const all = { of: null, which: "held", after: null, limit: 200 } as const;
const listed = async (w: World, who: Who, over: object = {}) =>
  (await w.done(who, heldCaptures, { ...all, ...over })).items.map((one) => one.held.document);
/** Every page of a list, read with a limit. */
async function paged<T>(
  read: (after: string | null) => Promise<{ readonly items: readonly T[]; readonly next: string | null }>,
) {
  const pages: (readonly T[])[] = [];
  for (let after: string | null = null; ; ) {
    const { items, next }: { readonly items: readonly T[]; readonly next: string | null } = await read(after);
    pages.push(items);
    if (next === null) return pages;
    after = next;
  }
}

export const Cases = casesObject({
  // canon:02fp31 — See the versions the record holds of one address
  // canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
  // canon:pr6j14 — "No newer version" is said only where the version history was read
  "the versions of an address are told by when the source served each": async (state, env) => {
    const w = await world(state, env);
    const newer = newerDocuments(w.reviewing);
    const first = await w.fetched("ann", AGENDA, "the first");
    const second = await w.fetched("ann", AGENDA, "the second");
    assert.deepEqual([newer(first), newer(second)], [[second], []]);
    // The source goes back to its first text: the document is the same, served again.
    assert.equal(await w.fetched("ann", AGENDA, "the first"), first);
    assert.deepEqual([newer(first), newer(second)], [[], [first]]);

    // A member says that a file they hold was published there: it is listed, and tells no serving.
    const arrival = { came: "given", from: "a clerk", where: { address: AGENDA } } as const;
    const stated = await w.bring("bo", "as handed over", { arrival });
    assert.deepEqual(newer(first), []);
    const versions = await w.done("bo", heldAt, { at: { address: AGENDA }, after: null, limit: 10 });
    assert.deepEqual(
      versions.items.map((one) => [one.document, one.by, one.at === one.last]),
      [
        [stated, "stated", true],
        [first, "publisher", false],
        [second, "publisher", true],
      ],
    );
    const pages = await paged((after) => w.done("bo", heldAt, { at: { address: AGENDA }, after, limit: 2 }));
    assert.deepEqual(
      pages.map((items) => items.map((one) => one.document)),
      [[stated, first], [second]],
    );
    const [known] = versions.items;
    assert.ok(known !== undefined);
    const byBytes = await w.done("dee", heldAt, { at: { capture: known.capture }, after: null, limit: 10 });
    assert.deepEqual(byBytes.items, [known]);
    const other = { at: { address: `${AGENDA}/other` }, after: null, limit: 2 };
    assert.deepEqual(await w.done("bo", heldAt, other), { items: [], next: null });
    const position = (await w.done("bo", heldAt, { at: { address: AGENDA }, after: null, limit: 1 })).next;
    assert.equal(await w.refused("bo", heldAt, { ...other, after: position }), "position_malformed");
  },

  // canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
  // canon:m3nb22 — A count is a disclosure
  "each time an address served another document is told in order, by what it served itself and the call may see":
    async (state, env) => {
      const w = await world(state, env);
      const served = async (who: Who, document: Id<string>) => versionsServed(w.reviewing, await w.as(who), document);
      const met = async (address: string, words: string) => [await w.fetched("ann", address, words), w.now()] as const;
      const [a, first] = await met(AGENDA, "the first");
      const [b, second] = await met(AGENDA, "the second");
      // Another address serves the first text between.
      assert.equal((await met(`${AGENDA}/copy`, "the first"))[0], a);
      const [again, third] = await met(AGENDA, "the first");
      assert.equal(again, a);
      const entry = (document: Id<string>, at: string) => ({ document, repeats: null, at });
      assert.deepEqual(await served("bo", a), [entry(a, first), entry(b, second), entry(a, third)]);
      assert.deepEqual(await served("bo", b), [entry(b, second), entry(a, third)]);
      await w.restrict(b, [TIPS]);
      assert.equal((await served("ann", a))?.length, 3);
      // To who doesn't see it, the address has served one text all along.
      assert.deepEqual(await served("dee", a), [entry(a, first)]);
      assert.deepEqual(await served("dee", b), []);
    },

  // canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
  // canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
  "an archive's older copy gives its turn, and the one after it, when it came, and keeps it once its publisher serves it":
    async (state, env) => {
      const w = await world(state, env);
      const met = async (words: string) => {
        const document = await w.fetched("ann", AGENDA, words);
        const at = w.now();
        await w.pass(MINUTE);
        return [document, at] as const;
      };
      const [a, first] = await met("the first");
      const between = new Date(Date.parse(first) + 30_000).toUTCString();
      const [b] = await met("the second");
      const [, third] = await met("the first");
      const archived = async (address: string, words: string) => {
        const copy = `https://web.archive.org/web/20261222000000/${address}`;
        const headers = { "memento-datetime": between, link: `<${address}>; rel="original"` };
        const body = bytesOf(`%PDF-1.7\n${words}\n%%EOF`);
        for (const at of [copy, copy.replace("000000/", "000000id_/")])
          w.pages.set(at, { type: "application/pdf", body, headers });
        return w.fetchedAs("ann", copy);
      };
      const c = await archived(AGENDA, "between");
      const late = w.now();
      const entry = (document: Id<string>, at: string) => ({ document, repeats: null, at });
      const told = [entry(a, first), entry(c, late), entry(b, late), entry(a, third)];
      assert.deepEqual(versionsServed(w.reviewing, await w.as("bo"), a), told);
      const [again, last] = await met("between");
      assert.equal(again, c);
      const turns = [...told, entry(c, last)];
      assert.deepEqual(versionsServed(w.reviewing, await w.as("bo"), a), turns);
      // An archive's copy brought this one in at another address, so its entry doesn't tell when the copy came here.
      const d = await archived(`${AGENDA}/copy`, "elsewhere");
      const there = w.now();
      await w.pass(MINUTE);
      assert.equal(await archived(AGENDA, "elsewhere"), d);
      assert.deepEqual(versionsServed(w.reviewing, await w.as("bo"), a), turns);
      assert.deepEqual(versionsServed(w.reviewing, await w.as("bo"), d), [entry(d, there)]);
    },

  // canon:0khz0t — Duplicate detection and change comparison use the stable digest, not the raw hash
  // canon:m3nb22 — A count is a disclosure
  "a document repeats the earliest one that everybody who sees it may see": async (state, env) => {
    const w = await world(state, env);
    w.stamping.answers = true;
    const kept = await w.bring("ann", stateful("one", "The same words."), { limitedTo: [TIPS] });
    const open = await w.bring("ann", stateful("two", "The same words."));
    const inBoth = await w.bring("ann", stateful("three", "The same words."), { limitedTo: [TIPS, DUES] });
    const also = await w.bring("ann", stateful("four", "The same words."), { limitedTo: [TIPS] });
    const later = await w.bring("bo", stateful("five", "The same words."));
    await w.settle();
    const told = async (who: Who) =>
      heldDocuments(w.reviewing, await w.as(who), [kept, open, inBoth, also, later]).map(
        (one) => one && [one.repeats, one.repeatedBy],
      );
    // The first is limited, so what is open, or open to more, never tells of it.
    assert.deepEqual(await told("ann"), [
      [null, 1],
      [null, 2],
      [open, 0],
      [kept, 0],
      [open, 0],
    ]);
    // Cy sees neither of those limited to the tips.
    assert.deepEqual(await told("cy"), [null, [null, 2], [open, 0], null, [open, 0]]);
    assert.deepEqual(await told("dee"), [null, [null, 1], null, null, [open, 0]]);
    const pages = await paged((after) => w.done("ann", repeatsOf, { document: open, after, limit: 1 }));
    assert.deepEqual(pages, [[later], [inBoth]]);
    assert.equal(await w.refused("dee", repeatsOf, { document: kept, after: null, limit: 1 }), "document_unknown");

    // A repeat is no second item, and no longer waits for a member.
    assert.deepEqual(await listed(w, "ann"), [kept, open]);
    assert.equal(stillWaiting(w.reviewing, [kept, open, inBoth, also, later]), 2);
    // Judged as they stand: once the earlier is limited, what is open tells of it no more.
    const { inOne, hold } = w;
    value(await inOne("ann", (tx, ctx) => limitDocuments(hold, tx, ctx, [open], [TIPS], "It is theirs.")));
    assert.equal((await w.done("bo", heldDocument, { document: later })).repeats, null);
  },

  // canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
  "a copy that differs only in its machinery from the one just before it is not newer": async (state, env) => {
    const w = await world(state, env);
    w.stamping.answers = true;
    const newer = newerDocuments(w.reviewing);
    const [a, a2, b, a3] = [
      await w.fetched("ann", AGENDA, stateful("one", "The lease was approved.")),
      await w.fetched("ann", AGENDA, stateful("two", "The lease was approved.")),
      await w.fetched("ann", AGENDA, stateful("three", "The lease was refused.")),
      await w.fetched("ann", AGENDA, stateful("four", "The lease was approved.")),
    ];
    await w.settle();
    assert.deepEqual([newer(a), newer(a2), newer(b), newer(a3)], [[a3, b], [a3, b], [a3], []]);
  },

  // canon:bav9kq — Material held for a stated reason stays held with the reason, never silently parked and never deleted
  // canon:46dfe4 — A capture for one member's question set aside by another is never silent
  // canon:c6h4j6 — From the list a member acts on several captures together, and nothing is ticked in advance
  "documents are set aside and restored together or not at all, and the question keeps each act": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.question();
    const [one, two] = [
      await w.bring("ann", "one", { purpose: { question, project: null } }),
      await w.bring("ann", "two", { purpose: { question, project: null } }),
    ];
    const hidden = await w.bring("ann", "three", { limitedTo: [DUES], purpose: { question, project: null } });
    const both = { documents: [one, two], reason: "Not the lease." };
    assert.equal(await w.refused("dee", setAsideDocuments, both), "capability_missing");
    assert.equal(await w.refused("bo", setAsideDocuments, { ...both, reason: " " }), "words_malformed");
    assert.equal(await w.refused("bo", setAsideDocuments, { ...both, documents: [one, one] }), "arguments_malformed");
    const unseen = await w.ask("bo", setAsideDocuments, { ...both, documents: [one, hidden] });
    assert.deepEqual(unseen, { ok: false, code: "document_unknown", items: [hidden] });
    assert.equal(await w.refused("bo", restoreDocuments, both), "not_aside");

    await w.done("bo", setAsideDocuments, both);
    await w.done("ann", setAsideDocuments, { documents: [hidden], reason: "Later." });
    const again = await w.ask("ann", setAsideDocuments, { documents: [one], reason: "Again." });
    assert.deepEqual(again, { ok: false, code: "aside_already", items: [one] });
    const held = await w.done("ann", heldDocument, { document: one });
    assert.deepEqual([held.setAside?.by, held.setAside?.reason, held.state], ["bo", "Not the lease.", "collected"]);
    assert.deepEqual([await listed(w, "bo"), await listed(w, "bo", { which: "set_aside" })], [[], [one, two]]);
    assert.equal(stillWaiting(w.reviewing, [one, two]), 0);

    // Any member restores what another set aside, and both acts stay.
    w.wait(1000);
    await w.done("ann", restoreDocuments, { documents: [one], reason: "It names the lease." });
    assert.deepEqual([await listed(w, "bo"), await listed(w, "bo", { which: "set_aside" })], [[one], [two]]);
    const [course] = await w.done("cy", documentStanding, { documents: [one] });
    assert.deepEqual(
      course?.map((entry) => [entry.did, entry.by]),
      [
        ["captured", "ann"],
        ["set_aside", "bo"],
        ["restored", "ann"],
      ],
    );
    const bo = await w.as("bo");
    const acts = await paged(async (after) => value(asideActsOf(w.reviewing, bo, question, after, 2)));
    assert.deepEqual(
      acts.map((items) => items.map((act) => [act.document, act.act, act.by, act.reason])),
      [
        [
          [one, "set_aside", "bo", "Not the lease."],
          [two, "set_aside", "bo", "Not the lease."],
        ],
        [[one, "restored", "ann", "It names the lease."]],
      ],
    );
    assert.equal(codeOf(asideActsOf(w.reviewing, bo, one as Id<string>, null, 2)), "purpose_unknown");
  },

  // canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
  // canon:ceh9dm — A question the viewer may not see is withheld whole from the list
  "what is still held is listed for a member, a project or a question, and says nothing of the rest": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.question([DUES]);
    const a = await w.bring("ann", "a", { purpose: { question, project: DUES } });
    const b = await w.bring("bo", "b", { purpose: { question: null, project: TIPS } });
    const hidden = await w.bring("ann", "c", { limitedTo: [DUES] });
    const d = await w.bring("ann", "d", { weighing: { classification: "fact", criticality: "crucial" } });
    w.contested.documents.add(b);
    assert.deepEqual(
      [await listed(w, "bo"), await listed(w, "ann")],
      [
        [a, b, d],
        [a, b, hidden, d],
      ],
    );
    // A page never ends because of what it passes over, nor promises more where only that follows.
    const last = await w.bring("ann", "e", { limitedTo: [DUES] });
    const pages = await paged((after) => w.done("bo", heldCaptures, { ...all, after, limit: 1 }));
    assert.deepEqual(
      pages.map((items) => items.map((one) => [one.held.document, one.by, one.notInABatch, one.askedFor])),
      [
        [[a, "ann", [], []]],
        [[b, "bo", ["contested"], [{ question: null, project: TIPS, asker: "bo" }]]],
        [[d, "ann", ["crucial"], []]],
      ],
    );
    assert.deepEqual(await listed(w, "ann", { of: { member: "ann" } }), [a, hidden, d, last]);
    assert.deepEqual(await listed(w, "ann", { of: { question } }), [a]);
    assert.deepEqual(await listed(w, "bo", { of: { project: TIPS } }), [b]);
    for (const of of [{ question }, { project: DUES }, { question: a }])
      assert.equal(await w.refused("bo", heldCaptures, { ...all, of }), "purpose_unknown");
    assert.equal(
      await w.refused("bo", heldCaptures, { ...all, of: { member: "bo", project: TIPS } as never }),
      "arguments_malformed",
    );
    w.contested.told = false;
    const [first] = (await w.done("assistant", heldCaptures, all)).items;
    assert.deepEqual(first?.notInABatch, ["contested_unread"]);
  },

  // canon:s4na5x — A file inside a captured archive is part of that archive, not derived from it
  "files cut from an archive stand under it for as long as it is listed itself": async (state, env) => {
    const w = await world(state, env);
    const inner = zip({ "deep.txt": "deep" });
    const archive = await w.bring("ann", zip({ "one.txt": "one", "two.txt": "two", "inner.zip": inner }), {
      name: "all.zip",
    });
    await w.settle();
    const list = async (over = {}) => (await w.done("bo", heldCaptures, { ...all, ...over })).items;
    const [only, ...rest] = await list();
    assert.deepEqual([only?.held.document, only?.filesHeld, rest], [archive, 4, []]);
    assert.deepEqual((await list({ of: { member: "ann" } })).length, 1);
    const at = await w.done("bo", heldAt, { at: { capture: sha256(bytesOf("one")) }, after: null, limit: 9 });
    const one = at.items[0]?.document ?? assert.fail("a file of the archive is held");
    assert.equal(at.items.length, 1, "the archive holds the bytes, and is no document of them");
    await w.done("ann", setAsideDocuments, { documents: [one], reason: "Not needed." });
    assert.equal((await list())[0]?.filesHeld, 3);
    // The archive is not among those set aside, so the file is listed by itself.
    assert.deepEqual(
      (await list({ which: "set_aside" })).map((held) => held.held.document),
      [one],
    );
    await w.done("ann", setAsideDocuments, { documents: [archive], reason: "Not needed." });
    assert.deepEqual([(await list()).length, (await list({ which: "set_aside" })).length], [2, 1]);
  },
});
