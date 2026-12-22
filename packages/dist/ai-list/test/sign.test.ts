import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { listKeyOf } from "../src/sign.ts";

const hasTool = spawnSync("ssh-keygen", ["-?"]).error === undefined;

// canon:t1np75 — There are four kinds of key: the release key, the recovery key, the ratify key and the list key
test("a key ssh-keygen made signs a list that ssh-keygen verifies, and one with a passphrase is refused unseen", {
  skip: hasTool ? false : "this machine has no ssh-keygen",
}, async () => {
  const folder = mkdtempSync(join(tmpdir(), "ai-list-"));
  try {
    const at = (name: string) => join(folder, name);
    const make = (name: string, passphrase: string) =>
      execFileSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", passphrase, "-C", "list", "-f", at(name)]);
    make("open", "");
    const key = await listKeyOf(readFileSync(at("open"), "utf8"));
    assert.ok(readFileSync(at("open.pub"), "utf8").startsWith(`${key.line} `));
    const { text, signature } = await key.sign('{"name":"é"}');
    writeFileSync(at("signers"), `list namespaces="civicsmith-ai-list" ${key.line}\n`);
    writeFileSync(at("signature"), signature);
    execFileSync(
      "ssh-keygen",
      ["-Y", "verify", "-f", at("signers"), "-I", "list", "-n", "civicsmith-ai-list", "-s", at("signature")],
      { input: text },
    );

    make("locked", "a passphrase");
    const locked = readFileSync(at("locked"), "utf8");
    await assert.rejects(listKeyOf(locked), (error: Error) => !error.message.includes(locked.slice(40, 80)));
  } finally {
    rmSync(folder, { recursive: true });
  }
});
