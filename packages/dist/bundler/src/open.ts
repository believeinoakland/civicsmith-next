// A release opened: its statement signed, and every file held to it. Nothing here is Node's, so a Worker can do it.
import {
  type Namespace,
  NS_FLEET,
  NS_RELEASE,
  NS_RELEASE_NOTICE,
  RELEASE_KEYS,
  type SshPublicKey,
  verifySshsig,
} from "@civicsmith/found-signatures";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  Making,
  OpenRelease,
  ProgramName,
  ProgramSettings,
  ReadFile,
  ReleasedFile,
  SignatureRefused,
  Signed,
} from "../contract.ts";
import { LIST, MAKING, SETTINGS, STATEMENT, signatureOf } from "./names.ts";
import { jsonOf, type List, type Listed, listOf, placeOf, servicesOf, statementOf } from "./statement.ts";

/** The namespace each thing is signed in. */
export const NAMESPACES: Readonly<Record<Signed, Namespace>> = {
  main: NS_RELEASE,
  statement: NS_FLEET,
  notice: NS_RELEASE_NOTICE,
};

const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
export const textOf = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);

export async function sha256Of(bytes: Uint8Array): Promise<Sha256Hex> {
  const digest = await crypto.subtle.digest("SHA-256", bytes as Uint8Array<ArrayBuffer>);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("") as Sha256Hex;
}

const absent = (file: string) => ({ ok: false, code: "file_absent", file }) as const;
const altered = (file: string) => ({ ok: false, code: "file_altered", file }) as const;
const malformed = (file: string) => ({ ok: false, code: "release_malformed", file }) as const;

/** Checks the signature a release holds over the bytes given, and answers the key that made it. */
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
export async function signedBy(
  read: ReadFile,
  of: Signed,
  message: Uint8Array,
  keys: readonly string[],
): Promise<{ readonly ok: true; readonly key: SshPublicKey } | SignatureRefused | ReturnType<typeof absent>> {
  const signature = await read(signatureOf(of));
  if (signature === null) return absent(signatureOf(of));
  const verdict = await verifySshsig(textOf(signature), message, NAMESPACES[of], keys);
  return verdict.ok ? { ok: true, key: verdict.key } : { ok: false, code: "signature_refused", of, why: verdict.code };
}

/** Reads a file of a release and holds it to what the statement says of it. */
async function held(read: ReadFile, file: ReleasedFile) {
  const place = placeOf(file);
  const bytes = await read(place);
  if (bytes === null) return absent(place);
  if (bytes.length !== file.bytes || (await sha256Of(bytes)) !== file.sha256) return altered(place);
  return { ok: true, value: bytes } as const;
}

/** Whether a program's settings are in the form this version knows, and say what its line in the statement does. */
function agrees(settings: unknown, listed: Listed): settings is ProgramSettings {
  const its = settings as ProgramSettings | null;
  if (its?.format !== "civicsmith-settings/1" || its.program !== listed.program) return false;
  if (!Array.isArray(its.bindings) || !Array.isArray(its.compatibilityFlags)) return false;
  const same = (one: unknown, other: unknown) => JSON.stringify(one) === JSON.stringify(other);
  return (
    its.compatibilityDate === listed.compat.date &&
    same([...its.compatibilityFlags].sort(), [...listed.compat.flags].sort()) &&
    same(servicesOf(its.bindings), servicesOf(listed.services.map(asBinding)))
  );
}
const asBinding = ({ binding, service }: Listed["services"][number]) =>
  ({ name: binding, needed: true, is: "program", program: service as ProgramName, entrypoint: null }) as const;

const isMaking = (making: unknown): making is Making => {
  const its = making as Making | null;
  return (
    its?.bundler === "civicsmith-bundler/1" &&
    typeof its.esbuild === "string" &&
    (its.commit === null || typeof its.commit === "string")
  );
};

// canon:kak2av — A release is a signed statement about bytes, decided only by what was read back
export async function openRelease(read: ReadFile, keys: readonly string[] = RELEASE_KEYS) {
  const listed = await read(LIST);
  if (listed === null) return absent(LIST);
  const list = listOf(textOf(listed));
  if (list === null) return malformed(LIST);
  const statement = utf8(statementOf(list));
  const signed = await signedBy(read, "statement", statement, keys);
  if (!signed.ok) return signed;
  // The statement lies beside the list for whoever checks it with other tools, who must not be shown another one.
  const shown = await read(STATEMENT);
  if (shown === null) return absent(STATEMENT);
  if (textOf(shown) !== textOf(statement)) return malformed(STATEMENT);

  const programs = await programsOf(read, list);
  if (!programs.ok) return programs;
  const makingFile = programs.value.main.files.find(({ kind }) => kind === "making");
  if (makingFile === undefined) return malformed(LIST);
  const makingBytes = await held(read, makingFile);
  if (!makingBytes.ok) return makingBytes;
  const making = jsonOf(textOf(makingBytes.value));
  if (!isMaking(making)) return malformed(`main/${MAKING}`);

  const readFile: OpenRelease["read"] = async (file) => {
    const bytes = await held(read, file);
    if (!bytes.ok || file.program !== "main" || file.kind !== "script") return bytes;
    const its = await signedBy(read, "main", bytes.value, keys);
    return its.ok ? bytes : its;
  };
  const release: OpenRelease = {
    version: list.version,
    statement: await sha256Of(statement),
    key: signed.key,
    making,
    programs: programs.value,
    read: readFile,
    readAll: async () => {
      for (const { script, files } of Object.values(programs.value))
        for (const file of [script, ...files]) {
          const bytes = await readFile(file);
          if (!bytes.ok) return bytes;
        }
      return { ok: true, value: null };
    },
  };
  return { ok: true, value: release } as const;
}

async function programsOf(read: ReadFile, { programs }: List) {
  const opened: [ProgramName, OpenRelease["programs"][ProgramName]][] = [];
  for (const listed of programs) {
    const file = listed.files.find(({ kind, path }) => kind === "settings" && path === SETTINGS);
    if (file === undefined) return malformed(LIST);
    const bytes = await held(read, file);
    if (!bytes.ok) return bytes;
    const settings = jsonOf(textOf(bytes.value));
    if (!agrees(settings, listed)) return malformed(placeOf(file));
    opened.push([listed.program, { settings, script: listed.script, files: listed.files }]);
  }
  return { ok: true, value: Object.fromEntries(opened) as OpenRelease["programs"] } as const;
}
