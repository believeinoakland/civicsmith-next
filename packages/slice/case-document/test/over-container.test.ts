// A timestamp over the archive that a document was cut from: read back, refused where no such archive travels with the
// document, and told as that archive's.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Attestation, Material } from "@civicsmith/slice-case-facts";
import { fixedWords } from "@civicsmith/slice-case-words";
import { CASE_FORMAT, readCaseDocument, writeCaseDocument } from "../contract.ts";
import { caseOf, digest, document, everyForm, instant, MINUTES, MINUTES_ID, withFacts } from "./support.ts";

const words = fixedWords(CASE_FORMAT);
const OWN: Attestation = { by: "timestamp", authority: "An authority", at: instant(), token: digest("its own") };
const OVER: Attestation = { ...OWN, over: "container", token: digest("over the archive") };
const IN_ARCHIVE = { as: "whole", container: digest("the archive") } as const;
const cut = (attestations: readonly Attestation[], travels: Material["travels"] = IN_ARCHIVE) =>
  caseOf({
    materials: [document(MINUTES, MINUTES_ID, { origin: null, cutFromServed: true, travels, attestations })],
  });

// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
test("a timestamp over the archive that travels is read back and told as the archive's, and one without that as the file's own", () => {
  const [byOwn, byArchive] = [words["capture.co_attested_timestamp"], words["capture.co_attested_timestamp_container"]];
  const label = words["label.attested_timestamp_container"].split("{")[0] ?? "";
  for (const [attestations, told] of [
    [[OVER], [false, true]],
    [[OWN], [true, false]],
    [
      [OWN, OVER],
      [true, true],
    ],
  ] as const) {
    const made = cut(attestations);
    const page = writeCaseDocument(made);
    assert.deepEqual(readCaseDocument(page), { ok: true, value: made });
    assert.deepEqual([page.includes(byOwn), page.includes(byArchive)], told);
    assert.equal(page.includes(label), told[1]);
    assert.equal(page.includes(words["capture.self_attested_no_timestamp"]), false);
  }
  // A case signed before a timestamp could be over an archive says nothing of what it is over, and reads as it did.
  assert.equal(writeCaseDocument(cut([OWN])).includes('"over":"container"'), false);
});

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("it is refused where no archive travels with the document, by a word of another thing, and for an unnamed source", () => {
  const refused = (made: ReturnType<typeof cut> | string) => {
    const read = readCaseDocument(typeof made === "string" ? made : writeCaseDocument(made));
    return read.ok ? null : [read.code, read.at];
  };
  const at = "materials[0].attestations[0].over";
  assert.deepEqual(refused(cut([OVER], { as: "whole", container: null })), ["case_malformed", at]);
  assert.deepEqual(refused(cut([OVER], { as: "fingerprint" })), ["case_malformed", at]);
  const other = withFacts(cut([OVER]), (facts) => {
    const { materials } = facts as { readonly materials: readonly { readonly attestations: readonly object[] }[] };
    Object.assign(materials[0]?.attestations[0] ?? {}, { over: "file" });
  });
  assert.deepEqual(refused(other), ["case_malformed", at]);
  const whole = everyForm();
  const place = whole.materials.findIndex((one) => "earlierTimestamp" in one && one.is !== "observation");
  const stamp = whole.materials[place]?.attestations.findIndex(({ by }) => by === "timestamp") ?? -1;
  assert.ok(place >= 0 && stamp >= 0);
  const unnamed = withFacts(whole, (facts) => {
    const { materials } = facts as { readonly materials: readonly { readonly attestations: readonly object[] }[] };
    Object.assign(materials[place]?.attestations[stamp] ?? {}, { over: "container" });
  });
  assert.deepEqual(refused(unnamed), ["case_malformed", `materials[${place}].attestations[${stamp}].over`]);
});
