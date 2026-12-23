// What capture declares of its tables, its ops and its limits, held to what its contract says may leave, what a purge
// clears, who may call, and what a member is told before a file is added.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.CAPTURE_PACKAGE;
const where = (holds: (table: (typeof tables)[number]) => boolean) =>
  tables
    .filter(holds)
    .map((table) => String(table.name))
    .sort();
const ops = Object.values(contract).flatMap((item) =>
  typeof item === "object" && item !== null && "description" in item && "classes" in (item.description as object)
    ? [describeOp(item as unknown as Op<unknown, never, never, "look">)]
    : [],
);

// canon:fycvfs — A project's interest in material is a property of the project
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("what captures were for, requests, uploads and suggestions never leave, and what is derived travels as its rule", () => {
  const never = where(({ exportClass }) => exportClass === "never");
  for (const kept of ["asked_for", "request", "upload", "suggestion", "waiting_file", "remains", "copy_refused"])
    assert.ok(never.includes(kept), kept);
  assert.deepEqual(
    where(({ derivedFrom }) => derivedFrom.length > 0),
    ["companion", "digest", "link", "page_plan"],
  );
  assert.deepEqual(
    where(({ exportClass }) => exportClass === "administrators_only"),
    ["gone", "last_number", "still_held", "still_holder"],
  );
  assert.deepEqual(
    Object.keys(contract.CAPTURE_READINGS.tables).sort(),
    where(({ exportClass, derivedFrom }) => exportClass !== "never" && derivedFrom.length === 0),
  );
});

test("an exported row of a held file names it, by its digest and size, as a captured file", () => {
  const read = contract.CAPTURE_READINGS.tables.held_file?.read;
  const named = read?.({ capture: "a".repeat(64), bytes: 7 }, "corpus")?.names;
  assert.deepEqual(named, [{ held: "file", files: "captured", sha256: "a".repeat(64), size: 7 }]);
  assert.equal(read?.({ capture: null }, "corpus"), null);
});

test("a purge spares only the account of which files are held, by which those it orphans are found, what waits in the inbox, and the last numbers given", () => {
  assert.deepEqual(
    where(({ purge }) => purge === "exempt"),
    ["file", "last_number", "sweep", "waiting_file"],
  );
});

// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
// canon:08pw87 — Only an authenticated member releases an item, in their own signed-in session
test("the assistant looks and proposes alone, no other machine calls, and a release is attested", () => {
  assert.equal(ops.length, 48);
  const open = (to: string) => ops.filter(({ classes }) => classes.includes(to as never));
  assert.deepEqual(
    open("assistant")
      .filter(({ nature }) => nature !== "look")
      .map(({ name }) => String(name))
      .sort(),
    ["flag_for_redaction", "request_capture", "suggest_held_capture"],
  );
  assert.deepEqual([...open("scheduler"), ...open("operator"), ...open("stranger")], []);
  const rung = (name: string) => ops.find((op) => String(op.name) === name)?.weight;
  assert.equal(rung("release_documents")?.rung, "attested");
  assert.equal(rung("expunge_document")?.neverUndone, true);
  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  assert.deepEqual(
    ops
      .filter(({ weight }) => weight?.effectOutside)
      .map(({ name }) => String(name))
      .sort(),
    ["ask_for_capture", "capture_address", "retry_capture_request", "take_over_capture_request"],
  );
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:s3h044 — A published size limit counts a megabyte as 1,048,576 bytes, and a file's size is stated in the same unit as its limit
test("the limits stated before a file is added are the published ones", () => {
  const mib = 1_048_576;
  assert.deepEqual(contract.CAPTURE_LIMITS, {
    pdf: 100 * mib,
    text: 100 * mib,
    sheet: 50 * mib,
    image: 50 * mib,
    archive: 500 * mib,
    other: 100 * mib,
    documentPages: 5000,
    sheetRows: 1_048_576,
    archiveUnpacked: 2048 * mib,
    archiveFiles: 10_000,
    archiveDepth: 3,
  });
  assert.ok(Object.isFrozen(contract.CAPTURE_LIMITS));
});

// canon:y3v11t — A canonical id is assigned at creation and never changes
test("a document's id is opaque, and one once written with a sequence and a slug still reads", async () => {
  const { parseId } = await import("@civicsmith/kernel-grammar");
  assert.equal(parseId(contract.INFORMATION_ID, "INFO-2026-0004-council-minutes").ok, true);
  assert.equal(contract.INFORMATION_ID.form, "opaque");
  assert.equal(contract.CAPTURE_REQUEST_ID.form, "opaque");
});
