// What an evaluation reads besides its inputs, kept as data beside the calculation it was read for: the days that were
// not working days, the identifier spaces a join ran through, and which inputs are people. Someone who has the inputs
// and these can compute the results again; for a join, with a program holding that version of its space.
import { type Bindings, type Figure, type Recipe, type TableInput } from "@civicsmith/found-calc";
import { bounds, type Jurisdiction, span, type Weekday } from "@civicsmith/found-civil-time";
import { recognize } from "@civicsmith/found-id-spaces";
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { EvaluationSettings } from "../contract.ts";
import { isObject } from "./shapes.ts";

/** The settings as kept with a calculation: those a case states, and the threshold's figure as it was computed over. */
export type HeldSettings = EvaluationSettings & { readonly threshold: AsJson<Figure> | null };

/** What a calculation that read nothing besides its inputs keeps: a workbook's formulas are another engine's. */
export const NO_SETTINGS: HeldSettings = { people: [], businessDays: null, spaces: [], threshold: null };

/** The key two written identifiers of a space share where they are one: the form, the kind of enactment named before a
 *  number (`null` where none is, which is a kind of its own) and the normal form; or `null` for one the active
 *  profiles do not recognize. */
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
export function identifierKey(jurisdiction: Jurisdiction, space: string, value: string): string | null {
  const known = recognize(jurisdiction, space as Parameters<typeof recognize>[1], value);
  return known === null ? null : canonicalJson([known.form, known.kind ?? null, known.normal]);
}

/** A space's version: the digest of what the active profiles say of it, so another reading of it has another. */
const versionOf = (jurisdiction: Jurisdiction, space: string): Sha256Hex => {
  const { spaces } = jurisdiction.view;
  return sha256(canonicalJson((isObject(spaces) ? (spaces[space] ?? null) : null) as JsonValue));
};

/** The years the dates of the tables given fall in, every table read, since a step's table is drawn from them. */
function yearsOf(bindings: Bindings): readonly number[] {
  const years = new Set<number>();
  for (const table of Object.values(bindings).filter((one): one is TableInput => "fields" in one)) {
    const dated = table.fields.filter((field) => field.type === "date" || field.type === "datetime");
    if (dated.length === 0 || !Array.isArray(table.rows)) continue;
    for (const row of table.rows as readonly { readonly [field: string]: JsonValue }[])
      for (const { name } of dated) {
        const cell = row[name];
        if (typeof cell !== "string") continue;
        const day = cell.split("T")[0] as string;
        const covers = bounds({ value: day, precision: day.length === 10 ? "day" : "edtf", zone: "UTC" });
        if ("refused" in covers) continue;
        for (const end of [covers.earliest, covers.latest]) if (end !== null) years.add(new Date(end).getUTCFullYear());
      }
  }
  const [first, last] = [Math.min(...years), Math.max(...years)];
  return years.size === 0 ? [] : Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

/** The days that were not working days in every year from the first date the tables hold to the last, as the evaluation
 *  counted them; a year whose closures the profiles do not settle is named with why, and counts nothing. */
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
function businessDaysOf(bindings: Bindings, jurisdiction: Jurisdiction): EvaluationSettings["businessDays"] {
  const { weekend } = jurisdiction.view;
  const days = isObject(weekend) && Array.isArray(weekend.days) ? (weekend.days as readonly Weekday[]) : null;
  const years = yearsOf(bindings);
  const closures: { readonly day: string; readonly name: string | null }[] = [];
  const unsettled: { readonly year: number; readonly why: string }[] = [];
  const lastDay = (year: number) => ({
    value: `${String(year).padStart(4, "0")}-12-31`,
    precision: "day" as const,
    zone: "UTC",
  });
  for (const year of years) {
    const read = span(lastDay(year - 1), lastDay(year), { unit: "business days", jurisdiction });
    if ("undetermined" in read) unsettled.push({ year, why: read.code });
    else if ("refused" in read) unsettled.push({ year, why: read.refused });
    else
      for (const skipped of read.trace.skipped)
        if (skipped.why === "closure") closures.push({ day: skipped.day, name: skipped.name });
  }
  return { office: null, weekend: days, from: years[0] ?? null, to: years.at(-1) ?? null, closures, unsettled };
}

/** The settings an evaluation of the recipe over the bindings read, each only where a step reads it. */
export function settingsOf(
  recipe: Recipe,
  bindings: Bindings,
  people: readonly string[],
  jurisdiction: Jurisdiction,
): EvaluationSettings {
  const spaces = recipe.steps.flatMap((one) => (one.op === "join" && one.space !== undefined ? [one.space] : []));
  return {
    people,
    businessDays: recipe.steps.some((one) => one.op === "span" && one.unit === "business days")
      ? businessDaysOf(bindings, jurisdiction)
      : null,
    spaces: [...new Set(spaces)].map((space) => ({
      space,
      profiles: jurisdiction.view.profiles,
      version: versionOf(jurisdiction, space),
    })),
  };
}
