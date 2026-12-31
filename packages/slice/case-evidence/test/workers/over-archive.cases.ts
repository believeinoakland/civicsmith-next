// A timestamp held over an archive, for a file cut from it: what a case may tell of it while that archive travels with the
// file, and that it is told nothing of any other. No authority is asked: each timestamp is put there as the team holds one.
import assert from "node:assert/strict";
import { ATTESTATIONS_PACKAGE } from "@civicsmith/intake-attestations";
import { captureAddress, filesInArchive } from "@civicsmith/intake-gathering";
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type Attribution, run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, bytesOf, DAY, SECOND, value, type World } from "@civicsmith/world";
import { bring, gatheringOf } from "@civicsmith/world/intake-capture";
import { pagesOf } from "@civicsmith/world/intake-fetch";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { draftOn } from "@civicsmith/world-drafts";
import * as C from "../../contract.ts";
import { finding, lookThrough, on, pinned } from "./support.ts";
import { evidenceOf, world } from "./world.ts";
import { zipped } from "./zip.ts";

type Told = Extract<C.MaterialHere, { readonly own: Sha256Hex }>;
const told = async (w: World, draft: string, document: string): Promise<Told> => {
  const one = (await pinned(w, draft)).materials.find(({ material }) => material === document);
  return one !== undefined && "own" in one ? one : assert.fail(JSON.stringify(one));
};
type Files = Parameters<typeof zipped>[0];
/** Has ann capture an archive that an address serves: itself, and what is held of each file in it. */
async function archived(w: World, name: string, files: Files) {
  const [address, body] = [`https://port.example/${name}.zip`, zipped(files)];
  pagesOf(w).set(address, { type: "application/zip", body });
  const ended = await w.done("ann", captureAddress, {
    ...{ address, page: "as_served", archiveSave: "declined", signIn: null },
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
  });
  await w.settle();
  const archive = ended.outcome === "captured" ? ended.document : assert.fail(JSON.stringify(ended));
  const { entries } = value(filesInArchive(gatheringOf(w), archive as Id<string>, null, 10));
  const cut = entries.items.map(({ state }) => ("document" in state ? String(state.document) : assert.fail("not cut")));
  return { document: String(archive), capture: sha256(body), cut };
}
/** Puts a timestamp there as held over a capture, whose token is these words; answers its token's digest. */
function stamped(
  w: World,
  over: { readonly document: string; readonly capture: Sha256Hex },
  words: string,
  { asked, arrival = "not_given" }: { readonly asked: Instant; readonly arrival?: "given" | "not_given" },
): Sha256Hex {
  const { name, tables } = ATTESTATIONS_PACKAGE;
  const table = tables.find((one) => String(one.name) === "attestation") ?? assert.fail("no such table");
  const by = { producedBy: { component: name, version: "0.0.1" }, actor: actor("ann") } as Attribution;
  const [token, digest] = [bytesOf(words), sha256(bytesOf(words))];
  // Numbered below all that the package numbers itself.
  const number = -Number.parseInt(digest.slice(0, 8), 16);
  value(
    transact(w.holds(ATTESTATIONS_PACKAGE).store, by, (tx) =>
      run(
        tx,
        sql`INSERT INTO ${table} (attestation, capture, document, kind, service, states, token_digest, token, asked, arrival, at) VALUES (${number}, ${over.capture}, ${over.document}, 'timestamp', 'A stand-in', ${asked}, ${digest}, ${token}, 'at_capture', ${arrival}, ${asked})`,
      ),
    ),
  );
  return digest;
}
const LEASE = ["a.txt", bytesOf("The Board approved the lease.")] as const;
const PIXEL = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="),
  (letter) => letter.charCodeAt(0),
);
const tokensOf = ({ files }: Told) => files.flatMap(({ is, sha256: digest }) => (is === "attestation" ? [digest] : []));

