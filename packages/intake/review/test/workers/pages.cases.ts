// What is made of a copy: its digests, and the page as it looked; how the making of each goes through its states; and a
// copy of the team's record put back.
import assert from "node:assert/strict";
import { captureRebuild } from "@civicsmith/intake-capture";
import { capturedFilesRebuild } from "@civicsmith/intake-captured-files";
import { gatheringRebuild, recordUncaptured, wholenessOf } from "@civicsmith/intake-gathering";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import * as kernelStore from "@civicsmith/kernel-store";
import { fileSize } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  type Companion,
  captureAccounts,
  classifyLink,
  companionOf,
  digestsOf,
  heldDocument,
  linksOf,
  linkVerdicts,
  reviewLocked,
  reviewRebuild,
} from "../../contract.ts";
import { bytesOf, codeOf, DUES, MINUTE, stateful, TIPS, value, type Who, type World, world } from "./world.ts";

const PAGE = "https://city.example.org/minutes/may";
const SEAL = "https://city.example.org/seal.png";
const LATE = "https://city.example.org/late.png";
const STYLE = "https://city.example.org/site.css";
const png = (words: string) => ({ type: "image/png", body: bytesOf(`\x89PNG\r\n\x1a\n${words}`) });
const styled = '<link rel="stylesheet" href="/site.css"><img src="/seal.png"><p>Words.</p>';

const shown = async (w: World, document: string, who: Who = "bo") =>
  companionOf(w.reviewing, await w.as(who), document as Id<string>);
const digested = async (w: World, document: string) => digestsOf(w.reviewing, await w.as("bo"), document as Id<string>);
const links = (w: World, document: string, who: Who = "bo") =>
  w.ask(who, linksOf, { document, after: null, limit: 200 });
const isKept = async (w: World, made: Companion) => (await fileSize(w.derived, made.digest)).ok;
async function site(state: DurableObjectState, env: Parameters<typeof world>[1]) {
  const w = await world(state, env);
  w.stamping.answers = true;
  w.pages.set(SEAL, png("seal"));
  w.pages.set(STYLE, { type: "text/css", body: bytesOf("body { color: black }") });
  return w;
}

