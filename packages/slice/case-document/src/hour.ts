// The hour an unnamed source's material came in, which nothing in a case may tell: where a case could, and whether it
// does.

import type { Recipe, TableField } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { CaseDay, CaseDocument, CaseMoment, CheckFault, Cite, Material } from "../contract.ts";
import { datesIn } from "./stated.ts";
import { onlySeen } from "./visible.ts";

export const dayOf = (at: Instant): CaseDay => at.slice(0, 10) as CaseDay;

/** Whether what is stated of when is the day alone. */
export const isDayAlone = (at: CaseMoment): at is CaseDay => at.length === 10;

const dayIn = (at: CaseMoment): CaseDay => at.slice(0, 10) as CaseDay;

/** A document or an account that came from somebody the case does not name. */
export type Unnamed = Extract<Material, { readonly earlierTimestamp: unknown }>;
export const isUnnamed = (material: Material): material is Unnamed =>
  material.source !== null && "withheld" in material.source;

/** The days the case itself gives on which the material may have come in. */
export function daysOf({ is, source, custody, attestations }: Unnamed): readonly CaseDay[] {
  const days = [
    ...("receipts" in source ? source.receipts.map(({ day }) => day) : []),
    ...custody.flatMap(({ day }) => (day === null ? [] : [day])),
    ...attestations.flatMap((one) => (one.by === "project" ? [one.day] : [])),
    // An account's author vouches for it as they write it.
    ...(is === "observation" ? [attestations[0].day] : []),
  ];
  return [...new Set(days)].sort();
}

/** The first day the team may have had the material, or `null` where the case gives none: a timestamp asked for once that
 *  day had ended is dated after it. */
function arrivalOf(material: Unnamed): CaseDay | null {
  const { is, source, custody, attestations } = material;
  const had = [
    ...("receipts" in source ? source.receipts.map(({ day }) => day) : []),
    ...attestations.flatMap((one) => (one.by === "project" ? [one.day] : [])),
    ...(is === "observation" ? [attestations[0].day] : []),
  ];
  return had.sort()[0] ?? custody.findLast(({ day }) => day !== null)?.day ?? null;
}

// ---- every instant a case states ----

/** What a member or a machine wrote as data, whose dates are of what it tells and not of anything the team did. */
type OfOthers = Recipe | TableField | DateTime | Extent | LegTarget | Cite;

/** The paths, without their places, at which a type has a moment. */
type Moments<T, At extends string = ""> = [JsonValue] extends [T]
  ? never
  : T extends CaseMoment
    ? At
    : T extends OfOthers
      ? never
      : T extends readonly (infer E)[]
        ? Moments<E, `${At}[]`>
        : T extends object
          ? { [K in keyof T & string]: Moments<T[K], At extends "" ? K : `${At}.${K}`> }[keyof T & string]
          : never;

/** Whether the instant at each path is judged. A field added to the format does not compile until it is given an answer
 *  here. */
const JUDGED: Readonly<Record<Moments<CaseDocument>, boolean>> = {
  "acknowledgments.draft.at": true,
  "acknowledgments.read[].at": true,
  "bar.declaredAt": true,
  "calculations[].workbook.checks[].at": true,
  "calculations[].workbook.recompute.at": true,
  "chain[].falsifier.acceptedAt": true,
  "chain[].grounds[].at": true,
  "chain[].legs[].accepted.accepted.at": true,
  "comments[].at": true,
  "materials[].attestations[].at": true,
  "materials[].author.asOf": true,
  "materials[].custody[].at": true,
  "materials[].travels.rows[].file.origin.at": true,
  "materials[].travels.rows[].standing.since": true,
  preparedAt: true,
  "searched.at": true,
  "searched.levels.content.lastLooked": true,
  "searched.levels.documents.lastLooked": true,
  "searched.levels.internet.lastLooked": true,
  "searched.levels.meaning.lastLooked": true,
  "searched.looks[].at": true,
  "stakes.matter.since": true,
  "stakes.team.since": true,
  "ties[].at": true,
  // Days, by their type.
  "materials[].attestations[].day": false,
  "materials[].author.day": false,
  "materials[].custody[].day": false,
  "materials[].source.receipts[].day": false,
  // Public already, as that edition stated it.
  "previous.preparedAt": false,
};

type Text = {
  readonly path: readonly (string | number)[];
  readonly pattern: string;
  readonly text: string;
};

