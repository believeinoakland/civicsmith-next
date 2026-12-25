// What a run of the program works with: what it prints, and what ends it.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, describeOp, type LookNature, type Op } from "@civicsmith/kernel-ops";
import { parsePackageName } from "@civicsmith/kernel-store";
import {
  type CheckPlace,
  type CopySigned,
  EXPORTED_FILES,
  type ExportCopy,
  type ExportVerdict,
  kindOf,
  lacksOf,
  readManifest,
  type SourcePartsProgress,
} from "@civicsmith/slice-export";
import type {
  Civicsmith,
  CopyFolder,
  OwnCivicsmith,
  ProgramHost,
  ProgramStatus,
  TeamCopyWordKey,
  TeamCopyWords,
  ToldRefusal,
} from "../contract.ts";
import type { Place } from "./folder.ts";

/** Thrown to end the program where it cannot go on, once it has said why. */
export class Ended extends Error {
  readonly status: ProgramStatus;

  constructor(status: ProgramStatus) {
    super("the program ended");
    this.status = status;
  }
}

/** Who signed for a complete copy, and with which key, as far as it is said. */
export type Signer = Pick<CopySigned, "by" | "key">;

type Filled = Readonly<
  Partial<Record<"what" | "count" | "code" | "fingerprint" | "ends" | "at" | "key" | "password", string | number>>
>;

const TOLD: ReadonlySet<string> = new Set<Exclude<ToldRefusal, "other">>([
  "unreachable",
  "class_refused",
  "reason_malformed",
  "readings_unready",
  "sources_unready",
  "asking_absent",
  "signer_unaccepted",
  "export_unknown",
  "export_ended",
  "files_unavailable",
  "manifest_malformed",
  "form_unknown",
  "kind_unread",
  "restore_unready",
  "copy_not_empty",
  "copy_disturbed",
  "migration_failed",
  "row_malformed",
  "administrator_absent",
  "already_entered",
]);

const isPlain = (code: unknown): code is string => typeof code === "string" && /^[a-z0-9_]{1,64}$/.test(code);

// The characters of a text that could command a terminal are shown by their numbers.
const shown = (text: string): string =>
  text.replace(/[\p{C}\p{Zl}\p{Zp}]/gu, (char) => `\\u{${(char.codePointAt(0) ?? 0).toString(16)}}`);

export class Session {
  readonly host: ProgramHost;
  readonly own: OwnCivicsmith;
  readonly #words: TeamCopyWords;

  constructor(host: ProgramHost, own: OwnCivicsmith, words: TeamCopyWords) {
    this.host = host;
    this.own = own;
    this.#words = words;
  }

