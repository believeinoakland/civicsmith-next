// A team's copy put back into an empty store, with new files of its own: every file is given to whoever judges files
// again, what is made of a document is made again and reads the same, and no number is given twice.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import * as kernelStore from "@civicsmith/kernel-store";
import { askHold, type ExpungeGround, putFile, readFile } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, holding, putBack, rebuilt, type Taken, takeCopy } from "@civicsmith/workers-test/copies";
import {
  type CaptureFeedPosition,
  captureRebuild,
  companionOf,
  cutPaidAddress,
  digestsOf,
  documentsGone,
  expungeDocument,
  factsChanged,
  filesArrived,
  gradeOf,
  linksOf,
  linkVerdicts,
  partsOf,
  reviewForRelease,
} from "../../contract.ts";
import { zip } from "./archives.ts";
import {
  type CallerName,
  type CasesEnv,
  html,
  id,
  type Options,
  PAGE,
  refusedWith,
  rowsOf,
  SECOND,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const BY = "@civicsmith/slice-restore";
const SITE = "https://records.example.gov";
const HTML = { "content-type": "text/html; charset=windows-1252" };
const MIB = 1024 * 1024;
/** What a page built in the browser sends before its code runs. */
const SHELL = `<!doctype html><html><head></head><body><div id="root"></div><script>${"window.app=1;".repeat(300)}</script></body></html>`;

const brought = async (w: World, body: string | Uint8Array, given = {}, who: CallerName = "ann"): Promise<string> =>
  value(await w.bring(who, body, given)).document;

const heldFiles = (copy: Taken) => copy.rows["corpus/intake-capture/held_file"] ?? [];

/** How a case's copy is put back: the files said to be lost; whether it was taken before last numbers were kept; and
 *  how the rebuild is done, to its end where it is not said. */
type Moving = {
  readonly lost?: readonly string[];
  readonly unnumbered?: true;
  readonly rebuild?: (rebuild: ReturnType<typeof captureRebuild>) => unknown;
};

/** Puts a copy of all a case holds back into an emptied store, as a new team's copy, with the captured files the copy
 *  names but for those said to be lost, and does capture's rebuild. */
async function moved(
  old: World,
  env: CasesEnv,
  options: Options = {},
  { lost = [], unnumbered, rebuild = rebuilt }: Moving = {},
): Promise<{ readonly w: World; readonly copy: Taken }> {
  const { state } = old;
  const taken = takeCopy(kernelStore, state, old.store, BY);
  const copy: Taken = unnumbered
    ? { ...taken, rows: { ...taken.rows, "corpus/intake-capture/last_number": [] } }
    : taken;
  const files = await Promise.all(
    [...new Map(heldFiles(copy).map(({ capture, bytes }) => [String(capture), Number(bytes)]))].map(
      async ([capture, bytes]) => {
        const read = await readFile(old.files, capture as never, { offset: 0, length: Math.max(1, bytes) });
        return { capture, bytes: read.ok ? read.value.bytes : null };
      },
    ),
  );
  await state.storage.deleteAll();
  const w = await world(state, env, { ...options, startedAt: old.clock.now(), newFiles: true });
  putBack(kernelStore, w.store, BY, copy);
  for (const { capture, bytes } of files)
    if (bytes !== null && !lost.includes(capture)) value(await putFile(w.files, capture as never, bytes));
  rebuild(captureRebuild(w.capturing));
  await arm(w.start.scheduler);
  return { w, copy };
}

/** All that is read of a document that is made of it, but for when that was made. */
async function readOf(w: World, document: string) {
  const ctx = await w.as("ann");
  const looked = await companionOf(w.capturing, ctx, id(document));
  const { items } = await w.done("ann", partsOf, { document, after: null, limit: 200 });
  const links = await w.ask("ann", linksOf, { document, after: null, limit: 200 });
  const verdicts = links.ok
    ? await Promise.all(links.value.items.map(({ index }) => w.done("ann", linkVerdicts, { document, index })))
    : null;
  return {
    held: await w.heldBy("ann", document),
    parts: items,
    looked: looked.ok ? { ...looked.value, made: null } : looked.code,
    links: links.ok
      ? links.value.items.map(({ furniture, ...link }) => ({ ...link, furniture: furniture.furniture }))
      : links.code,
    verdicts,
    digests: digestsOf(w.capturing, ctx, id(document)),
    grade: gradeOf(w.capturing, ctx, id(document)),
  };
}

/** What was asked of the source itself, in this copy. */
const asksOf = (w: World) => w.net.asked().filter((address) => address.startsWith(SITE));

const given = (w: World, after: CaptureFeedPosition | null = null) => filesArrived(w.capturing, after, 1000);

/** A page with a stylesheet that names an image, an image of its own, one that is gone, one of another host, a link to
 *  a part it holds, and links to another page and to none held. */
function site(w: World): void {
  w.net.on(PAGE, {
    headers: HTML,
    body: html(
      '<link rel="stylesheet" href="/s.css"><img src="/seal.png"><img src="/gone.png"><img src="https://ads.example.net/a.gif"><a href="/agenda">agenda</a><a href="/none">none</a><a href="/seal.png">seal</a><a href="javascript:void(0)">menu</a>',
    ),
  });
  w.net.on(`${SITE}/s.css`, { headers: { "content-type": "text/css" }, body: "body{background:url(bg.png)}" });
  w.net.on(`${SITE}/bg.png`, { headers: { "content-type": "image/png" }, body: "a background" });
  w.net.on(`${SITE}/seal.png`, { headers: { "content-type": "image/png" }, body: "a seal" });
  w.net.on(`${SITE}/gone.png`, { status: 404 });
  w.net.on(`${SITE}/agenda`, { headers: HTML, body: html("<p>the agenda</p>") });
  w.team.shown.set(`${SITE}/app`, {
    html: html('<img src="/seal.png"><p>It ran.</p>'),
    parts: [{ url: `${SITE}/data.json` }],
  });
  w.net.on(`${SITE}/data.json`, { body: "{}" });
  w.net.on(`${SITE}/app`, { headers: HTML, body: SHELL });
}

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
  // canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
  "every file is given again, and pages, parts, links and digests read as they did once the documents are in use":
    async (state, env) => {
      const old = await world(state, env);
      site(old);
      const page = (await old.captured("ann", PAGE)).document;
      await old.captured("bo", `${SITE}/app`);
      await old.captured("ann", `${SITE}/agenda`);
      await brought(old, html('<img src="/x.png"><a href="/y">y</a>'), { name: "page.html", mediaType: "text/html" });
      await brought(old, "a letter", { limitedTo: [TIPS] });
      await brought(old, zip({ name: "list.txt", body: "the list" }), { name: "z.zip" });
      await old.settle();
      const documents = rowsOf(old, "__document").map(({ document }) => String(document));
      assert.equal(documents.length, 7, "the archive's file is a document of its own");
      const before = await Promise.all(documents.map((document) => readOf(old, document)));
      const parts = before[0]?.parts.map(({ address, held, why }) => [
        address.replace(/^.*\//, ""),
        held !== null,
        why,
      ]);
      assert.deepEqual(parts, [
        ["s.css", true, null],
        ["bg.png", true, null],
        ["seal.png", true, null],
        ["gone.png", false, "source_refused"],
        ["a.gif", false, "third_party"],
      ]);

      const { w, copy } = await moved(old, env, { unscanned: true });
      const again = given(w).files;
      assert.deepEqual(
        again.map(({ document, capture, is, sound }) => [document, capture, is, sound].join(" ")).sort(),
        heldFiles(copy)
          .map(({ document, capture, holds }) => [document, capture, holds, true].join(" "))
          .sort(),
      );
      const now = holding(state);
      rebuilt(captureRebuild(w.capturing));
      const twice = holding(state);
      assert.deepEqual(
        Object.keys(now).filter((name) => now[name]?.join("\n") !== twice[name]?.join("\n")),
        [],
        "done again, it comes to the same",
      );
      await w.settle();
      refusedWith(await companionOf(w.capturing, await w.as("ann"), id(page)), "document_not_in_use");
      assert.deepEqual(rowsOf(w, "companion"), [], "nothing is made of what is out of use");

      for (const { capture } of heldFiles(copy)) w.here.clear.add(String(capture));
      await w.judge(...documents);
      assert.deepEqual(await Promise.all(documents.map((document) => readOf(w, document))), before);
      assert.deepEqual(
        differing(state, copy).filter((name) => /capture\/(part|verdict|digest|held_file|arrival)$/.test(name)),
        [],
      );
      assert.deepEqual(asksOf(w), [], "no source was asked for anything");
    },

  // canon:57kkxv — An upload is one capture under the digest of the whole file
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file not read back when the copy was taken is read back before it is given, and one that did not come is not sound":
    async (state, env) => {
      const old = await world(state, env);
      const bytes = [1, 2].map((fill) => new Uint8Array(9 * MIB).fill(fill));
      const documents: string[] = [];
      for (const one of bytes) documents.push(await brought(old, one));
      assert.deepEqual(given(old).files, [], "neither is whole yet");
      const { w } = await moved(old, env);
      assert.deepEqual(given(w).files, []);
      value(await putFile(w.files, sha256(bytes[0] as Uint8Array), bytes[0] as Uint8Array));
      await w.settle();
      assert.deepEqual(Object.fromEntries(given(w).files.map(({ document, sound }) => [document, sound])), {
        [documents[0] ?? ""]: true,
        [documents[1] ?? ""]: false,
      });
    },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  // canon:mqs8ht — A failed supporting file is recorded as failed
  "a page whose stylesheet is lost is made without it, and tried once": async (state, env) => {
    const old = await world(state, env);
    site(old);
    const page = (await old.captured("ann", PAGE)).document;
    await old.settle();
    const before = await readOf(old, page);
    const { w } = await moved(old, env, {}, { lost: [sha256("body{background:url(bg.png)}")] });
    await w.settle();
    const { parts, links, digests, looked } = await readOf(w, page);
    assert.deepEqual([parts, links, digests], [before.parts, before.links, before.digests]);
    assert.equal(typeof looked, "object", "the page as it looked is made");
    assert.deepEqual(
      rowsOf(w, "__document").map(({ derive_due }) => derive_due),
      [null],
      "nothing is tried again",
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
  "more documents than one call takes are each given once, though the rebuild was stopped halfway and begun again":
    async (state, env) => {
      const old = await world(state, env);
      const documents: string[] = [];
      for (let i = 0; i < 101; i += 1) documents.push(await brought(old, `paper ${i}`));
      await old.settle();
      const each = (w: World) => given(w).files.map(({ document }) => String(document));
      const { w } = await moved(
        old,
        env,
        { unscanned: true },
        {
          rebuild: (rebuild) => assert.notEqual(rebuild.rebuild(null), null, "one call does not take them all"),
        },
      );
      assert.deepEqual(each(w), documents.slice(0, 100));
      assert.equal(rebuilt(captureRebuild(w.capturing)), 2);
      assert.deepEqual(each(w), documents);
    },

  // canon:mqs8ht — A failed supporting file is recorded as failed
  // canon:61jach — A rendered capture's completeness is stated apart from its grade
  "a page whose parts were still coming is asked for no more, and says which it lacks": async (state, env) => {
    const old = await world(state, env);
    const image = (name: string) => `${SITE}/${name}.png`;
    old.net.on(PAGE, { headers: HTML, body: html('<img src="/one.png"><img src="/two.png">') });
    old.net.on(image("one"), () => {
      old.clock.advance(20 * SECOND);
      return { headers: { "content-type": "image/png" }, body: "one" };
    });
    old.net.on(image("two"), { headers: { "content-type": "image/png" }, body: "two" });
    const outcome = await old.captured("ann", PAGE);
    assert.ok((outcome.page?.outstanding ?? 0) > 0);
    const { w } = await moved(old, env, { unscanned: true });
    const lacks = async (): Promise<void> => {
      const { page } = await w.heldBy("ann", outcome.document);
      assert.deepEqual([page?.partsHeld, page?.outstanding], [1, 0]);
      assert.deepEqual(page?.partsNotHeld, [{ why: "fetch_failed", count: 1 }]);
      const { cautions } = await w.done("ann", reviewForRelease, { document: outcome.document });
      assert.ok(cautions.includes("page_incomplete"));
    };
    await lacks();
    await w.settle();
    await lacks();
    w.here.unscanned = false;
    await w.judge(outcome.document);
    await lacks();
    const { items } = await w.done("ann", partsOf, { document: outcome.document, after: null, limit: 9 });
    assert.deepEqual(
      items.map(({ why }) => why),
      [null, "fetch_failed"],
    );
    assert.deepEqual(asksOf(w), []);
    assert.ok((await companionOf(w.capturing, await w.as("ann"), id(outcome.document))).ok);
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "who holds bytes that may not be held is still told, and no copy tells of a confidence or of which document went":
    async (state, env) => {
      const old = await world(state, env);
      const expunge = async (w: World, who: CallerName, document: string, ground: ExpungeGround) =>
        value(await w.ask(who, expungeDocument, { document, ground, reason: "found out" }));
      const limited = await brought(old, "the list", { limitedTo: [TIPS] });
      const kept = await brought(old, "the list", { limitedTo: [TIPS] }, "bo");
      const open = await brought(old, "the list", {}, "bo");
      const archive = await brought(old, zip({ name: "list.txt", body: "the list" }), { name: "z.zip" }, "bo");
      await old.settle();
      await expunge(old, "ann", limited, { ground: "confidential" });
      await expunge(old, "bo", open, { ground: "unlawful_to_hold" });
      const told = async (w: World) =>
        (await w.items("bo")).map(({ subject, detail, raised }) => [raised.at, subject.id, detail.code]);
      const before = await told(old);
      assert.equal(before.length, 4);

      const { w, copy } = await moved(old, env);
      const travels = JSON.stringify([
        copy.rows["corpus/intake-capture/still_held"],
        copy.rows["corpus/intake-capture/still_holder"],
        copy.rows["corpus/kernel-provenance/removals_told"],
      ]);
      for (const gone of [limited, open, "confidential"]) assert.ok(!travels.includes(gone), gone);
      await w.settle();
      const unlawful = before.filter(([, , code]) => code === "unlawful_to_hold");
      assert.equal(unlawful.length, 2);
      assert.deepEqual(await told(w), unlawful);
      assert.deepEqual(
        documentsGone(w.capturing, null, 5).gone.map(({ document, remains }) => [document, remains]),
        [
          [limited, null],
          [open, null],
        ],
      );
      for (const document of [archive, kept]) await expunge(w, "bo", document, { ground: "unlawful_to_hold" });
      w.clock.advance(25 * 3600 * SECOND);
      await w.settle();
      assert.deepEqual(await told(w), []);
      for (const table of ["still_held", "still_holder"])
        assert.deepEqual(rowsOf(w, table), [], "nothing is kept once nothing holds the bytes");
    },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a holder removed in confidence or purged later is named by no copy as one that held the bytes": async (
    state,
    env,
  ) => {
    const old = await world(state, env);
    const open = await brought(old, "the list");
    const archive = (more: string, limits = {}): Promise<string> =>
      brought(old, zip({ name: "list.txt", body: "the list" }, { name: "b.txt", body: more }), {
        name: "z.zip",
        ...limits,
      });
    const [secret, purged, left] = [
      await archive("one", { limitedTo: [TIPS] }),
      await archive("two"),
      await archive("three"),
    ];
    await old.settle();
    const expunge = async (document: string, ground: ExpungeGround) =>
      value(await old.ask("ann", expungeDocument, { document, ground, reason: "found out" }));
    await expunge(open, { ground: "unlawful_to_hold" });
    assert.equal(rowsOf(old, "still_holder").length, 3);
    await expunge(secret, { ground: "confidential" });
    value(await old.purge({ form: "bundle", bundle: id(purged) }));
    const copy = takeCopy(kernelStore, state, old.store, BY);
    assert.deepEqual(
      (copy.rows["corpus/intake-capture/still_holder"] ?? []).map(({ document }) => document),
      [left],
    );
    const told = JSON.stringify([
      copy.rows["corpus/intake-capture/still_held"],
      copy.rows["corpus/kernel-provenance/removals_told"],
    ]);
    for (const document of [secret, purged]) assert.ok(!told.includes(document));
    const marked = (copy.markers.corpus ?? []) as readonly { readonly table: string }[];
    assert.ok(marked.some(({ table }) => table === "document"));
    assert.ok(!marked.some(({ table }) => /^(still_|removals)/.test(table)), "nor does a marker");
  },

  // canon:g38qjw — The change feed is emitted from the first version
  "a place kept in a feed is read as it was, though the newest rows were purged before the copy was taken": async (
    state,
    env,
  ) => {
    const old = await world(state, env);
    await brought(old, "kept");
    const purged = await brought(old, "purged");
    // A second sighting is what the feed of facts tells of.
    for (const body of ["kept", "purged"]) value(await old.bring("bo", body));
    await old.settle();
    const places = { files: given(old).next, facts: factsChanged(old.capturing, null, 100).next };
    const last = Math.max(...rowsOf(old, "__document").map(({ seq }) => Number(seq)));
    value(await old.purge({ form: "bundle", bundle: id(purged) }));
    const { w } = await moved(old, env);
    assert.ok(given(w, places.files).files.length > 0, "every file was given again past the place kept");
    const later = await brought(w, "later");
    await w.bring("bo", "later");
    await w.settle();
    assert.deepEqual(
      factsChanged(w.capturing, places.facts, 100).changed.map(({ document }) => String(document)),
      [later],
      "a change after it is told of",
    );
    const seq = rowsOf(w, "__document").find(({ document }) => document === later)?.seq;
    assert.ok(Number(seq) > last, "the purged document's number is not given again");
  },

  // canon:g38qjw — The change feed is emitted from the first version
  "a copy that carries no last numbers goes on after the greatest its rows hold": async (state, env) => {
    const old = await world(state, env);
    for (const body of ["one", "two"]) await brought(old, body);
    value(await old.bring("bo", "two"));
    await old.settle();
    const greatest = (w: World, table: string, number: string) =>
      Math.max(...rowsOf(w, table).map((row) => Number(row[number])));
    const numbered = [
      ["__document", "seq"],
      ["arrival", "arrival"],
    ] as const;
    const last = numbered.map(([table, number]) => greatest(old, table, number));
    const { w } = await moved(old, env, {}, { unnumbered: true });
    await brought(w, "later");
    value(await w.bring("bo", "later"));
    assert.deepEqual(
      numbered.map(([table, number]) => greatest(w, table, number)),
      last.map((number, i) => number + 1 + i),
    );
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut back before a page's plan is made again stands whole nowhere": async (state, env) => {
    const address = `${SITE}/app?reader=ann-4411`;
    const old = await world(state, env);
    old.team.shown.set(address, { html: html('<img src="/seal.png"><p>It ran.</p>') });
    old.net.on(`${SITE}/seal.png`, { headers: { "content-type": "image/png" }, body: "a seal" });
    old.net.on(address, { headers: HTML, body: SHELL });
    const { document } = await old.captured("ann", address);
    await old.settle();
    const { w } = await moved(old, env, { unscanned: true });
    const ctx = await w.as("ann");
    const [arrival] = rowsOf(w, "arrival");
    value(
      await askHold(w.start.store, { form: "whole" }, (hold) =>
        w.inTx("ann", (tx) => cutPaidAddress(w.capturing, tx, hold, ctx, id(document), arrival?.at as never, null)),
      ),
    );
    w.here.unscanned = false;
    await w.judge(document);
    assert.ok((await companionOf(w.capturing, ctx, id(document))).ok);
    const { page } = await w.heldBy("ann", document);
    assert.equal(page?.partsHeld, 1);
    for (const name of ["arrival", "__document", "part", "page_plan", "link", "beside"])
      assert.ok(!JSON.stringify(rowsOf(w, name)).includes("ann-4411"), name);
  },
});
