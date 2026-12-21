// The instrument's key, composed from the jurisdiction's profiles and the instrument's own number or section path, and
// the versions that share it. No place is named here: every segment of a key comes from profile data.
import type {
  InstrumentKey,
  InstrumentKeyComposed,
  InstrumentKeyNotComposed,
  InstrumentReference,
  Jurisdiction,
  Version,
} from "../contract.ts";

type Loose = { readonly [key: string]: unknown };

const isRecord = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** One segment of a key: lower-case letters, digits and hyphens, beginning with a letter or a digit. */
const SEGMENT = /^[a-z0-9][a-z0-9-]*$/;

/** The number ending what a citation pattern matched: a digit, then letters, digits, `.` or `-` (a section path such
 *  as 12-3), with any parenthesised subsection markers after it dropped, since they name a portion. */
const TRAILING_NUMBER = /(\d[\w.-]*)\s*(?:\([^()]{1,12}\)\s*)*$/u;

/** A bare number where the code states no section form: a digit, then letters, digits, `.` or `-`. Made per call,
 *  since a sticky pattern carries its position. */
const bareNumber = (): RegExp => /\d[\w.-]*/y;

/** A profile's pattern, compiled with the given flags added and any `g` dropped; null where it does not compile. */
function pattern(value: unknown, added: string): RegExp | null {
  if (!isRecord(value) || typeof value.re !== "string") return null;
  const flags = typeof value.flags === "string" ? value.flags.replace(/[gy]/g, "") : "";
  try {
    return new RegExp(value.re, flags + added);
  } catch {
    // A pattern that does not compile matches nothing.
    return null;
  }
}

function sources(jurisdiction: Jurisdiction): readonly Loose[] {
  const listed = jurisdiction.view.standard_sources;
  return Array.isArray(listed) ? listed.filter(isRecord) : [];
}

const sourceName = (source: Loose): string | null => (typeof source.source === "string" ? source.source : null);

/** A number as a key's segment: white space removed, a path separator written as a hyphen so the number stays one
 *  segment, lower-cased. */
