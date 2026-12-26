import assert from "node:assert/strict";
import { documentFacts } from "@civicsmith/intake-capture";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import * as storeContract from "@civicsmith/kernel-store";
import { type ExpungeGround, parsePackageName } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack } from "@civicsmith/workers-test/copies";
import {
  type DocumentForgetter,
  documentsGone,
  expungeDocument,
  expungedUnderHold,
  type PublishedPlace,
  registerDocumentForgetter,
  registerPublishedReader,
} from "../../contract.ts";
import { zip } from "./archive.ts";
import { bytesOf, codeOf, DAY, DUES, TIPS, value, type Who, type World, world } from "./world.ts";

const CONFIDENTIAL = { ground: "confidential" } as const;
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const ORDER = { ground: "court_order", order: "No. 24-117, 3 December" } as const;
const NOTES = value(parsePackageName("@civicsmith/notes-stand-in"));
const TEXTS = value(parsePackageName("@civicsmith/texts-stand-in"));

const remove = (w: World, who: Who, document: string, ground: ExpungeGround = UNLAWFUL) =>
  w.done(who, expungeDocument, { document, ground, reason: "It may not be held." });
const isHeld = (w: World, document: Id<string>) => documentFacts(w.capturing, [document])[0] !== null;
const gone = (w: World, document: Id<string>) =>
  documentsGone(w.withholding, null, 200).gone.find((one) => one.document === document) ?? assert.fail("not removed");

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "every package named is called once, in order, while the document still answers; until each is there none goes":
    async (state, env) => {
      const w = await world(state, env, { forgetters: [NOTES, TEXTS] });
      const document = await w.bring("ann", "a list of names");
      const calls: string[] = [];
      let isBroken = false;
      const forgets =
        (who: string): DocumentForgetter =>
        (_tx, named, ground, by, hold) => {
          assert.ok(isHeld(w, named));
          calls.push([who, named, ground.ground, by, hold.stands].join(" "));
          if (isBroken) throw new Error("it can't");
        };
      const register = (owner: typeof NOTES, who: string) =>
        registerDocumentForgetter(w.withholding, owner, forgets(who));
      value(register(TEXTS, "texts"));
      await assert.rejects(remove(w, "ann", document));
      assert.ok(isHeld(w, document));

      value(register(NOTES, "notes"));
      assert.equal(codeOf(register(NOTES, "notes")), "document_forgetter_registered");
      const other = value(parsePackageName("@civicsmith/other-stand-in"));
      assert.equal(codeOf(register(other, "other")), "document_forgetter_unexpected");
      isBroken = true;
      await assert.rejects(remove(w, "ann", document));
      assert.ok(isHeld(w, document));
      assert.deepEqual(documentsGone(w.withholding, null, 9), { gone: [], next: null });

      isBroken = false;
      calls.length = 0;
      await remove(w, "bo", document);
      assert.deepEqual(calls, [
        `notes ${document} unlawful_to_hold bo false`,
        `texts ${document} unlawful_to_hold bo false`,
      ]);
      assert.equal(isHeld(w, document), false);
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "who may not see it, may not contribute, or names no ground that stands removes nothing": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "for tips", { limitedTo: [TIPS] });
    const refused = (who: Who, ground: ExpungeGround = UNLAWFUL, reason = "It may not be held.") =>
      w.refused(who, expungeDocument, { document, ground, reason });
    assert.equal(await refused("dee"), "capability_missing");
    assert.equal(await refused("cy"), "document_unknown");
    assert.equal(await refused("bo", { ground: "court_order", order: " " }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "a_letter", demand: "of 2 December" } as const;
    assert.equal(await refused("bo", demand), "demand_kind_unlisted");
    for (const reason of ["  ", "https://db.example.com/?q=jane+doe"])
      assert.equal(await refused("bo", UNLAWFUL, reason), "words_malformed");
    assert.ok(isHeld(w, document));
    const listed = { ...demand, demandKind: "records_statute" };
    assert.deepEqual((await remove(w, "bo", document, listed)).ground, listed);
    assert.equal(await refused("bo"), "document_unknown");
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a litigation hold stops only a removal as confidential, and the others are told of under it": async (state, env) => {
    const w = await world(state, env);
    const [first, second, third] = [
      await w.bring("ann", "one"),
      await w.bring("ann", "two"),
      await w.bring("ann", "three"),
    ];
    const confidential = { document: first, ground: CONFIDENTIAL, reason: "Told in confidence." };
    w.litigation.stands = true;
    assert.equal(await w.refused("ann", expungeDocument, confidential), "hold_in_place");
    assert.equal((await remove(w, "ann", second, ORDER)).underHold, true);
    w.litigation.stands = null;
    assert.equal(await w.refused("ann", expungeDocument, confidential), "hold_unknown");
    await remove(w, "bo", third);
    w.litigation.stands = false;
    assert.equal((await w.done("ann", expungeDocument, confidential)).underHold, false);
    const { expunged, next } = expungedUnderHold(w.withholding, null, 9);
    assert.deepEqual(
      expunged.map(({ document, ground, by, hold }) => [document, ground, by, hold]),
      [
        [second, "court_order", "ann", "in_place"],
        [third, "unlawful_to_hold", "bo", "unknown"],
      ],
    );
    assert.deepEqual(expungedUnderHold(w.withholding, next, 9), { expunged: [], next });
    assert.deepEqual(
      documentsGone(w.withholding, null, 9).gone.map(({ document, ground }) => [document, ground]),
      [
        [second, ORDER],
        [third, UNLAWFUL],
        [first, CONFIDENTIAL],
      ],
    );
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "what holds the bytes yet is told as far as the ground and the sight allow, and what is kept for it is cleared":
    async (state, env) => {
      const w = await world(state, env);
      const forTips = await w.bring("ann", "the same words", { limitedTo: [TIPS] });
      const forDues = await w.bring("cy", "the same words", { limitedTo: [DUES] });
      const open = await w.bring("ann", "the same words");
      const archive = await w.bring("ann", zip({ "a.txt": "the same words", "b.txt": "others" }), { name: "a.zip" });
      await w.settle();

      // To bo, the one limited to a project that isn't his is not there.
      const byBo = await remove(w, "bo", forTips, CONFIDENTIAL);
      assert.deepEqual([...byBo.stillHeld].sort(), [open, archive].sort());
      assert.deepEqual(gone(w, forTips).remains, { limitedTo: [TIPS], waits: [] });
      assert.equal(gone(w, forTips).stillHeld, null);
      assert.equal(gone(w, forTips).publishedIn, null);

      // One that came in later is not told of it.
      await remove(w, "ann", open, ORDER);
      const later = await w.bring("ann", "the same words");
      assert.deepEqual([...(gone(w, open).stillHeld ?? [])].sort(), [forDues, archive].sort());
      assert.deepEqual(gone(w, open).remains, { limitedTo: null, waits: [] });
      // Nor of a file of the same bytes that comes to wait later, though an archive held them then.
      const digest = sha256(bytesOf("the same words"));
      value(await w.outside.put(digest, bytesOf("the same words")));
      assert.deepEqual(gone(w, open).remains, { limitedTo: null, waits: [] });
      value(await w.outside.drop(digest));

      await remove(w, "cy", forDues);
      assert.deepEqual(gone(w, open).stillHeld, [archive]);
      await w.purge(archive);
      assert.deepEqual(gone(w, open).stillHeld, []);
      assert.equal(gone(w, open).remains, null);
      assert.equal(gone(w, forTips).remains, null);
      assert.equal(w.keeps("held_confided") + w.keeps("remains") > 0, true);
      await w.pass(DAY);
      // The last removed names the one brought in since, which holds them still.
      assert.deepEqual(gone(w, forDues).stillHeld, [later]);
      assert.deepEqual([w.keeps("held_confided"), w.keeps("held"), w.keeps("remains")], [0, 1, 1]);
      await remove(w, "ann", later);
      await w.pass(DAY);
      assert.deepEqual([w.keeps("held"), w.keeps("remains")], [0, 0]);
    },

  "a page that holds the bytes as one of its parts holds them still, and its own removal is no word of its parts":
    async (state, env) => {
      const w = await world(state, env);
      const style = "body { color: black }";
      w.pages.set("https://city.example.org/style.css", { type: "text/css", body: bytesOf(style) });
      const markup = '<link rel="stylesheet" href="/style.css"><p>Minutes</p>';
      const page = await w.fetched("ann", "https://city.example.org/minutes", markup);
      await w.settle();
      const sheet = await w.bring("ann", style);
      assert.deepEqual((await remove(w, "ann", sheet)).stillHeld, [page]);
      assert.deepEqual(gone(w, sheet).stillHeld, [page]);
      const again = await w.bring("ann", style);
      assert.deepEqual((await remove(w, "ann", page)).stillHeld, []);
      assert.equal(gone(w, page).remains, null);
      assert.ok(isHeld(w, again));
      assert.deepEqual(gone(w, sheet).stillHeld, []);
    },

  "a file that waits outside the record is told by its digest for as long as it waits": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "a stranger's words");
    const digest = sha256(bytesOf("a stranger's words"));
    value(await w.outside.put(digest, bytesOf("a stranger's words")));
    assert.deepEqual((await remove(w, "ann", document)).stillHeld, []);
    assert.deepEqual(gone(w, document).remains, { limitedTo: null, waits: [digest] });
    value(await w.outside.drop(digest));
    assert.equal(gone(w, document).remains, null);
    // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
    // A run was cut off after it took its claim: another takes the work up once that has expired, and not before.
    const until = new Date(Date.parse(w.now()) + 2 * DAY).toISOString();
    state.storage.sql.exec("INSERT INTO corpus__intake_withholding__kept (name, value) VALUES ('until', ?)", until);
    await w.pass(DAY);
    assert.equal(w.keeps("remains"), 1);
    await w.pass(DAY);
    assert.equal(w.keeps("remains"), 0);
  },

  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "the places in public that carried its bytes are asked before it goes, and kept, but never of the confidential":
    async (state, env) => {
      const w = await world(state, env);
      const before = await w.bring("ann", "nobody to ask");
      await remove(w, "ann", before);
      const asked: string[] = [];
      const places: readonly PublishedPlace[] = [
        { case: "CASE-2026-0001" as Id<"CASE">, edition: 2, path: "evidence/3.txt" },
        { case: "CASE-2026-0001" as Id<"CASE">, entry: 4 },
      ];
      const [first, second] = [await w.bring("ann", "one"), await w.bring("ann", "two")];
      const reader = (capture: string) => {
        asked.push(capture);
        assert.ok(isHeld(w, first));
        return places;
      };
      value(registerPublishedReader(w.withholding, reader));
      assert.equal(codeOf(registerPublishedReader(w.withholding, reader)), "published_reader_registered");
      await remove(w, "ann", second, CONFIDENTIAL);
      await remove(w, "ann", first);
      assert.deepEqual(asked, [sha256(bytesOf("one"))]);
      assert.deepEqual(
        [before, second, first].map((document) => gone(w, document).publishedIn),
        [[], null, places],
      );
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back tells of each removal as before, but of nothing that was kept beside it": async (state, env) => {
    const w = await world(state, env);
    const forTips = await w.bring("ann", "the same words", { limitedTo: [TIPS] });
    const confided = await w.bring("cy", "the same words", { limitedTo: [DUES] });
    const kept = await w.bring("ann", "the same words");
    await remove(w, "ann", forTips, ORDER);
    await remove(w, "cy", confided, CONFIDENTIAL);
    const { gone: before, next } = documentsGone(w.withholding, null, 9);
    assert.equal(before.length, 2);
    const copy = w.copy();
    assert.equal(JSON.stringify(copy.rows["corpus/intake-withholding/removed"]).includes(DUES), false);

    const team = state.id.toString();
    await state.storage.deleteAll();
    const back = await world(state, env, { team });
    putBack(storeContract, back.store, "@civicsmith/slice-restore", copy);
    assert.deepEqual(documentsGone(back.withholding, null, 9), {
      gone: before.map((one) => ({ ...one, remains: null })),
      next,
    });
    assert.deepEqual(gone(back, forTips).stillHeld, [kept]);
  },
});
