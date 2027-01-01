// A copy with parts covered told from its original, an upload gone on with by another file, a file held back as it is
// added, and an account removed for good.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import type { GradeNote } from "@civicsmith/intake-capture";
import { add } from "../src/add.ts";
import { file } from "../src/file.ts";
import { AT, drawn, page, yes } from "./drawing.ts";

const DOCUMENT = "INFO-2026-0000000000000001";
const COPY = "c0".repeat(32);
const GRADE: GradeNote = {
  ...{ letter: "B", rests: "fetched", by: null, coAttested: true, owed: [], lowered: false, unprotected: false },
  gap: "no_replayable_archive",
};
const SAFETY = {
  ...{ document: DOCUMENT, file: COPY, use: { use: "released" }, holds: [], latestScan: null, deeperCheck: null },
  threat: { threat: "high", reasons: ["not_fetched"], active: [] },
  deeperTools: { tools: null, why: "no_tool_on", askInstead: null },
  copyTools: { tools: null, why: "no_tool_on", askInstead: null },
  original: { opens: "after_warnings", confirm: ["own_device"], scanFirst: false },
};

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("the page of a copy with parts covered says what it is, and no risk of one that Civicsmith made", () => {
  const shown = (over: object, safety: object = {}) =>
    drawn(file, {
      subject: DOCUMENT,
      within: COPY,
      readings: {
        document: yes({ document: DOCUMENT, capture: "d", name: "lease.pdf", mediaType: null, entered: AT }),
        safety: yes({ ...SAFETY, ...safety }),
        view: yes({ of: "d", use: SAFETY.use, view: "not_begun" }),
        copy: yes(null),
        notes: page(),
        covered: yes({ redactions: [{ document: DOCUMENT, copy: COPY, made: "here", approved: null, ...over }] }),
      },
    }).keys;
  const says = (keys: readonly string[]) =>
    ["screen.file.covered-waits", "screen.file.held-with-it", "screen.file.high"].map((key) => keys.includes(key));
  assert.deepEqual(says(shown({})), [true, false, false]);
  // One that a member brought came from outside, and any other file held with the document is told as before.
  assert.deepEqual(says(shown({ made: "by_member" })), [true, false, true]);
  assert.deepEqual(says(shown({ copy: "another" })), [false, true, true]);
});

// canon:57kkxv — An upload is one capture under the digest of the whole file
test("an upload isn't gone on with by another file of the same size, and nothing of that is sent", async () => {
  const [own, other] = ["No vote was taken.", "One vote was taken"];
  const upload = {
    ...{ upload: "u1", name: "minutes.txt", bytes: own.length, partsHeld: 0, until: AT },
    sha256: createHash("sha256").update(own).digest("hex"),
  };
  const { acts } = drawn(add, { memory: { way: "file" }, readings: { uploads: yes([upload]) } });
  const again = acts.get("finish_upload") as unknown as {
    readonly first: (args: unknown, given: object, send: () => Promise<unknown>) => Promise<object>;
  };
  let sent = 0;
  const press = (words: string) =>
    again.first({ upload: "u1" }, { file: () => new File([words], "minutes.txt") }, async () => {
      sent += 1;
      return { written: {} };
    });
  assert.equal(own.length, other.length);
  assert.deepEqual(await press(other), { missing: "screen.add.not-same-file" });
  assert.equal(sent, 0);
  assert.deepEqual(await press(own), { upload: "u1" });
  assert.equal(sent, 1);
});

// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
test("a file that is held back is told so where it was added", () => {
  const filed = {
    ...{ outcome: "captured", document: DOCUMENT, page: null, earlier: null },
    grade: GRADE,
  };
  const keys = (use: object) =>
    drawn(add, { memory: { way: "file", filed }, readings: { safety: yes({ ...SAFETY, use }) } }).keys;
  assert.ok(keys({ use: "held", why: "scan_hold" }).includes("screen.add.held-back"));
  assert.equal(keys({ use: "released" }).includes("screen.add.held-back"), false);
});

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
test("a member's own account is removed for good on a ground, once they ask for that", () => {
  const account = { observation: "OBS-1", words: "The gate was open.", at: AT, keptTo: null, withdrawn: null };
  const offered = (memory: object) =>
    drawn(add, { memory: { way: "saw", ...memory }, readings: { accounts: page(account) } });
  assert.equal(offered({}).acts.has("expunge_observation"), false);
  const removing = offered({ removing: "OBS-1", ground: "confidential" }).acts.get("expunge_observation");
  assert.deepEqual(removing?.args({ typed: () => "", reason: "Told in confidence." }), {
    observation: "OBS-1",
    ground: { ground: "confidential" },
    reason: "Told in confidence.",
  });
});
