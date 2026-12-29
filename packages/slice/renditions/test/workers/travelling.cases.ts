// Marks on photos, and how each document would travel in a published case: covered, cleaned, whole, or not at all.
import assert from "node:assert/strict";
import { decodePng, picturePixels } from "@civicsmith/found-images";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import { recordUncaptured } from "@civicsmith/intake-gathering";
import { sha256 } from "@civicsmith/kernel-grammar";
import { pixelsDigest, startPixelsDigest } from "@civicsmith/slice-case-facts";
import { cite, markCitable, recordObservation, typePart } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Carried,
  carriageLapsed,
  carry,
  howItTravels,
  type MarkedArea,
  markPhoto,
  type PhotoShown,
  photoMarks,
  pictureOf,
  readCopy,
  withdrawMark,
} from "../../contract.ts";
import { authored, gif, latin, photo, turnedPhoto } from "./images.ts";
import { container } from "./made.ts";
import { at, bytesOf, DAY, FACT, HOUR, id, MINUTE, NOTHING, sha256Of, value, type World, world } from "./support.ts";

const face = (box: MarkedArea["box"], more: Partial<MarkedArea> = {}): MarkedArea => ({
  box,
  shows: "person",
  reason: null,
  ...more,
});
const mark = (w: World, who: "ann" | "bo", document: string, areas: readonly MarkedArea[]): Promise<PhotoShown> =>
  w.done(who, markPhoto, { document, areas, lists: false, publicAt: null });
const travels = (w: World, document: string, who: "ann" | "cy" = "ann"): Promise<Carried> =>
  w.done(who, howItTravels, { document });
const all = { offset: 0, length: 1_000_000 };
async function copyBytes(w: World, document: string, copy: string): Promise<Uint8Array> {
  return value(await readCopy(w.renditions, await w.as("ann"), id(document), copy as never, all)).bytes;
}
const madeOf = ({ copy }: PhotoShown) => {
  if (copy.is !== "made") assert.fail(`the copy is ${JSON.stringify(copy)}`);
  return copy.copy;
};
const stated = (document: string, copy: string | null, container: string | null = null) =>
  ({ document: id(document), copy, container }) as Parameters<typeof carriageLapsed>[1][number];