  say(key: TeamCopyWordKey, filled: Filled = {}): void {
    const line = this.#words[key].replace(/\{([a-z]+)\}/g, (all, name: string) =>
      Object.hasOwn(filled, name) ? String(filled[name as keyof Filled]) : all,
    );
    this.host.print(shown(line));
  }

  /** Says a code of one of the closed lists; one with no word, as a newer Civicsmith may answer, by the code itself. */
  tell(
    list: "misfit" | "empty" | "kind" | "lacks" | "left_out" | "verdict" | "found" | "remark" | "unchecked",
    code: string,
    what?: string,
  ): void {
    const key = `${list}.${code}`;
    const filled: Filled = what === undefined ? {} : { what };
    if ((this.#words as Readonly<Record<string, string | undefined>>)[key] !== undefined)
      return this.say(key as TeamCopyWordKey, filled);
    this.say("program.other", { what: "-", ...filled, code: isPlain(code) ? code : "-" });
  }

  /** Says a line and ends the program. */
  end(status: ProgramStatus, key: TeamCopyWordKey, filled: Filled = {}): never {
    this.say(key, filled);
    throw new Ended(status);
  }

  /** Ends the program for a code a Civicsmith refused with: it could not go on, unless the copy itself is refused. */
  refused(code: string, status: ProgramStatus = 2): never {
    if (TOLD.has(code)) return this.end(status, `refused.${code as ToldRefusal}`);
    return this.end(status, "refused.other", { code: isPlain(code) ? code : "-" });
  }

  async folder(path: string, make: boolean): Promise<CopyFolder> {
    return (await this.host.open(path, make)) ?? this.end(2, "program.folder_unopened");
  }

  async connect(address: string): Promise<Civicsmith> {
    return (await this.host.connect(address)) ?? this.end(2, "program.unconnected");
  }

  /** Keeps a change to the folder, or ends the program where it could not be made. */
  async kept(done: Promise<boolean>): Promise<void> {
    if (!(await done)) this.end(2, "program.folder_unwritten");
  }

  // ---- a verdict ----

  /** Prints a verdict: what it is, every finding and remark listed, what was not checked, and the fingerprint. */
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  verdict(verdict: ExportVerdict): void {
    this.tell("verdict", verdict.verdict);
    if (verdict.verdict === "not_verified") {
      for (const { code, at } of verdict.findings.listed) this.tell("found", code, placeText(at));
      this.#more(verdict.findings);
    }
    for (const { code, at } of verdict.remarks.listed) this.tell("remark", code, placeText(at));
    this.#more(verdict.remarks);
    for (const code of verdict.unchecked) this.tell("unchecked", code);
    if (verdict.fingerprint !== null) this.say("program.fingerprint", { fingerprint: verdict.fingerprint });
  }

  /** Says which kind a copy is, by the code of it, and who is stated to have signed for a complete one. */
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  kind(kind: string, signed: Signer | null | undefined): void {
    this.tell("kind", kind);
    if (signed) this.say("program.signed", { what: signed.by, key: signed.key });
  }

  /** Says what a copy leaves out by its kind, each by its code. */
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  lacks(codes: readonly string[]): void {
    for (const code of codes) this.tell("lacks", code);
  }

  /** Says which kind a copy is, who signed for it, and what it leaves out, by its kind and of what members wrote, as its
   *  manifest states it; nothing where none can be read, which the check says. One made before exports said what they
   *  leave out of what members wrote says that it does not. */
  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  async describe(copy: ExportCopy): Promise<void> {
    const held = await copy.manifest();
    const read = held.ok ? readManifest(held.value) : null;
    if (!read?.ok) return;
    const { manifest } = read.value;
    this.kind(kindOf(manifest), manifest.signed);
    this.lacks(lacksOf(manifest));
    const { leftOut = [{ what: "unstated" }] } = manifest;
    for (const { what } of leftOut) this.tell("left_out", what);
  }

  #more({ listed, total }: { readonly listed: readonly unknown[]; readonly total: number }): void {
    if (total > listed.length) this.say("program.more", { count: total - listed.length });
  }
}

/** Where something lies in a copy, as the program names it: never what a row holds, but an item's id. */
export const placeText = (at: CheckPlace | Place): string =>
  Object.values(at)
    .filter((part) => typeof part === "string" || typeof part === "number")
    .join(" ") || "-";

/** What a field of an answer is, as far as the program goes by it before a check has read it. */
type Kind =
  | "text"
  | "texts"
  | "mark"
  | "count"
  | "offset"
  | "flag"
  | "list"
  | "object"
  | "verdict"
  | "signed"
  | "sources"
  | "given"
  | "any";
/** The fields of an answer, or, in a list of one, of each item of a list it holds. */
type Shape = Readonly<Record<string, Kind | readonly [Shape]>>;

const isText = (value: unknown): value is string => typeof value === "string";
const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

const VERDICTS: readonly unknown[] = [
  "verified",
  "verified_with_remarks",
  "not_verified",
] satisfies readonly ExportVerdict["verdict"][];
const LISTED: Shape = { listed: [{ code: "text", at: "object" }], total: "count" };

