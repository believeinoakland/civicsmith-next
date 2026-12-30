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
  obtain get collect gather pull > from
  find locate > in/on
  read examine consult inspect browse > for/about/against
  compare > with/to/against
  confirm verify > with/against/in
  identify determine establish see > from/in
  learn > about > from
  interview > about
  attend visit photograph describe explain list say join observe
  send give provide submit > to
  write speak talk meet > to/with > about/for
  go > to > for
  walk > along/around/through
  make prepare keep > of/for
  take > of
  add > to
  arrange > with > for/about
  upload download print save > to/from
  bring > to
  share > with
  invite > to`);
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
  file > with > for
  mark > on
  schedule > with > for/about
  set > with > for/about
  draft > to > for/about/of
  draw > of
  record measure scan research
  compile count note track trace map show`);

/** Offices and bodies: that a city has one is told by nobody as news. */
const OFFICES = words(`
  mayor clerk treasurer auditor manager attorney director chair secretary engineer inspector administrator commissioner
  councilmember superintendent council board committee commission agency agencies department departments office offices
  staff city county state town district library court recorder assessor registrar hall archives registry`);
/** What each of those has, so that nobody is told anything by its name. */
const HAVING = words(`
  meeting meetings agenda agendas minutes website webpage page calendar budget budgets records files staff office rules
  charter forms`);
/** By which one of those is told from another. */
const TOPICS = words(`
  parks recreation planning building buildings finance purchasing procurement works housing police fire water health
  school transportation zoning permit permits business property land elections newspaper deputy next`);
/** What may be asked for or looked for with no word that it is there. */
const PAPERS = words(`
  audit audits budget budgets bids bid comment comments detail details evidence filing filings information inspection
  inspections news payment payments response responses source sources study studies vote votes amendment amendments
  approval approvals recording recordings mention mentions data request requests timeline timelines calendar call
  meeting meetings appointment picture pictures summary summaries image images scan scans newspaper newspapers story stories question
  questions price prices answer answers proof orders`);
/** Of those the ones that nobody hands over as paper: whoever is asked for them would have the thing itself. */
const NOT_HANDED = new Set(words("payment payments vote votes bond bonds approval approvals"));
/** What may be got, sent or asked for besides, with no word of who has what. */
const HANDED = words("time date dates name names help permission advice access");
/** People who may be met, with no word that there is one who did anything. */
const PEOPLE = words(`
  people person residents resident neighbors neighbor tenants tenant owners owner businesses visitors users lawyer
  lawyers librarian reporter reporters journalist journalists expert experts engineers contractors vendors groups`);
const VAGUE = words("information detail details data copy copies time help");

export const tasks = (kept: readonly string[]): Tasks => ({
  acts: new Map([...ALONE, ...NOUNS]),
  nouns: new Set(NOUNS.map(([name]) => name)),
  opening: /^\W*(?:(?:please|then|next|first|second|also|and|finally),? )*/u,
  particles: new Set(words("out up down over first")),
  toInfinitive: new Set(["to"]),
  tells: new Set(
    words(`
    tell describe explain note show confirm verify say write speak talk send give provide submit trace track follow
    share mark add record`),
  ),
  hands: new Set(
    words("obtain get collect gather pull request copy send give provide submit bring take keep share download save"),
  ),
  asksFor: new Set(words("ask contact call email write speak talk tell")),
  asksForBy: new Set(["for"]),
  handed: new Set([...[...kept, ...PAPERS].filter((word) => !NOT_HANDED.has(word)), ...HANDED]),
  offices: new Set(OFFICES),
  having: new Set(HAVING),
  topics: new Set(TOPICS),
  papers: new Set([...kept, ...PAPERS]),
  people: new Set(PEOPLE),
  open: new Set(words("a an any each every all some other others another more both further additional")),
  any: new Set(["any"]),
  made: new Set(
    words(`
    letter letters email emails request requests note notes message messages memo list lists copy copies summary
    question questions complaint comment comments photo photos`),
  ),
  knows: new Set(words("know knows knew known aware regret regrets regretted admit admits admitted realize realized")),
  dated: new Set(words("old new recent")),
  oneMore: new Set(words("other others another more both further additional else")),
  oneMoreThan: new Set(["than"]),
  again: new Set(words("again still anymore back too also even only")),
  vague: new Set(VAGUE),
  opposed: new Set(["against"]),
  plain: new Set(
    words(`public written official complete full other city county state bank phone payroll personnel tax
      billing`),
  ),
  asker: new Set(words("me us you it them him her")),
  answering: new Set(words("ask tell")),
  happened: new Set(words("happened happens")),
  saying: new Set(words("say says state states show shows")),
  about: new Set(words("about on of")),
  relates: new Set(
    words(`
    name names mention mentions show shows cover covers list lists concern concerns use uses live lives work works
    describe describes`),
  ),
  relatesBy: new Set(words("in on at near by along around with about")),
  meets: new Set(words("see seen find found hear heard learn learned notice noticed remember know think")),
  meeting: new Set(words("have has can could")),
  ordinary: new Set(
    words(`
    ends end expires expire begins begin starts start covers cover includes include costs cost keeps keep
    holds hold handles handle owns own runs run manages manage approves approve`),
  ),
  parts: new Set(
    words("date dates day days time times name names number amount total page pages line lines place title end"),
  ),
  lately: new Set(words("last first ever")),
  lasting: /\bstill (?=(?:in (?:force|effect|use)|open|valid|active|current|available)\b)/gu,
  words: new Set(
    words(`
    renewed extended amended repaired inspected finished completed delivered issued posted received replied recorded attached archived scanned paid
    force effect valid active`),
  ),
  routine: new Set(words("approved reviewed kept stored filed handled awarded published recorded posted")),
  howMuch: new Set(words("much many long often far")),
  is: new Set(words("is are")),
  why: new Set(["why"]),
  verbs: new Set(
    words(`match matches differ differs mention mentions cover covers name names exist exists agree agrees
    need needs publish publishes`),
  ),
  dueBy: new Set(words("by")),
});
