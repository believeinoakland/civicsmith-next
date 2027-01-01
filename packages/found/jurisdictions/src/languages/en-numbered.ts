// What stands before a number in English where it may be taken for a day: the names of things that are numbered, as in
// "Resolution 14 of December 2026", and the words that lead to a day, as in "signed the 14 of December". They are general
// English, measured on nothing. A name that commonly heads a date ("notice", "minutes", "letter", "meeting", "Court of
// Appeals") isn't among the first; "date of issue" isn't the name of an issue.
import type { LanguageWord } from "../../contract.ts";

const R = String.raw;
type Word = Omit<LanguageWord, "basis">;
const of = (...patterns: readonly string[]): readonly Word[] => patterns.map((re) => ({ pattern: { re } }));

export const enNumbered = of(
  R`nos?\.?|n[\u00ba\u00b0]|\u2116`,
  R`numbers?|numbered`,
  // Rules and their parts.
  R`resolutions?|res\.?`,
  R`ordinances?|ord\.?`,
  R`(?:by-?|local\s+)laws?|acts?|statutes?|directives?|circulars?|rules?|regulations?|policy|policies`,
  R`(?:sub)?sections?|secs?\.?`,
  R`articles?|arts?\.`,
  R`chapters?|ch\.?`,
  R`titles?|divisions?|(?:sub)?parts?|(?:sub)?clauses?`,
  R`(?:sub)?paragraphs?|paras?\.?`,
  // Parts of a paper.
  R`items?|lines?|rows?|columns?|col\.?|files?|forms?`,
  R`exhibits?|exs?\.?|schedules?|attachments?|enclosures?|appendix|appendices|annex(?:es)?|addend(?:um|a)|amendments?`,
  R`figures?|figs?\.?|tables?|footnotes?|volumes?|vols?\.?|tabs?|(?<!\bdates?\s+of\s+)issues?`,
  // Matters and papers that are kept by a number.
  R`contracts?|permits?|licen[cs]es?|cases?|dockets?|matters?|bills?|orders?|motions?|measures?|propositions?|props?\.?`,
  R`[ash]b|rf[bpq]s?|invoices?|applications?|proposals?|petitions?|appeal|complaints?|claims?|warrants?|batch(?:es)?`,
  R`questions?|findings?|recommendations?|phases?|stages?|steps?|levels?|tiers?|groups?|weeks?|versions?|revisions?`,
  // Places.
  R`districts?|wards?|precincts?|zones?|lots?|parcels?|blocks?|units?|rooms?|rm\.?|suites?|floors?|buildings?|bldg\.?`,
  R`piers?|berths?|docks?|terminals?|gates?|stations?|routes?|highways?`,
);
/** Of these the number may be one of so many: "page 2 of 14". */
export const enPaged = of(R`pages?|pp?\.?|pgs?\.?|sheets?`);

export const enDayLeads = of(
  R`this|that|on|by|before|after|until|till|from|since|through|between|of|for|day`,
  R`dated?|signed|executed|adopted|approved|passed|done|given|made|entered|effective|issued|filed|posted|published`,
  R`sealed|sworn|subscribed|witnessed|acknowledged|received|delivered|recorded|attested`,
);
