// What crosses the sections: an archive that is opened, handed on, limited and removed while its files are being cut; a
// redacted copy whose original changes hands; links between pages as what they lead to is retired, cut and removed; and
// the making again of it all. Everything here is brought in and changed by the acts themselves.
import assert from "node:assert/strict";
import type { PlainAnswer } from "@civicsmith/fleet-browser";
import { sha256 } from "@civicsmith/kernel-grammar";
import { readBundle } from "@civicsmith/kernel-record";
import { askHold, fileKey, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, bytesOf, MINUTE, SCHEDULER, TIPS, value, type Who, type World } from "@civicsmith/world";
import {
  admitPulled,
  approveRedaction,
  archiveEntries,
  arrivalsUntold,
  beginUpload,
  CAPTURE_PACKAGE,
  captureAddress,
  captureRebuild,
  cutPaidAddress,
  expungeDocument,
  type FileStated,
  finishUpload,
  handOver,
  heldDocument,
  type InformationId,
  limitToProjects,
  linksOf,
  openToTeam,
  putUploadPart,
  redactDocument,
  redactionsOf,
  releaseDocuments,
  retireDocument,
  reviewForRelease,
  waitingFiles,
  whoMayOpen,
} from "../../contract.ts";
import { arrivalRows } from "../../src/sight.ts";
import { WAITING_PAGE } from "../../src/tables.ts";
import { workArchives } from "../../src/unpack.ts";
import { zip } from "./packed.ts";
import { capturingOf, outsideOf, stateOf, world } from "./world.ts";

const SITE = "https://records.example.gov";
const reason = "The source agreed.";
const weighing = { classification: "fact", criticality: "supporting" } as const;
const purpose = { question: null, project: null } as const;
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const digestOf = (text: string) => sha256(bytesOf(text));

/** Has a member bring a file they were given; the alarm is left where it stands. */
async function given(w: World, who: Who, bytes: Uint8Array, limitedTo: FileStated["limitedTo"] = null) {
  w.clock.advance(1);
  const { upload } = await w.done(who, beginUpload, {
    sha256: sha256(bytes),
    bytes: bytes.length,
    name: "from-the-clerk",
    mediaType: null,
    arrival: { came: "given", from: "a clerk at the counter", where: null },
    evidence: "document",
    letter: "B",
    weighing,
    purpose,
    limitedTo,
  });
  await w.done(who, putUploadPart, { upload, index: 0, bytes });
  return (await w.done(who, finishUpload, { upload })).document;
}
const held = (w: World, who: Who, document: string) => w.done(who, heldDocument, { document });
const hidden = async (w: World, who: Who, document: string) =>
  assert.equal(await w.refused(who, heldDocument, { document }), "document_unknown");
const expunge = (w: World, who: Who, document: string) =>
  w.done(who, expungeDocument, { document, ground: UNLAWFUL, reason: "It may not be held." });
const isStored = async (w: World, env: { FILES: R2Bucket }, digest: string): Promise<boolean> =>
  (await env.FILES.head(fileKey(w.filesName, "captured", digest as never))) !== null;

/** Has the system fetch a page for ann, whose parts are left to the alarm. */
async function capture(w: World, address: string, body: string, type = "text/html"): Promise<InformationId> {
  w.clock.advance(MINUTE);
  const answer = (): PlainAnswer => ({
    ok: true,
    status: 200,
    headers: [{ name: "content-type", value: type }],
    body: new Response(body).body,
    at: at(w.clock.now()),
  });
  outsideOf(w).sources.set(address, answer);
  const asked = { address, page: "as_served", weighing, purpose, archiveSave: "declined", signIn: null } as const;
  const outcome = await w.done("ann", captureAddress, asked);
  assert(outcome.outcome === "captured", JSON.stringify(outcome));
  return outcome.document;
}
const page = (title: string, body: string) =>
  `<!doctype html><html><head><title>${title}</title></head><body><main><p>${title}</p>${body}</main></body></html>`;
