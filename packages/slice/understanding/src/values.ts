// Makers of the shared result shapes, and readers of values from outside. Pure.
import { type Accepted, type Outcome, type Refused, sha256 } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { parseDraftMark } from "@civicsmith/kernel-work";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`understanding: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

// ---- what a refusal tells ----

export const fact = (name: string, value: string | number): RefusalFact => ({ name, value });
/** Which text or part of what was given: a code, which the edge has a word for. */
export const fieldFact = (code: string): RefusalFact => ({ name: "field", code });
export const overBound = (size: number, bound: number) => [fact("size", size), fact("bound", bound)] as const;

// ---- arguments ----

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const flag: Check = (value) => typeof value === "boolean";
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** An object that holds exactly the fields named. */
export const record =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(
      ([key, check]) => Object.hasOwn(value, key) && check((value as Readonly<Record<string, unknown>>)[key]),
    );
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    record(fields)(input) ? accept(input as A) : refuse("arguments_malformed");

const drafted: Check = (value) => parseDraftMark(value).ok;
/** A text with its own mark of a machine's draft, which is never left out. */
export const wording: Check = record({ words: text, drafted });
/** A member's reason, which no machine drafts. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const reasonGiven: Check = record({ words: text, drafted: (value) => value === null });
export const matter: Check = either(
  record({ record: text }),
  record({ piece: record({ document: text, address: text }) }),
);
export const KINDS = ["cause", "identity", "relation", "flow", "other"] as const;
/** What a member states of a hypothesis beside its words. */
export const STATED: Readonly<Record<string, Check>> = {
  kind: word(...KINDS),
  joins: orNull(record({ from: matter, to: matter })),
  about: listOf(matter),
};

/** The ground of an expunging, with what it names. */
export const ground: Check = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

// ---- shares ----

/** A share as text: some owners measure one as a number, whose shortest form may have an exponent, and others as an
 *  exact decimal. */
export function shareText(share: string | number): string {
  const [, first = "", rest = "", zeros] = /^(\d)(?:\.(\d+))?e-(\d+)$/.exec(String(share)) ?? [];
  return zeros === undefined ? String(share) : `0.${"0".repeat(Number(zeros) - 1)}${first}${rest}`;
}
/** A share as a whole number of parts, so that two are compared exactly; `null` for what is no share. It is the one
 *  reader of a rate, whoever measured it. */
export function partsOf(share: string): bigint | null {
  const [, whole, part = ""] = /^([01])(?:\.(\d{1,30}))?$/.exec(share) ?? [];
  return whole === undefined ? null : BigInt(`${whole}${part.padEnd(30, "0")}`);
}

// ---- texts, limits and digests ----

/** A text as it is kept, the space around it dropped; or refused, saying which it is and, of one too long, by how
 *  much. It may have several lines, and holds no other control character. */
export function textJudged(given: string, most: number, field: string) {
  const line = given.trim();
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(line);
  if (!shows || /[^\P{Cc}\n\r\t]|\p{Cs}/u.test(line)) return refuse("text_malformed", { facts: [fieldFact(field)] });
  const size = [...line].length;
  if (size > most) return refuse("text_malformed", { facts: [fieldFact(field), ...overBound(size, most)] });
  return accept(line);
}
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

const UNIT = 4;
/** A text's code units, or what they are hidden as, each written as four digits: crossed twice they come back. */
const crossed = (key: string, mark: string, units: readonly number[]): readonly number[] => {
  let stream = "";
  for (let block = 0; stream.length < units.length * UNIT; block += 1) stream += sha256(`${key}\n${mark}\n${block}`);
  return units.map((unit, i) => unit ^ Number.parseInt(stream.slice(i * UNIT, (i + 1) * UNIT), 16));
};
const SEAL = 24;
/** A text sealed under a key and its use: the same text gives the same seal, which nobody without the key can read or
 *  make. A position of a page tells by it neither a count nor what was passed over. */
export function sealed(key: string, use: string, value: string): string {
  const mark = sha256(`${key}\n${use}\n${value}`).slice(0, SEAL);
  const units = Array.from({ length: value.length }, (_, i) => value.charCodeAt(i));
  return `${mark}${crossed(key, mark, units)
    .map((unit) => unit.toString(16).padStart(UNIT, "0"))
    .join("")}`;
}
export function unsealed(key: string, use: string, given: string): string | null {
  if ((given.length - SEAL) % UNIT !== 0 || given.length <= SEAL || !/^[0-9a-f]+$/.test(given)) return null;
  const units = (given.slice(SEAL).match(/.{4}/g) ?? []).map((unit) => Number.parseInt(unit, 16));
  const value = String.fromCharCode(...crossed(key, given.slice(0, SEAL), units));
  return sealed(key, use, value) === given ? value : null;
}
