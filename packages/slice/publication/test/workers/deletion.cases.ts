// What went for cause: a document's bytes and an entry's copy are destroyed whatever the bucket does and whatever hold
// stands, no act counts on a file that is going, and where a file stands in public is told by place.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { hasFile, registerHoldCheck, registerLocks } from "@civicsmith/kernel-store";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import {
  barsOver,
  docketEntryAt,
  docketOf,
  type EntryBody,
  foreseeEntry,
  letInAgain,
} from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  armCaseFiles,
  caseFileOf,
  destroyedAt,
  placesCarrying,
  publishEdition,
  publishedPlaces,
  publishedRemovedUnderHold,
  readPublishedFile,
  readyEdition,
  whereIs,
} from "../../contract.ts";
import {
  ANA_M,
  actor,
  at,
  carry,
  caseOf,
  clearing,
  clearingEntry,
  contentLeg,
  copyDeletion,
  DREDGING_Q,
  document,
  documentDeletion,
  entryOf,
  factsOf,
  file,
  finding,
  held,
  keyOf,
  LEASE,
  MINUTES,
  MINUTES_TEXT,
  newCase,
  now,
  own,
  PROJECT,
  place,
  publish,
  REPLY,
  refused,
  response,
  runCaseFiles,
  value,
  world,
} from "./support.ts";

const range = { offset: 0, length: 4_000_000 };

