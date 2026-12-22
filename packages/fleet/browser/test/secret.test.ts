import assert from "node:assert/strict";
import { pbkdf2Sync } from "node:crypto";
import { test } from "node:test";
import { memberSecret, type OwnerName, secretMakings } from "../contract.ts";

const [making] = secretMakings;
const of = (password: string, owner: string) =>
  memberSecret({ password, owner: owner as OwnerName, making: making ?? "pbkdf2-sha256-600000" });

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
test("a member's secret is the same wherever it is made, another's differs, and it is made as it says", async () => {
  const secret = await of("Pässword ", "member-1");
  assert.equal(await of("Pässword ", "member-1"), secret);
  assert.notEqual(await of("Pässword", "member-1"), secret);
  assert.notEqual(await of("Pässword ", "member-2"), secret);
  const salt = "civicsmith/fleet-browser/member-secret|pbkdf2-sha256-600000|member-1";
  const made = pbkdf2Sync("Pässword ", salt, 600_000, 32, "sha256").toString("base64url");
  assert.equal(secret, `pbkdf2-sha256-600000.${made}`);
});