// A verdict as far as it is told: a finding or a remark of any code is one, since a newer Civicsmith may know more.
function isVerdict(value: unknown): boolean {
  if (!isShaped(value, { verdict: "text", fingerprint: "mark", unchecked: "any", remarks: "object" })) return false;
  const { verdict, unchecked, remarks, findings } = value as { readonly [field: string]: unknown };
  if (!VERDICTS.includes(verdict) || !Array.isArray(unchecked) || !unchecked.every(isText)) return false;
  return isShaped(remarks, LISTED) && (verdict !== "not_verified" || isShaped(findings, LISTED));
}

// What only a complete copy has: `null` of a reduced one, or nothing at all from a Civicsmith that knows no other.
const isNone = (value: unknown): boolean => value === null || value === undefined;

const STANDS: readonly unknown[] = [
  "choosing",
  "making",
  "made",
  "completed",
] satisfies readonly SourcePartsProgress["stands"][];

function isSources(value: unknown): boolean {
  if (!isShaped(value, { until: "text", stands: "text" })) return false;
  const { stands } = value as { readonly stands: string };
  if (stands === "made") return isShaped(value, { making: "count", parts: "count", pages: "count" });
  return STANDS.includes(stands);
}

const KINDS: Readonly<Record<Kind, (value: unknown) => boolean>> = {
  text: isText,
  texts: (value) => Array.isArray(value) && value.every(isText),
  mark: (value) => value === null || isText(value),
  count: isCount,
  offset: (value) => value === null || isCount(value),
  flag: (value) => typeof value === "boolean",
  list: Array.isArray,
  object: (value) => typeof value === "object" && value !== null,
  verdict: (value) => value === null || isVerdict(value),
  signed: (value) => isNone(value) || isShaped(value, { by: "text", key: "text" }),
  sources: (value) => isNone(value) || isSources(value),
  given: (value) => isNone(value) || isShaped(value, { checked: "count", written: "count" }),
  any: () => true,
};

const SCOPES: readonly unknown[] = ["head", "corpus", "meaning", "project", "published"];
const DIGEST = /^[0-9a-f]{64}$/;
const STORES: readonly unknown[] = EXPORTED_FILES;

// Whether what an answer names can be named in the folder: a table by its scope, package and name, a file by its store
// and digest; nothing else an answer holds is ever part of a name.
function isNamed(item: unknown): boolean {
  if (typeof item !== "object" || item === null) return false;
  const { scope, owner, table, files, sha256 } = item as { readonly [field: string]: unknown };
  if (scope !== undefined && !SCOPES.includes(scope)) return false;
  if (owner !== undefined && owner !== null && !parsePackageName(owner).ok) return false;
  if (table !== undefined && table !== null && !(isText(table) && /^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(table)))
    return false;
  if (files !== undefined && !STORES.includes(files)) return false;
  return sha256 === undefined || (isText(sha256) && DIGEST.test(sha256));
}

function isShaped(value: unknown, shape: Shape): boolean {
  if (typeof value !== "object" || value === null) return false;
  return Object.entries(shape).every(([field, kind]) => {
    const held = (value as { readonly [name: string]: unknown })[field];
    if (typeof kind === "string") return KINDS[kind](held) && (kind !== "list" || (held as unknown[]).every(isNamed));
    return Array.isArray(held) && held.every((item) => isNamed(item) && isShaped(item, kind[0]));
  });
}

/** Calls an op, and answers what it answered: an authored op's written value, or a look's. One that is not of the
 *  shape the program goes by came from no Civicsmith. */
export async function ask<A, T extends JsonValue, C extends string, N extends AuthoredNature | LookNature>(
  civicsmith: Civicsmith,
  op: Op<A, T, C, N>,
  args: A,
  shape: Readonly<Partial<Record<keyof T & string, Kind | readonly [Shape]>>>,
): Promise<Outcome<T, string>> {
  const { name, nature } = describeOp(op);
  const answered = await civicsmith(name, args as JsonValue);
  if (!answered.ok) return answered;
  const { value } = answered;
  // An authored op answers a receipt, which holds what was written.
  const told = nature === "look" ? value : (value as { readonly written?: JsonValue } | null)?.written;
  return isShaped(told, shape as Shape) ? { ok: true, value: told as T } : { ok: false, code: "unreachable" };
}
