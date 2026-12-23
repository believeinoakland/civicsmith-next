// The list of a release's files, and the statement that one signature covers. The statement is `found/signatures`' own,
// put together from the list each time it is needed, so the list can say nothing that is not signed.
//
// The statement has one line for the main program's script, and one for each member with every part of it. The main
// program has a line among the members too, under the name `main`, since it also has parts: the interface, and what it
// is installed with.
import { type FleetMember, type FleetRelease, fleetStatement, sha256Hex } from "@civicsmith/found-signatures";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { FileKind, ProgramBinding, ProgramName, ReleasedFile } from "../contract.ts";
import { isStatable, PROGRAM_NAMES, SCRIPT } from "./names.ts";

const FORMAT = "civicsmith-release/1";

const KINDS: ReadonlySet<string> = new Set<FileKind>([
  "script",
  "module_wasm",
  "module_data",
  "settings",
  "interface",
  "image_source",
  "licences",
  "making",
]);

/** A program as the list has it. */
export type Listed = {
  readonly program: ProgramName;
  readonly compat: { readonly date: string; readonly flags: readonly string[] };
  readonly services: readonly { readonly binding: string; readonly service: string }[];
  readonly script: ReleasedFile;
  readonly files: readonly ReleasedFile[];
};
export type List = { readonly version: string; readonly programs: readonly Listed[] };

export const placeOf = ({ program, path }: Pick<ReleasedFile, "program" | "path">): string => `${program}/${path}`;

/** The other programs that a program's bindings reach, as the statement has them. */
export const servicesOf = (bindings: readonly ProgramBinding[]): Listed["services"] =>
  bindings
    .flatMap((one) => (one.is === "program" ? [{ binding: one.name, service: one.program }] : []))
    .sort((a, b) => (a.binding < b.binding ? -1 : 1));

function stated({ version, programs }: List): FleetRelease {
  const members = programs.map(
    ({ program, compat, services, script, files }): FleetMember => ({
      member: program,
      sha256: script.sha256,
      bytes: script.bytes,
      asset: placeOf(script),
      compat,
      services,
      parts: files.map(({ path, kind, sha256, bytes }) => ({ path, type: kind, sha256, bytes })),
    }),
  );
  const main = members.find(({ member }) => member === "main");
  if (main === undefined) throw new Error("a release without its main program");
  return { version, plane: { sha256: main.sha256, bytes: main.bytes, asset: main.asset }, members };
}

/** The statement of a list, as the text that is signed. */
export function statementOf(list: List): string {
  const statement = fleetStatement(stated(list));
  if (!statement.ok) throw new Error(`a list that cannot be stated: ${statement.code}`);
  return statement.text;
}

/** The list as the release's file has it. */
export const listText = (list: List): string => `${JSON.stringify({ format: FORMAT, ...stated(list) }, null, 2)}\n`;

// ---- reading one ----

type Read = Readonly<Record<string, unknown>>;
const fields = (value: unknown): Read | null =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Read) : null;
const isTexts = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every((one) => typeof one === "string" && /^[A-Za-z0-9_.-]+$/.test(one));

function fileOf(program: ProgramName, path: unknown, kind: unknown, from: Read): ReleasedFile | null {
  const { sha256, bytes } = from;
  if (typeof path !== "string" || !isStatable(path) || typeof kind !== "string" || !KINDS.has(kind)) return null;
  const digest = typeof sha256 === "string" ? sha256Hex(sha256) : null;
  if (digest === null || typeof bytes !== "number" || !Number.isSafeInteger(bytes) || bytes < 0) return null;
  return { program, path, kind: kind as FileKind, sha256: digest as string as Sha256Hex, bytes };
}

function listedOf(value: unknown): Listed | null {
  const from = fields(value);
  const program = PROGRAM_NAMES.find((name) => name === from?.member);
  const compat = fields(from?.compat);
  if (from === null || program === undefined || compat === null) return null;
  const { date, flags } = compat;
  if (typeof date !== "string" || !/^\d{4}-\d\d-\d\d$/.test(date) || !isTexts(flags)) return null;
  const script = fileOf(program, SCRIPT, "script", from);
  if (script === null || from.asset !== placeOf(script)) return null;

  if (!Array.isArray(from.services) || !Array.isArray(from.parts)) return null;
  const services = from.services.map(fields).map((one): unknown => [one?.binding, one?.service]);
  if (!services.every(isTexts)) return null;
  const files = from.parts.map((part) => fileOf(program, fields(part)?.path, fields(part)?.type, fields(part) ?? {}));
  if (!files.every((file) => file !== null) || files.some(({ kind }) => kind === "script")) return null;
  if (new Set([SCRIPT, ...files.map(({ path }) => path)]).size !== files.length + 1) return null;
  return {
    program,
    compat: { date, flags },
    services: services.map(([binding = "", service = ""]) => ({ binding, service })),
    script,
    files,
  };
}

/** Reads the list out of its file, or answers `null` for what is none: every program is there, once. */
export function listOf(text: string): List | null {
  const from = fields(jsonOf(text));
  if (from === null || from.format !== FORMAT || !Array.isArray(from.members)) return null;
  const { version } = from;
  if (typeof version !== "string" || !/^\d+\.\d+\.\d+$/.test(version)) return null;
  const programs = from.members.map(listedOf);
  if (!programs.every((one) => one !== null) || programs.length !== PROGRAM_NAMES.length) return null;
  if (new Set(programs.map(({ program }) => program)).size !== programs.length) return null;
  return { version, programs };
}

/** Text as JSON, or `null` where it is none. */
export function jsonOf(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
