// How a case says that a paper a member brought in reached the team: an office gave it, or nobody did; and that nothing
// the member wrote of it then goes along.
import assert from "node:assert/strict";
import { captureAccountStatement, NS_RATIFY } from "@civicsmith/found-signatures";
import { type FileStated, filesInArchive } from "@civicsmith/intake-gathering";
import { addCaptureAccount } from "@civicsmith/intake-review";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { GivenAs } from "@civicsmith/kernel-provenance";
import { chooseCredit } from "@civicsmith/slice-case-evidence";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, MINUTE, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture, gatheringOf } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { digestOf, keyOf, sign } from "@civicsmith/world/keys";
import { composed, drafted, finding, judged, LICENSES_AT, rowFrom, tarred, wants } from "./support.ts";
import { world } from "./world.ts";

const JANE = "Jane, a friend";
const CLERK = "the Town Clerk's office";
const CERTIFICATE = "No vote was taken before 1 September 2026.";
const TEAM = { member: { level: "team" } };

/** Brings a paper in as handed over by whom the words say, in the hand of somebody the custody notes name. */
const handed = (
  w: World,
  from: string,
  gave: GivenAs,
  given: Pick<Partial<FileStated>, "name"> & { readonly file?: Uint8Array; readonly address?: string } = {},
  who: Who = "ann",
) => {
  const { file = CERTIFICATE, address, ...named } = given;
  const where = address === undefined ? { custody: `${JANE} kept it in a drawer` } : { address };
  return bring(w, file, { ...named, arrival: { came: "given", from, where, gave } }, who);
};
/** The case over a finding that rests on the paper, what it states of the paper, and the checks it fails. */
async function stated(w: World, document: string, byName: Who | null = null) {
  const draft = await drafted(w, [await finding(w, [document])], [document]);
  const on = { project: TIPS, draft, for: "everything_else" } as const;
  if (byName !== null)
    await w.done(byName, chooseCredit, { on, credit: { level: "name" }, reason: "I stand by what I signed." });
  const made = await composed(w, draft);
  const [one] = made.evidence.facts.materials ?? assert.fail(`no material: ${wants(made).join(", ")}`);
  if (one === undefined || one.is === "observation") assert.fail("no document");
  const { faults, notices } = await judged(w, made);
  const all = JSON.stringify([made.evidence, made.document, faults, notices]);
  assert.ok(!all.includes("Jane") && !all.includes("drawer"), "what the member wrote goes nowhere");
  return { one, custody: one.custody.map(({ who, did }) => [who, did]), failed: faults.map(({ check }) => check) };
}

/** What a case over a register's cited row says of the file it was read from, and all that it says of the document. */
async function extracted(w: World, document: string, address: string) {
  const target = { kind: "content", document, address };
  const made = await composed(w, await drafted(w, [await finding(w, [{ target } as never])], []));
  const [one] = made.evidence.facts.materials ?? assert.fail(`no material: ${wants(made).join(", ")}`);
  const row = (one?.travels.as === "register_extract" ? one.travels.rows[0] : null) ?? assert.fail("no row");
  return { all: JSON.stringify(one), file: row.file };
}