const asSegment = (number: string): string => number.replace(/\s+/g, "").replace(/\//g, "-").toLowerCase();

/** A series' number in the series' normal form, built from the citation's groups as the profile states it; the
 *  `number` group as matched where the series states no normal form. Null where the normal form cannot be read. */
function seriesNumber(source: Loose, found: RegExpExecArray): string | null {
  const group = found.groups?.number;
  if (typeof group !== "string" || group.trim() === "") return null;
  if (!Array.isArray(source.normal)) return group;
  let out = "";
  for (const part of source.normal as readonly unknown[]) {
    if (typeof part === "string") {
      out += part;
      continue;
    }
    if (!isRecord(part) || typeof part.group !== "number") return null;
    let value = found[part.group] ?? (typeof part.default === "string" ? part.default : "");
    if (part.unpad === true) value = value.replace(/^0+(?=.)/, "");
    if (part.upper === true) value = value.toUpperCase();
    out += value;
  }
  return out.trim() === "" ? null : out;
}

/** The section path starting at `at` in `text`: the section form of the code the source names, read from exactly
 *  that place, else the bare number there. What follows it names a portion. */
function sectionAt(jurisdiction: Jurisdiction, source: Loose, text: string, at: number): string | null {
  const vocabulary = jurisdiction.view.vocabulary;
  const codes = isRecord(vocabulary) && Array.isArray(vocabulary.codes) ? vocabulary.codes.filter(isRecord) : [];
  const code = typeof source.code === "string" ? codes.find((one) => one.key === source.code) : undefined;
  const form = pattern(code !== undefined && isRecord(code.sections) ? code.sections.number : undefined, "y");
  if (form !== null) {
    form.lastIndex = at;
    const section = form.exec(text);
    if (section !== null && section[0] !== "") return section[0];
  }
  const plain = bareNumber();
  plain.lastIndex = at;
  const bare = plain.exec(text)?.[0].replace(/[.-]+$/, "") ?? "";
  return bare === "" ? null : bare;
}

/** The instrument's own number as the citation states it: a series' number; else the section path that begins where
 *  the number ending what the source's pattern matched begins, so a number elsewhere in the text is never taken. */
function numberIn(jurisdiction: Jurisdiction, source: Loose, citation: string, found: RegExpExecArray): string | null {
  if (isRecord(source.series)) return seriesNumber(source, found);
  const trailing = TRAILING_NUMBER.exec(found[0]);
  return trailing === null ? null : sectionAt(jurisdiction, source, citation, found.index + trailing.index);
}

/** A key from its source and number, the jurisdiction's segment read from the profiles. */
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
// canon:w2kx0b — Instrument
function compose(
  jurisdiction: Jurisdiction,
  source: Loose,
  number: string | null,
): InstrumentKeyComposed | InstrumentKeyNotComposed {
  const name = sourceName(source);
  const segments = jurisdiction.view.instrument_key;
  const place = isRecord(segments) ? segments.jurisdiction : undefined;
  if (typeof place !== "string" || !SEGMENT.test(place)) {
    const withheld = jurisdiction.conflicts.some(
      (one) => one.at === "instrument_key" || one.at.startsWith("instrument_key."),
    );
    return { ok: false, code: withheld ? "jurisdiction_withheld" : "jurisdiction_unstated", source: name };
  }
  if (typeof source.key !== "string" || !SEGMENT.test(source.key))
    return { ok: false, code: "source_keyless", source: name };
  // Series sharing an issuer are told apart by the series' own key, so two works never share a key.
  const series = isRecord(source.series) ? source.series.key : undefined;
  if (series !== undefined && (typeof series !== "string" || !SEGMENT.test(series)))
    return { ok: false, code: "source_keyless", source: name };
  if (number === null || asSegment(number) === "") return { ok: false, code: "number_unstated", source: name };
  const basis = [isRecord(segments) ? segments.basis : undefined, source.basis].filter(
    (one): one is string => typeof one === "string",
  );
  const issuer = series === undefined ? source.key : `${source.key}/${series}`;
  return {
    ok: true,
    key: `/eli/${place}/${issuer}/${asSegment(number)}` as InstrumentKey,
    source: name ?? "",
    basis,
  };
}

// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
// canon:sqnf2v — No jurisdiction in the product's code
export function instrumentKey(
  jurisdiction: Jurisdiction,
  citation: string,
): InstrumentKeyComposed | InstrumentKeyNotComposed {
  try {
    if (typeof citation !== "string") return { ok: false, code: "citation_unmatched", source: null };
    for (const source of sources(jurisdiction)) {
      const found = pattern(source.cite, "")?.exec(citation) ?? null;
      if (found !== null) return compose(jurisdiction, source, numberIn(jurisdiction, source, citation, found));
    }
    return { ok: false, code: "citation_unmatched", source: null };
  } catch {
    // A view the types rule out reads as stating no source.
    return { ok: false, code: "citation_unmatched", source: null };
  }
}

// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
export function referencedInstrument(
  jurisdiction: Jurisdiction,
  reference: InstrumentReference,
): { readonly key: InstrumentKey; readonly how: "code_section" | "citation" } | null {
  try {
    if (reference.kind === "code_section") {
      const source = sources(jurisdiction).find((one) => one.code === reference.code);
      if (source === undefined || typeof reference.section !== "string") return null;
      // The section is read as a citation's is, from its first digit, so both routes give one instrument one key.
      const first = /\d/.exec(reference.section);
      if (first === null) return null;
      const composed = compose(jurisdiction, source, sectionAt(jurisdiction, source, reference.section, first.index));
      return composed.ok ? { key: composed.key, how: "code_section" } : null;
    }
    for (const text of reference.texts) {
      if (typeof text !== "string" || text.trim() === "") continue;
      const composed = instrumentKey(jurisdiction, text);
      if (composed.ok) return { key: composed.key, how: "citation" };
    }
    return null;
  } catch {
    return null;
  }
}

// canon:3nfd2b — Norms that share an instrument key are its versions
export const sameInstrument = (a: Version, b: Version): boolean => a.instrument === b.instrument;
