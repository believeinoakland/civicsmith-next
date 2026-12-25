// One document of a published edition destroyed, on either ground, while the edition stays: what is gone from the commit
// on, what is destroyed after wherever the work is stopped, and what readers and later acts are told.
import assert from "node:assert/strict";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { fire } from "@civicsmith/kernel-scheduler";
import { caseFilePath, writeExtractedText } from "@civicsmith/slice-case-judging";
import { barsOver, deletionsOf, editionStanding, foreseeEntry, letInAgain } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  armCaseFiles,
  caseFileOf,
  destroyedAt,
  dropCarried,
  editionAsSigned,
  findingAt,
  movesAfter,
  placesCarrying,
  publishedEdition,
  readPublishedFile,
  removedFrom,
  restingDocuments,
  whereIs,
} from "../../contract.ts";
import {
  ANA_M,
  archives,
  at,
  CLAIM,
  carry,
  caseOf,
  clearing,
  clearingEntry,
  contentLeg,
  deleteEdition,
  document,
  documentDeletion,
  entryOf,
  failing,
  file,
  finding,
  held,
  id,
  LEASE,
  LEASE_Q,
  LEASE_TEXT,
  MINUTES,
  MINUTES_ID,
  MINUTES_TEXT,
  newCase,
  now,
  order,
  overAsking,
  place,
  publish,
  refused,
  response,
  revised,
  runCaseFiles,
  sound,
  unseal,
  value,
  type World,
  world,
  written,
} from "./support.ts";

const range = { offset: 0, length: 4_000_000 };
const MEMO_ID = "INFO-2026-0004-memo";
const memo = (): Sha256Hex => file(`a memo of megabytes ${"harbor ".repeat(1_700_000)}`);

/** A case that rests on a file larger than is put at once too. */
const heavy = (of: Id<"CASE">) => {
  const big = memo();
  return caseOf(of, {
    chain: [finding({ legs: [...finding().legs, contentLeg(big, MEMO_ID, "Skip the vote.")] })],
    materials: [...caseOf(of).materials, document(big, MEMO_ID, { text: file("the memo, as text") })],
  });
};

/** How far the destruction of what each entry deleted has come, as it is kept. */
const states = ({ state }: World): readonly unknown[] =>
  state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%publication%deletions'")
    .toArray()
    .flatMap(({ name }) => state.storage.sql.exec(`SELECT state FROM "${String(name)}"`).toArray())
    .map((row) => row["state"]);