export const Cases = casesObject({
  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "what an office gave is told with the office and who brought it in, and the case lacks nothing of how it came":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await handed(w, CLERK, "office");
      const { one, custody, failed } = await stated(w, document);
      assert.deepEqual(one.source, { named: CLERK, basis: "gave_it" });
      assert.deepEqual(custody, [
        [{ named: CLERK }, "gave it to the team"],
        [TEAM, "brought it into the team's record"],
      ]);
      const [first] = one.custody;
      assert.ok(first !== undefined && "at" in first && first.at === null, "nobody knows when they handed it over");
      assert.ok(!failed.includes("custody_incomplete"));
    },

  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "what nobody gave is told as the member took it, without the name they wrote, and the case lacks nothing of how it came":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await handed(w, JANE, "no_one");
      const { one, custody, failed } = await stated(w, document);
      assert.deepEqual(one.source, { named: "the team", basis: "consent" });
      assert.deepEqual(custody, [[TEAM, "took it from a public place, and brought it into the team's record"]]);
      assert.ok(!failed.includes("custody_incomplete"));
    },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "where somebody unnamed gave the same paper first, an office's arrival alone is told and no hour of theirs": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const link = { name: "Jane to Ann.txt", address: "https://files.example.org/Jane/certificate" };
    const { document } = await handed(w, JANE, "person", link);
    await givenBySomeone(w, document);
    const before = new Date(w.clock.now()).toISOString().slice(0, 16);
    await w.pass(90 * MINUTE);
    assert.equal((await handed(w, CLERK, "office", { name: "certificate.txt" })).document, document);
    const { one, custody, failed } = await stated(w, document);
    assert.deepEqual(one.source, { named: CLERK, basis: "gave_it" });
    assert.deepEqual([one.title, one.origin], ["certificate.txt", null]);
    assert.ok(!failed.includes("self_attested_undisclosed"), "no archive's copy is missed of a link that isn't told");
    assert.equal(custody.length, 2);
    assert.ok(!JSON.stringify(one).includes(before), "the hour at which theirs came");
  },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "a paper that stood in the archive of somebody unnamed, and that an office gave by itself, isn't said to have been cut from any":
    async (state, env) => {
      const w = world(state, env);
      const archive = await handed(w, JANE, "person", {
        file: tarred({ "Jane/certificate.txt": CERTIFICATE }),
      });
      const { entries } = value(filesInArchive(gatheringOf(w), archive.document, null, 10));
      const [document] = entries.items.flatMap(({ state: is }) => ("document" in is ? [String(is.document)] : []));
      await w.pass(90 * MINUTE);
      assert.equal((await handed(w, CLERK, "office")).document, document);
      const { one, custody } = await stated(w, document ?? "");
      assert.equal(one.title, "minutes.txt", "its name from the office, and not the one in that archive");
      assert.deepEqual(one.source, { named: CLERK, basis: "gave_it" });
      assert.deepEqual(custody, [
        [{ named: CLERK }, "gave it to the team"],
        [TEAM, "brought it into the team's record"],
      ]);
    },

  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:51xhbz — How a firsthand observation is attributed is the member's choice among four levels
  "of a member's signed accounts the case shows that of the copy fetched, and not that of how somebody unnamed's came":
    async (state, env) => {
      const w = world(state, env);
      const key = await keyOf(w, "bo");
      const signs = async (document: string, words: string) => {
        const digest = digestOf(sha256(bytesOf(CERTIFICATE)));
        const signature = await sign(key, NS_RATIFY, captureAccountStatement(digest, words));
        await w.done("bo", addCaptureAccount, { document, words, signature, key: key.key } as never);
      };
      const { document } = await handed(w, JANE, "person", { name: "Jane to Bo.txt" }, "bo");
      await signs(document, "Jane came to my door with it.");
      await w.pass(90 * MINUTE);
      const address = "https://port.example.org/certificate";
      assert.equal((await capture(w, address, CERTIFICATE, "bo")).document, document);
      const words = "I saved it from the Port's page.";
      await signs(document, words);
      const { one } = await stated(w, document, "bo");
      assert.equal(one.origin, address);
      const signed = one.attestations.flatMap((by) => (by.by === "member" && by.signed !== null ? [by.signed] : []));
      assert.deepEqual(
        signed.map(({ statement }) => statement),
        [words],
      );
    },

  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "the extract of a register's file that an office gave tells nothing of somebody unnamed who had given it, or of the address they sent it by":
    async (state, env) => {
      const w = world(state, env);
      const text = "7|Harbor Tugs|10.00\n8|Quay Cranes|20.00\n";
      const file = new TextEncoder().encode(text);
      const link = { file, name: "licenses.txt", address: "https://files.example.org/Jane/licenses.txt" };
      const { document } = await handed(w, JANE, "person", link);
      await givenBySomeone(w, document);
      const before = new Date(w.clock.now()).toISOString().slice(0, 16);
      await w.pass(90 * MINUTE);
      const read = new Date(w.clock.now()).toISOString().slice(0, 16);
      const { address, document: kept } = await rowFrom(w, document);
      await w.pass(90 * MINUTE);
      assert.equal((await handed(w, CLERK, "office", { file, name: "licenses.txt" })).document, document);
      const { all, file: its } = await extracted(w, kept, address);
      const { origin, inside } = its;
      assert.deepEqual([origin.came, "published" in origin && origin.published, inside], ["given", null, null]);
      assert.ok(!all.includes("Jane") && !all.includes(before), all);
      assert.ok(!all.includes(read), "the hour its rows were kept at, before the office gave it");
    },

  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "the extract of a register's file that was fetched as well as given by somebody unnamed tells the copy fetched alone":
    async (state, env) => {
      const w = world(state, env);
      const text = "7|Harbor Tugs|10.00\n8|Quay Cranes|20.00\n";
      const { document } = await handed(w, JANE, "person", {
        file: new TextEncoder().encode(text),
        name: "licenses.txt",
        address: "https://files.example.org/Jane/licenses.txt",
      });
      await givenBySomeone(w, document);
      const before = new Date(w.clock.now()).toISOString().slice(0, 16);
      const { address, document: kept } = await rowFrom(w, document);
      await w.pass(90 * MINUTE);
      assert.equal((await capture(w, LICENSES_AT, text, "bo")).document, document);
      const { all, file } = await extracted(w, kept, address);
      assert.deepEqual([file.origin.came, "address" in file.origin && file.origin.address], ["served", LICENSES_AT]);
      assert.ok(!all.includes("Jane") && !all.includes(before), all);
    },
});
