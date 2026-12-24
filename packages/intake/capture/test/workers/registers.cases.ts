// The part of a public register's file that the package bringing registers in keeps, and a document that gives way to a
// redacted copy of itself in one commit.
import assert from "node:assert/strict";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { PartOfRegister } from "@civicsmith/kernel-provenance";
import { hasFile } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { admitRegisterPart, arrivalsOf, documentsAt, giveWayToCopy, heldDocuments } from "../../contract.ts";
import { actor, bytesOf, type CallerName, refusedWith, value, type World, world } from "./support.ts";

const ADDRESS = "https://filings.example.gov/contributions.csv";
async function* arriving(text: string): AsyncIterable<Uint8Array> {
  yield bytesOf(text.slice(0, 5));
  yield bytesOf(text.slice(5));
}
const served = (facts: Partial<PartOfRegister> = {}): PartOfRegister => ({
  route: "register_part",
  locator: { locator: "address", address: ADDRESS as never },
  fetch: {
    retrievedFrom: ADDRESS,
    onBehalfOf: actor("ann"),
    directedBy: { directed: "act", kind: "register", act: "RIMP-1" as Id<string> },
    signedInAs: null,
  },
  servedBy: "filings.example.gov",
  fromDocument: null,
  file: sha256("the whole file"),
  fileOf: "file",
  inside: null,
  fileAt: "2026-12-20T08:00:00.000Z" as Instant,
  dropped: ["phone"],
  ...facts,
});
const admit = async (w: World, text: string, facts: Partial<PartOfRegister> = {}, who: CallerName = "scheduler") =>
  admitRegisterPart(w.capturing, await w.as(who), served(facts), arriving(text), "Part 1.csv", actor("ann"));

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  "the part kept of a register's file says so, with the whole file's digest, and is no version of its address": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const kept = value(await admit(w, "name\nRoe\n"));
    assert.equal(kept.outcome, "captured");
    assert.deepEqual([kept.grade.letter, kept.grade.rests], ["B", "register_part"]);
    const [receipt] = await w.receipts("bo", kept.capture);
    assert.deepEqual(
      receipt?.hops.map(({ who, asserts }) => [who, asserts.sha256]),
      [
        ["@civicsmith/kernel-provenance", kept.capture],
        ["filings.example.gov", sha256("the whole file")],
      ],
    );
    assert.deepEqual(documentsAt(w.capturing, ADDRESS), []);
    assert.deepEqual(arrivalsOf(w.capturing, kept.document)[0]?.came, "register_part");
    assert.equal(value(await admit(w, "name\nRoe\n")).outcome, "already_held");
    refusedWith(await admit(w, "x", { fetch: null }), "observation_malformed");
    refusedWith(await admit(w, "x", { fileAt: "yesterday" as Instant }), "observation_malformed");
    await assert.rejects(admit(w, "x", {}, "run"), TypeError);
    w.here.gone.add("ann");
    refusedWith(await admit(w, "x"), "member_gone");
  },

  // canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
  // canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
  "a part taken from a document has that document's letter, and none is taken of one not held": async (state, env) => {
    const w = await world(state, env);
    const { document: source } = value(await w.bring("ann", "phone,name\n5,Roe\n", { letter: "C" }));
    const from = { fetch: null, servedBy: null, fromDocument: source, file: sha256("phone,name\n5,Roe\n") } as const;
    const kept = value(await admit(w, "name\nRoe\n", from));
    assert.deepEqual([kept.grade.letter, kept.grade.rests], ["C", "register_part"]);
    // What a person gave, its rows too, gets the timestamp asked once its day has ended.
    assert.ok(kept.grade.owed.includes("day_end_timestamp"));
    refusedWith(await admit(w, "other", { ...from, fromDocument: "INFO-none" as Id<string> }), "document_unknown");
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a document gives way to its copy in one commit, and stays as it was where a hold refuses": async (state, env) => {
    const w = await world(state, env);
    const { document, capture } = value(await admit(w, "name\nRoe\nPoe\n"));
    const ann = await w.as("ann");
    const given = (ground: "confidential" | "unlawful_to_hold") => ({
      document,
      ground: { ground },
      reason: "Found on looking.",
      removed: { class: "identity" as const, reason: "One row." },
    });
    w.here.hold = true;
    const written: string[] = [];
    const give = (ground: "confidential" | "unlawful_to_hold") =>
      giveWayToCopy(w.capturing, ann, given(ground), arriving('name\n""\nPoe\n'), (_, copy) => void written.push(copy));
    refusedWith(await give("confidential"), "hold_in_place");
    assert.equal(heldDocuments(w.capturing, ann, [document])[0]?.capture, capture);
    const { copy, underHold } = value(await give("unlawful_to_hold"));
    assert.equal(underHold, true);
    assert.equal(written.at(-1), copy);
    assert.deepEqual(heldDocuments(w.capturing, ann, [document]), [null]);
    assert.deepEqual(arrivalsOf(w.capturing, copy)[0]?.came, "redacted");
    await w.settle();
    assert.equal(await hasFile(w.files, capture), false);
    refusedWith(await give("unlawful_to_hold"), "document_unknown");
  },
});