const link = (address: string) => `<a href="${address}">${address}</a>`;
const targets = async (w: World, document: string) =>
  (await w.done("bo", linksOf, { document, after: null, limit: 50 })).items.map((one) => one.target);
const edges = async (w: World, document: InformationId) =>
  value(readBundle(stateOf(w).given.record, await w.as(SCHEDULER), document)).edges.map((edge) => edge.target);

export const Cases = casesObject({
  "an archive handed on, opened, limited and removed while its files are cut leaves each as the act found it": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const open = await given(w, "dee", bytesOf("known to all"));
    const files = Array.from({ length: 140 }, (_, i) => ({
      name: `${i}.txt`,
      file: i === 3 || i === 100 ? "known to all" : `file ${i}`,
    }));
    const bytes = zip(...files);
    const archive = await given(w, "ann", bytes, [TIPS]);
    const run = async () => {
      w.clock.advance(MINUTE);
      await workArchives(state, await w.as(SCHEDULER), w.clock.now() + MINUTE);
    };
    const entries = async (is: "filed" | "already_held" | null) => {
      const asked = { document: archive, state: is, after: null, limit: 200 };
      const answer = await w.done("bo", archiveEntries, asked);
      return {
        counts: answer.counts,
        documents: answer.entries.items.flatMap(({ state: one }) =>
          one.entry === "filed" || one.entry === "already_held" ? (one.document ?? []) : [],
        ),
      };
    };
    // One turn lists it, and each after that cuts some of its files.
    await run();
    await run();
    const first = await entries("filed");
    assert(first.counts.waiting > 50 && first.documents.length > 20, JSON.stringify(first.counts));
    // What the team held openly is told of in the archive's own entries alone.
    assert.deepEqual((await entries("already_held")).documents, [open]);
    assert.equal(arrivalRows(state, open).length, 1);

    // What is cut after the archive was handed on is its new holder's too.
    const [handed] = await w.done("ann", handOver, { documents: [archive], to: actor("bo"), reason });
    assert(handed?.outcome.ok === true);
    assert.equal(handed.outcome.value.handed.length, first.documents.length + 1);
    await run();
    const second = await entries("filed");
    const late = second.documents.filter((one) => !first.documents.includes(one));
    assert(late.length > 20);
    for (const one of [late[0], late.at(-1)] as InformationId[]) {
      assert.deepEqual(value(whoMayOpen(capturingOf(w), await w.as("bo"), one)), { caller: true, ask: "bo" });
      await hidden(w, "cy", one);
    }

    // Opened with what is cut by then, and all that comes after it is open.
    const [opened] = await w.done("bo", openToTeam, { documents: [archive], reason });
    assert(opened?.outcome.ok === true);
    assert.equal(opened.outcome.value.opened.length, second.documents.length + 1);
    await run();
    const third = await entries("filed");
    const since = third.documents.filter((one) => !second.documents.includes(one));
    assert(since.length > 20 && third.counts.waiting > 0, JSON.stringify(third.counts));
    for (const one of [first.documents[0], since.at(-1)] as InformationId[])
      assert.equal((await held(w, "cy", one)).limitedTo, null);
    // Of an open archive the same bytes are a second sighting, which all may read.
    assert.equal(arrivalRows(state, open).length, 2);

    // Another member brought those bytes in as well, so that the archive can't be limited any more.
    const limit = { documents: [archive], projects: [TIPS], reason };
    const refused = await w.ask("bo", limitToProjects, limit);
    assert.partialDeepStrictEqual(refused, { code: "brought_by_another", items: [open] });

    // Removed as a file is being cut: nothing more is filed, and what was cut keeps its letter.
    const known = third.documents.length;
    const [gone] = await Promise.all([expunge(w, "ann", archive), run()]);
    await w.settle();
    assert(gone.cutFrom.length >= known);
    // They come in no order; and the one that the team held before has its own letter.
    const cut = gone.cutFrom.filter((one) => one !== open);
    for (const one of [cut[0], cut.at(-1)] as InformationId[])
      assert.partialDeepStrictEqual((await held(w, "cy", one)).grade, { letter: "B", rests: "container" });
    // That they were in it is known still, to who has to know every way they came.
    assert.deepEqual(arrivalsUntold(capturingOf(w), open), [archive]);
    assert.equal(await isStored(w, env, sha256(bytes)), false);
    assert.equal(await isStored(w, env, digestOf("file 139")), false);
  },

  "an open archive is limited while its files are cut, with those cut before and those after": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const files = Array.from({ length: 60 }, (_, i) => ({ name: `${i}.txt`, file: `file ${i}` }));
    const archive = await given(w, "ann", zip(...files));
    for (let turn = 0; turn < 2; turn += 1) await workArchives(state, await w.as(SCHEDULER), w.clock.now() + MINUTE);
    const { limited } = await w.done("ann", limitToProjects, { documents: [archive], projects: [TIPS], reason });
    assert(limited.length > 20 && limited.length < 60);
    await w.settle();
    const asked = { document: archive, state: "filed", after: null, limit: 100 } as const;
    const { entries } = await w.done("bo", archiveEntries, asked);
    assert.equal(entries.items.length, 60);
    for (const { state: one } of entries.items) {
      assert(one.entry === "filed" && one.document !== null);
      await hidden(w, "cy", one.document);
      assert.deepEqual((await held(w, "bo", one.document)).limitedTo, [TIPS]);
    }
    // They open together again, and none is left behind.
    const [opened] = await w.done("ann", openToTeam, { documents: [archive], reason });
    assert(opened?.outcome.ok === true && opened.outcome.value.opened.length === 61);
  },

  "a redacted copy goes by what its original is limited to, and who holds it, as it is approved": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const letter = await given(w, "ann", bytesOf("a letter with a home address"));
    const told = { leftOut: [], unsought: [], stillShown: [], unread: [] } as const;
    let made = 0;
    Object.assign(stateOf(w).given, {
      redactor: async () => {
        made += 1;
        return { ok: true, value: { bytes: bytesOf(`a letter, copy ${made}`), mediaType: "text/plain", ...told } };
      },
    });
    const place = { at: "page", page: 0 } as const;
    const removals = [{ place, class: "home_address", reason: "A home address" }] as const;
    const copyOf = async (who: Who) => {
      const copy = { made: "here", shownElsewhere: "refuse" } as const;
      return (await w.done(who, redactDocument, { document: letter, removals, copy })).redaction;
    };
    const approve = (who: Who, redaction: string, copyTo: "team" | "as_original") =>
      w.ask(who, approveRedaction, { redaction, copyTo, reason });
    const [one, two, three] = [await copyOf("cy"), await copyOf("bo"), await copyOf("bo")];
    const early = await approve("cy", one, "team");
    assert(early.ok && early.value.approved !== null);
    const open = early.value.approved.document;

    // The copy that was open goes with its original, whoever made it; those that wait are the original's.
    const { limited } = await w.done("ann", limitToProjects, { documents: [letter], projects: [TIPS], reason });
    assert.deepEqual(new Set(limited), new Set([letter, open]));
    await hidden(w, "cy", open);
    assert.partialDeepStrictEqual(await approve("cy", two, "as_original"), { code: "redaction_unknown" });
    assert.partialDeepStrictEqual(await approve("bo", two, "team"), { code: "not_the_receiver" });
    const kept = await approve("bo", two, "as_original");
    assert(kept.ok && kept.value.approved !== null);
    const copy = kept.value.approved.document;
    assert.deepEqual((await held(w, "ann", copy)).limitedTo, [TIPS]);
    assert.deepEqual(value(whoMayOpen(capturingOf(w), await w.as("bo"), copy)), { caller: false, ask: "ann" });

    // Handed on, every copy goes along, and who gave it opens none of it any more.
    const [handed] = await w.done("ann", handOver, { documents: [letter], to: actor("bo"), reason });
    assert(handed?.outcome.ok === true);
    assert.deepEqual(new Set(handed.outcome.value.handed), new Set([letter, open, copy]));
    assert.partialDeepStrictEqual(await approve("ann", three, "team"), { code: "not_the_receiver" });
    const last = await approve("bo", three, "team");
    assert(last.ok && last.value.approved !== null);
    assert.equal((await held(w, "cy", last.value.approved.document)).limitedTo, null);
    await hidden(w, "cy", letter);
    // The original goes, and the copies stay with the letter they had.
    await expunge(w, "ann", letter);
    await w.settle();
    assert.partialDeepStrictEqual((await held(w, "cy", last.value.approved.document)).grade, { letter: "B" });
    assert.equal(await w.refused("bo", redactionsOf, { document: letter }), "document_unknown");
  },

  "links follow what they lead to as that is retired, comes anew, is cut back and is removed; and are made again":
    async (storage, env) => {
      const w = world(storage, env);
      const state = stateOf(w);
      const [HOME, MINUTES, PAID, LATER] = ["/index", "/minutes", "/results?session=secret-word", "/later"].map(
        (path) => `${SITE}${path}`,
      ) as [string, string, string, string];
      const minutes = await capture(w, MINUTES, page("Minutes", ""));
      const paid = await capture(w, PAID, page("Results", `<img src="/a.png">${link("/minutes")}`));
      const home = await capture(w, HOME, page("Home", [MINUTES, PAID, LATER].map(link).join("")));
      await w.settle();
      assert.deepEqual(await targets(w, home), [minutes, paid, null]);
      assert.deepEqual(new Set(await edges(w, home)), new Set([minutes, paid]));

      // A page's link holds up no retiring, and names what is retired no more.
      const { seen } = await w.done("bo", reviewForRelease, { document: minutes });
      const release = { documents: [{ document: minutes, seen }], reason: "I read it.", alike: null };
      const [released] = await w.done("bo", releaseDocuments, release);
      assert(released?.outcome.ok === true, JSON.stringify(released));
      await w.done("bo", retireDocument, { document: minutes, reason: "It was withdrawn." });
      assert.deepEqual(await edges(w, home), [paid]);
      const anew = await capture(w, MINUTES, page("Minutes, corrected", ""));
      await w.settle();
      assert.deepEqual(new Set(await edges(w, home)), new Set([paid, anew]));

      // Cut back as the parts of a second one are still to come: they read as not held, and nothing leads there.
      const second = await capture(w, PAID, page("Results of May", `<img src="/b.png">${link("/minutes")}`));
      const cut = async (document: InformationId) => {
        const ctx = await w.as("ann");
        const arrived = arrivalRows(state, document)[0]?.at ?? assert.fail("no arrival");
        return askHold(state.given.store, { form: "whole" }, (hold) =>
          state.transact(ctx, (tx) => cutPaidAddress(capturingOf(w), tx, hold, ctx, document, arrived, null)),
        );
      };
      assert.equal((await held(w, "bo", second)).page?.outstanding, 1);
      assert.deepEqual(value(await cut(second)), { address: `${SITE}/results`, wholeElsewhere: false });
      const whole = async () => (await held(w, "bo", second)).page;
      const lacks = [{ why: "address_cut_back", count: 1 }];
      assert.partialDeepStrictEqual(await whole(), { outstanding: 0, partsNotHeld: lacks });
      await w.settle();
      assert.partialDeepStrictEqual(await whole(), { outstanding: 0, partsNotHeld: lacks });
      for (const one of [paid, second])
        assert.partialDeepStrictEqual(await held(w, "bo", one), { address: `${SITE}/results`, addressCut: true });
      assert.deepEqual(await targets(w, home), [anew, null, null]);

      // A document that a page has an edge to is removed; the page is still written again for the next.
      await expunge(w, "ann", anew);
      await w.settle();
      assert.deepEqual(await targets(w, home), [minutes, null, null]);
      const later = await capture(w, LATER, page("Later", ""));
      await w.settle();
      assert.deepEqual(await targets(w, home), [minutes, null, later]);
      assert((await edges(w, home)).includes(later));
      assert(!(await edges(w, home)).includes(minutes));

      // Made again as in a copy put back, it stands as it stood.
      const before = [await held(w, "bo", home), await held(w, "bo", second), await targets(w, home)];
      const { rebuild } = captureRebuild(capturingOf(w));
      for (let position = rebuild(null); position !== null; ) position = rebuild(position);
      assert.partialDeepStrictEqual(await whole(), { outstanding: 0, partsNotHeld: lacks });
      await w.settle();
      assert.deepEqual([await held(w, "bo", home), await held(w, "bo", second), await targets(w, home)], before);
      // The query stands in the home page's own markup, which no cut touches, and in what is made of that alone.
      const kept = w.keeps(CAPTURE_PACKAGE, "secret-word").map(String);
      assert(
        kept.every((one) => /link|plan|verdict/.test(one)),
        JSON.stringify(kept),
      );
    },

  "bytes removed from a document stand while an archive holds them, whose holder is told, and go with it": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const text = "a list of names";
    const single = await given(w, "dee", bytesOf(text));
    const archive = await given(w, "ann", zip({ name: "a.txt", file: text }, { name: "b.txt", file: "else" }), [TIPS]);
    await w.settle();
    const items = async (who: Who) =>
      (await w.items(who, CAPTURE_PACKAGE))
        .filter((one) => one.kind.name === "removed_bytes_held")
        .map((one) => [one.subject.id, one.addressed]);
    // Who removes it is told of the archive only where they may see that.
    assert.deepEqual((await expunge(w, "dee", single)).stillHeld, []);
    await w.settle();
    assert.deepEqual(await items("ann"), [[archive, [{ to: "member", member: "ann" }]]]);
    assert.deepEqual(await items("cy"), []);
    await expunge(w, "bo", archive);
    await w.settle();
    assert.deepEqual(await items("ann"), []);
    assert.equal(await isStored(w, env, digestOf(text)), false);
    assert.deepEqual(w.keeps(CAPTURE_PACKAGE, digestOf(text)), []);
  },

  "a page of very many parts that waited in the inbox says from the start how many it lacks": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const pictures = Array.from({ length: 4000 }, (_, i) => `<img src="pictures/of/the/council/${i}.png">`);
    const bytes = bytesOf(page("Gallery", pictures.join("")));
    const capture = sha256(bytes);
    value(await waitingFiles(capturingOf(w)).put(capture, bytes));
    assert(state.rows(sql`SELECT idx FROM ${WAITING_PAGE}`).length > 1);
    const ctx = await w.as("ann");
    const pulled = value(
      state.transact(ctx, (tx) =>
        admitPulled(capturingOf(w), tx, ctx, {
          capture,
          bytes: bytes.length,
          name: "gallery.html",
          mediaType: "text/html",
          receipt: "K-1",
          note: null,
          evidence: "document",
          letter: "B",
          weighing,
          purpose,
          limitedTo: null,
        }),
      ),
    );
    assert(pulled.outcome === "captured" && pulled.page !== null, JSON.stringify(pulled));
    const lacks = pulled.page.partsNotHeld.reduce((sum, one) => sum + one.count, 0);
    assert.deepEqual([lacks, pulled.page.outstanding], [4000, 0]);
    const review = await w.done("bo", reviewForRelease, { document: pulled.document });
    assert(review.cautions.includes("page_incomplete"));
  },
});
