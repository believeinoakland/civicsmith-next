// The words by which an English sentence says what is to be done to find something out: "ask the clerk for the lease".

import type { Tasks } from "./lists.ts";

const words = (text: string): string[] => text.split(/\s+/u).filter((word) => word !== "");

/** Each act, with the words that lead from it to what it is done with. Of those parted by a stroke one may follow; any
 *  other tells of the thing before it: "ask the clerk for the lease of the pier". */
const acts = (text: string): [string, readonly ReadonlySet<string>[]][] =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .flatMap((line) => {
      const [names = "", ...leads] = line.split(" > ");
      return words(names).map((name): [string, readonly ReadonlySet<string>[]] => [
        name,
        leads.map((group) => new Set(group.split("/"))),
      ]);
    });

/** Of these no noun is written alike, so any words may follow. */
const ALONE = acts(`
  ask > for/about
  tell > about
  obtain get collect gather > from
  find locate > in/on
  read examine consult inspect > for/about/against
  compare > with/to/against
  confirm verify > with/against/in
  identify determine establish see > from/in
  learn > about > from
  interview > about
  attend visit photograph describe explain list say
  send give provide > to
  write speak talk > to/with > about/for`);
/** Of these one is, so only words may follow by which it is known for an act: "request the lease", not "request denied". */
const NOUNS = acts(`
  request copy > from
  search > for > in/through
  look > for > at/into/through/in
  check > for/with/against/in
  review > for/against
  contact call email > about/for
  watch wait > for
  follow > with > about/on
  compile count note track trace map show`);

/** Offices and bodies: that a city has one is told by nobody as news. */
const OFFICES = words(`
  mayor clerk treasurer auditor manager attorney director chair secretary engineer inspector administrator commissioner
  councilmember superintendent council board committee commission agency agencies department departments office offices
  staff city county state town district library court`);
/** What may be asked for or looked for with no word that it is there. */
const PAPERS = words(`
  audit audits budget budgets bids bid comment comments detail details evidence filing filings information inspection
  inspections news payment payments response responses source sources study studies vote votes amendment amendments
  approval approvals recording recordings mention mentions data`);

export const tasks = (kept: readonly string[]): Tasks => ({
  acts: new Map([...ALONE, ...NOUNS]),
  nouns: new Set(NOUNS.map(([name]) => name)),
  opening: /^\W*(?:(?:please|then|next|first|second|also|and|finally),? )*/u,
  particles: new Set(words("out up back again down first")),
  toInfinitive: new Set(["to"]),
  offices: new Set(OFFICES),
  papers: new Set([...kept, ...PAPERS]),
  open: new Set(words("a an any each every all some other others another more both further")),
  plain: new Set(
    words("public written official complete full other city county bank phone payroll personnel tax billing"),
  ),
  asker: new Set(words("me us you it them him her")),
  answering: new Set(words("ask tell")),
  happened: new Set(words("happened happens")),
  saying: new Set(words("say says said state states show shows")),
  about: new Set(words("about on of")),
  dueBy: new Set(words("by")),
});
