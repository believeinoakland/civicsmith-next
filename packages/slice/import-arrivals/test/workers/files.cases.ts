// Bringing a case in from files a member holds, whole or in part, and completing one that lacks something.
import assert from "node:assert/strict";
import { releaseHold, standingHolds, takeBackRelease } from "@civicsmith/intake-file-safety";
import { limitToProjects } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import * as I from "@civicsmith/slice-import";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  type CasesEnv,
  caseOf,
  DAY,
  DREDGED,
  dredging,
  encoded,
  finding,
  gate,
  HOUR,
  LEASE,
  LEASED,
  LETTER,
  LETTER_BYTES,
  legOnLetter,
  letter,
  newKey,
  pack,
  pathOf,
  TIPS,
  tampered,
  type World,
  world,
} from "./support.ts";

const why = (given: C.Bringing): string => (given.state === "failed" ? given.why : given.state);
const lease = pathOf({ is: "original", material: LEASE });
const missing = (at: I.ImportedRef): C.BringingFor => ({ for: "missing", at });
const marks = async (w: World, at: I.ImportedRef) =>
  Object.fromEntries((await w.findings(at)).map(({ ref, mark }) => [ref.finding, mark]));

export const Cases = casesObject({
  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  "archives sent in any order bring a case in, and a page that never answers stops nothing": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const packed = await pack(caseOf(), key, { partOf: (path) => (path === lease ? 2 : 1) });
    const { bringing, state: begun } = await w.done("ann", C.openBringing, {
      what: { for: "edition", into: "beside", again: false },
      publisher: null,
    });
    assert.equal(begun, "taking_files");
    for (const bytes of [...packed.parts].reverse()) {
      const { file, piecesHeld }: C.FileGiven = await w.done("ann", C.addFile, {
        bringing,
        name: null,
        bytes: bytes.length,
      });
      assert.equal(piecesHeld, 0);
      const put = (): Promise<C.FileGiven> => w.done("ann", C.putPiece, { bringing, file, index: 0, bytes });
      assert.equal((await put()).piecesHeld, 1);
      // The piece last kept may be given again.
      assert.equal((await put()).piecesHeld, 1);
    }
    await w.done("ann", C.finishFiles, { bringing });
    await w.pass(DAY);
    const at = w.editionIn(await w.bringing(bringing));
    const edition = await w.shown(at);
    assert.deepEqual([edition.shown, edition.from, edition.marks.recreated], ["publisher_unread", null, 3]);
    assert.deepEqual(edition.check?.keys, { none: "publisher_unread" });
    assert.equal(edition.publisher.lists, null);
  },

  "what is sent is held to its place, its size and its sender": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const what = { for: "edition", into: "beside", again: false } as const;
    const { bringing } = await w.done("ann", C.openBringing, { what, publisher: null });
    const add = (bytes: number, who: "ann" | "bo" = "ann") =>
      w.refused(who, C.addFile, { bringing, name: "a.zip", bytes });
    assert.equal(await add(524_288_001), "file_over_limit");
    assert.equal(await add(5, "bo"), "bringing_unknown");
    assert.equal(await w.refused("ann", C.finishFiles, { bringing }), "files_incomplete");
    const { file } = await w.done("ann", C.addFile, { bringing, name: "a.zip", bytes: 5 });
    const put = (given: object) =>
      w.refused("ann", C.putPiece, { bringing, file, index: 0, bytes: encoded("12345"), ...given });
    assert.equal(await put({ index: 1 }), "piece_malformed");
    assert.equal(await put({ bytes: encoded("123") }), "piece_malformed");
    assert.equal(await put({ file: 9 }), "piece_malformed");
    assert.equal(await w.refused("ann", C.finishFiles, { bringing }), "files_incomplete");
    assert.equal(await put({}), "accepted");
    assert.equal(await put({ bytes: encoded("54321") }), "piece_malformed");
    await w.done("ann", C.finishFiles, { bringing });
    assert.equal(await add(5), "bringing_standing");
    await w.settle();
    const ended = await w.bringing(bringing);
    assert.ok(ended.state === "failed" && ended.why === "not_a_case_file");
    assert.deepEqual([ended.opening?.code, ended.opening?.parts.length], ["not_a_case_file", 1]);
    assert.deepEqual(await w.said(), [["bringing_ended", "nothing_brought"]]);
    w.here.idle.add("ann");
    for (const op of [C.finishFiles, C.takeUpBringing, C.stopBringing] as readonly (typeof C.finishFiles)[])
      assert.equal(await w.refused("ann", op, { bringing }), "capability_missing");
    assert.equal(await add(5), "capability_missing");
    assert.equal(await put({}), "capability_missing");
    assert.equal(await w.refused("ann", C.openBringing, { what, publisher: null }), "capability_missing");
  },

  "no more files than one bringing in takes are sent, and one that waits for them a week is dropped": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const what = { for: "edition", into: "beside", again: false } as const;
    const { bringing } = await w.done("ann", C.openBringing, { what, publisher: null });
    for (let i = 0; i < I.IMPORT_LIMITS.files; i += 1)
      await w.done("ann", C.addFile, { bringing, name: null, bytes: 1 });
    assert.equal(await w.refused("ann", C.addFile, { bringing, name: null, bytes: 1 }), "files_over_limit");
    await w.pass(6 * DAY);
    assert.equal((await w.bringing(bringing)).state, "taking_files");
    await w.pass(2 * DAY);
    assert.equal(why(await w.bringing(bringing)), "files_never_came");
  },

  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  "a signed text that is not the one listed is refused, so that a sound copy finds its place free": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const packed = await pack(caseOf(), key);
    const other = await pack(caseOf({ title: "Another lease" }), key);
    const altered = await tampered(packed, { [pathOf({ is: "case_document" })]: other.text });
    const ended = await w.send(altered.parts);
    assert.ok(ended.state === "failed" && ended.why === "document_altered" && ended.given === sha256(other.text));
    w.editionIn(await w.send(packed.parts));
  },

  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  "what a case lacks or holds altered is completed by the file itself, sent or held by the team": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const packed = await pack(caseOf(), key);
    const calculation = packed.manifest.files.find(({ path }) => path.includes("calc"))?.path ?? assert.fail();
    const damaged = await tampered(packed, { [lease]: null, [calculation]: "something else" });
    const at = w.editionIn(await w.send(damaged.parts));
    assert.deepEqual(await marks(w, at), {
      [LEASED]: "recreated",
      [DREDGED]: "did_not_recreate",
      "INQ-2026-0003-gate-locked": "recreated",
    });
    assert.deepEqual(await w.said(), [["bringing_ended", "some_did_not"]]);
    const [, held] = await w.materials(at);
    assert.deepEqual(held?.held, { state: "not_come", cause: { why: "not_sent" } });

    assert.equal(why(await w.send([encoded("nothing it names")], missing(at))), "nothing_missing");
    const sound = packed.files.get(calculation) ?? assert.fail();
    const mended = await w.send([sound], missing(at));
    assert.ok(mended.state === "done" && mended.held === "added" && mended.what === "missing");
    assert.equal((await marks(w, at))[DREDGED], "recreated_in_part");
    assert.ok((await w.said()).some(([, code]) => code === "files_added"));

    // A document of the team's own is known by its bytes, once it is released.
    const minutes = packed.files.get(lease) ?? assert.fail();
    const document = await w.upload(minutes);
    const complete = (given: string) => w.ask("ann", C.completeWith, { at, document: given });
    const done = await complete(document);
    assert.ok(done.ok && done.value.state === "checking");
    await w.settle();
    assert.equal((await marks(w, at))[DREDGED], "recreated");
    const [, now] = await w.materials(at);
    assert.deepEqual(now?.held, { state: "filed", document });
    // What every member sees rests on it now, so it can't be limited to some.
    const limit = { documents: [document], projects: [TIPS], reason: "It was given in confidence." };
    assert.equal(await w.refused("ann", limitToProjects, limit), "rests_elsewhere");
    // It is wanted no longer.
    const again = await complete(document);
    assert.ok(!again.ok && again.code === "document_not_wanted");
    const did = (await w.history(at)).map((act) => act.did);
    assert.deepEqual(
      did.filter((one) => one !== "checked"),
      ["document_added", "files_added", "brought_in"],
    );
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:343836 — A write over a stale base is never silently applied
  "a document that goes out of use while its bytes are read completes nothing": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const packed = await pack(caseOf(), await newKey());
    const altered = await tampered(packed, { [lease]: null });
    const at = w.editionIn(await w.send(altered.parts));
    const bytes = packed.files.get(lease) ?? assert.fail();
    w.verdicts.set(sha256(bytes), ["Win.Test"]);
    const document = await w.upload(bytes);
    const complete = () => w.refused("ann", C.completeWith, { at, document });
    assert.equal(await complete(), "document_not_wanted");
    const { items } = await w.done("ann", standingHolds, { after: null, limit: 5 });
    const hold = { hold: items[0]?.hold ?? assert.fail(), reason: "It is a false find." };
    for (const who of ["ann", "bo"] as const) await w.done(who, releaseHold, hold);
    let isBack: Promise<unknown> | null = null;
    w.here.bucketDown = () => {
      isBack ??= w.done("bo", takeBackRelease, hold);
      return false;
    };
    assert.equal(await complete(), "document_not_wanted");
    assert.notEqual(isBack, null);
    await isBack;
    assert.ok((await w.history(at)).every(({ did }) => did !== "document_added"));
  },

  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  // canon:wtjztg — The evidence stays shared, with named exceptions
  "the original of what a case only names completes it, but not from a document some may not see": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const document = caseOf({
      chain: [finding(), dredging({ legs: [...dredging().legs, legOnLetter()] }), gate()],
      materials: [...caseOf().materials, letter()],
    });
    const at = w.editionIn(await w.send((await pack(document, key)).parts));
    assert.equal((await marks(w, at))[DREDGED], "recreated_in_part");
    const named = async () => (await w.materials(at)).find(({ sha256: sha }) => sha === LETTER)?.held;
    assert.deepEqual(await named(), { state: "not_carried" });
    const held = await w.upload(LETTER_BYTES, { limitedTo: [TIPS] });
    const complete = (given: string) => w.refused("ann", C.completeWith, { at, document: given });
    assert.equal(await complete(held), "document_not_wanted");
    assert.equal(await complete("INFO-2026-0"), "document_not_wanted");
    assert.equal(why(await w.send([LETTER_BYTES], missing(at))), "done");
    assert.notEqual((await marks(w, at))[DREDGED], "did_not_recreate");
    assert.deepEqual(await named(), { state: "held_back" });
  },

  // canon:ndm7nh — The case file's format is published and versioned, under an open specification
  "a case of a format this copy doesn't read, or parts of several, is refused for the checker's reason": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const packed = await pack(caseOf(), key);
    const other = await pack(caseOf({ title: "Another lease" }), key);
    assert.equal(why(await w.send([...packed.parts, ...other.parts])), "several_case_files");
    const textless = await tampered(packed, { [pathOf({ is: "case_document" })]: null });
    const lacks = await w.send(textless.parts);
    assert.ok(lacks.state === "failed" && lacks.opening?.code === "document_missing");
    // The text sent beside the archive opens it.
    w.editionIn(await w.send([...textless.parts, encoded(packed.text)]));
    assert.equal(
      await w.refused("ann", C.openBringing, {
        what: missing({ imported: "IMPT-2026-x" as never, edition: 1 }),
        publisher: null,
      }),
      "import_unknown",
    );
    assert.equal(
      await w.refused("ann", C.openBringing, {
        what: { for: "edition", into: "beside", again: false },
        publisher: "nowhere",
      }),
      "address_malformed",
    );
  },

  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  "an altered copy that comes late takes no sound file's place, and one sent for nothing lacking ends so": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const packed = await pack(caseOf(), await newKey());
    const at = w.editionIn(await w.send((await tampered(packed, { [lease]: null })).parts));
    // The first waits for a publisher that never answers, while the second brings the sound file.
    const { bringing } = await w.done("ann", C.openBringing, {
      what: missing(at),
      publisher: "https://gone.example.org/",
    });
    const [altered] = (await tampered(packed, { [lease]: "something else" })).parts;
    assert.ok(altered !== undefined);
    const { file } = await w.done("ann", C.addFile, { bringing, name: null, bytes: altered.length });
    await w.done("ann", C.putPiece, { bringing, file, index: 0, bytes: altered });
    await w.done("ann", C.finishFiles, { bringing });
    await w.settle();
    const waits = await w.bringing(bringing);
    assert.ok(waits.state === "coming" && waits.waits?.why === "source_failed");
    await w.send([packed.files.get(lease) ?? assert.fail()], missing(at));
    await w.accepts(at);
    await w.pass(DAY);
    assert.equal(why(await w.bringing(bringing)), "nothing_missing");
    assert.equal((await marks(w, at))[DREDGED], "recreated");
    assert.equal((await w.materials(at))[1]?.held.state, "held_back");
    assert.equal((await w.findings(at))[1]?.acceptance?.stands.is, "in_force");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file of whose bytes another is being removed is waited for, and the run ends": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const packed = await pack(caseOf(), await newKey());
    // A removal of the same bytes was stopped part way.
    const now = w.clock.now();
    state.storage.sql.exec(
      `INSERT INTO "${w.tableOf("slice_import_keeping", "drop_file")}" (sha, going, due) VALUES (?, ?, ?)`,
      LEASE,
      now,
      now + DAY,
    );
    const begun = await w.send(packed.parts);
    assert.ok(begun.state === "coming" && begun.waits?.why === "files_unavailable");
    await w.pass(HOUR);
    const at = w.editionIn(await w.bringing(begun.bringing));
    assert.equal((await w.shown(at)).marks.recreated, 3);
  },
});
