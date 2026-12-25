// The values authority takes from outside: a project's name and what it declares of itself, and remarks, each checked
// where it enters and returned as its branded type.
import type { KindOfWork, ProjectName, ProjectSight, Remark, Stake } from "../contract.ts";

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

export const projectNameOf = (value: unknown): ProjectName | null => textOf(value, 200) as ProjectName | null;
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

/** A name's letters without their accents, by which names are put in order. */
const plain = (name: string): string =>
  nameKey(name)
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "");

/** Orders two names as a member looks for them: whatever their case, a letter with an accent among the plain ones, and of
 *  two alike but for accents the plain one first. */
export function byName(a: string, b: string): number {
  const [first, second] = [plain(a), plain(b)];
  if (first !== second) return first < second ? -1 : 1;
  return nameKey(a) < nameKey(b) ? -1 : 1;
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

/** Takes a value from outside and returns it as a whole number of at least 1, or `null`. */
export const positiveOf = (value: unknown): number | null =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 1 ? value : null;

/** Takes arguments from outside and returns their own properties when they are a plain object, else `null`. */
export function fieldsOf(input: unknown): ((name: string) => unknown) | null {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  return (name) => (Object.hasOwn(record, name) ? record[name] : undefined);
}
