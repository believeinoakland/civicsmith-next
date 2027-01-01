// What stands before a number in English where it may be taken for a day: the names of things that are numbered, as in
// "Resolution 14 of December 2026", and the words that lead to a day, as in "signed the 14 of December". They are general
// English, measured on nothing. A name that commonly heads a date ("notice", "minutes", "letter", "meeting", "Court of
// Appeals") isn't among the first. "Date of order", a form's own words for a day, isn't the name of an order.
import type { LanguageWord } from "../../contract.ts";

const R = String.raw;
type Word = Omit<LanguageWord, "basis">;
const of = (...patterns: readonly string[]): readonly Word[] => patterns.map((re) => ({ pattern: { re } }));

export const enNumbered = of(
  R`nos?\.?|n[\u00ba\u00b0]|\u2116`,
  R`numbers?|numbered`,
  // Rules and their parts.
  R`resolutions?|reso?s?\.?`,
  R`ordinances?|ord\.?`,
  R`(?:by-?|local\s+)laws?|acts?|statutes?|directives?|circulars?|rules?|regulations?|policy|policies|regs?\.?`,
  R`(?:sub)?sections?|secs?\.?`,
  R`articles?|arts?\.`,
  R`chapters?|ch\.?`,
  R`titles?|(?:sub)?divisions?|subds?\.|(?:sub)?parts?|pts?\.|(?:sub)?clauses?|books?|bk\.?`,
  R`(?:sub)?paragraphs?|paras?\.?`,
  // Parts of a paper.
  R`items?|lines?|rows?|columns?|col\.?|files?|forms?`,
  R`exhibits?|exhs?\.?|exs?\.?|schedules?|attachments?|atts?\.|enclosures?|appendix|appendices|annex(?:es)?`,
  R`addend(?:um|a)|supplements?|supp\.?|documents?|docs?\.?|minute`,
  R`figures?|figs?\.?|tables?|footnotes?|volumes?|vols?\.?|tabs?`,
  // Matters and papers that are kept by a number.
  R`cases?|dockets?|matters?|bills?|measures?|propositions?|props?\.?|[ash]b|rf[bpq]s?|bids?|batch(?:es)?|box(?:es)?`,
  R`(?<!\bdates?\s+of\s+(?:the\s+)?)(?:issues?|orders?|contracts?|permits?|licen[cs]es?|amendments?|revisions?|motions?)`,
  R`(?<!\bdates?\s+of\s+(?:the\s+)?)(?:invoices?|applications?|proposals?|petitions?|appeal|complaints?|claims?|warrants?)`,
  R`questions?|findings?|recommendations?|phases?|stages?|steps?|levels?|tiers?|groups?|weeks?|versions?`,
  R`tasks?|options?|alternatives?|goals?|objectives?|priority|priorities|counts?|types?|category|categories`,
  // Places.
  R`districts?|dists?\.?|regions?|wards?|precincts?|zones?|lots?|parcels?|blocks?|units?|rooms?|rm\.?|apartments?|apts?\.?|suites?|floors?|buildings?|bldg\.?`,
  R`piers?|berths?|docks?|terminals?|gates?|stations?|routes?|highways?`,
);
/** Of these the number may be one of so many: "page 2 of 14". */
export const enPaged = of(R`pages?|pp?\.?|pgs?\.?|sheets?`);

export const enDayLeads = of(
  R`this|that|on|by|before|after|until|till|from|since|through|between|of|for|day`,
  R`dated?|signed|executed|adopted|approved|passed|done|given|made|entered|effective|issued|filed|posted|published`,
  R`sealed|sworn|subscribed|witnessed|acknowledged|received|delivered|recorded|attested`,
);