export const Cases = casesObject({
  // canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
  // canon:08b9zg — No live link survives in a render companion, and no address is lost
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a page is shown as it looked, with what is out of use left out": async (state, env) => {
    const w = await site(state, env);
    const document = await w.fetched("ann", PAGE, `${styled}<script>alert(1)</script><a href="/plan">the plan</a>`);
    assert.equal(codeOf(await shown(w, document)), "not_derived_yet");
    await w.settle();
    const made = value(await shown(w, document));
    assert.equal(made.of, sha256(w.pages.get(PAGE)?.body ?? new Uint8Array()));
    assert.equal(made.digest, sha256(made.html));
    assert.equal(made.unavailable, 0);
    const seal = sha256(png("seal").body);
    assert.ok(made.html.includes(`<img src="about:capture#${seal}">`));
    assert.ok(!made.html.includes("alert"));
    assert.ok(!/href="https?:/.test(made.html.replaceAll("data-href", "")), "a link is live");
    assert.ok(made.html.includes('data-href="https://city.example.org/plan"'), "the address is lost");

    // One part of it is taken out of use, and comes back.
    w.heldFor.set(seal, "scan_threat");
    const without = value(await shown(w, document));
    assert.equal(without.unavailable, 1);
    assert.ok(!without.html.includes(seal));
    assert.equal(without.digest, sha256(without.html));
    w.heldFor.delete(seal);
    assert.deepEqual(value(await shown(w, document)), made);

    // The page itself.
    w.use(document, "scan_threat");
    assert.equal(codeOf(await shown(w, document)), "document_not_in_use");
    assert.equal(codeOf(await digested(w, document)), "document_not_in_use");
    assert.equal(codeOf(await links(w, document)), "document_not_in_use");
    assert.equal(codeOf(await w.ask("bo", linkVerdicts, { document, index: 0 })), "document_not_in_use");
    await w.settle();
    w.use(document, null);
    assert.deepEqual(value(await shown(w, document)), made, "nothing of it had to be made again");
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "what can't be shown so says why": async (state, env) => {
    const w = await site(state, env);
    const file = await w.fetched("ann", `${PAGE}.pdf`, "words");
    const limited = await w.bring("ann", "<!doctype html><p>In confidence.</p>", { limitedTo: [TIPS] });
    const many = "<!doctype html>".concat(...Array.from({ length: 30_000 }, (_, n) => `<a href="/${n}">${n}</a>`));
    const over = await w.bring("ann", many);
    w.pages.set(`${PAGE}/old`, { type: "text/html; charset=shift_jis", body: bytesOf("<!doctype html><p>old") });
    const unread = await w.fetchedAs("ann", `${PAGE}/old`);
    const cited = await w.done("ann", recordUncaptured, {
      source: { address: PAGE },
      why: "It asks for a payment.",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
    });
    await w.settle();
    const { document } = cited;
    const codes = async (of: string, who: Who = "bo") => [
      codeOf(await shown(w, of, who)),
      codeOf(await links(w, of, who)),
    ];
    assert.deepEqual(await codes(file), ["not_a_page", "not_a_page"]);
    assert.deepEqual(await codes(limited, "cy"), ["document_unknown", "document_unknown"]);
    assert.deepEqual(await codes(limited), [undefined, undefined]);
    assert.deepEqual(await codes(over), ["page_over_bound", "page_over_bound"]);
    assert.deepEqual(await codes(unread), ["page_unreadable", "page_unreadable"]);
    assert.deepEqual(await codes(document), ["nothing_captured", "nothing_captured"]);
    assert.equal(codeOf(await digested(w, document)), "nothing_captured");
    // It is compared all the same, byte for byte where nothing decodes it.
    const { identity, rendition, evidentiary } = value(await digested(w, unread));
    assert.deepEqual([rendition, evidentiary], [identity, identity]);
    assert.equal((await digested(w, over)).ok, true);
  },

  // canon:k3bxyg — Three digests are kept: identity, rendition and evidentiary
  // canon:fhj2ah — What was normalized is recorded by family, count and volume
  // canon:k9m1nc — Digests beyond identity are computed only when the stack was identified with certainty
  "two answers of one page differ in their bytes and not in how they look": async (state, env) => {
    const w = await site(state, env);
    const one = await w.fetched("ann", PAGE, stateful("one", "The lease was approved."));
    const two = await w.fetched("ann", PAGE, stateful("two", "The lease was approved."));
    const other = await w.fetched("ann", PAGE, stateful("three", "The lease was refused."));
    const file = await w.bring("ann", "words");
    await w.settle();
    const [a, b, c, d] = [
      value(await digested(w, one)),
      value(await digested(w, two)),
      value(await digested(w, other)),
      value(await digested(w, file)),
    ];
    assert.notEqual(a.identity, b.identity);
    assert.deepEqual([a.rendition, a.evidentiary, a.method], [b.rendition, b.evidentiary, b.method]);
    assert.notEqual(a.rendition, c.rendition);
    assert.notEqual(a.evidentiary, c.evidentiary);
    assert.ok(a.normalized.some((region) => region.count > 0 && region.bytes > 0));
    assert.deepEqual([d.identity, d.rendition, d.evidentiary, d.normalized], [d.identity, d.identity, d.identity, []]);
    assert.equal((await w.done("bo", heldDocument, { document: two })).repeats, one);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:amzw46 — A claim carries its time and expires by itself
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "making goes on through whatever stops it, and leaves no file that nothing names": async (state, env) => {
    const w = await site(state, env);
    const document = await w.fetched("ann", PAGE, styled);
    // The store fails, for longer than a run may be cut off: that alone never gives the page up.
    w.putting.stands = "fails";
    for (let i = 0; i < 5; i += 1) await w.pass(6 * MINUTE);
    assert.equal(codeOf(await shown(w, document)), "not_derived_yet");
    w.putting.stands = null;
    await w.pass(6 * MINUTE);
    const first = value(await shown(w, document));

    /** A page all of whose parts have come, and that nothing is made of yet. */
    const waiting = async (name: string, words: string): Promise<Id<string>> => {
      w.putting.stands = "fails";
      const page = await w.fetched("ann", `${PAGE}/${name}`, words);
      await w.settle();
      w.putting.stands = null;
      w.wait(6 * MINUTE);
      return page;
    };
    // One whose run was cut off waits as long as the claim of that run.
    w.pages.set(LATE, png("late"));
    const late = await waiting("late", `<img src="/late.png">${styled}`);
    await w.cutOff();
    await w.pass(10 * MINUTE);
    assert.equal(codeOf(await shown(w, late)), "not_derived_yet");
    await w.pass(11 * MINUTE);
    const second = value(await shown(w, late));
    assert.equal(second.unavailable, 0);

    // One that is cut off three times over can't be read. It is tried again once it is met again.
    const heavy = await waiting("heavy", `<p>heavy</p>${styled}`);
    // One that only waited between those cut off breaks their row.
    for (let i = 0; i < 2; i += 1) {
      await w.cutOff(false);
      w.wait(21 * MINUTE);
    }
    w.putting.stands = "fails";
    await w.settle();
    w.putting.stands = null;
    w.wait(6 * MINUTE);
    for (let i = 0; i < 3; i += 1) {
      await w.cutOff(false);
      w.wait(21 * MINUTE);
    }
    assert.equal(codeOf(await shown(w, heavy)), "not_derived_yet");
    await w.settle();
    assert.equal(codeOf(await shown(w, heavy)), "page_unreadable");
    assert.equal((await digested(w, heavy)).ok, true);
    assert.equal(await w.fetched("ann", `${PAGE}/heavy`, `<p>heavy</p>${styled}`), heavy);
    await w.settle();
    const third = value(await shown(w, heavy));

    // Cut off once its file was put, and removed before it was made: the file goes.
    const gone = await waiting("gone", `<p>gone</p>${styled}`);
    await w.cutOff();
    assert.equal((await w.filesDerived()).length, 4);
    await w.expunge(gone);
    await w.pass(21 * MINUTE);
    assert.deepEqual([...(await w.filesDerived())].sort(), [first, second, third].map((one) => one.digest).sort());
    await w.expunge(heavy);
    await w.settle();
    assert.equal(await isKept(w, third), false);
    assert.equal(codeOf(await shown(w, heavy)), "document_unknown");
    assert.deepEqual([await isKept(w, first), await isKept(w, second)], [true, true]);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back has every page made again as it was, with what was said of its links": async (state, env) => {
    const old = await site(state, env);
    const BY = "@civicsmith/slice-restore";
    const plan = await old.fetched("ann", "https://city.example.org/plan", "the plan");
    await old.settle();
    const document = await old.fetched("ann", PAGE, `<nav><a href="/">home</a></nav>${styled}<a href="/plan">plan</a>`);
    await old.settle();
    await old.done("ann", classifyLink, { document, index: 1, furniture: true, reason: "It is in the footer." });
    const key = await old.account("ann", document, "I saved it from the site.");
    const before = [
      value(await shown(old, document)),
      value(await links(old, document)),
      await old.done("bo", linkVerdicts, { document, index: 1 }),
      value(await digested(old, document)),
    ] as const;
    assert.equal(before[1].items[1]?.target, plan);
    assert.equal(before[1].items[1]?.verdict?.basis, "timestamp");
    const copy = takeCopy(kernelStore, state, old.store, BY);
    await state.storage.deleteAll();

    const w = await site(state, env);
    putBack(kernelStore, w.store, BY, copy);
    w.wait(60 * MINUTE);
    rebuilt(capturedFilesRebuild(w.keeping));
    rebuilt(captureRebuild(w.capturing));
    rebuilt(gatheringRebuild(w.gathering));
    rebuilt(reviewRebuild(w.reviewing));
    assert.equal(codeOf(await shown(w, document)), "not_derived_yet");
    await w.pass(6 * MINUTE);
    const [page, listed, verdicts, digests] = before;
    assert.deepEqual({ ...value(await shown(w, document)), made: page.made }, page);
    const again = value(await links(w, document)).items;
    assert.deepEqual(
      again.map((one) => ({ ...one, furniture: { ...one.furniture, at: "" } })),
      listed.items.map((one) => ({ ...one, furniture: { ...one.furniture, at: "" } })),
    );
    assert.deepEqual(await w.done("bo", linkVerdicts, { document, index: 1 }), verdicts);
    assert.deepEqual(value(await digested(w, document)), digests);
    // The words of the account are in no part that was opened, and that it was given came along.
    const accounts = await w.done("ann", captureAccounts, { document });
    assert.deepEqual(
      accounts.map(({ by, words, signature, key: own }) => [by, words, signature, own]),
      [["ann", null, null, key]],
    );
    assert.equal(wholenessOf(w.gathering, [document])[0]?.partsHeld, 2);
  },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "in a copy put back an account's words come back with a part, for whoever sees its document, but for what was removed":
    async (state, env) => {
      const old = await world(state, env);
      const [lease, dues, slip, list] = [
        await old.bring("ann", "a lease"),
        await old.bring("ann", "of dues", { limitedTo: [DUES] }),
        await old.bring("ann", "a slip"),
        await old.bring("ann", "a list"),
      ];
      await old.account("ann", lease, "The clerk copied it.");
      await old.account("ann", lease, "It was the second copy.");
      await old.account("ann", dues, "Cy lent it to me.");
      await old.account("ann", slip, "I found it.");
      await old.account("ann", list, "A friend wrote it.");
      const offered = reviewLocked(old.reviewing);
      const counted = offered.expungings();
      await old.purge(list);
      assert.ok(offered.expungings() > counted, "a purge of one document is counted");

      const words = (part: ReturnType<typeof offered.seen>) => part.map(({ row }) => row.words).sort();
      const ann = await old.as("ann");
      const part = offered.seen(ann);
      const open = ["I found it.", "It was the second copy.", "The clerk copied it."];
      assert.deepEqual(words(part), ["Cy lent it to me.", ...open]);
      assert.deepEqual(offered.seen({ ...ann, session: null, away: true }), part);
      assert.deepEqual(words(offered.seen(await old.as("bo"))), open);
      for (const [who, sees] of [["bo", true] as const, ["assistant", false] as const, ["scheduler", false] as const]) {
        const ctx = await old.as(who);
        assert.deepEqual([offered.seesAny?.(ctx), offered.seen(ctx).length > 0], [sees, sees], who);
      }
      const given = await old.done("cy", captureAccounts, { document: lease });
      const limited = await old.done("cy", captureAccounts, { document: dues });

      const copy = takeCopy(kernelStore, state, old.store, "@civicsmith/slice-export");
      await state.storage.deleteAll();
      const w = await world(state, env);
      putBack(kernelStore, w.store, "@civicsmith/slice-restore", copy);
      w.wait(60 * MINUTE);
      const told = async (who: Who, document: string) => value(await w.ask(who, captureAccounts, { document }));
      const closed = given.map((one) => ({ ...one, words: null, signature: null }));
      assert.deepEqual(await told("cy", lease), closed);
      const back = reviewLocked(w.reviewing);
      assert.equal(back.seesAny?.(await w.as("ann")), false);
      await w.expunge(slip);

      const [unread] = part.map((one) => ({ ...one, row: { ...one.row, since: "a later release" } }));
      assert.ok(unread);
      const opened = w.now();
      // An account of the same number that another gave, or at another time, isn't the one the words are of.
      const others = part.map((one) => ({ ...one, row: { ...one.row, at: opened, words: "Of another." } }));
      assert.equal(back.putBack([unread, ...others], opened), 1);
      assert.deepEqual(await told("cy", lease), closed);
      for (const _ of ["once", "again"]) {
        assert.equal(back.putBack(part, opened), 0);
        assert.deepEqual(await told("cy", lease), given);
        assert.deepEqual(await told("cy", dues), limited);
        assert.equal(codeOf(await w.ask("bo", captureAccounts, { document: dues })), "document_unknown");
        assert.deepEqual(
          words(back.seen(await w.as("ann"))),
          words(part).filter((one) => one !== "I found it."),
        );
      }
      const before = back.expungings();
      await w.expunge(lease);
      assert.ok(back.expungings() > before);
    },
});
