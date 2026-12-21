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

function pattern(value: unknown, dropGlobal: boolean): RegExp | null {
  if (!isRecord(value) || typeof value.re !== "string") return null;
  const flags = typeof value.flags === "string" ? value.flags : "";
  try {
    return new RegExp(value.re, dropGlobal ? flags.replace(/g/g, "") : flags);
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

/** The instrument's own number as the citation states it: a series' `number` group; else the section number by the
 *  pattern of the code the source names; else the number ending what the source's pattern matched. White space
 *  removed and lower-cased; a path separator in a series' number is written as a hyphen, so the key keeps its three
 *  segments. */
function numberIn(jurisdiction: Jurisdiction, source: Loose, citation: string, found: RegExpExecArray): string | null {
  const group = found.groups?.number;
  if (isRecord(source.series) && typeof group === "string" && group.trim() !== "")
    return group.replace(/\s+/g, "").replace(/\//g, "-").toLowerCase();
  const vocabulary = jurisdiction.view.vocabulary;
  const codes = isRecord(vocabulary) && Array.isArray(vocabulary.codes) ? vocabulary.codes.filter(isRecord) : [];
  const code = typeof source.code === "string" ? codes.find((one) => one.key === source.code) : undefined;
  const sections = code !== undefined && isRecord(code.sections) ? code.sections.number : undefined;
  const section = pattern(sections, true)?.exec(citation);
  if (section) return section[0].replace(/\s+/g, "").toLowerCase();
  const trailing = TRAILING_NUMBER.exec(found[0].trim());
  const number = trailing?.[1]?.replace(/[.-]+$/, "").toLowerCase() ?? "";
  return number === "" ? null : number;
}

/** A key from its source and number, the jurisdiction's segment read from the profiles. */
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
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
  if (number === null || number === "") return { ok: false, code: "number_unstated", source: name };
  const basis = [isRecord(segments) ? segments.basis : undefined, source.basis].filter(
    (one): one is string => typeof one === "string",
  );
  return {
    ok: true,
    key: `/eli/${place}/${source.key}/${number}` as InstrumentKey,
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
      const found = pattern(source.cite, false)?.exec(citation) ?? null;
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
      const section = typeof reference.section === "string" ? reference.section.replace(/\s+/g, "").toLowerCase() : "";
      const source = sources(jurisdiction).find((one) => one.code === reference.code);
      if (source === undefined || section === "") return null;
      const composed = compose(jurisdiction, source, section);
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
