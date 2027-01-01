import assert from "node:assert/strict";
import { docketEntryAt } from "@civicsmith/slice-public-docket";
import { caseFileOf, destroyedAt, editionAsSigned, readPublishedFile } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, TIPS, value } from "@civicsmith/world-docket";
import { asCoveredCopy, fileOf, MINUTES, publish, published } from "@civicsmith/world-docket/cases";
import { held } from "@civicsmith/world-published/publishers";
import { beforeDeletion, deleteForCause } from "../../contract.ts";
import { deleted, deletionOf, placedBeside, preparedAndSigned, standing, stoppedAt, uncited } from "./support.ts";
import { type World, world } from "./world.ts";

const MINUTE = 60_000;
const RANGE = { offset: 0, length: 100 };
/** The files that a case file lists and no longer holds. */
const goneFrom = (w: World, at: { readonly case: string; readonly edition: number }) => {
  const { manifest, deleted: gone } = value(caseFileOf(w.publication, at as Parameters<typeof caseFileOf>[1]));
  const paths = new Set(gone.map((one) => one.path));
  return new Set(manifest.files.filter((one) => paths.has(one.path)).map((one) => one.sha256));
};

export const Cases = casesObject({
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "an owner is told what a document's deletion takes and what stays, and by what they were told it goes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    const second = {
      key: "after",
      question: finding.question.replace(/.$/, (last) => (last === "x" ? "y" : "x")),
      claim: "It was so",
      papers: [],
    };
    await publish(w, { project: TIPS, findings: [finding, { ...second, on: [finding.key] }], members: ["after"] }, of);
    const other = await publish(w, { project: DUES, findings: [finding] }, undefined, "cy");
    await w.settle();
    const document = id(finding.papers[0]?.document ?? "");
    const asked = deletionOf(of, { material: fileOf(MINUTES), from: { through: 2 } });
    assert.equal(await w.refused("cy", beforeDeletion, asked), "not_an_owner");

    const told = await w.done("bo", beforeDeletion, asked);
    const stays = { rules: [], ownWords: "readable", titled: true };
    assert.deepEqual(told.document, {
      from: [
        { edition: 1, material: fileOf(MINUTES), findings: [finding.question], ...stays },
        {
          edition: 2,
          material: fileOf(MINUTES),
          findings: [finding.question, second.question],
          ...stays,
        },
      ],
      otherForms: [],
      neverWhole: true,
    });
    assert.deepEqual([told.goes, told.held], [0, [document]]);
    const theirs = value(caseFileOf(w.publication, other)).manifest.files;
    const text = fileOf(`the extracted text of ${document}: ${MINUTES}`);
    assert.deepEqual(
      new Map(told.stays.map((one) => [one.file as string, [one.at, one.cause]])),
      new Map(
        [[fileOf(MINUTES), true] as const, [text, false] as const].map(([file, cause]) => [
          file as string,
          [theirs.filter((one) => one.sha256 === file).map(({ path }) => ({ at: other, path })), cause],
        ]),
      ),
    );

    // What was told of another deletion is not what this one does.
    const signed = await preparedAndSigned(w, asked);
    const less = await w.done("bo", beforeDeletion, deletionOf(of, { material: fileOf(MINUTES), from: 1 }));
    assert.equal(await w.refused("bo", deleteForCause, { ...signed, seen: less.seen }), "deletion_moved");
    assert.deepEqual(await standing(w, of), [], "and nothing of it is kept");
    // Nothing tells of a litigation hold placed since, and the deletion doesn't wait for it.
    w.here.hold = true;
    assert.deepEqual(await w.done("bo", beforeDeletion, asked), told);
    const answer = await w.done("bo", deleteForCause, { ...signed, seen: told.seen });
    assert.deepEqual(await w.done("bo", deleteForCause, { ...signed, seen: "" }), answer, "sent again it stands");
    for (const edition of [1, 2])
      assert.deepEqual(goneFrom(w, { case: of, edition }), new Set([fileOf(MINUTES), text]));

    // The last place that carries it goes by its own project's owner.
    const last = await deleted(w, deletionOf(other.case, { material: fileOf(MINUTES), from: 1 }), "cy");
    assert.deepEqual([last.told.goes, last.told.stays], [2, []]);
    await w.settle();
    assert.equal((await readPublishedFile(w.publication, fileOf(MINUTES), RANGE)).ok, false);
    assert.notEqual(destroyedAt(w.publication, { case: of, entry: 1 }), null);
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "of a document published as a covered copy, who else holds its bytes is told to those who may see it alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { finding, text } = await uncited(w);
    const document = id(finding.papers[0]?.document ?? "");
    const { case: of } = await publish(w, { project: TIPS, findings: [finding], over: asCoveredCopy });
    const sealed = value(editionAsSigned(w.publication, { case: of, edition: 1 })).document.materials[0]?.sha256 ?? "";
    const asked = deletionOf(of, { material: sealed, from: 1 });
    const open = await w.done("bo", beforeDeletion, asked);
    assert.deepEqual([open.held, open.stays], [[document], []]);
    // Another edition carries the file itself, and it is of that document.
    const other = await publish(w, { project: DUES, findings: [finding] }, undefined, "cy");
    const both = await w.done("bo", beforeDeletion, asked);
    assert.deepEqual(
      both.stays.filter((one) => one.cause).map((one) => [one.file, one.at.length]),
      [[fileOf(text), 1]],
    );
    assert.equal(other.edition, 1);
    await w.limit(document, [DUES]);
    assert.deepEqual((await w.done("bo", beforeDeletion, asked)).held, []);
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "the copy an entry carries goes, and the entry stays": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const STAKE = "The stake is ten shares.\n";
    const captured = {
      sha256: held(STAKE),
      sealed: false,
      copy: null,
      origin: "https://city.example.org/stake",
      grade: null,
      archived: null,
      carried: true,
    } as const;
    const says = "We hold a stake in the port.";
    const document = await w.fetched("stake", STAKE);
    await placedBeside(w, of, { kind: "disclosure", shelf: "listed", says, captured }, {}, document);
    const asked = deletionOf(of, { copyOf: 1 });
    const told = await w.done("bo", beforeDeletion, asked);
    const signed = { ...(await preparedAndSigned(w, asked)), seen: told.seen };
    await stoppedAt(w, 2, deleteForCause, signed);
    assert.deepEqual(await standing(w, of), [[2, "deletion", "going_on"]]);
    await w.pass(2 * MINUTE);
    assert.deepEqual(await standing(w, of), [[2, "deletion", "placed"]], "what a stopped call left is finished");
    assert.deepEqual([told.document, told.goes, told.stays, told.held], [null, 1, [], [document]]);
    await w.settle();
    assert.equal((await readPublishedFile(w.publication, fileOf(STAKE), RANGE)).ok, false);
    const entry = value(docketEntryAt(w.publicDocket, of, 1));
    assert.deepEqual([entry.copyDeleted?.by, entry.says.entry.body.kind], [2, "disclosure"]);
    assert.equal(await w.refused("bo", beforeDeletion, deletionOf(of, { copyOf: 2 })), "nothing_carried");

    // Of a copy that isn't the document's own file, of which nothing here tells, as in a team's copy put back.
    const RAW = "The stake is ten shares. Written by Ada Reyes.\n";
    const taken = await w.fetched("raw", RAW);
    const cleaned = { as: "cleaned_copy", copy: held("The stake is ten.\n"), nothingToClean: false } as const;
    const sealed = { ...captured, sha256: fileOf(`sealed: ${RAW}`), sealed: true, copy: cleaned };
    await placedBeside(w, of, { kind: "disclosure", shelf: "listed", says, captured: sealed }, {}, taken);
    assert.deepEqual((await w.done("bo", beforeDeletion, deletionOf(of, { copyOf: 3 }))).held, [taken]);
  },
});
