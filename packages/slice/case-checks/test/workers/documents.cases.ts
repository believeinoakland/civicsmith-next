// The documents a case states otherwise than as a page the team fetched: a photo, one released from a hold, one from a
// source who may be named, and a register's row.
import assert from "node:assert/strict";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import { recordDisclosure } from "@civicsmith/intake-sources";
import { sha256 } from "@civicsmith/kernel-grammar";
import { markPhoto } from "@civicsmith/slice-renditions";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { threatsOf } from "@civicsmith/world/intake-file-safety";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { composed, drafted, finding, LICENSES, LICENSES_AT, rowFrom, wants } from "./support.ts";
import { world } from "./world.ts";

/** A picture of one point. */
const PIXEL = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="),
  (letter) => letter.charCodeAt(0),
);
/** The one material a composed case states, a document. */
function documentOf(made: Awaited<ReturnType<typeof composed>>) {
  const [one] = made.evidence.facts.materials ?? assert.fail(`no material: ${wants(made).join(", ")}`);
  return one === undefined || one.is === "observation" ? assert.fail("no document") : one;
}

export const Cases = casesObject({
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  "a register's row goes along as an extract, with the file it was read from and the limit on its use": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document: file, bytes } = await capture(w, LICENSES_AT, "7|Harbor Tugs|10.00\n8|Quay Cranes|20.00\n");
    const { document, address } = await rowFrom(w, file);
    const target = { kind: "content", document, address };
    const draft = await drafted(w, [await finding(w, [{ target } as never])], []);
    const { travels, source, custody } = documentOf(await composed(w, draft));
    assert.deepEqual(source, { named: "board.example.gov", basis: "published_it" });
    assert.deepEqual(
      custody.map(({ who }) => who),
      [{ named: "board.example.gov" }, { named: "Civicsmith" }],
    );
    const row = (travels.as === "register_extract" ? travels.rows[0] : null) ?? assert.fail("no row");
    assert.deepEqual(
      row.cells.map(({ heading, written }) => [heading, written]),
      [
        ["NO", "7"],
        ["WHO", "Harbor Tugs"],
        ["FEE", "10.00"],
      ],
    );
    assert.deepEqual([row.file.sha256, row.useLimit], [sha256(bytes), LICENSES.useLimit]);
    assert.equal("address" in row.file.origin && row.file.origin.address, LICENSES_AT);
  },

  // canon:wzpvt6 — Every photo a case carries is checked by members before signing, and one whose format can't be covered stops the signing
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a photo waits for a member to check it, and then goes as its copy": async (state, env) => {
    const w = world(state, env);
    const { document, bytes } = await bring(w, PIXEL, { name: "sign.png" });
    const draft = await drafted(w, [await finding(w, [document])], []);
    assert.ok(wants(await composed(w, draft)).includes("photo_check"));
    await w.done("ann", markPhoto, { document, areas: [] });
    await w.pass(SECOND);
    const made = await composed(w, draft);
    const one = documentOf(made);
    assert.deepEqual([one.is, one.travels.as, one.text], ["photo", "photo_copy", null]);
    assert.ok(!made.files.some(({ sha256: digest }) => digest === sha256(bytes)));
  },

  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  "a document released from a hold says what was found and why two members released it, naming neither": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const text = "The Board approved the lease.";
    threatsOf(w).set(sha256(text), ["Heuristics.Macro"]);
    const { document } = await capture(w, "https://port.example.gov/minutes", text);
    const [hold] = (await w.done("ann", standingHolds, { after: null, limit: 1 })).items;
    const reasons = { ann: "It is the clerk's own macro.", bo: "I opened it, and it does nothing." };
    for (const who of ["ann", "bo"] as const)
      await w.done(who, releaseHold, { hold: hold?.hold ?? "", reason: reasons[who] });
    await w.settle();
    const made = await composed(w, await drafted(w, [await finding(w, [document])], [document]));
    const [released] = documentOf(made).releases;
    if (released?.how !== "members") assert.fail("not released by members");
    assert.deepEqual([...released.reasons], [reasons.ann, reasons.bo]);
    assert.deepEqual(
      released.found.map(({ name }) => name),
      ["Heuristics.Macro"],
    );
  },

  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "a source whose name the public can read already is named, with where, and how the document came is told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, "Nobody voted on the lease.");
    const source = (await givenBySomeone(w, document)) ?? assert.fail("no source");
    const address = "https://paper.example/lind";
    await w.done("ann", recordDisclosure, {
      source,
      revealed: { kind: "name", value: "Rosa Lind" },
      revealing: { how: "source" },
      knownTo: "public",
      publicAt: { address },
      evidence: { words: "She told the paper that she gave it.", cites: null },
      readers: ["ann"],
      supersedes: null,
      confirms: null,
    });
    const made = await composed(w, await drafted(w, [await finding(w, [document])], [document]));
    const one = documentOf(made);
    assert.deepEqual(one.source, { named: "Rosa Lind", basis: "already_public", citation: address });
    assert.deepEqual(
      one.custody.map(({ who, did }) => [who, did]),
      [
        [{ named: "Rosa Lind" }, "gave it to the team"],
        [{ member: { level: "team" } }, "brought it into the team's record"],
      ],
    );
    assert.deepEqual(made.withheld, []);
  },
});