export const Cases = casesObject({
  // canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:fdjans — A published rendering that is an image is verified by its pixels
  "a photo's copy covers the areas of every mark that stands, carries no camera details, and follows the marks": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const taken = await photo(40, 20);
    const document = await w.read(taken);
    const before = await w.done("ann", photoMarks, { document });
    assert.deepEqual([before.checked, before.marks, before.copy], ["unchecked", [], { is: "unmarked" }]);
    assert.deepEqual(await travels(w, document), { as: "unchecked", is: "photo" });
    await mark(w, "ann", document, [face([0, 0, 10, 20])]);
    const both = await mark(w, "bo", document, [
      face([30, 0, 99, 20], { shows: "staff", reason: "an undercover job" }),
    ]);
    assert.deepEqual([both.checked, both.marks.map(({ mine }) => mine)], ["marked", [false, true]]);
    const copy = madeOf(both);
    assert.deepEqual([copy.width, copy.height, copy.covered, copy.format], [40, 20, true, "png"]);
    const file = await copyBytes(w, document, copy.digest);
    assert.equal(sha256(file), copy.digest);
    assert.ok(latin(taken).includes("Ada") && !latin(file).includes("Ada"));
    const read = await decodePng(file);
    if (!read.ok) throw new Error(read.code);
    assert.deepEqual(
      [0, 9, 10, 29, 30, 39].map((x) => read.samples[(5 * read.width + x) * read.comps]),
      [0, 0, 110, 129, 0, 0],
    );
    const upright = await picturePixels(file, 0, { maxEdge: 4000 });
    if (!upright.ok) throw new Error(upright.code);
    const rgb = Uint8Array.from({ length: 40 * 20 * 3 }, (_, n) => read.samples[Math.floor(n / 3) * read.comps] ?? 0);
    assert.equal(copy.pixels, pixelsDigest(40, 20, rgb));
    assert.deepEqual(await travels(w, document), { as: "photo_copy", copy });
    const last = both.marks[1]?.mark ?? "";
    const withdrawn = await w.done("ann", withdrawMark, { mark: last, reason: "That is not staff" });
    assert.notEqual(madeOf(withdrawn).digest, copy.digest);
    assert.deepEqual(
      withdrawn.marks.map((one) => one.withdrawn?.by ?? null),
      [null, "ann"],
    );
    const old = await readCopy(w.renditions, await w.as("ann"), id(document), copy.digest, all);
    assert.equal(!old.ok && old.code, "copy_unknown");
    assert.equal(await w.refused("bo", withdrawMark, { mark: last, reason: "again" }), "mark_withdrawn");
    const first = both.marks[0]?.mark ?? "";
    const none = await w.done("bo", withdrawMark, { mark: first, reason: "Nobody there" });
    assert.deepEqual([none.checked, none.copy], ["unchecked", { is: "unmarked" }]);
    const clear = await mark(w, "ann", document, []);
    assert.deepEqual([clear.checked, madeOf(clear).covered], ["nothing_to_obscure", false]);
    assert.ok(!latin(await copyBytes(w, document, madeOf(clear).digest)).includes("Ada"));
  },
  // canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
  // canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
  "a mark is refused by name, and a photo no cover is made of keeps its mark and says why": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(await photo(40, 20));
    const refused = (areas: readonly object[], of: string = document) =>
      w.refused("ann", markPhoto, { document: of, areas, lists: false, publicAt: null } as never);
    assert.equal(await refused([face([0, 0, 0, 5])]), "area_malformed");
    assert.equal(await refused([face([0, 0, 1.5, 5])]), "area_malformed");
    assert.equal(await refused([face([40, 0, 50, 5])]), "area_malformed");
    assert.equal(await refused([face([0, 0, 5, 5], { shows: "dog" as never })]), "area_malformed");
    assert.equal(await refused(Array.from({ length: 101 }, () => face([0, 0, 5, 5]))), "area_malformed");
    assert.equal(await refused([face([0, 0, 5, 5], { shows: "staff" })]), "staff_reason_missing");
    assert.equal(await refused([face([0, 0, 5, 5], { reason: "x".repeat(2_001) })]), "words_malformed");
    assert.equal(await refused([], await w.read("No photo.")), "not_a_photo");
    assert.equal(await refused([], "INFO-none"), "document_unknown");
    assert.equal(await w.refused("ann", photoMarks, { document: await w.read("Nor this.") }), "not_a_photo");
    assert.equal(await w.refused("run", photoMarks, { document }), "class_refused");
    assert.equal((await w.done("ann", photoMarks, { document })).marks.length, 0);
    const waiting = await w.bring("ann", await photo(8, 8), { mediaType: "image/png" });
    assert.equal(await refused([], waiting), "document_not_in_use");
    const held = await w.done("ann", photoMarks, { document: waiting });
    assert.deepEqual(held.copy, { is: "held", heldFrom: "awaiting_scan" });
    // One that came with no word of what it is may be a photo, and is not said to be none.
    const untold = await w.bring("ann", await photo(9, 9));
    assert.equal(await refused([], untold), "document_not_in_use");
    const unknown = await w.done("ann", photoMarks, { document: untold });
    assert.deepEqual([unknown.checked, unknown.copy], ["unchecked", { is: "held", heldFrom: "awaiting_scan" }]);
    w.raw.down = true;
    assert.equal(await refused([]), "files_unavailable");
    w.raw.down = false;
    assert.equal((await w.done("ann", photoMarks, { document })).marks.length, 0);
    const odd = await w.read(gif());
    const kept = await mark(w, "ann", odd, [face([0, 0, 1, 1])]);
    assert.deepEqual([kept.checked, kept.copy], ["marked", { is: "cannot", why: "not-a-coverable-format" }]);
    assert.deepEqual(await travels(w, odd), { as: "cannot", is: "photo", why: "not-a-coverable-format" });
    const one = kept.marks[0]?.mark ?? "";
    assert.equal(await w.refused("ann", withdrawMark, { mark: one, reason: " " }), "words_malformed");
    assert.equal(await w.refused("ann", withdrawMark, { mark: "mark-none", reason: "x" }), "mark_unknown");
  },
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "what a member supplied is cleaned as it comes into use, and what this copy fetched travels as it came": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = authored("The lease ends in May", "Ada Marsh");
    const document = await w.read(bytes);
    const carried = await travels(w, document);
    if (carried.as !== "cleaned_copy") throw new Error(JSON.stringify(carried));
    assert.deepEqual([carried.format, carried.same], ["docx", false]);
    const file = await copyBytes(w, document, carried.copy);
    assert.equal(file.length, carried.bytes);
    assert.ok(latin(bytes).includes("Ada Marsh") && !latin(file).includes("Ada Marsh"));
    const plain = await w.read("Nothing hidden here.\n");
    const same = await travels(w, plain);
    assert.deepEqual(same, {
      as: "cleaned_copy",
      copy: sha256("Nothing hidden here.\n"),
      bytes: 21,
      format: "text",
      same: true,
    });
    assert.equal(latin(await copyBytes(w, plain, sha256("Nothing hidden here.\n"))), "Nothing hidden here.\n");
    const locked = await w.read(container({ "a.bin": "one", "b.bin": "two" }), { name: "two.zip" });
    assert.deepEqual(await travels(w, locked), { as: "cannot", is: "member_document", why: "archive" });
    const fetched = await w.fetched("ann", "lease.docx", bytes, "application/octet-stream");
    // The same document, seen again at its public source.
    assert.equal(fetched, document);
    assert.deepEqual(await travels(w, fetched), { as: "whole", is: "document", container: null });
    const ctx = await w.as("ann");
    const none = await readCopy(w.renditions, ctx, id(fetched), sha256(bytes), all);
    assert.equal(!none.ok && none.code, "copy_unknown");
    const range = await readCopy(w.renditions, ctx, id(plain), sha256("Nothing hidden here.\n"), {
      offset: -1,
      length: 2,
    });
    assert.equal(!range.ok && range.code, "range_malformed");
    const photoed = await w.fetched("ann", "chart.png", await photo(9, 9), "image/png");
    assert.equal((await travels(w, photoed)).as, "photo_copy");
    const waiting = await w.bring("ann", "Not scanned.");
    assert.deepEqual(await travels(w, waiting), { as: "held", heldFrom: "awaiting_scan", passes: true });
    const seen = await w.done("ann", recordObservation, {
      words: "I saw it",
      observedAt: "2026-12-20",
      where: null,
      basis: "I was there",
      relays: null,
      project: null,
      draft: null,
    });
    assert.deepEqual(await travels(w, seen.observation), { as: "whole", is: "observation" });
    assert.deepEqual(await carry(w.renditions, ctx, [id("INFO-none"), id(fetched)], () => []), [
      null,
      { as: "whole", is: "document", container: null },
    ]);
    await assert.rejects(
      carry(
        w.renditions,
        ctx,
        Array.from({ length: 201 }, () => id(plain)),
        () => [],
      ),
    );
  },
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a copy that cannot be put now waits, is made by the consumer later, and files no copy names are removed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(await photo(12, 12));
    w.files.down = true;
    const marked = await mark(w, "ann", document, [face([0, 0, 4, 4])]);
    assert.deepEqual([marked.checked, marked.copy], ["marked", { is: "waiting" }]);
    assert.deepEqual(await travels(w, document), { as: "waiting", is: "photo" });
    const lapsed = () => carriageLapsed(w.renditions, [stated(document, null)], at(w.clock.now()));
    assert.deepEqual(lapsed(), [document]);
    w.files.down = false;
    await w.pass(3 * MINUTE);
    const { digest } = madeOf(await w.done("ann", photoMarks, { document }));
    assert.equal(w.files.derived().length, 1);
    await w.done("bo", withdrawMark, { mark: marked.marks[0]?.mark ?? "", reason: "Nobody there" });
    await mark(w, "bo", document, []);
    assert.equal(w.files.derived().length, 2);
    await w.pass(DAY);
    const left = w.files.derived();
    assert.equal(left.length, 1);
    assert.ok(!left[0]?.includes(digest));
  },
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "two members marking a photo at once end with one copy that covers what both marked": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(await photo(40, 20));
    await Promise.all([
      mark(w, "ann", document, [face([0, 0, 10, 20])]),
      mark(w, "bo", document, [face([30, 0, 40, 20])]),
    ]);
    await w.settle();
    const shown = await w.done("ann", photoMarks, { document });
    assert.equal(shown.marks.length, 2);
    const read = await decodePng(await copyBytes(w, document, madeOf(shown).digest));
    if (!read.ok) throw new Error(read.code);
    assert.deepEqual(
      [5, 20, 35].map((x) => read.samples[x * read.comps]),
      [0, 120, 0],
    );
  },
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a run stopped after a third try keeps no member waiting past its claim, though its next try is a day off": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(await photo(12, 12));
    w.files.down = true;
    await mark(w, "ann", document, [face([0, 0, 4, 4])]);
    await w.pass(3 * MINUTE);
    // The third try begins and never ends, as where its program is stopped.
    w.files.down = false;
    const met = w.files.stick();
    w.clock.advance(HOUR);
    void w.fire();
    await met;
    w.files.unstick();
    assert.deepEqual((await w.done("ann", photoMarks, { document })).copy, { is: "waiting" });
    w.clock.advance(16 * MINUTE);
    assert.equal(madeOf(await mark(w, "bo", document, [face([6, 6, 9, 9])])).covered, true);
  },
  // canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
  // canon:fdjans — A published rendering that is an image is verified by its pixels
  "a phone's photo, larger than can be held and stored on its side, is covered where it was marked": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [width, height] = [4288, 5712];
    const document = await w.read(turnedPhoto(width, height));
    const box = [4000, 160, 4080, 400] as const;
    const copy = madeOf(await mark(w, "ann", document, [face(box)]));
    assert.deepEqual([copy.width, copy.height, copy.format, copy.covered], [width, height, "jpeg", true]);
    let digest = startPixelsDigest(width, height);
    const row = (isMarked: boolean) =>
      Uint8Array.from({ length: width * 3 }, (_, at) => {
        const x = Math.floor(at / 3);
        return isMarked && x >= box[0] && x < box[2] ? 0 : 128;
      });
    const [clear, marked] = [row(false), row(true)];
    for (let y = 0; y < height; y += 1) digest = digest.update(y >= box[1] && y < box[3] ? marked : clear);
    assert.equal(copy.pixels, digest.digest());
  },
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "what a prepared case states lapses once a mark is made or withdrawn, though the copy is again the same": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(await photo(12, 12));
    const first = await mark(w, "ann", document, [face([0, 0, 4, 4])]);
    const { digest } = madeOf(first);
    w.clock.advance(MINUTE);
    const since = at(w.clock.now());
    const plain = await w.read("Nothing hidden.\n");
    const fetched = await w.fetched("ann", "page", "As it came.\n");
    const states = [
      stated(document, digest),
      stated(plain, sha256("Nothing hidden.\n")),
      stated(fetched, null),
      stated("INFO-none", null),
    ];
    assert.deepEqual(carriageLapsed(w.renditions, states, since), ["INFO-none"]);
    assert.deepEqual(
      carriageLapsed(w.renditions, [stated(plain, null), stated(fetched, sha256("As it came.\n"))], since),
      [plain, fetched],
    );
    w.clock.advance(MINUTE);
    const again = await mark(w, "bo", document, [face([6, 6, 9, 9])]);
    const back = await w.done("bo", withdrawMark, { mark: again.marks[1]?.mark ?? "", reason: "no" });
    assert.equal(madeOf(back).digest, digest);
    assert.deepEqual(carriageLapsed(w.renditions, [stated(document, digest)], since), [document]);
    assert.deepEqual(carriageLapsed(w.renditions, [stated(document, digest)], at(w.clock.now() + 1)), []);
    await w.hold(sha256Of(new TextEncoder().encode("As it came.\n")));
    assert.deepEqual(carriageLapsed(w.renditions, [stated(fetched, null)], since), [fetched]);
  },
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "the archive a file was cut from travels with it only where this copy fetched it and no file of it is a picture":
    async (state, env) => {
      const w = await world(state, env);
      const inside = async (archive: string): Promise<readonly string[]> => w.entries(archive);
      const clean = container({ "a.txt": "The first file.", "b.txt": "The second file." });
      const fetched = await w.fetched("ann", "two.zip", clean, "application/zip");
      const [first = ""] = await inside(fetched);
      const since = at(w.clock.now());
      const held = stated(first, null, sha256(clean));
      assert.deepEqual(carriageLapsed(w.renditions, [held], since), [first]);
      assert.deepEqual(await travels(w, first), {
        as: "whole",
        is: "document",
        container: { travels: true, capture: sha256(clean) },
      });
      assert.deepEqual(carriageLapsed(w.renditions, [held], since), []);
      const mixed = container({ "c.txt": "The third file.", "d.png": await photo(6, 6) });
      const [third = ""] = await inside(await w.fetched("ann", "mixed.zip", mixed, "application/zip"));
      assert.deepEqual(await travels(w, third), {
        as: "whole",
        is: "document",
        container: { travels: false, why: "holds_a_picture", passes: false },
      });
      const [given = ""] = await inside(
        await w.read(container({ "e.txt": "Given by hand.", "f.txt": "So was this." })),
      );
      assert.equal((await travels(w, given)).as, "cleaned_copy");
      await w.hold(sha256Of(new TextEncoder().encode("The second file.")));
      assert.deepEqual(await travels(w, first), {
        as: "whole",
        is: "document",
        container: { travels: false, why: "held", passes: false },
      });
      assert.deepEqual(carriageLapsed(w.renditions, [held], since), [first]);
    },
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
  "an archive that holds a picture in an archive in it never travels, though that one was out of use when it was asked":
    async (state, env) => {
      const w = await world(state, env);
      const inner = container({ "shot.png": await photo(6, 6), "n.txt": "Inner words." });
      const outer = container({ "a.txt": "The first file.", "inner.zip": inner });
      const since = at(w.clock.now());
      w.verdicts.set(sha256(inner), ["Wait-Signature"]);
      const [first = "", nested = ""] = await w.entries(await w.fetched("ann", "outer.zip", outer, "application/zip"));
      const containerNow = async () => {
        const carried = await travels(w, first);
        return carried.as === "whole" && carried.is === "document" ? carried.container : assert.fail(carried.as);
      };
      assert.deepEqual(await containerNow(), { travels: false, why: "held", passes: false });
      const [hold] = (await w.done("ann", standingHolds, { after: null, limit: 5 })).items;
      const released = { hold: hold?.hold ?? "", reason: "a false alarm" };
      for (const who of ["ann", "bo"] as const) await w.done(who, releaseHold, released as never);
      await w.settle();
      assert.deepEqual((await travels(w, nested)).as, "whole");
      assert.deepEqual(await containerNow(), { travels: false, why: "holds_a_picture", passes: false });
      assert.deepEqual(carriageLapsed(w.renditions, [stated(first, null, sha256(outer))], since), [first]);
      const clean = container({ "b.txt": "The second file.", "more.zip": container({ "c.txt": "The third." }) });
      const [second = ""] = await w.entries(await w.fetched("ann", "clean.zip", clean, "application/zip"));
      assert.deepEqual(await travels(w, second), {
        as: "whole",
        is: "document",
        container: { travels: true, capture: sha256(clean) },
      });
    },
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what keeps an archive back is told with whether it passes by itself, and what stays before what passes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [table] = w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_renditions%_copy'")
      .toArray();
    /** How the archive of these files stands to its first, once something of its last is not known yet. */
    const kept = async (
      files: Parameters<typeof container>[0],
      unknown: "its bytes" | "its lost bytes" | "that it is in use" | null,
    ) => {
      const name = `${Object.keys(files).join("-")}.zip`;
      const [first = "", ...others] = await w.entries(
        await w.fetched("ann", name, container(files), "application/zip"),
      );
      const last = others.at(-1) ?? "";
      if (unknown === "its bytes" || unknown === "its lost bytes")
        w.state.storage.sql.exec(`UPDATE "${table?.name}" SET is_a = NULL WHERE document = ?`, last);
      if (unknown === "that it is in use")
        w.state.storage.sql.exec(`DELETE FROM "${table?.name}" WHERE document = ?`, last);
      if (unknown === "its lost bytes") {
        const digest = sha256Of(bytesOf(String(Object.values(files).at(-1))));
        const { objects } = await env.FILES.list();
        await env.FILES.delete(objects.map(({ key }) => key).filter((key) => key.includes(digest)));
      }
      w.raw.down = unknown === "its bytes";
      const carried = await travels(w, first);
      w.raw.down = false;
      return carried.as === "whole" && carried.is === "document" ? carried.container : assert.fail(carried.as);
    };
    const rar = new Uint8Array([...bytesOf("Rar!"), 0x1a, 0x07, 0x01, 0x00, 1, 2, 3]);
    const png = await photo(6, 6);
    const why = (code: string, passes: boolean) => ({ travels: false, why: code, passes });
    assert.deepEqual(await kept({ "a.txt": "One.", "b.txt": "Two." }, "its bytes"), why("contents_unknown", true));
    assert.deepEqual(
      await kept({ "m.txt": "Ten.", "n.txt": "Eleven." }, "its lost bytes"),
      why("contents_unknown", false),
    );
    assert.deepEqual(await kept({ "c.txt": "Three.", "d.txt": "Four." }, "that it is in use"), why("held", true));
    assert.deepEqual(await kept({ "e.txt": "Five.", "f.rar": rar }, null), why("contents_unknown", false));
    assert.deepEqual(
      await kept({ "g.txt": "Six.", "h.rar": rar, "i.txt": "Seven." }, "its bytes"),
      why("contents_unknown", false),
    );
    assert.deepEqual(
      await kept({ "j.txt": "Eight.", "k.png": png, "l.txt": "Nine." }, "that it is in use"),
      why("holds_a_picture", false),
    );
  },
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file cut from a fetched archive is cleaned once the archive, by which alone it was fetched, is expunged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const nested = container({ "a.txt": "The first file.", "in.zip": container({ "b.txt": "The second file." }) });
    const archive = await w.fetched("ann", "two.zip", nested, "application/zip");
    const [first = "", inner = ""] = await w.entries(archive);
    const [second = ""] = await w.entries(inner);
    for (const one of [first, second]) assert.equal((await travels(w, one)).as, "whole");
    await w.expunge(archive);
    await w.pass(HOUR);
    for (const one of [first, second]) assert.equal((await travels(w, one)).as, "cleaned_copy");
  },
  "a source cited and never captured has no way to travel, no picture and nothing to cite or to type from": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { document } = await w.done("ann", recordUncaptured, {
      source: { words: "The clerk's ledger of 1911" },
      why: "It is chained to its desk",
      weighing: FACT,
      purpose: NOTHING,
    });
    const place = { kind: "document", ref: "document" };
    assert.equal(await w.refused("ann", howItTravels, { document }), "nothing_captured");
    assert.equal(await w.refused("ann", markCitable, { document, place, quote: null }), "nothing_captured");
    assert.equal(await w.refused("ann", typePart, { document, place, typed: "x" }), "nothing_captured");
    const ctx = await w.as("ann");
    for (const answer of [
      await cite(w.contents, ctx, document, null),
      await pictureOf(w.renditions, ctx, document, place),
    ])
      assert.equal(!answer.ok && answer.code, "nothing_captured");
    assert.deepEqual(await carry(w.renditions, ctx, [document], () => []), [null]);
  },
  "a copy and a picture are said to be out of reach while the files are": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(await photo(40, 20));
    const { digest } = madeOf(await mark(w, "ann", document, []));
    const ctx = await w.as("ann");
    Object.assign(w.raw, { down: true });
    const copy = await readCopy(w.renditions, ctx, id(document), digest, all);
    assert.equal(!copy.ok && copy.code, "files_unavailable");
    const shown = await pictureOf(w.renditions, ctx, id(document), { kind: "document", ref: "document" });
    assert.equal(!shown.ok && shown.code, "files_unavailable");
  },
});
