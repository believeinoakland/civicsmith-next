import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { askedToForget } from "../contract.ts";

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
test("a forgetter asks the hold of the whole store, or of a bundle of its own, and says what document its words follow", () => {
  const on = { ground: { ground: "confidential" }, by: "ann" as Actor } as const;
  const document = "INFO-2026-0001" as Id<string>;
  const bundle = { form: "bundle", bundle: "INFO-2026-0002" as Id<string> } as const;
  assert.deepEqual(askedToForget(on), { over: { form: "whole" }, ground: "confidential" });
  assert.deepEqual(askedToForget({ ...on, follows: document }, bundle), {
    ...{ over: bundle, ground: "confidential", follows: document },
  });
});
