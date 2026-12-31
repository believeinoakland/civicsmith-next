// Before the work: which words of a claim can be read in two ways, such that a paper could fall on another side (Bob, 31
// December 2026, item 1325). The claim itself is never changed. The work is done by the plainest reading, and names beside
// its answer the papers that the other one would put on another side; that replaces no answer.
import { standsIn } from "./brief.ts";
import { type JsonValue, jsonOf } from "./read.ts";
import { inLine } from "./sentences.ts";

/** `word`: as it stands in the claim. */
export type Reading = { readonly word: string; readonly plainest: string; readonly other: string };
/** At most so many are taken. */
export const MOST_READINGS = 3;
/** A reading is told in a few words. What is longer than this many signs is none. */
const LONGEST = 200;

const bare = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const textOf = (value: JsonValue | undefined): string =>
  typeof value === "string"
    ? inLine(value)
        .replace(/^["'“‘]+|["'”’]+$/g, "")
        .replace(/\.$/, "")
    : "";

/** Reads what came back. What can't be used is dropped: a word that the claim hasn't, a word named before, a reading that is
 *  missing or no other than the first. A reply that can't be read names none. */
export function readingsIn(
  reply: string,
  claim: string,
): { readonly readings: readonly Reading[]; readonly dropped: number } {
  const whole = jsonOf(reply, []);
  const within = Array.isArray(whole)
    ? whole
    : ((whole as { readonly [name: string]: JsonValue } | null | undefined)?.readings ?? []);
  const all: readonly JsonValue[] = Array.isArray(within) ? within : typeof within === "object" ? [within] : [];
  const readings: Reading[] = [];
  for (const one of all) {
    const fields = (typeof one === "object" && one !== null ? one : {}) as { readonly [name: string]: JsonValue };
    const [word, plainest, other] = [textOf(fields.word), textOf(fields.plainest), textOf(fields.other)];
    const isUsed =
      standsIn(claim.toLowerCase(), word.toLowerCase()) &&
      !readings.some((each) => bare(each.word) === bare(word)) &&
      [plainest, other].every((each) => bare(each) !== "" && each.length <= LONGEST) &&
      bare(plainest) !== bare(other);
    if (isUsed && readings.length < MOST_READINGS) readings.push({ word, plainest, other });
  }
  return { readings, dropped: all.length - readings.length };
}

/** The part of an answer that says on which side a paper falls by the other one of a reading: `otherwise_1` and on. */
export const otherwiseAt = (at: number): string => `otherwise_${at + 1}`;
/** Of each reading, the papers named, with the side on which each falls by the other one. */
export const otherwiseOf = (
  readings: readonly Reading[],
  values: Iterable<readonly [id: string, value: JsonValue]>,
): readonly (Reading & { readonly otherwise: readonly { readonly id: string; readonly side: string }[] })[] => {
  const all = [...values];
  return readings.map((reading, at) => ({
    ...reading,
    otherwise: all.flatMap(([id, value]) => {
      const side = (value as { readonly [name: string]: JsonValue } | null)?.[otherwiseAt(at)];
      return typeof side === "string" ? [{ id, side }] : [];
    }),
  }));
};
