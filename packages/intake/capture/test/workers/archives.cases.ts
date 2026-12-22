// A captured archive: every file cut out as a document of its own, what is not filed and why, and archives in archives.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  archiveEntries,
  type EntryState,
  filesArrived,
  heldCaptures,
  limitedDocuments,
  openToTeam,
} from "../../contract.ts";
import { gzip, tar, zip } from "./archives.ts";
import { type CallerName, DAY, PAGE, refusedWith, TIPS, value, type World, world } from "./support.ts";

const entries = (w: World, who: CallerName, document: string, state: EntryState["entry"] | null = null) =>
  w.done(who, archiveEntries, { document, state, after: null, limit: 100 });
const stands = async (w: World, document: string) =>
  (await entries(w, "ann", document)).entries.items.map(({ name, state }) => [
    name,
    state.entry,
    "why" in state ? state.why : "what" in state ? state.what : "",
  ]);
const brought = async (w: World, bytes: Uint8Array, given = {}): Promise<string> =>
  value(await w.bring("ann", bytes, { name: "papers.zip", ...given })).document;
/** The document the archive's entry of a name is held as. */
async function within(w: World, archive: string, name: string): Promise<string> {
  const { entries: page } = await entries(w, "ann", archive);
  const found = page.items.find((entry) => entry.name === name)?.state;
  return found !== undefined && "document" in found && found.document !== null
    ? found.document
    : assert.fail(`${name} is not held`);
}

