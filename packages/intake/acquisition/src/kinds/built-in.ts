// The kinds that `found/recognisers` knows: meetings' calendars, agendas and minutes, reports, laws, policies, and staff
// directories.

import type { Jurisdiction } from "@civicsmith/found-readers-civic";
import { directoryPersonRefs } from "@civicsmith/found-readers-civic";
import {
  type ContentType,
  classificationView,
  classifyLimits,
  contentTypes,
  type Entity,
  type ReadContext,
  type Reading,
  type SourceRef,
} from "@civicsmith/found-recognisers";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type Facts, factsOf, failed, type Kind, kindOf, type Read, type Thing } from "./kind.ts";
import { type OwnText, type Source, unitAt } from "./source.ts";

const CALENDAR = "meeting_calendar";
const DIRECTORY = "staff_directory";
/** What each reader is given. A web page's calendar is told and read by its links and its table's columns, which only the
 *  markup has; every other kind by its lines, which only the page's own words have. Comparing gives them the same. */
const markupFor = (key: string, source: Source): string | null => (key === CALENDAR ? source.markup : null);
/** The same for telling: the part of a long text that a recognizer is shown. */
const shown = (text: string): string => (text.length > classifyLimits.wholeMax ? classificationView(text).view : text);

const partOf = (unit: number | null): SourceRef | null =>
  unit === null ? null : { kind: "doc-para", ref: null, para: unit, run: null };
/** The units an entity was read in; `null` where the reader was given markup, whose offsets lead to none. */
const unitsOf = ({ source, occurrences }: Entity): readonly number[] | null => {
  const units = [source, ...(occurrences ?? [])].flatMap((one) => (one?.kind === "doc-para" ? [one.para] : []));
  return units.length === 0 ? null : [...new Set(units)];
};

/** Why a type of `found/recognisers` read nothing: it lacks words, or what it reads by is not there. */
const NOT_FOR_WORDS: ReadonlySet<string> = new Set(["no_series_line", "no_series_number"]);

const builtIn = (type: ContentType, source: Source): Kind => {
  const markup = markupFor(type.key, source);
  return kindOf<Reading>({
    type: {
      key: type.key,
      version: type.version,
      watching: type.watching,
      detect: (ctx) => type.detect(markup === null ? ctx : { ...ctx, text: shown(markup) }),
    },
    takes: type.key === CALENDAR && source.format === "html" ? "markup" : null,
    readsPart: true,
    mayName: type.key === DIRECTORY,
    read: (given, { view }): Extract<Read, { ok: false }> | { readonly ok: true; readonly reading: Reading } => {
      if (type.parse === undefined) return { ok: false, why: "no_reader" };
      const text = markupFor(type.key, given) ?? given.own.text;
      const locate = (offset: number) => (markup === null ? partOf(unitAt(given.own, offset)) : null);
      const { address, headers, servedAt } = given.origin;
      const ctx: ReadContext = {
        ...{ text, view, locator: address, headers, locate, at: servedAt },
        ...{ pages: [], supplied: null, alsoSatisfies: () => [] },
      };
      const reading = type.parse(ctx);
      if (reading.why === undefined) return { ok: true, reading };
      return NOT_FOR_WORDS.has(reading.why) ? failed : { ok: false, why: "words_lacking" };
    },
    told: (reading, given, jurisdiction) => {
      // `at` is what the reader was told, and `alsoSatisfies` what it was answered.
      const { entities, why: _, leftOut, at: __, alsoSatisfies: ___, ...facts } = reading;
      const names = type.key === DIRECTORY ? namesBeside(entities, given.own, jurisdiction) : null;
      const things = entities.map((one, i): Thing => {
        const { kind, key, label, stretch, stretchesAgain = [] } = one;
        const said = { kind, key, label, facts: { ...factsOf(one.facts), ...names?.[i] }, units: unitsOf(one) };
        return stretch === undefined ? said : { ...said, stretches: [stretch, ...stretchesAgain] };
      });
      return { things, facts: factsOf(facts), ...(leftOut === undefined ? {} : { leftOut }) };
    },
    judged: (before, after, { jurisdiction: { view }, now }) => {
      const assessed = type.assess?.(before, after, { view, now });
      if (assessed === undefined) return null;
      const { meaningful, changes, confirmed, why } = assessed;
      const connections = () => type.connections?.(before, after, { view, now, changes }) ?? [];
      return { meaningful, changes, confirmed, why, connections };
    },
  });
};

/** The name a directory prints beside each of its entries, graded as a name alone, or why none is read there. */
function namesBeside(entities: readonly Entity[], own: OwnText, jurisdiction: Jurisdiction): readonly Facts[] | null {
  const lineAt = (unit: number | undefined): string =>
    unit === undefined ? "" : own.text.slice(own.from[unit] ?? 0, own.to[unit] ?? 0);
  const entries = entities.map((one) => {
    const lines = lineAt(unitsOf(one)?.[0]).split("\n");
    return { key: one.key, line: lines.find((line) => line.includes(one.key)) ?? one.label ?? "" };
  });
  const references = directoryPersonRefs(entries, jurisdiction);
  if ("ok" in references) return null;
  return references.map(
    (one): Record<string, JsonValue> =>
      "name" in one ? { name: one.name, matchGrade: one.matchGrade } : { nameWhy: one.why },
  );
}

/** Every kind but the last, by which what nobody recognizes is known and which reads nothing. */
export const builtIns = (source: Source): readonly Kind[] =>
  contentTypes.filter(({ fallback }) => fallback !== true).map((type) => builtIn(type, source));
export const FALLBACK: ContentType | null = contentTypes.find(({ fallback }) => fallback === true) ?? null;