export const Cases = casesObject({
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
  "the archive's timestamp is told of a file with which the archive travels, as the archive's and with its token, beside a later one of the file's own":
    async (state, env) => {
      const w = world(state, env);
      const other = ["b.txt", bytesOf("The clerk read the lease aloud.")] as const;
      const archive = await archived(w, "files", [LEASE, other]);
      const [cut = "", beside = ""] = archive.cut;
      const asked = at(w.clock.now());
      const token = stamped(w, archive, "over the archive", { asked });
      const draft = await draftOn(w, [{ question: await finding(w, [cut]) }]);
      await lookThrough(w, draft, cut);
      // While nobody looked through its other file the archive stays behind, and nothing is told of it.
      const without = await told(w, draft, cut);
      assert.deepEqual([without.confirmed.overArchive, tokensOf(without)], [null, []]);
      assert.equal(JSON.stringify(without).includes(archive.capture), false);

      await lookThrough(w, draft, beside);
      const one = await told(w, draft, cut);
      const stands = { by: "timestamp", over: "container", authority: "A stand-in", at: asked, token };
      assert.deepEqual([one.confirmed.overArchive, one.confirmed.shown, tokensOf(one)], [stands, [], [token]]);
      assert.deepEqual(one.confirmed.lacking, ["timestamp", "archive_save"]);
      const file = { sha256: token, material: cut as Id<string>, is: "attestation" } as const;
      const read = value(await C.bytesOf(evidenceOf(w), await w.as("ann"), file, { offset: 0, length: 100 }));
      assert.deepEqual([...read.bytes], [...bytesOf("over the archive")]);
      // Asked again, the file lacks a public copy alone.
      const { made } = await w.done("ann", C.readyEvidence, { ...on(draft), after: null });
      assert.deepEqual(made, [{ document: cut, lacking: ["archive_save"], waits: false }]);

      await w.pass(DAY);
      const itself = { document: cut, capture: one.own };
      const later = stamped(w, itself, "over the file", { asked: at(w.clock.now()) });
      const both = await told(w, draft, cut);
      assert.deepEqual([both.confirmed.overArchive, tokensOf(both)], [stands, [later, token]]);
      assert.deepEqual(both.confirmed.lacking, ["archive_save"]);
      // One of the file's own that was asked for before is all that is told.
      const first = stamped(w, itself, "over the file at first", { asked: at(Date.parse(asked) - 60 * SECOND) });
      const alone = await told(w, draft, cut);
      assert.deepEqual([alone.confirmed.overArchive, tokensOf(alone)], [null, [first]]);
    },

  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  "nothing is told of a timestamp over another archive than the one that travels, nor of one for what a person gave":
    async (state, env) => {
      const w = world(state, env);
      const asked = at(w.clock.now());
      // With a picture in it an archive never travels.
      const stays = await archived(w, "stays", [LEASE, ["sign.png", PIXEL]]);
      const travels = await archived(w, "travels", [LEASE]);
      const [cut = ""] = travels.cut;
      assert.equal(stays.cut[0], cut);
      stamped(w, stays, "over the one that stays", { asked });
      const draft = await draftOn(w, [{ question: await finding(w, [cut]) }]);
      await lookThrough(w, draft, cut);
      const one = await told(w, draft, cut);
      assert.ok(one.files.some(({ is, sha256: digest }) => is === "container" && digest === travels.capture));
      assert.deepEqual([one.confirmed.overArchive, tokensOf(one)], [null, []]);
      stamped(w, travels, "for what somebody gave", { asked, arrival: "given" });
      assert.equal((await told(w, draft, cut)).confirmed.overArchive, null);
    },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "on a day whose hours the case may not tell the archive's timestamp is told by its day, and is left out with the file's own":
    async (state, env) => {
      const w = world(state, env);
      const archive = await archived(w, "files", [LEASE]);
      const [cut = ""] = archive.cut;
      const asked = at(w.clock.now());
      stamped(w, archive, "over the archive", { asked });
      const given = await bring(w, "A letter about the lease.\n");
      await givenBySomeone(w, given.document);
      const draft = await draftOn(w, [{ question: await finding(w, [cut, given.document]) }]);
      await lookThrough(w, draft, cut);
      const over = async () => (await told(w, draft, cut)).confirmed.overArchive;
      assert.equal((await over())?.at, asked.slice(0, 10));
      const out = { ...on(draft), document: cut, what: "timestamp" } as const;
      await w.done("ann", C.leaveOutOfCase, { ...out, leftOut: true });
      assert.equal(await over(), null);
      await w.done("ann", C.leaveOutOfCase, { ...out, leftOut: false });
      assert.equal((await over())?.at, asked.slice(0, 10));
    },
});