export const Cases = casesObject({
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "a document unlawful to hold is destroyed with its text and the archives that held it, and the edition stays": async (
    state,
    env,
  ) => {
    // Three files to a part, so that some archives hold none of it.
    const w = await world(state, env, env.FILES, { bytes: 480 * 1024 * 1024, files: 3 });
    const of = newCase(w);
    const receipt = await publish(w, caseOf(of));
    await runCaseFiles(w);
    const [before, signed] = [
      value(caseFileOf(w.publication, at(of))),
      value(editionAsSigned(w.publication, at(of))).text,
    ];
    const olds = written(w, of).map((one) => one.sha256);
    const resting = restingDocuments(w.publication, null, 10).items;

    const by = { case: of, entry: await place(w, of, documentDeletion(MINUTES)) };
    const paths = (["extracted_text", "original"] as const).map((is) => caseFilePath({ is, material: MINUTES })).sort();
    const stands = async () => {
      const edition = value(publishedEdition(w.publication, at(of)));
      assert.ok(edition.document.shown === "whole" && edition.document.text === signed);
      assert.deepEqual([edition.sha256, edition.standing.deletedBy], [receipt.document, null]);
      assert.deepEqual(edition.standing.stamps, [
        {
          at: edition.standing.stamps[0]?.at,
          is: "document_deleted",
          entry: by.entry,
          ground: "unlawful_to_hold",
          material: MINUTES,
          reason: "It showed something nobody may hold.",
        },
      ]);
      assert.equal(value(findingAt(w.publication, at(of), LEASE_Q)).claim, CLAIM);
      assert.deepEqual(restingDocuments(w.publication, null, 10).items, resting);
      const now = value(caseFileOf(w.publication, at(of)));
      assert.deepEqual([now.manifest, now.sha256], [before.manifest, before.sha256]);
      assert.deepEqual(
        now.deleted,
        paths.map((path) => ({ path, by })),
      );
      for (const digest of [MINUTES, MINUTES_TEXT]) {
        const [place] = value(whereIs(w.publication, digest));
        assert.deepEqual(place, { at: at(of), deletedBy: by });
        refused(await readPublishedFile(w.publication, digest, range), "file_deleted", { order: by });
      }
      assert.deepEqual(
        placesCarrying(w.publication, [MINUTES, MINUTES_TEXT]).flatMap((one) => one.at),
        [],
      );
      for (const digest of [LEASE, LEASE_TEXT]) value(await readPublishedFile(w.publication, digest, range));
    };
    await stands();
    const holding = new Set(before.manifest.files.filter(({ path }) => paths.includes(path)).map(({ part }) => part));
    const went = olds.filter((_, i) => holding.has(i + 1));
    assert.ok(went.length > 0 && went.length < olds.length);
    for (const digest of went)
      refused(await readPublishedFile(w.publication, digest, range), "file_deleted", { order: by });
    assert.equal(archives(w, of).state, "being_written");
    assert.equal(destroyedAt(w.publication, by), null);

    assert.notEqual(await armCaseFiles(w.publication), null);
    await runCaseFiles(w);
    await stands();
    assert.ok(destroyedAt(w.publication, by) !== null);
    const left = await held(w);
    for (const digest of [MINUTES, MINUTES_TEXT, ...went]) assert.ok(!left.has(digest));
    await sound(w, of);
    assert.deepEqual(
      written(w, of).map((one, i) => one.sha256 === olds[i]),
      olds.map((_, i) => !holding.has(i + 1)),
      "an archive that held none of it stays as it was",
    );
    const moved = movesAfter(w.publication, null, 20).items.filter((one) => one.happened !== "case_file");
    assert.deepEqual(
      moved.map((one) => [one.happened, "edition" in one ? one.edition : null]),
      [
        ["published", 1],
        ["entry_placed", null],
        ["document_deleted", 1],
      ],
    );

    refused(await clearing(w, caseOf(newCase(w))), "material_unlawful", { file: MINUTES, order: by });
    value(letInAgain(w.docket, by, ANA_M));
    // Carried for an act that comes to nothing, it doesn't stay: the edition it was destroyed in needs it no more.
    await carry(w, value(await clearing(w, caseOf(newCase(w)))));
    assert.equal(value(await dropCarried(w.publication, MINUTES)), "dropped");
    assert.ok(!(await held(w)).has(MINUTES));
    const again = newCase(w);
    await publish(w, caseOf(again));
    await runCaseFiles(w);
    value(await readPublishedFile(w.publication, MINUTES, range));
    assert.deepEqual(value(whereIs(w.publication, MINUTES)).slice(0, 1), [{ at: at(of), deletedBy: by }]);
    assert.equal(value(caseFileOf(w.publication, at(of))).deleted.length, 2, "it stays gone from the edition");
    await sound(w, again);
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a document an order requires deleted goes from every edition of the case, sealed or plain, and from inside an archive":
    async (state, env) => {
      const w = await world(state, env);
      const [one, two] = [newCase(w), newCase(w)];
      const [covered, zipped] = [file("the minutes, covered"), file("the minutes and the lease, zipped")];
      const sealedAs = sha256("the minutes, sealed");
      w.now.bytes.set(MINUTES_ID, MINUTES);
      const ZIPPED_ID = id<string>("INFO-2026-0011-zipped");
      w.now.bytes.set(ZIPPED_ID, zipped);
      w.now.archives.set(MINUTES, [ZIPPED_ID]);
      await publish(w, caseOf(one));
      w.clock.advance(1_000);
      // The second edition carries a covered copy, and the archive it was cut from beside the lease.
      const travels = { as: "covered_copy", copy: covered, covered: ["home_address"], leftOut: [] };
      const [, lease] = caseOf(one).materials;
      assert.ok(lease !== undefined);
      await publish(
        w,
        revised(
          w,
          one,
          {
            chain: [
              finding({
                legs: [
                  contentLeg(sealedAs, MINUTES_ID, "The Board approved the lease."),
                  contentLeg(LEASE, lease.document, "Signed for the Port of Oakland."),
                ],
              }),
            ],
            materials: [
              document(sealedAs, MINUTES_ID, { sealed: true, travels }),
              { ...lease, travels: { as: "whole", container: zipped } } as typeof lease,
            ],
            account: [],
          },
          [{ key: "lease", edition: 2 }],
        ),
      );
      await publish(w, caseOf(two, { title: "The same lease again" }));
      await runCaseFiles(w);

      const ordered = {
        case: one,
        entry: await place(w, one, order("delete", [{ part: "material", material: MINUTES }]), {
          edition: { through: 2 },
        }),
      };
      refused(await readPublishedFile(w.publication, MINUTES, range), "file_withheld", { order: ordered });
      const ground = { is: "court_order", order: ordered } as const;
      const deleting = documentDeletion(MINUTES, ground, "A judge ordered it.");
      const by = { case: one, entry: await place(w, one, deleting, { edition: { through: 2 } }) };
      await runCaseFiles(w);
      const left = await held(w);
      for (const digest of [covered, zipped]) assert.ok(!left.has(digest));
      assert.ok(left.has(MINUTES), "another case carries it still");
      assert.ok(destroyedAt(w.publication, by) !== null);
      const folder = (material: Sha256Hex, is: "original" | "copy" | "extracted_text") =>
        caseFilePath({ is, material });
      const goneFrom = (edition: number) =>
        value(caseFileOf(w.publication, at(one, edition))).deleted.map(({ path }) => path);
      assert.deepEqual(goneFrom(1), [folder(MINUTES, "extracted_text"), folder(MINUTES, "original")].sort());
      assert.deepEqual(
        goneFrom(2),
        [folder(sealedAs, "copy"), caseFilePath({ is: "container", material: LEASE, sha256: zipped })].sort(),
      );
      // What its own text says of it is withheld by the order still, and the edition is no deleted one.
      for (const edition of [1, 2]) {
        const { document: its, standing } = value(publishedEdition(w.publication, at(one, edition)));
        assert.deepEqual([its.shown, standing.deletedBy], ["in_part", null]);
      }
      assert.deepEqual(
        value(whereIs(w.publication, covered)),
        [{ at: at(one, 2), deletedBy: by }],
        "gone, not withheld",
      );
      refused(await readPublishedFile(w.publication, MINUTES, range), "file_withheld", { order: ordered });

      const there = documentDeletion(MINUTES, ground, "A judge ordered it.");
      const last = { case: two, entry: await place(w, two, there) };
      refused(await readPublishedFile(w.publication, MINUTES, range), "file_deleted", { order: by });
      await runCaseFiles(w);
      assert.ok(destroyedAt(w.publication, last) !== null);
      const none = await held(w);
      for (const digest of [MINUTES, MINUTES_TEXT]) assert.ok(!none.has(digest));
      assert.deepEqual(
        editionStanding(w.docket, at(two)).stamps.map((one) => one.is),
        ["ordered", "document_deleted"],
      );
      refused(
        await clearingEntry(w, entryOf(w, two, response("the minutes of the port board"))),
        "material_under_order",
        {
          file: MINUTES,
          order: ordered,
        },
      );
      await place(w, one, unseal(ordered.entry), { edition: { through: 2 } });
      for (const edition of [1, 2]) await sound(w, one, edition);
      assert.deepEqual(
        value(whereIs(w.publication, covered)),
        [{ at: at(one, 2), deletedBy: by }],
        "nothing comes back",
      );
    },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "an archive stated as a document too, and what a calculation was given, go with what they hold; a text without a word stays":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      const [mail, mailText] = [file("the mail that brought the minutes"), file("the mail and the minutes, as text")];
      const [scan, wordless] = [file("a scan of the same meeting"), file(writeExtractedText([]))];
      const [MAIL_ID, SCAN_ID] = ["INFO-2026-0009-mail", "INFO-2026-0010-scan"];
      w.now.bytes.set(MAIL_ID, mail);
      w.now.archives.set(MINUTES, [id<string>(MAIL_ID)]);
      const [, lease] = caseOf(of).materials;
      assert.ok(lease !== undefined);
      const { leg, calculation, rentFile, askedFile } = overAsking(LEASE, MINUTES);
      const materials = [
        document(MINUTES, MINUTES_ID, { text: wordless, travels: { as: "whole", container: mail } }),
        lease,
        document(mail, MAIL_ID, { text: mailText }),
        document(scan, SCAN_ID, { text: wordless }),
      ];
      const legs = [
        ...finding().legs,
        contentLeg(mail, MAIL_ID, "See the attachment."),
        contentLeg(scan, SCAN_ID, "A room."),
        leg,
      ];
      await publish(w, caseOf(of, { chain: [finding({ legs })], materials, calculations: [calculation] }));
      await runCaseFiles(w);

      const deleting = documentDeletion(MINUTES);
      const foreseen = value(foreseeEntry(w.docket, entryOf(w, of, deleting), ANA_M, { brings: null }));
      assert.deepEqual(
        foreseen.otherForms.map(({ material }) => material),
        [mail],
      );
      const by = { case: of, entry: await place(w, of, deleting) };
      assert.deepEqual(deletionsOf(w.docket, at(of)).documents, [
        { material: MINUTES, by },
        { material: mail, by },
      ]);
      await runCaseFiles(w);
      for (const digest of [MINUTES, mail, mailText, askedFile])
        refused(await readPublishedFile(w.publication, digest, range), "file_deleted", { order: by });
      for (const digest of [LEASE, LEASE_TEXT, scan, wordless, rentFile])
        value(await readPublishedFile(w.publication, digest, range));
      await sound(w, of);
      const barred = barsOver(w.docket, { documents: [], files: [askedFile, wordless], words: [] });
      assert.deepEqual(
        barred.map(({ code, file: its }) => [code, its]),
        [["material_unlawful", askedFile]],
      );
    },

  // canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
  "whoever would build on an edition is told what is gone from it now, and the newest later one that lacks nothing":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      await publish(w, caseOf(of));
      for (const _ of [2, 3]) {
        w.clock.advance(1_000);
        await publish(w, revised(w, of, {}, [{ key: "lease" }]));
      }
      const told = (edition: number) => {
        const its = value(removedFrom(w.publication, at(of, edition)));
        return its === null ? null : [its.by.map((one) => one.is), its.conclusions, its.next];
      };
      assert.deepEqual([1, 2, 3].map(told), [null, null, null]);
      refused(removedFrom(w.publication, at(of, 4)), "edition_unknown");

      // An order reaches every edition that carries the document, so none is left to rely on.
      const ordered = await place(w, of, order("delete", [{ part: "material", material: MINUTES }]));
      assert.deepEqual([told(1), told(3)], Array(2).fill([["ordered"], "unchanged", null]));
      await place(w, of, documentDeletion(MINUTES, { is: "court_order", order: { case: of, entry: ordered } }));
      assert.deepEqual(told(1), [["ordered", "document_deleted"], "unchanged", null]);
      await place(w, of, unseal(ordered));
      assert.deepEqual([told(1), told(2)], [[["document_deleted"], "unchanged", 3], null]);

      await place(w, of, { kind: "withdrawal", shelf: "listed", reason: "We were wrong." }, { edition: 3 });
      assert.deepEqual(told(1), [["document_deleted"], "unchanged", 2]);
      await deleteEdition(w, of, 2);
      assert.deepEqual([told(1), told(2)], [[["document_deleted"], "unchanged", null], null]);
    },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "stopped while it is owed, under way or destroyed, a document's destruction goes on, and its archives after it":
    async (state, env) => {
      // The bucket fails from the call a case says on, until it is mended.
      let calls = 0;
      let fails: (call: number) => boolean = () => false;
      const w = await world(
        state,
        env,
        failing(env, () => fails(++calls)),
      );
      const of = newCase(w);
      await publish(w, heavy(of));
      const step = () =>
        state.storage.sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%archiving'")
          .toArray()
          .flatMap(({ name }) => state.storage.sql.exec(`SELECT step FROM "${String(name)}"`).toArray())
          .map(
            (row) => JSON.parse(String(row["step"])) as { readonly sha256?: Sha256Hex; readonly upload?: unknown },
          )[0];
      // An archive is under way, with some of it put, as the document goes.
      let puts = 0;
      fails = () => (step()?.upload ?? null) !== null && ++puts > 1;
      await fire(w.scheduler);
      const underWay = step();
      assert.ok(underWay?.sha256 !== undefined && (underWay.upload ?? null) !== null);

      fails = () => true;
      const by = { case: of, entry: await place(w, of, documentDeletion(MINUTES)) };
      assert.deepEqual(states(w), ["owed"]);
      await fire(w.scheduler);
      assert.deepEqual([states(w), destroyedAt(w.publication, by)], [["owed"], null], "nothing could be removed");
      assert.equal(archives(w, of).state, "being_written");
      assert.deepEqual(step(), underWay, "no archive is written meanwhile");

      // The bucket takes one call more each time, until a first file is removed.
      for (let most = 1; states(w)[0] === "owed"; most++) {
        w.clock.advance(60 * 60_000);
        calls = 0;
        fails = (call) => call > most;
        await fire(w.scheduler);
      }
      assert.deepEqual([states(w), destroyedAt(w.publication, by)], [["under_way"], null]);
      assert.equal(archives(w, of).state, "being_written");

      // Destroyed, and then stopped before its archives are written.
      w.clock.advance(60 * 60_000);
      let begun = false;
      fails = () => (begun ||= states(w)[0] === "destroyed");
      await fire(w.scheduler);
      assert.deepEqual(states(w), ["destroyed"]);
      assert.equal(destroyedAt(w.publication, by), now(w));
      const left = await held(w);
      for (const digest of [MINUTES, MINUTES_TEXT, underWay.sha256]) assert.ok(!left.has(digest));
      assert.equal(archives(w, of).state, "being_written");

      fails = () => false;
      w.clock.advance(60 * 60_000);
      await runCaseFiles(w);
      await sound(w, of);
      assert.equal(await armCaseFiles(w.publication), null);
      // What stopped the archives once doesn't stop them for good: a second document goes, and they are written again.
      const next = { case: of, entry: await place(w, of, documentDeletion(LEASE)) };
      await runCaseFiles(w);
      assert.ok(destroyedAt(w.publication, next) !== null);
      await sound(w, of);
      assert.equal(value(caseFileOf(w.publication, at(of))).deleted.length, 4);
    },
});