export const Cases = casesObject({
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
  "each file of an archive is held beside it at the archive's own letter, and is judged for itself": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, {
      headers: { "content-type": "application/zip" },
      body: zip({ name: "a.txt", body: "one" }, { name: "b.txt", body: "two" }),
    });
    const { document } = await w.captured("ann", PAGE);
    const before = await entries(w, "ann", document);
    assert.equal(before.waits?.why, "not_opened");
    await w.settle();
    const after = await entries(w, "ann", document);
    assert.equal(after.waits, null);
    assert.equal(after.counts.filed, 2);
    const one = await within(w, document, "a.txt");
    const held = await w.heldBy("bo", one);
    assert.equal(held.capture, sha256("one"));
    assert.equal(held.cutFrom, document);
    assert.deepEqual([held.grade.letter, held.grade.rests], ["B", "container"]);
    const [receipt] = await w.receipts("bo", sha256("one"));
    assert.equal(receipt?.route, "unpacked");
    const { files } = filesArrived(w.capturing, null, 9);
    assert.deepEqual(
      files.map(({ document: of, fetched }) => [of === document, fetched]),
      [
        [true, true],
        [false, true],
        [false, true],
      ],
    );
  },

  // canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
  "what is no file, or cannot be cut out for certain, is named and not filed": async (state, env) => {
    const w = await world(state, env);
    const document = await brought(
      w,
      zip(
        { name: "folder/" },
        { name: "../up.txt", body: "kept as stated" },
        { name: "broken.txt", body: "x", bad: true },
        { name: "secret.txt", body: "x", locked: true },
        { name: "shortcut", link: "../up.txt" },
        { name: "same.txt", body: "kept as stated" },
      ),
    );
    await w.settle();
    assert.deepEqual(await stands(w, document), [
      ["folder/", "no_file", "folder"],
      ["../up.txt", "filed", ""],
      ["broken.txt", "not_filed", "member-corrupt"],
      ["secret.txt", "not_filed", "member-encrypted"],
      ["shortcut", "no_file", "link"],
      ["same.txt", "already_held", ""],
    ]);
    const { entries: page } = await entries(w, "bo", document, "not_filed");
    assert.equal(page.items.length, 2);
    refusedWith(
      await w.ask("bo", archiveEntries, { document, state: null, after: "x", limit: 5 }),
      "position_malformed",
    );
  },

  // canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
  "a TAR, one compressed, and one compressed file are opened as a ZIP is": async (state, env) => {
    const w = await world(state, env);
    const plain = await brought(w, tar({ name: "a.txt", body: "one" }, { name: "to", link: "a.txt" }), {
      name: "a.tar",
    });
    const packed = await brought(w, await gzip(tar({ name: "b.txt", body: "two" })), { name: "b.tar.gz" });
    const single = await brought(w, await gzip(new TextEncoder().encode("three")), { name: "roll.csv.gz" });
    await w.settle();
    assert.deepEqual(await stands(w, plain), [
      ["a.txt", "filed", ""],
      ["to", "no_file", "link"],
    ]);
    assert.deepEqual(await stands(w, packed), [["b.txt", "filed", ""]]);
    assert.deepEqual(await stands(w, single), [["roll.csv", "filed", ""]]);
    assert.equal((await w.heldBy("ann", await within(w, single, "roll.csv"))).capture, sha256("three"));
  },

  "an archive refused whole says why, and is held all the same; a file that is none is no archive": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const whole = zip({ name: "a.txt", body: "one" });
    const torn = whole.slice();
    // The directory says the file is elsewhere than it is.
    torn.set([0xff, 0xff], whole.length - 22 - 46 - 5 + 42);
    const document = await brought(w, torn);
    await w.settle();
    const { refused, counts } = await entries(w, "ann", document);
    assert.equal(refused?.why, "archive-ambiguous");
    assert.equal(counts.filed, 0);
    const text = value(await w.bring("ann", "plain")).document;
    refusedWith(
      await w.ask("ann", archiveEntries, { document: text, state: null, after: null, limit: 5 }),
      "not_an_archive",
    );
    refusedWith(
      await w.ask("ann", archiveEntries, { document: "INFO-x", state: null, after: null, limit: 5 }),
      "document_unknown",
    );
  },

  "archives in archives are opened to the published depth and no deeper": async (state, env) => {
    const w = await world(state, env);
    let inner = zip({ name: "deep.txt", body: "deep" });
    for (const name of ["3.zip", "2.zip", "1.zip"]) inner = zip({ name, body: inner });
    const outer = await brought(w, inner);
    await w.settle();
    const one = await within(w, outer, "1.zip");
    const two = await within(w, one, "2.zip");
    const three = await within(w, two, "3.zip");
    const last = await entries(w, "ann", three);
    assert.deepEqual([last.refused?.why, last.counts.filed], ["container_too_deep", 0]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a limited archive's files are limited as it is, one held openly is only named, and all open with it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const open = value(await w.bring("bo", "public already")).document;
    const archive = await brought(
      w,
      zip({ name: "a.txt", body: "private" }, { name: "b.txt", body: "public already" }),
      {
        limitedTo: [TIPS],
      },
    );
    await w.settle();
    const inner = await within(w, archive, "a.txt");
    assert.deepEqual((await w.heldBy("bo", inner)).limitedTo, [TIPS]);
    assert.equal(await within(w, archive, "b.txt"), open);
    assert.equal((await w.receipts("operator", sha256("public already"))).length, 1);
    refusedWith(
      await w.ask("cy", archiveEntries, { document: archive, state: null, after: null, limit: 5 }),
      "document_unknown",
    );
    const { items } = await w.done("bo", limitedDocuments, { after: null, limit: 5 });
    assert.deepEqual(items.find(({ document }) => document === archive)?.tells.includes("files"), true);
    const [one] = await w.done("ann", openToTeam, { documents: [archive], reason: "it may be read" });
    const opened = one?.outcome.ok === true ? (one.outcome.value as { readonly opened: readonly string[] }).opened : [];
    assert.deepEqual(opened, [archive, inner]);
    assert.equal((await w.heldBy("cy", inner)).cutFrom, archive);
  },

  // canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
  "in the held list an archive stands for the files still held beside it": async (state, env) => {
    const w = await world(state, env);
    const archive = await brought(w, zip({ name: "a.txt", body: "one" }, { name: "b.txt", body: "two" }), {
      purpose: { question: null, project: TIPS },
    });
    await w.settle();
    const listed = async () =>
      (await w.done("bo", heldCaptures, { of: { project: TIPS }, which: "held", after: null, limit: 9 })).items;
    assert.deepEqual(
      (await listed()).map(({ held, filesHeld }) => [held.document, filesHeld]),
      [[archive, 2]],
    );
    await w.vouch("ann", archive);
    assert.deepEqual(
      (await listed()).map(({ held }) => held.cutFrom),
      [archive, archive],
    );
  },

  "an archive is taken up again where a run was stopped, and no file is filed twice": async (state, env) => {
    const w = await world(state, env);
    const files = Array.from({ length: 6 }, (_, i) => ({ name: `${i}.txt`, body: `file ${i}` }));
    const archive = await brought(w, zip(...files));
    // The clock moves so far at each reading of it that a run ends after one file.
    const { now } = w.clock;
    let steps = 0;
    Object.assign(w.clock, { now: () => (steps++ % 40 === 39 && w.clock.advance(21_000), now()) });
    for (let i = 0; i < 12; i += 1) await w.settle();
    Object.assign(w.clock, { now });
    w.clock.advance(DAY);
    await w.settle();
    assert.equal((await entries(w, "ann", archive)).counts.filed, 6);
    assert.equal(filesArrived(w.capturing, null, 50).files.length, 7);
  },
});
