// The values authority takes from outside: handles, covers, names, labels, remarks and capabilities, each checked where
// it enters and returned as its branded type.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type Actor, parseActor } from "@civicsmith/kernel-store";
import type {
  Capability,
  Cover,
  ExpertiseLabel,
  HandleMalformed,
  HandleReserved,
  KindOfWork,
  ProjectName,
  ProjectSight,
  Remark,
  Stake,
  WorkingCapability,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

// Two to forty-one characters, beginning with a letter or a digit, so a handle reads as a name in every place the
// record shows it and never as an option or a path.
const HANDLE = /^[a-z0-9][a-z0-9-]{1,40}$/;

/** The handle no member may hold. */
export const RESERVED_HANDLE = "admin";

/** The longest handle. */
export const HANDLE_MAX = 41;

// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
// canon:7xvwe8 — The id admin is reserved for the founder
export function parseHandle(value: unknown): Outcome<Actor, HandleMalformed | HandleReserved> {
  if (typeof value !== "string" || !HANDLE.test(value)) return refuse("handle_malformed");
  if (value === RESERVED_HANDLE) return refuse("handle_reserved");
  const handle = parseActor(value);
  return handle.ok ? accept(handle.value) : refuse("handle_malformed");
}

/** Takes a value from outside and returns it as the founder's handle: any handle a member may hold, or `admin`. */
// canon:7xvwe8 — The id admin is reserved for the founder
export function parseFounderHandle(value: unknown): Outcome<Actor, HandleMalformed> {
  const handle = value === RESERVED_HANDLE ? parseActor(value) : parseHandle(value);
  return handle.ok ? accept(handle.value) : refuse("handle_malformed");
}

// A character that shows: not white space, a control or an invisible mark.
const VISIBLE = /[^\s\p{Cc}\p{Cf}]/u;
/** Half of a surrogate pair, with no other half beside it. */
const HALF = /\p{Cs}/u;

/** Takes a value from outside and returns it as text written in NFC, trimmed, showing something, whole in Unicode and at
 *  most `max` characters (code points), or `null`. */
export function textOf(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.normalize("NFC").trim();
  return VISIBLE.test(text) && !HALF.test(text) && [...text].length <= max ? text : null;
}

export const coverOf = (value: unknown): Cover | null => textOf(value, 120) as Cover | null;
export const projectNameOf = (value: unknown): ProjectName | null => textOf(value, 200) as ProjectName | null;
export const labelOf = (value: unknown): ExpertiseLabel | null => textOf(value, 120) as ExpertiseLabel | null;
export const remarkOf = (value: unknown): Remark | null => textOf(value, 2000) as Remark | null;

/** Takes a value that may be `null`, and returns `{ remark }` with the remark or `null`, or `null` when the value is
 *  neither. */
export function optionalRemark(value: unknown): { readonly remark: Remark | null } | null {
  if (value === null || value === undefined) return { remark: null };
  const remark = remarkOf(value);
  return remark === null ? null : { remark };
}

/** A name as a member would see it, for comparing two names: case folded, runs of white space made one space, and
 *  written in NFC. */
// canon:srj10k — Project names are compared as a member would see them
export const nameKey = (name: string): string => name.normalize("NFC").toLowerCase().replace(/\s+/gu, " ").trim();

/** The order capabilities are answered in. */
export const CAPABILITIES: readonly Capability[] = ["contribute", "publish", "create_projects", "administer"];

/** The working capabilities, in order. */
export const WORKING: readonly WorkingCapability[] = ["contribute", "publish", "create_projects"];

/** Takes a value from outside and returns it as a set of working capabilities in order, each once, or `null`. */
export function workingOf(value: unknown): readonly WorkingCapability[] | null {
  if (!Array.isArray(value)) return null;
  const given = new Set<unknown>(value);
  for (const capability of given) if (!(WORKING as readonly unknown[]).includes(capability)) return null;
  return WORKING.filter((capability) => given.has(capability));
}

/** The kinds of work, in order. */
export const KINDS_OF_WORK: readonly KindOfWork[] = ["reporting", "fixing", "legal", "oversight", "other"];

/** Takes a value from outside and returns it as a set of kinds of work in order, each once, or `null`. */
export function kindsOf(value: unknown): readonly KindOfWork[] | null {
  if (!Array.isArray(value)) return null;
  const given = new Set<unknown>(value);
  for (const kind of given) if (!(KINDS_OF_WORK as readonly unknown[]).includes(kind)) return null;
  return KINDS_OF_WORK.filter((kind) => given.has(kind));
}

/** Takes a value from outside and returns it as a stake, or `null`: it is shown on one line of what the team sends, so
 *  it holds no line break and no other control character. */
export function stakeOf(value: unknown): Stake | null {
  const text = textOf(value, 1000);
  return text === null || /[\p{Cc}\u2028\u2029]/u.test(text) ? null : (text as Stake);
}

/** Takes a value from outside and returns it as a project's sight setting, or `null`. */
export const sightOf = (value: unknown): ProjectSight | null =>
  value === "discoverable" || value === "hidden" ? value : null;

/** Takes a value from outside and returns it as one language's tag in its canonical form, or `null`. The platform judges
 *  the form, as `found/jurisdictions` has it do, which is not imported for this alone: it brings every profile held. */
export function languageOf(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 100) return null;
  try {
    return Intl.getCanonicalLocales(value)[0] ?? null;
  } catch {
    return null;
  }
}

/** Takes a value from outside and returns it as a whole number of at least 1, or `null`. */
export const positiveOf = (value: unknown): number | null =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 1 ? value : null;

/** Takes arguments from outside and returns their own properties when they are a plain object, else `null`. */
export function fieldsOf(input: unknown): ((name: string) => unknown) | null {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  return (name) => (Object.hasOwn(record, name) ? record[name] : undefined);
}
