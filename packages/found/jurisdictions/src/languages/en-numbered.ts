// What stands before a number in English where it may be taken for a day: the names of things that are numbered, as in
// "Resolution 14 of December 2026", and the words that lead to a day, as in "signed the 14 of December". They are general
// English, measured on nothing. A name that is as often a word of doing ("file", "check", "form"), or that commonly heads
// a date ("notice", "minutes", "letter"), isn't among the first.
import type { LanguageWord } from "../../contract.ts";

const R = String.raw;
type Word = Omit<LanguageWord, "basis">;
const of = (...patterns: readonly string[]): readonly Word[] => patterns.map((re) => ({ pattern: { re } }));

export const enNumbered = of(
  R`nos?\.`,
  R`numbers?`,
  // Rules and their parts.
  R`resolutions?|res\.`,
  R`ordinances?|ord\.`,
  R`by-?laws?|statutes?|rules?|regulations?|policy|policies`,
  R`(?:sub)?sections?|sec\.`,
  R`articles?|art\.`,
  R`chapters?|ch\.`,
  R`titles?|divisions?|(?:sub)?parts?|(?:sub)?clauses?`,
  R`(?:sub)?paragraphs?|paras?\.?`,
  // Parts of a paper.
  R`items?|lines?|rows?|columns?|col\.`,
  R`exhibits?|ex\.|schedules?|attachments?|enclosures?|appendix|appendices|annex(?:es)?|addend(?:um|a)|amendments?`,
  R`figures?|fig\.|tables?|footnotes?|volumes?|vol\.|tabs?`,
  // Matters and papers that are kept by a number.
  R`contracts?|permits?|licen[cs]es?|cases?|dockets?|matters?|bills?|orders?|motions?|measures?|propositions?|prop\.`,
  R`questions?|findings?|recommendations?|phases?|steps?|versions?|revisions?`,
  // Places.
  R`districts?|wards?|precincts?|zones?|lots?|parcels?|blocks?|units?|rooms?|rm\.|suites?|floors?|buildings?|bldg\.`,
  R`piers?|berths?|terminals?|gates?`,
);
/** Of these the number may be one of so many: "page 2 of 14". */
export const enPaged = of(R`pages?|pp?\.|pgs?\.?|sheets?`);

export const enDayLeads = of(
  R`this|that|on|by|before|after|until|till|from|since|through|between|of|for|day`,
  R`dated?|signed|executed|adopted|approved|passed|done|given|made|entered|effective|issued|filed|posted|published`,
  R`sealed|sworn|subscribed|witnessed|acknowledged|received|delivered|recorded|attested`,
);
