// What a case states of its rules, held to the files they are worked out by and to the text of each document they name.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { bytesOf } from "@civicsmith/slice-case-evidence";
import {
  caseFilePath,
  checkAnswerWords,
  readStatedParts,
  type StatedFault,
  type StatedParts,
} from "@civicsmith/slice-case-judging";
import { ruleFiles } from "@civicsmith/slice-publication";
import type { Composition } from "./compose.ts";
import { isObject, wordsIn } from "./values.ts";

/** The lists and the profiles that a case's rules are worked out by, as this copy ships them. */
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export function statedParts(document: CaseDocument): StatedParts {
  const files = new Map(ruleFiles(document).files.map(({ as, text }) => [caseFilePath(as), text]));
  return readStatedParts(document, (path) => files.get(path) ?? null);
}
/** Whether something of a case names one of these fingerprints, wherever in it. */
export function namesAny(value: unknown, is: (text: string) => boolean): boolean {
  if (typeof value === "string") return is(value);
  if (Array.isArray(value)) return value.some((one) => namesAny(one, is));
  return isObject(value) && Object.values(value).some((one) => namesAny(one, is));
}

/** Each document that a rule of the case names, or that shows an act undone, held by the text it travels with to what the rules give of it. `null`
 *  stands for one whose text couldn't be read, so that nothing is known of it. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:8ghvb1 — Undetermined is a first-class answer
export async function answerWordsRead(
  { making }: Composition,
  document: CaseDocument,
): Promise<readonly (StatedFault | null)[]> {
  const rules = [
    ...document.determinations.flatMap(({ rules: its }) => its ?? []),
    // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
    ...document.outcomes.flatMap((one) => (one.is === "undone" ? [one.shows, one.dated] : [])),
  ];
  const named = document.materials.filter(({ sha256 }) => namesAny(rules, (text) => text === sha256));
  if (named.length === 0) return [];
  const parts = statedParts(document);
  const found: (StatedFault | null)[] = [];
  for (const { sha256, text } of named) {
    const read = text === null ? null : await textAt(making, text);
    if (text !== null && read === null) found.push(null);
    else found.push(...checkAnswerWords(document, parts, sha256, read).faults);
  }
  return found;
}
/** How much of a file is read at once. */
const PART = 4 * 1024 * 1024;
/** The text of a document that the case would carry, by its digest; `null` where it can't be read. */
async function textAt({ files, state, ctx }: Composition["making"], digest: Sha256Hex): Promise<string | null> {
  const file = files.find((one) => (one.is === "text" || one.is === "copy_text") && one.sha256 === digest);
  if (file === undefined) return null;
  const read: Uint8Array[] = [];
  for (let offset = 0, size = 1; offset < size; offset += PART) {
    const one = await bytesOf(state.given.evidencing, ctx, file, { offset, length: PART }).catch(() => null);
    if (one?.ok !== true) return null;
    ({ size } = one.value);
    read.push(one.value.bytes);
  }
  const whole = new Uint8Array(read.reduce((total, one) => total + one.length, 0));
  read.forEach((one, part) => {
    whole.set(one, part * PART);
  });
  return wordsIn(whole);
}
