// What the cases do beside the world's own helpers: a question asked and rested on something, and what its reading says.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { itemReader, readItemsAfter } from "@civicsmith/kernel-notice";
import { citeLeg, concludeQuestion, moveVersion, writeVersion } from "@civicsmith/slice-citing";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import {
  type Cause,
  type ReevaluationPosition,
  recordReevaluation,
  reevaluationChangedAfter,
  reevaluationOf,
} from "../../contract.ts";
import { type CallerName, value } from "./callers.ts";
import type { World } from "./world.ts";

/** Asks a question of the team's. */
export async function asked(w: World, words: string, who: CallerName = "ann", project: string | null = null) {
  const given = { project, about: [], requirement: null, acknowledged: [], drafted: null };
  return (await w.done(who, openQuestion, { question: words, ...given })).question as string;
}
/** Rests a question on something, by what an act of `slice/citing` takes. */
export async function rest(
  w: World,
  question: string,
  rests: JsonValue,
  more: { readonly letter?: "D" | null; readonly role?: "supports" | "cuts_against"; readonly limited?: boolean } = {},
  who: CallerName = "ann",
) {
  const { letter = null, role = "supports", limited = false } = more;
  await w.done(who, citeLeg, {
    question,
    rests: rests as never,
    role,
    stated: { capture: null, connection: letter },
    hunch: false,
    note: letter === null ? null : "It says so of this very matter.",
    drafted: null,
    limited,
  });
}
/** Writes the account of a question as it stands, has it accepted, and concludes the question on it. */
export async function concluded(w: World, question: string, claim: string, name = "first") {
  const { basis, seen } = await w.done("ann", readQuestion, { question });
  await w.done("ann", writeVersion, {
    question,
    seen,
    derivedFrom: null,
    name,
    description: "the account as it stands",
    claim,
    legs: basis.legs.map((one) => one.leg),
    grounds: [],
    regroupedWhy: null,
    drafted: null,
  });
  await w.done("ann", moveVersion, { question, version: name, to: "accepted", reason: "It is how it stands." });
  await concludedAnew(w, question, name);
}
/** Concludes a question on a version of it that is accepted. */
export async function concludedAnew(w: World, question: string, version: string) {
  const { seen } = await w.done("ann", readQuestion, { question });
  await w.done("ann", concludeQuestion, {
    question,
    seen,
    version,
    falsifier: { stated: "Minutes that say otherwise" },
    againstOffice: { against: false },
    drafted: null,
  });
}
export const onQuestion = (inquiry: string): JsonValue => ({ target: { kind: "inquiry", inquiry } });
export const onDocument = (document: string, para: number | null = null): JsonValue => ({
  document,
  place: para === null ? null : { kind: "doc-para", ref: `¶${para + 1}`, para },
});
/** How a question stood when a member read it, for an act that takes it. */
export const seenOf = async (w: World, question: string): Promise<string> =>
  (await w.done("ann", readQuestion, { question })).seen;

/** What a caller is told of a question: each cause that stands, by its code, with what is unread and what was closed. */
export async function told(w: World, question: string, who: CallerName = "ann") {
  const { causes, unread, closed } = await w.done(who, reevaluationOf, { question });
  return { codes: causes.map(({ why }) => why).sort(), causes, unread, closed };
}
/** The one cause of a code that a caller is told of. */
export function one<K extends Cause["why"]>(causes: readonly Cause[], why: K): Cause & { readonly why: K } {
  const found = causes.filter((cause) => cause.why === why);
  assert.equal(found.length, 1, `one cause ${why} among ${JSON.stringify(causes)}`);
  return found[0] as Cause & { readonly why: K };
}
/** A member looks again at everything they are told of a question, and notes what they found. */
export async function looksAgain(w: World, question: string, words: string, who: CallerName = "ann") {
  const { causes } = await told(w, question, who);
  const note = { words, drafted: null };
  return w.done(who, recordReevaluation, { question, causes: causes.map(({ cause }) => cause), note });
}
/** What a member's queue holds of this package, by its kind, its question, what it says and how many causes it names. */
export async function items(w: World, who: CallerName) {
  const never = new Promise(() => {});
  const read = value(await readItemsAfter(itemReader(w.catalog), await w.as(who), "reevaluations", null, 50, never));
  assert.ok(read.answered, JSON.stringify(read));
  assert.equal(read.next, null);
  return read.items.map((item) => ({
    kind: item.kind.name as string,
    question: item.subject.id,
    says: item.summary.code,
    causes: item.instances.length,
  }));
}
/** What the feed for the packages above has told since a position. */
export const fed = (w: World, after: ReevaluationPosition | null = null) =>
  reevaluationChangedAfter(w.reevaluating, after, 200);
/** Every table of the object that holds some words, this package's own. */
export const holding = (state: DurableObjectState, words: string): readonly string[] =>
  [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%reevaluation%'")]
    .map(({ name }) => String(name))
    .filter((name) =>
      [...state.storage.sql.exec(`SELECT * FROM "${name}"`)].some((row) => JSON.stringify(row).includes(words)),
    );
