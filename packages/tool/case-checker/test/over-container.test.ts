// A timestamp that a case says is of the archive a document was cut from, held to that archive and to nothing else.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Attestation } from "@civicsmith/slice-case-facts";
import {
  caseOf,
  checkOf,
  digest,
  instant,
  keep,
  leaseDocument,
  MINUTES,
  minutes,
  of,
  tokenOver,
  utf8,
} from "./support.ts";

const ARCHIVE = keep("the archive that the minutes came in");

// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
test("a timestamp said to be of the archive holds only for the archive that travels, and that this was not opened is said", async () => {
  const under = async (token: Uint8Array, more: { readonly over?: "container" } = { over: "container" }) => {
    const attestation = {
      ...{ by: "timestamp", authority: "An authority", at: instant("2024-03-04T09:05:00Z"), token: digest(token) },
      ...more,
    } as Attestation;
    const cut = { travels: { as: "whole", container: ARCHIVE }, attestations: [attestation] } as const;
    const check = await checkOf(caseOf({ materials: [minutes(cut), leaseDocument()] }), { bytes: [token] });
    const { differs, unconfirmed } = of(check, "lease");
    return {
      differs: differs.map((one) => ("why" in one ? one.why : one.code)),
      closed: unconfirmed.some(({ code }) => code === "container_not_opened"),
    };
  };
  const [overArchive, overFile] = [ARCHIVE, MINUTES].map((one) => tokenOver(one, "20240304090500Z"));
  assert.ok(overArchive !== undefined && overFile !== undefined);
  assert.deepEqual(await under(overArchive), { differs: [], closed: true });
  assert.deepEqual(await under(overFile), { differs: ["other_bytes"], closed: true });
  assert.deepEqual(await under(tokenOver(ARCHIVE, "20240304090600Z")), { differs: ["other_time"], closed: true });
  assert.deepEqual(await under(utf8("no token of an archive")), { differs: ["malformed"], closed: true });
  // Without that word it is of the document itself, as in every case signed before.
  assert.deepEqual(await under(overFile, {}), { differs: [], closed: true });
  assert.deepEqual(await under(overArchive, {}), { differs: ["other_bytes"], closed: true });
});
