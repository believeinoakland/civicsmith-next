// What a run of the program works with: what it prints, and what ends it.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, describeOp, type LookNature, type Op } from "@civicsmith/kernel-ops";
import { parsePackageName } from "@civicsmith/kernel-store";
import type { CheckPlace, ExportVerdict } from "@civicsmith/slice-export";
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

type Filled = Readonly<Partial<Record<"what" | "count" | "code" | "fingerprint" | "ends", string | number>>>;

const TOLD: ReadonlySet<string> = new Set<Exclude<ToldRefusal, "other">>([
  "unreachable",
  "class_refused",
  "reason_malformed",
  "readings_unready",
  "export_unknown",
  "export_ended",
  "files_unavailable",
  "restore_unready",
  "copy_not_empty",
  "copy_disturbed",
  "migration_failed",
  "row_malformed",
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

  /** Says a line and ends the program. */
  end(status: ProgramStatus, key: TeamCopyWordKey, filled: Filled = {}): never {
    this.say(key, filled);
    throw new Ended(status);
  }

  /** Ends the program for a code a Civicsmith refused with. */
  refused(code: string): never {
    if (TOLD.has(code)) return this.end(2, `refused.${code as ToldRefusal}`);
    return this.end(2, "refused.other", { code: isPlain(code) ? code : "-" });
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
    this.say(`verdict.${verdict.verdict}`);
    if (verdict.verdict === "not_verified") {
      for (const { code, at } of verdict.findings.listed) this.say(`found.${code}`, { what: placeText(at) });
      this.#more(verdict.findings);
    }
    for (const { code, at } of verdict.remarks.listed) this.say(`remark.${code}`, { what: placeText(at) });
    this.#more(verdict.remarks);
    for (const code of verdict.unchecked) this.say(`unchecked.${code}`);
    if (verdict.fingerprint !== null) this.say("program.fingerprint", { fingerprint: verdict.fingerprint });
  }

  #more({ listed, total }: { readonly listed: readonly unknown[]; readonly total: number }): void {
    if (total > listed.length) this.say("program.more", { count: total - listed.length });
  }
}

/** Where something lies in a copy, as the program names it: never what a row holds, but an item's id. */
export const placeText = (at: CheckPlace | Place): string =>
  Object.values(at)
    .filter((part) => part !== null && part !== undefined)
    .map(String)
    .join(" ") || "-";

/** What a field of an answer is, as far as the program goes by it before a check has read it. */
type Kind = "text" | "count" | "flag" | "list" | "object" | "any";
const KINDS: Readonly<Record<Kind, (value: unknown) => boolean>> = {
  text: (value) => typeof value === "string",
  count: (value) => Number.isSafeInteger(value) && (value as number) >= 0,
  flag: (value) => typeof value === "boolean",
  list: Array.isArray,
  object: (value) => typeof value === "object" && value !== null,
  any: () => true,
};

const SCOPES: readonly unknown[] = ["head", "corpus", "meaning", "project", "published"];
const DIGEST = /^[0-9a-f]{64}$/;
const STORES: readonly unknown[] = ["captured", "published"];

// Whether what an answer names can be named in the folder: a table by its scope, package and name, a file by its store
// and digest; nothing else an answer holds is ever part of a name.
function isNamed(item: unknown): boolean {
  if (typeof item !== "object" || item === null) return false;
  const { scope, owner, table, files, sha256 } = item as { readonly [field: string]: unknown };
  if (scope !== undefined && !SCOPES.includes(scope)) return false;
  if (owner !== undefined && owner !== null && !parsePackageName(owner).ok) return false;
  if (table !== undefined && table !== null && !/^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(String(table))) return false;
  if (files !== undefined && !STORES.includes(files)) return false;
  return sha256 === undefined || DIGEST.test(String(sha256));
}

const isShaped = (value: unknown, shape: Readonly<Record<string, Kind>>): boolean =>
  typeof value === "object" &&
  value !== null &&
  Object.entries(shape).every(([field, kind]) => {
    const held = (value as { readonly [name: string]: unknown })[field];
    return KINDS[kind](held) && (kind !== "list" || (held as readonly unknown[]).every(isNamed));
  });

/** Calls an op, and answers what it answered: an authored op's written value, or a look's. One that is not of the
 *  shape the program goes by came from no Civicsmith. */
export async function ask<A, T extends JsonValue, C extends string, N extends AuthoredNature | LookNature>(
  civicsmith: Civicsmith,
  op: Op<A, T, C, N>,
  args: A,
  shape: Readonly<Partial<Record<keyof T & string, Kind>>>,
): Promise<Outcome<T, string>> {
  const { name, nature } = describeOp(op);
  const answered = await civicsmith(name, args as JsonValue);
  if (!answered.ok) return answered;
  const { value } = answered;
  // An authored op answers a receipt, which holds what was written.
  const told = nature === "look" ? value : (value as { readonly written?: JsonValue } | null)?.written;
  return isShaped(told, shape as Readonly<Record<string, Kind>>)
    ? { ok: true, value: told as T }
    : { ok: false, code: "unreachable" };
}