/** A case on a letter of its own, which no other case carries. */
const LETTER = file("a letter only one case carries");
const onLetter = (of: Id<"CASE">) =>
  caseOf(
    of,
    {
      title: "The letter nobody else has",
      chain: [
        finding({
          key: "dredging",
          inquiry: DREDGING_Q,
          legs: [contentLeg(LETTER, "INFO-2026-0009-letter", "Skip it.")],
        }),
      ],
      materials: [document(LETTER, "INFO-2026-0009-letter", { text: file("the letter, as text") })],
      statements: { ...caseOf(of).statements, says: [own("It is about a letter.")] },
      account: [],
    },
    [{ key: "dredging" }],
  );

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what is destroyed while a hold stands, or can't be asked, is told once to whoever keeps the holds, and waits for none":
    async (state, env) => {
      const w = await world(state, env);
      let stands = true;
      value(registerHoldCheck(w.store, async () => stands));
      const told = () => publishedRemovedUnderHold(w.publication, null, 10).removed;
      const by = actor(keyOf(w, ANA_M).key);
      const [one, two] = [newCase(w), newCase(w)];
      await publish(w, onLetter(one));
      await publish(w, caseOf(two));
      const sent = await place(w, two, response());
      await place(w, one, documentDeletion(LETTER));
      assert.deepEqual(told(), [], "nothing is removed yet");
      await runCaseFiles(w);
      const [first, ...more] = told();
      assert.ok(first !== undefined && more.length === 0);
      const { at: when, ...what } = first;
      const ground = "unlawful_to_hold";
      const was = { was: "document", edition: at(one), material: LETTER };
      assert.deepEqual(what, { what: was, project: PROJECT, ground, by, hold: "in_place" });
      assert.ok(when <= now(w));

      stands = false;
      await place(w, two, documentDeletion(MINUTES));
      await runCaseFiles(w);
      const { removed, next } = publishedRemovedUnderHold(w.publication, null, 10);
      assert.equal(removed.length, 1, "with no hold standing there is nothing to tell");
      // Once a judge of locks is registered the store tells of no hold, and so each is told, as not known.
      value(registerLocks(w.store, async () => "locked"));
      await place(w, two, copyDeletion(sent));
      await runCaseFiles(w);
      const rest = publishedRemovedUnderHold(w.publication, next, 10);
      assert.deepEqual(
        rest.removed.map(({ what: its, project, hold }) => [its, project, hold]),
        [[{ was: "copy", docket: { case: two, entry: sent } }, PROJECT, "unknown"]],
      );
      assert.deepEqual(publishedRemovedUnderHold(w.publication, rest.next, 10), { removed: [], next: rest.next });
    },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "where a document's bytes stand in public is each path of an edition and each entry's copy, and no archive": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    const page = file(REPLY);
    // One document's text is another document whole, so its bytes stand at two paths of the edition.
    const materials = [
      document(LETTER, "INFO-2026-0009-letter", { text: page }),
      document(page, "INFO-2026-0010-page", { text: file("the page, as text") }),
      ...caseOf(one).materials,
    ];
    const legs = [
      ...finding().legs,
      ...materials.slice(0, 2).map((its) => contentLeg(its.sha256, its.document, "It was posted late.")),
    ];
    await publish(w, caseOf(one, { materials, chain: [finding({ legs })] }));
    await publish(w, caseOf(two, {}, [{ key: "lease", edition: 2 }]));
    const sent = await place(w, two, response());
    await runCaseFiles(w);
    const { archives } = value(caseFileOf(w.publication, at(one)));
    assert.ok(archives.state === "written");
    const paths = [
      caseFilePath({ is: "extracted_text", material: LETTER }),
      caseFilePath({ is: "original", material: page }),
    ];
    const places = [...paths.sort().map((path) => ({ case: one, edition: 1, path })), { case: two, entry: sent }];
    const find = publishedPlaces(w.publication);
    assert.deepEqual(find(page), places);
    for (const { sha256: archive } of archives.parts) assert.deepEqual(find(archive), []);
    const entry = value(docketEntryAt(w.docket, two, sent));
    assert.deepEqual(find(entry.sha256), [], "an entry's own text is no document");
    assert.deepEqual(find(value(caseFileOf(w.publication, at(one))).sha256), [], "nor is a manifest");
    await place(w, two, copyDeletion(sent));
    assert.deepEqual(find(page), places.slice(0, 2));
    await place(w, one, documentDeletion(page));
    assert.deepEqual(find(page), [], "nor is one it was deleted from");
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  "an edition made ready before a file it carries was destroyed is not published over the gap": async (state, env) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    const cleared = value(await clearing(w, caseOf(two, { title: "The same lease again" })));
    await carry(w, cleared);
    const ready = value(await readyEdition(w.publication, w.ctx, cleared));
    // An owner may let what the deletion was for in again, and still nothing is published over what is going.
    const by = { case: one, entry: await place(w, one, documentDeletion(MINUTES)) };
    refused(publishEdition(w.publication, ready), "material_unlawful", { file: MINUTES, by });
    assert.deepEqual(
      barsOver(w.docket, { documents: [], files: [MINUTES_TEXT] }).map((one) => ({ ...one })),
      [{ ok: false, code: "material_unlawful", file: MINUTES_TEXT, by }],
      "each file it carried of a document too",
    );
    value(letInAgain(w.docket, by, ANA_M));
    refused(publishEdition(w.publication, ready), "file_being_destroyed", { file: MINUTES });
    await runCaseFiles(w);
    refused(publishEdition(w.publication, ready), "file_being_destroyed", { file: MINUTES });
    // Cleared again, it carries the file anew.
    await publish(w, caseOf(two, { title: "The same lease again" }));
    assert.ok((await readPublishedFile(w.publication, MINUTES, range)).ok);
  },

  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a bucket that fails is asked again until the last file is gone, an archive under way and its upload among them":
    async (state, env) => {
      // The bucket fails where a part is put, so that an archive's upload stays open, and later wherever a file is removed.
      let [isFull, down] = [true, false];
      let parts = 0;
      let aborted = 0;
      const wrapUpload = (upload: R2MultipartUpload): R2MultipartUpload =>
        new Proxy(upload, {
          get: (its, name) => {
            const found = Reflect.get(its, name) as unknown;
            if (typeof found !== "function") return found;
            return async (...given: unknown[]) => {
              if (name === "uploadPart" && isFull && ++parts > 1) throw new Error("the bucket is down");
              if (name === "abort") aborted++;
              return (await Reflect.apply(found, its, given)) as unknown;
            };
          },
        });
      const bucket = new Proxy(env.FILES, {
        get: (its, name) => {
          const found = Reflect.get(its, name) as unknown;
          if (typeof found !== "function") return found;
          if (name === "resumeMultipartUpload")
            return (key: string, id: string) => wrapUpload(its.resumeMultipartUpload(key, id));
          return async (...given: unknown[]) => {
            if (down && name === "delete") throw new Error("the bucket is down");
            const answer = (await Reflect.apply(found, its, given)) as unknown;
            return name === "createMultipartUpload" ? wrapUpload(answer as R2MultipartUpload) : answer;
          };
        },
      });
      const w = await world(state, env, bucket);
      const of = newCase(w);
      const big = file(`a file of megabytes ${"harbor ".repeat(1_700_000)}`);
      await publish(
        w,
        caseOf(of, {
          chain: [finding({ legs: [...finding().legs, contentLeg(big, "INFO-2026-0004-memo", "Skip the vote.")] })],
          materials: [...caseOf(of).materials, document(big, "INFO-2026-0004-memo", { text: LEASE })],
        }),
      );
      await runCaseFiles(w);
      assert.ok(parts > 1, "an archive is under way");
      assert.equal(value(caseFileOf(w.publication, at(of))).archives.state, "being_written");

      down = true;
      await place(w, of, documentDeletion(big));
      await runCaseFiles(w);
      assert.ok(aborted > 0, "its upload is dropped");
      assert.ok(await hasFile(w.files, big));
      assert.notEqual(await armCaseFiles(w.publication), null, "it is still owed");
      [isFull, down] = [false, false];
      w.clock.advance(2 * 60 * 60_000);
      await runCaseFiles(w);
      const left = await held(w);
      // What stood as the text of the one that went goes with it.
      for (const digest of [big, LEASE]) assert.ok(!left.has(digest));
      assert.ok(left.has(MINUTES));
      assert.equal(await armCaseFiles(w.publication), null);
    },

  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  "the copy an entry carried is deleted by an entry of its own, and the entry stays whole and says so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    await publish(w, caseOf(two, { title: "The same lease again" }));
    const words = "a letter that shows what nobody may hold";
    const copy = file(words);
    const carried = await place(w, one, response(words));
    const elsewhere = await place(w, two, response(words));
    const without = await place(w, one, { kind: "withdrawal", shelf: "listed", reason: "We were wrong." });
    const before = value(docketEntryAt(w.docket, one, carried));
    refused(await clearingEntry(w, entryOf(w, one, copyDeletion(without))), "entry_unknown");
    assert.deepEqual(
      placesCarrying(w.publication, [copy, MINUTES_TEXT]).map(({ at: places }) => places.length),
      [2, 2],
    );

    const by = { case: one, entry: await place(w, one, copyDeletion(carried)) };
    refused(await clearingEntry(w, entryOf(w, one, copyDeletion(carried))), "already_deleted");
    refused(
      await clearingEntry(w, entryOf(w, one, { kind: "take_back", shelf: "listed", entry: by.entry, reason: "No." })),
      "entry_final",
    );
    const after = value(docketEntryAt(w.docket, one, carried));
    assert.deepEqual(after, { ...before, copyDeleted: { by: by.entry, date: now(w).slice(0, 10) } });
    // Another case's docket carries the same letter, which stays there until its own is deleted.
    assert.deepEqual(value(whereIs(w.publication, copy)), [
      { docket: { case: one, entry: carried }, as: "captured_copy", deletedBy: by },
      { docket: { case: two, entry: elsewhere }, as: "captured_copy" },
    ]);
    assert.equal(destroyedAt(w.publication, by), null);
    await armCaseFiles(w.publication);
    await runCaseFiles(w);
    assert.ok(destroyedAt(w.publication, by) !== null, "nothing of its own is left");
    assert.ok((await readPublishedFile(w.publication, copy, range)).ok);

    const last = { case: two, entry: await place(w, two, copyDeletion(elsewhere)) };
    refused(await readPublishedFile(w.publication, copy, range), "file_deleted", { by });
    refused(await clearingEntry(w, entryOf(w, two, response(words))), "material_unlawful", { file: copy, by });
    await armCaseFiles(w.publication);
    await runCaseFiles(w);
    assert.ok(!(await held(w)).has(copy));
    assert.ok(destroyedAt(w.publication, last) !== null);
    assert.deepEqual(placesCarrying(w.publication, [copy]), [{ file: copy, at: [] }]);
    assert.equal(await armCaseFiles(w.publication), null);
  },

  "an entry is foreseen before anyone signs it: what it would stamp, or what would refuse it": async (state, env) => {
    const w = await world(state, env);
    const one = newCase(w);
    await publish(w, caseOf(one));
    const foreseen = (body: EntryBody, over: object = {}) => {
      const entry = entryOf(w, one, body, over);
      return foreseeEntry(w.docket, entry, ANA_M, factsOf(entry));
    };
    const nothing = { stamps: [], otherForms: [] };
    assert.deepEqual(value(foreseen(response())), nothing);
    assert.deepEqual(value(foreseen(documentDeletion(MINUTES))), { ...nothing, stamps: [at(one)] });
    refused(foreseen(response(), { edition: 2 }), "edition_unknown");
    refused(foreseen(response(), { team: "another-team" }), "team_differs");
    refused(foreseen({ kind: "withdrawal", shelf: "listed", reason: "x".repeat(70_000) }), "entry_malformed", {
      at: null,
    });
    assert.equal(value(docketOf(w.docket, one, null, 10)).items.length, 0, "nothing is placed");
  },
});