/** Every text of the facts, with its path and that path without its places. */
function* textsOf(facts: unknown, path: readonly (string | number)[] = [], pattern = ""): Generator<Text> {
  if (typeof facts === "string") yield { path, pattern, text: facts };
  else if (Array.isArray(facts)) {
    for (const [i, one] of facts.entries()) yield* textsOf(one, [...path, i], `${pattern}[]`);
  } else if (typeof facts === "object" && facts !== null)
    for (const [name, one] of Object.entries(facts))
      yield* textsOf(one, [...path, name], pattern === "" ? name : `${pattern}.${name}`);
}

// ---- a time in words, in an address or in a file's name ----

/** A day as a file or an address is named by it, with or without a mark between its parts, and a time right after. */
const besideTime = (day: string): RegExp =>
  new RegExp(
    `(?<!\\d)${day.replaceAll("-", "[-_./ ]?")}\\D{0,6}(?:[01]\\d|2[0-3]|\\d(?=[:.h]))[-:._h ]?[0-5]\\d`,
    "iu",
  );

/** Whether a text gives one of the days with a time of day beside it. */
function tellsTime(text: string, days: readonly string[]): boolean {
  const seen = onlySeen(text).normalize("NFKC");
  if (days.some((day) => besideTime(day).test(seen))) return true;
  const said = datesIn(seen.replace(/(\d)T(?=\d{2}:\d{2})/g, "$1 ")).flatMap((one) => one.days);
  const isOne = (one: string): boolean => days.some((day) => one === day || one === `-${day.slice(4)}`);
  return said.some(isOne) && said.some(isTime);
}
const isTime = (said: string): boolean => /^T/i.test(said);
const hasTime = (text: string): boolean =>
  datesIn(onlySeen(text).normalize("NFKC")).some(({ days }) => days.some(isTime));

/** A receipt's id, by which its fingerprint is tried with every instant of the day until one gives it. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
const RECEIPT = /INBX\s*-\s*\d{4}\s*-/iu;

const DAY_MILLISECONDS = 86_400_000;
const nextTo = (day: string): readonly string[] =>
  [-1, 0, 1].map((by) => new Date(Date.parse(day) + by * DAY_MILLISECONDS).toISOString().slice(0, 10));

/** Whether a date-time gives a time of day, in its own zone, within a day of one of the days. */
const timeNear = (when: DateTime | null, days: ReadonlySet<string>): boolean =>
  [...(when?.value ?? "").matchAll(/(\d{4}-\d{2}-\d{2})T/g)].some(([, day]) => days.has(day as string));

// ---- the check ----

type Place = Partial<Omit<CheckFault, "check">>;

/** The thing of the case something at a path is said of. */
function placeOf(document: CaseDocument, [list, at, field, leg]: readonly (string | number)[]): Place {
  switch (list) {
    case "materials":
      return { material: document.materials[at as number]?.sha256 ?? null };
    case "calculations":
      return { calculation: document.calculations[at as number]?.calculation ?? null };
    case "chain": {
      const finding = document.chain[at as number]?.key ?? null;
      return field === "legs" ? { finding, leg: leg as number } : { finding };
    }
    default:
      return {};
  }
}

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export function hourTold(document: CaseDocument): readonly Place[] {
  const { materials, timeline, actions } = document;
  const places: Place[] = [];
  const unnamed = materials.filter(isUnnamed);
  const days = new Set(unnamed.flatMap(daysOf));
  for (const { path, pattern, text } of textsOf(document)) {
    const isInstant =
      Object.hasOwn(JUDGED, pattern) && JUDGED[pattern as keyof typeof JUDGED] && !isDayAlone(text as CaseMoment);
    if (RECEIPT.test(onlySeen(text)) || (isInstant && days.has(dayIn(text as CaseMoment))))
      places.push(placeOf(document, path));
  }

  const near = new Set([...days].flatMap(nextTo));
  for (const { when } of [...timeline.weDid, ...actions]) if (timeNear(when, near)) places.push({});

  for (const material of materials) {
    const at = { material: material.sha256 };
    if (!isUnnamed(material)) {
      const addresses = material.attestations.flatMap((one) => (one.by === "archive" ? [one.locator] : []));
      const isTold = material.attestations.some((one) => one.by === "timestamp" && days.has(dayIn(one.at)));
      if (isTold || [material.archivedCopy ?? "", ...addresses].some((one) => tellsTime(one, [...days])))
        places.push(at);
      continue;
    }
    const own = daysOf(material);
    const first = arrivalOf(material);
    const early = material.attestations.some((one) => one.by === "timestamp" && first !== null && one.day <= first);
    const words = [...textsOf(material)].filter(({ pattern }) => pattern !== "attestations[].signed.signature");
    if (early || words.some(({ text }) => tellsTime(text, own)) || material.custody.some(({ did }) => hasTime(did)))
      places.push(at);
  }
  return [...new Map(places.map((one) => [JSON.stringify(one), one])).values()];
}
