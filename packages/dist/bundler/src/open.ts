// A release opened: its statement signed, and every file held to it. Nothing here is Node's, so a Worker can do it.
import { RELEASE_KEYS } from "@civicsmith/found-signatures";
import type { OpenRelease, ProgramName, ProgramSettings, ReadFile, ReleasedFile } from "../contract.ts";
import { isMaking, isSettings } from "./form.ts";
import { LIST, MAKING, SETTINGS, STATEMENT } from "./names.ts";
import { signedNotice } from "./notice.ts";
import { absent, jsonOf, sameBytes, sha256Of, signedBy, textOf } from "./read.ts";
import { type List, type Listed, listOf, placeOf, servicesOf, statementOf } from "./statement.ts";

const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
const altered = (file: string) => ({ ok: false, code: "file_altered", file }) as const;
const malformed = (file: string) => ({ ok: false, code: "release_malformed", file }) as const;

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
  if (!isSettings(settings) || settings.program !== listed.program) return false;
  const same = (one: unknown, other: unknown) => JSON.stringify(one) === JSON.stringify(other);
  return (
    settings.compatibilityDate === listed.compat.date &&
    same([...settings.compatibilityFlags].sort(), [...listed.compat.flags].sort()) &&
    same(servicesOf(settings.bindings), servicesOf(listed.services.map(asBinding)))
  );
}
const asBinding = ({ binding, service }: Listed["services"][number]) =>
  ({ name: binding, needed: true, is: "program", program: service as ProgramName, entrypoint: null }) as const;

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
  if (!sameBytes(shown, statement)) return malformed(STATEMENT);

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
    if (!its.ok) return its;
    return its.key === signed.key ? bytes : { ok: false, code: "signers_differ" };
  };
  const facts = { version: list.version, statement: await sha256Of(statement), key: signed.key };
  const release: OpenRelease = {
    ...facts,
    making,
    programs: programs.value,
    read: readFile,
    readAll: async () => {
      for (const { script, files } of Object.values(programs.value))
        for (const file of [script, ...files]) {
          const bytes = await readFile(file);
          if (!bytes.ok) return bytes;
        }
      const notice = await signedNotice(read, facts, keys);
      return notice.ok ? { ok: true, value: null } : notice;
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
