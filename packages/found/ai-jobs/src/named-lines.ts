// What an AI says of a question's lines: for each thing that is asked which lines answer it and whether wholly, what these need beside
// them, and which give one thing differently. It is read from any reply at all, and one that was read already stays as it is.
import { inLine, type JsonValue, type OwnRead, type Shape } from "@civicsmith/found-ai-exchange";

type Repair = OwnRead["repairs"][number];
/** One thing that the question asks for, in the words that the AI gave for it, with the lines that answer it. `whole`: whether they give
 *  all of it, `null` where it doesn't say. */
export type SaidPart = { readonly asked: string; readonly lines: readonly string[]; readonly whole: boolean | null };
/** Lines that answer, with those that they need beside them. `replaced`: those of `needs` that one of `lines` replaces wholly; missing
 *  where the reply has no such field. */
export type SaidWith = {
  readonly lines: readonly string[];
  readonly needs: readonly string[];
  readonly replaced?: readonly string[];
};
export type Said = {
  readonly parts: readonly SaidPart[];
  readonly with: readonly SaidWith[];
  readonly differ: readonly (readonly string[])[];
};

type Fields = { readonly [name: string]: JsonValue };
const isFields = (value: JsonValue | undefined): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const fieldOf = (value: JsonValue | undefined, name: string): JsonValue =>
  isFields(value) && Object.hasOwn(value, name) ? (value[name] ?? null) : null;
const listOf = (value: JsonValue): readonly JsonValue[] =>
  Array.isArray(value) ? value : value === null || value === "" ? [] : [value];

/** The numbers in a list, each once and as it stands before its line, one text with several cut into them; what has more words than a
 *  number stays as it stands, and is the number of no line. */
const numbersIn = (given: JsonValue): readonly string[] => [
  ...new Set(
    listOf(given)
      .flatMap((one) => (typeof one === "string" ? one.split(/[,;&]|\band\b/) : [JSON.stringify(one)]))
      .map((one) => /^\W*(?:sentence )?(P\d+(?:\.\d+)?)\W*$/.exec(one)?.[1] ?? inLine(one))
      .filter((one) => one !== ""),
  ),
];
/** A value written out with its fields in one order, which says nothing. */
const writtenOut = (value: JsonValue): string =>
  JSON.stringify(value, (_, one: JsonValue) =>
    isFields(one) ? Object.fromEntries(Object.entries(one).sort(([a], [b]) => (a < b ? -1 : 1))) : one,
  );
/** What was read, and that it was written another way where it wasn't given so. */
const read = (given: JsonValue, value: JsonValue): OwnRead => ({
  ...{ value, findings: [] },
  repairs: writtenOut(given) === writtenOut(value) ? [] : (["spelling"] satisfies readonly Repair[]),
});

/** What lacks here is found by the job's own check, as a fault of the whole answer: as one of this list alone, the next reply's list
 *  would stand beside what this one says differs. */
function partsRead(given: JsonValue): OwnRead {
  const entries = listOf(given);
  if (!entries.every(isFields)) return read(given, []);
  const value = entries.map((one) => {
    const [asked, whole] = [fieldOf(one, "asked"), String(fieldOf(one, "whole")).toLowerCase()];
    return {
      asked: typeof asked === "string" ? asked : "",
      lines: numbersIn(fieldOf(one, "lines")),
      whole: whole === "true" ? true : whole === "false" ? false : null,
    };
  });
  return read(given, value);
}
/** An entry that names no line, or nothing beside one, says nothing. Of what it says is replaced only what looks like a line's number is
 *  taken: a word, as "none" or "true", and a paper's own number say nothing, and send nothing back. */
const withRead = (given: JsonValue): OwnRead =>
  read(
    given,
    listOf(given)
      .map((one): SaidWith & Fields => ({
        ...{ lines: numbersIn(fieldOf(one, "lines")), needs: numbersIn(fieldOf(one, "needs")) },
        ...(isFields(one) && Object.hasOwn(one, "replaced")
          ? { replaced: numbersIn(fieldOf(one, "replaced")).filter((at) => /^P\d+\.\d+$/.test(at)) }
          : {}),
      }))
      .filter(({ lines, needs, replaced = [] }) => lines.length > 0 && needs.length + replaced.length > 0),
  );
/** A list of numbers in place of a list of groups is one group. A line named twice in a group is in it once. */
function differRead(given: JsonValue): OwnRead {
  const all = listOf(given);
  const groups = all.length > 0 && all.every((one) => !Array.isArray(one)) ? [all] : all;
  // Twice in its group is how a line that gives both itself is to be named.
  return read(
    groups === all ? all.map((one) => (Array.isArray(one) ? [...new Set(one)] : one)) : given,
    groups.map((one) => numbersIn(one as JsonValue)).filter((group) => group.length > 0),
  );
}
const own = (reads: (given: JsonValue) => OwnRead): Shape => ({ is: "own", read: reads });
export const SHAPE: Shape = {
  is: "parts",
  parts: { parts: own(partsRead), with: own(withRead), differ: own(differRead) },
};

/** An answer that was read. One that never came names nothing. */
export const saidOf = (value: JsonValue | undefined): Said => {
  const partsOf = (name: string): readonly unknown[] => {
    const field = fieldOf(value, name);
    return Array.isArray(field) ? field : [];
  };
  return {
    parts: partsOf("parts") as Said["parts"],
    with: partsOf("with") as Said["with"],
    differ: partsOf("differ") as Said["differ"],
  };
};
export const namedIn = ({ parts }: Said): readonly string[] => [...new Set(parts.flatMap(({ lines }) => lines))];

/** The same with each line where it belongs. The program shows each title beside its sentences, so that a paper's number is left out
 *  where a list has others; alone it names no sentence, and goes back. A line that only differs is one of its partners' part, since a
 *  clash is never dropped; one that is only said to be replaced is needed too, or it would be lost; and what only stands beside lines
 *  that answer nothing is left out. */
// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
export function putInPlace(said: Said, isPaper: (at: string) => boolean, isLine: (at: string) => boolean): Said {
  const withoutTitles = (some: readonly string[]): readonly string[] =>
    some.every(isPaper) ? some : some.filter((at) => !isPaper(at));
  // A line that differed from a title alone isn't said to differ from itself: the title goes back.
  const differ = said.differ.map((group) => {
    const left = withoutTitles(group);
    return left.length === 1 ? group : left;
  });
  const parts = said.parts.map((one) => ({ ...one, lines: withoutTitles(one.lines) }));
  for (const group of differ) {
    const missing = group.filter((at) => isLine(at) && !parts.some(({ lines }) => lines.includes(at)));
    const beside = parts.findIndex(({ lines }) => group.some((at) => lines.includes(at)));
    const to = Math.max(0, beside);
    const part = parts[to];
    if (part !== undefined) parts[to] = { ...part, lines: [...part.lines, ...missing] };
  }
  const named = new Set(parts.flatMap(({ lines }) => lines));
  const needed = said.with
    // A title needn't be named, and one alone is no fault here.
    .map(({ lines, needs, ...rest }) => ({
      lines: lines.filter((at) => named.has(at)),
      needs: [...new Set([...needs.filter((at) => !isPaper(at)), ...(rest.replaced ?? [])])],
      ...rest,
    }))
    .filter(({ lines, needs }) => lines.length > 0 && needs.length > 0);
  return { parts, with: needed, differ };
}
