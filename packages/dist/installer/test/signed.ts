// The small release of these tests as a folder has it, completed: its list, its statement and its notice, signed by a
// key of the tests' own as `ssh-keygen -Y sign` does.
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import type { FileKind, ReadFile, ReleasedFile } from "@civicsmith/dist-bundler";
import {
  type FleetMember,
  fleetStatement,
  NS_FLEET,
  NS_RELEASE,
  NS_RELEASE_NOTICE,
  releaseNoticeStatement,
  sha256Hex,
} from "@civicsmith/found-signatures";
import { MORE } from "./putting.ts";
import { released } from "./release.ts";
import { there } from "./world.ts";

const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
const json = (value: unknown): Uint8Array => utf8(`${JSON.stringify(value, null, 2)}\n`);
const digestOf = (bytes: Uint8Array) => there(sha256Hex(createHash("sha256").update(bytes).digest("hex")));

// ---- signing ----

const u32 = (n: number) => Buffer.from([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const counted = (...values: readonly (string | Uint8Array)[]) =>
  Buffer.concat(values.flatMap((value) => [u32(Buffer.byteLength(value)), Buffer.from(value)]));

export type Signer = { readonly line: string; readonly sign: (message: Uint8Array, namespace: string) => string };

/** A new key: its public line, and an armored signature over a message in a namespace. */
export function signer(): Signer {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const wire = counted("ssh-ed25519", publicKey.export({ format: "der", type: "spki" }).subarray(-32));
  return {
    line: `ssh-ed25519 ${wire.toString("base64")} test`,
    sign: (message, namespace) => {
      const digest = createHash("sha512").update(message).digest();
      const over = Buffer.concat([Buffer.from("SSHSIG"), counted(namespace, "", "sha512", digest)]);
      const made = counted("ssh-ed25519", sign(null, over, privateKey));
      const whole = Buffer.concat([Buffer.from("SSHSIG"), u32(1), counted(wire, namespace, "", "sha512", made)]);
      const lines = whole.toString("base64").match(/.{1,70}/g) ?? [];
      return ["-----BEGIN SSH SIGNATURE-----", ...lines, "-----END SSH SIGNATURE-----", ""].join("\n");
    },
  };
}

// ---- the release ----

/** Every file of the release, by its place. `more` states its programs anew. */
export async function signedRelease(version: string, by: Signer, more = MORE): Promise<Map<string, Uint8Array>> {
  const { programs, read } = released(version, undefined, more);
  const files = new Map<string, Uint8Array>();
  const members: (FleetMember & { readonly sha256: ReturnType<typeof digestOf> })[] = [];
  for (const { settings, script, files: beside } of Object.values(programs)) {
    const { program } = settings;
    const bytesOf = async (file: ReleasedFile): Promise<Uint8Array> => {
      const said = await read(file);
      assert.ok(said.ok);
      return said.value;
    };
    const put = (path: string, kind: FileKind, bytes: Uint8Array) => {
      files.set(`${program}/${path}`, bytes);
      return { path, type: kind, sha256: digestOf(bytes), bytes: bytes.length };
    };
    const { path: _, type: __, ...its } = put(script.path, "script", await bytesOf(script));
    const parts = [put("settings.json", "settings", json(settings))];
    for (const file of beside) parts.push(put(file.path, file.kind, await bytesOf(file)));
    if (program === "main")
      parts.push(put("making.json", "making", json({ commit: null, bundler: "civicsmith-bundler/1", esbuild: "0" })));
    members.push({
      ...{ member: program, ...its, asset: `${program}/${script.path}` },
      compat: { date: settings.compatibilityDate, flags: settings.compatibilityFlags },
      services: settings.bindings.flatMap((one) =>
        one.is === "program" ? [{ binding: one.name, service: one.program }] : [],
      ),
      parts,
    });
  }
  const { sha256, bytes, asset } = there(members.find(({ member }) => member === "main"));
  const list = { version, plane: { sha256, bytes, asset }, members };
  const statement = fleetStatement(list);
  assert.ok(statement.ok);
  const signed = utf8(statement.text);

  const notes = { members: "What members see.", administrators: "What administrators see.", must_do: "" };
  const notice = { version, date: "2026-12-30", security: false, notes, manifest: digestOf(signed) };
  const noticed = releaseNoticeStatement(notice);
  assert.ok(noticed.ok);

  files.set("release.json", json({ format: "civicsmith-release/1", ...list }));
  files.set("statement.txt", signed);
  files.set("notice.json", json(notice));
  files.set("signatures/main.sig", utf8(by.sign(there(files.get("main/worker.js")), NS_RELEASE)));
  files.set("signatures/statement.sig", utf8(by.sign(signed, NS_FLEET)));
  files.set("signatures/notice.sig", utf8(by.sign(noticed.bytes, NS_RELEASE_NOTICE)));
  return files;
}

export const readOf =
  (files: ReadonlyMap<string, Uint8Array>): ReadFile =>
  async (place) =>
    files.get(place) ?? null;
