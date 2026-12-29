// The lists of words for English.

import { plainly, wordsOf } from "../form.ts";
import { around } from "./english-around.ts";
import { ENGLISH_GRAMMAR } from "./english-grammar.ts";
import { alike, apart, less } from "./english-less.ts";
import { tasks } from "./english-tasks.ts";
import { BODIES, ROLES } from "./english-whole.ts";
import { isEnglish } from "./guide-words.ts";
import type { Grammar, WordLists } from "./lists.ts";

const words = (text: string): string[] => text.split(/\s+/u).filter((word) => word !== "");

/** One pattern of several, each beginning and ending where words do. */
const any = (...patterns: string[]): RegExp =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${patterns.join("|")})(?![\\p{L}\\p{N}])`, "gu");

const JOINING = words(`
  a an the this that these those it its itself they them their theirs he him his she her hers we us our you your yours i
  me my one ones who whom whose which what when where how why and or but nor yet as at by for from in into of off on onto
  out over to toward towards under up upon with within between among across along around about above below beside besides
  before after during until till since then than there here is are was were be been being am do does did done has have had
  having can could will would shall should may might also both each either every other others another same such too very
  just only even still again already now later next first last more most less least some any all if while though although
  however whether else instead thus far so namely including like per via`);

/** Beside those that join: common words of plain and of civic English, by which a sentence is known for English. */
const COMMON = words(`
  no not none never nothing nobody nowhere without because therefore thus so hence always often sometimes perhaps maybe
  must publish yes well much possible possibly possibility hypothesis hypotheses hypothetical suppose supposes supposed assume assumes assumed many few several enough almost nearly quite rather ever once twice against despite except through
  throughout together apart away back down forward ahead near next new old long short high low large small big little
  great full whole half part early late recent current former final total public private open closed common general
  special main major minor certain clear free own good bad best better right wrong left different similar
  say says said state states stated tell tells told show shows shown give gives given gave make makes made take takes
  taken took get gets got go goes gone went come comes came see sees seen saw look looks find finds found read reads
  write writes written wrote hold holds held keep keeps kept put puts set sets use uses used ask asks need needs want
  wants know knows known knew mean means meant think thinks thought seem seems call calls name names list lists note
  notes work works begin begins began begun start starts end ends run runs pay pays paid spend spends spent cost costs
  buy buys bought sell sells sold send sends sent bring brings brought leave leaves let lets add adds change changes
  follow follows include includes contain contains cover covers concern concerns require requires allow allows award
  awards sign signs approve approves vote votes adopt adopts pass passes fail fails build builds built plan plans meet
  meets met file files record records report reports document documents page pages section sections source sources
  question questions answer answers fact facts figure figures amount amounts number numbers date dates day days week
  weeks month months year years time times hour hours minute minutes percent dollar dollars money fund funds budget
  budgets payment payments contract contracts contractor contractors agreement agreements amendment amendments invoice
  invoices grant grants bond bonds tax taxes fee fees rate rates project projects program programs permit permits
  license licenses inspection inspections case cases matter matters issue issues claim claims complaint complaints
  request requests response responses letter letters email emails notice notices meeting meetings hearing hearings agenda
  agendas minutes resolution resolutions ordinance ordinances law laws rule rules code codes policy policies charter
  order orders decision decisions action actions step steps city cities county counties district districts school
  schools department departments office offices officer officers official officials agency agencies board boards council
  councils commission commissions committee committees mayor manager director administrator administrators clerk attorney
  auditor chief chair member members staff employee employees resident residents person people name names party parties
  company companies vendor vendors team teams group groups street streets road roads building buildings property
  properties land house houses housing park parks water police fire public place places area areas site sites map maps
  table tables row rows column columns version versions copy copies draft drafts text word words passage passages quote
  quotes evidence finding findings conclusion conclusions cause causes reason reasons result results effect effects
  difference comparison period term terms deadline deadlines schedule delay delays completion proceed progress status
  audit audits review reviews study studies statement statements account accounts plan calculation calculations norm
  norms search searches web internet online archive data information detail details kind kinds type types level levels
  way ways thing things something anything everything someone anyone everyone line lines item items order point points
  gap gaps baseline baselines measure measures standard standards capture captures note story place earlier later longer
  shorter higher lower larger smaller greater fewer above below further following previous same available needed due
  promise promises promised happen happens happened going reply replies replied receive received hear heard problem
  problems help phone live lives lived talk talked speak spoke spoken try tried wait waited expect expected remember
  notice noticed affect affects affected friend neighbor neighbors neighborhood home job kept evening morning today
  sidewalk sidewalks repair repairs maintenance service services rent tenant tenants shelter homeless library traffic
  safety health council's january february march april may june july august september october november december monday
  tuesday wednesday thursday friday saturday sunday`);

/** Beside those that join: what a sentence that ties others together speaks of. */
const TYING = words(`
  ask asks asking cover covers no not i'm i'll i'd i've it's here's there's that's let's don't doesn't can't won't say says said saying state states
  stated show shows shown give gives given tell tells told read reads reading see hold holds held look looks looking
  looked find found search searched document documents record records report reports source sources team's file files
  page pages passage passages quote quotes quoted figure figures amount amounts number numbers date dates total version
  versions copy copies part parts piece pieces point points side sides rest remainder detail details list lists listed
  timeline timing order sequence table question questions answer answers asked contrast contrasts contrary comparison contradict contradicts
  compare compares compared differ differs differing difference measured measure baseline baselines cause established
  period time day name names named called known following follow follows followed below above together taken turn turns
  turning begin begins start starts come comes came go goes end ends set sets put puts lay lays out stand stands add adds
  adding note notes noted summary short sum brief briefly full fully finally lastly similarly separately respectively
  secondly firstly second third fourth fifth moreover furthermore additionally meanwhile otherwise accordingly alike
  account accounts agree agrees disagree disagrees conflict conflicts match matches matter matters subject topic regarding concerning
  according turn way ways kind kinds thing things yes well back whole check checked pdf please writing`);

/** Kinds of document and of rule, as a sentence names the one whose words it gives. */
const KIND =
  "(?:reports?|documents?|records?|sources?|files?|page|passage|minutes|agenda|letter|memo|memorandum|invoice|contract|agreement|audit|order|email|notice|resolution|ordinance|permit|study|statement|text|quote|note|table|list|norm|calculation)";
const LAW =
  "(?:laws?|statute|code|charter|act|ordinance|rule|regulation|policy|constitution|norm|section|title|article|chapter)";
const WHERE =
  "(?:(?:documents?|records?|files?|titles?|contents?|texts?|words?|wording|meanings?|passages?|web|internet|online|team's|own|held|open|what|is|the|its|their|level|levels|at|in|on|of|or|and|nor)(?: |(?=[.,;:!]|$)))+";
/** What was looked for: it is named, and nothing is told of it. */
const SOUGHT =
  "(?<of>(?!(?:other|further|more|additional) )(?:(?!(?:that|which|who|because|when|while|and|but|was|is|were|are|has|had)\\b)[\\p{L}\\p{N}\\uE000\\uE001'/.-]+(?: |(?=[.,;:!]|$))){1,9}?)";
const HELD_NOT = "(?:(?<held>held)|found|on file|located)";
/** What it was sought for: nothing is told of that, and it is no place. */
const FOR = `(?:for|on|about|of|regarding|concerning) (?!${WHERE}(?:[.,;:!]|$))(?:(?!(?:that|which|who|because|when|while|and|but|was|is|were|are|has|had)\\b)[\\p{L}\\p{N}\\uE000\\uE001'/.-]+(?: |(?=[.,;:!]|$))){1,8}?`;
const TAIL = `(?:,? ?(?:(?:in|among|on|at|by|anywhere in) |(?=online))(?<where>${WHERE})| (?<for>${FOR}))?[.,;:!]*\\s*(?:and|but)?$`;

/** Function words of other languages that are no English word: one of them may be part of a name, two are a language. */
export const ELSEWHERE: ReadonlySet<string> = new Set(
  words(`
  el la los las del que y un una por para con se es su al lo fue esta este está están pero como más sus sobre entre
  le les des du et est une dans pour qui sur pas au aux ce cette il elle ne sont avec par nous vous mais
  der das und ist nicht von mit den dem ein eine auf für im zu sich wurde wird werden auch
  os em não uma foi ao aos pelo pela di che è sono della gli nel alla ed
  không của và là được có trong cho ang ng mga sa ay hindi si ni kay nga
  de en van het een niet zijn voor op och att det som är på og ikke av til
  nie jest się że`),
);

const COMMON_SET: ReadonlySet<string> = new Set([...JOINING, ...COMMON]);

function known(word: string): boolean {
  if (COMMON_SET.has(word)) return true;
  for (const part of word.split(/[-/'&.]/u)) {
    if (part !== word && COMMON_SET.has(part)) return true;
  }
  // The same word in another of its forms: "awarded", "signing", "clearly", "councils".
  if (["s", "d", "ed", "ing"].some((ending) => word.length > 2 && COMMON_SET.has(word + ending))) return true;
  for (const [ending, instead] of [
    ["ies", "y"],
    ["ied", "y"],
    ["ing", ""],
    ["ing", "e"],
    ["ed", ""],
    ["ed", "e"],
    ["es", ""],
    ["s", ""],
    ["ly", ""],
    ["n't", ""],
  ] as const) {
    if (word.length > ending.length + 2 && word.endsWith(ending)) {
      if (COMMON_SET.has(word.slice(0, -ending.length) + instead)) return true;
    }
  }
  return false;
}

/** How many words may follow on each other with no common word of the language among them. */
const RUN = 8;

function reads(said: readonly string[]): boolean {
  if (said.length === 0) return true;
  let count = 0;
  let without = 0;
  let foreign = 0;
  for (const word of said) {
    // No letter of another script stands in English, however alike the two look.
    if (/(?!\p{Script=Latin})\p{L}/u.test(word)) return false;
    if (ELSEWHERE.has(word)) foreign += 1;
    if (known(word) || isEnglish(word, known)) {
      count += 1;
      without = 0;
    } else {
      without += 1;
      if (without >= RUN) return false;
    }
  }
  return foreign < 2 && count * 4 >= said.length && !(foreign === 1 && count === 0);
}

/** What a run does, as the words of a sentence would claim it. */
const DONE =
  "(?:asked|requested|sent|saved|captured|submitted|filed|added|recorded|stored|created|updated|deleted|removed|published|shared|emailed|mailed|posted|notified|contacted|scheduled|proposed|suggested|flagged|marked|uploaded|downloaded|fetched|visited|opened|checked|verified|confirmed|searched|looked|reviewed|examined|scanned|read|drafted|written|wrote|noted|logged|registered|started|begun|began|finished|completed|done|made|put|placed|taken|took|set|kept|found|gathered|collected|compiled|calculated|computed|compared|corrected|changed|edited|approved|accepted|signed|called|followed|ordered|obtained|retrieved|pulled|run|ran|told|arranged|forwarded|delivered|attached|linked|imported|exported|queued|prepared|moved|merged|cited|listed|tried)";
const DOING =
  "(?:asking|requesting|sending|saving|capturing|submitting|filing|adding|recording|storing|creating|updating|deleting|removing|publishing|sharing|emailing|posting|notifying|contacting|scheduling|proposing|fetching|opening|searching|starting|ordering|obtaining|retrieving|arranging|importing|uploading|checking|looking)";
const DO =
  "(?:ask for|request|send|save|capture|submit|file|add|record|store|create|update|delete|remove|publish|share|email|post|notify|contact|schedule|propose|fetch|open|search|start|order|obtain|retrieve|arrange|import|upload|check|look into|keep|follow up)";
const BETWEEN = "(?:(?:also|already|just|now|not|since|then|successfully|duly|recently|even|only) ){0,2}";
const SELF = "(?:the assistant|this assistant|civicsmith|the system|this run|the run|the ai|this ai)";

/** What somebody wants, thinks or mostly does. */
const MIND =
  "(?:want|wants|need|needs|like|likes|dislike|dislikes|love|hate|fear|fears|feel|feels|think|thinks|believe|believes|prefer|prefers|support|supports|oppose|opposes|favor|favors|trust|distrust|expect|expects|pay|pays|earn|earns|live|lives|suffer|suffers|struggle|agree|disagree|demand|demands|reject|rejects|tend|vote|votes|complain|worry|care|deserve|deserves|lack)";
const MANY = "(?:one|two|three|four|five|six|seven|eight|nine|ten|\\d{1,3})";
const PEOPLE =
  "(?:residents?|people|persons?|tenants?|renters?|homeowners?|landlords?|voters?|citizens?|households?|families|workers|employees|officers|drivers|students|teachers|parents|businesses|neighbors|neighborhoods|patients|taxpayers|immigrants|the public|the community|communities|oaklanders|contracts|contractors|projects|cases|complaints|agencies|cities|landlords)";
const OUTCOME =
  "(?:delays?|failures?|loss|losses|increase|decrease|rise|fall|decline|shortfall|overruns?|collapse|deaths?|damage|injur(?:y|ies)|problems?|closure|costs?|deterioration|displacement|crisis|deficit|backlog|disrepair)";

const HELD =
  "(?:held|found|recorded|on file|in the (?:record|files?|documents?)|available|located|listed|given|stated|shown|mentioned|known to the record)";
const THING =
  "(?:such )?(?:(?!cause\\b|verdict\\b)[\\p{L}'-]+ ){0,3}?(?:records?|documents?|contracts?|agreements?|payments?|invoices?|reports?|minutes|notices?|permits?|letters?|copy|copies|mentions?|entry|entries|evidence|sources?|figures?|amounts?|dates?|reasons?|explanations?|information|data|results?|responses?|repl(?:y|ies)|audits?|votes?|approvals?|resolutions?|ordinances?|rules?|laws?|norms?|policy|policies|meetings?|agendas?|budgets?|inspections?|passages?|statements?|calculations?|amendments?|emails?|pages?|names?|findings?|references?)";

/** What is written and kept. */
const KEPT = words(`
  addendum agenda agendas agreement agreements appendix application applications article articles attachment
  attachments bill bills bond bonds case cases certificate certificates change changes charter charters citation
  citations code codes complaint complaints contract contracts copy copies correspondence covenant data deed deeds
  document documents draft drafts easement email emails entry entries exhibit exhibits file files form forms guide
  guides invoice invoices law laws lease leases ledger letter letters license licenses list lists log logs map maps
  material materials memo memorandum memos message messages minutes norm norms note notes notice notices order orders
  ordinance ordinances page pages paper papers passage passages permit permits petition petitions photo photograph
  photographs photos plan plans policies policy proposal proposals quote quotes receipt receipts recording recordings
  record records register registers report reports resolution resolutions schedule schedules spreadsheet statement
  statements statute statutes survey surveys table tables text texts timesheet timesheets title titles transcript
  transcripts version versions video videos warrant warrants`);
const RANKING = new Set(words("before after until against more less most least"));
const { telling: TELLING, denies: DENIES, persons: PERSONS } = ENGLISH_GRAMMAR;
const BESIDE: ReadonlySet<string> = new Set([
  ...[...JOINING, ...TYING].filter((word) => !(RANKING.has(word) && TELLING.has(word)) && !DENIES.has(word)),
  ...PERSONS,
]);
/** Of the words that tie others together, those by which something would be told of a thing that is named beside them. */
const TELLS = new Set(
  words(`
  is are was were be been being am do does did done has have had having can could will would shall should may might
  same only even still again already most more less least now together alike agree agrees disagree disagrees conflict conflicts match matches start starts
  begin begins end ends begun set sets put puts lay lays stand stands go goes went came come comes add adds side sides
  established contrast contrary contradict contradicts differ differs differing called known within under over above
  below against without yet like whole full brief ours yours mine theirs not no well back out up off down into onto`),
);

/** Words that no English sentence ends on, and those of them that no part of one between commas or in brackets does. */
const NEVER_LAST = new Set(
  words("the a an and or nor but its their our your my every than because unless although whether during"),
);
const NEVER_LAST_WITHIN = new Set(words("the a an its their our your my every than"));
/** Words that lead to another, and end only what has that one before: "who was it paid to?", "the lease he asked for". */
const LEADS_ON = new Set(words("with by to of from into at in on for"));
/** What was done, told with a word that leads and a thing between: nothing has to follow it. */
const WITH_ITS_OWN =
  /(?<!\p{L})(?:is|are|was|were|be|been|being) (?:taken care of|done away with|made use of|gotten rid of)$/iu;
const DONE_BEFORE = /(?<!\p{L})(?:is|are|was|were|be|been|being) (?:\p{L}+ly )?(\p{L}+) (?!by$)\p{L}+$/iu;
/** What such a word leads to stands before it: "what it was spent on", "the lease you asked for", "the deed the clerk sent
 *  in". */
const LED_BEFORE = new RegExp(
  `(?<!\\p{L})(?:what|whom|where) [^,;:]+ \\p{L}+$|(?<!\\p{L})(?!(?:and|but|or|if|when|while|because|as|did|do|does|is|was|are|were|have|has|had|can|could|will|would|may|must|should|shall) )\\p{L}+ (?:that |which )?(?:(?:you|we|i|he|she|they|it) (?:\\p{L}+ ){1,4}|(?:the|an?) \\p{L}+ (?:${words(
    "sent asked paid signed looked voted relied spoke wrote agreed objected referred moved put handed turned",
  ).join("|")}) )\\p{L}+$`,
  "iu",
);
/** Words after which one that leads leads to nothing: "written to again". */
const GOES_BY = new Set(words("again early late today yesterday here there twice once soon only also if"));

/** Whether a stretch ends on a letter that names something: "Exhibit A", "Portland, OR", but not "with A". */
function endsOnName(text: string, written: string, before: string): boolean {
  if (!/\p{Ll}/u.test(text)) return false;
  return written === "OR" || (written === "A" && !LEADS_ON.has(before) && !NEVER_LAST.has(before));
}

const breaksOff: WordLists["breaksOff"] = (text, { isAsked, isFollowed, isFree }) => {
  const found: { from: number; to: number }[] = [];
  let from = 0;
  for (const m of text.matchAll(/(?<!\d)[,;:)]|[,;:)](?!\d)|$/gu)) {
    const stretch = text.slice(from, m.index);
    const [start, isEnd] = [from, !/[\p{L}\p{N}]/u.test(text.slice(m.index))];
    from = m.index + m[0].length;
    const all = wordsOf(stretch);
    const last = all.at(-1);
    if (last === undefined || (isEnd && found.at(-1)?.to === start + last.to)) continue;
    const after = stretch.slice(last.to);
    // "(a) the lease", "section 5(a)"; and points show that a quote goes on.
    const isMark = last.word === "a" && /\(["']?a$/iu.test(stretch.slice(0, last.to));
    if (isMark || (!isEnd && /\.{3}/u.test(after))) continue;
    const before = all.at(-2)?.word ?? "";
    if (endsOnName(text, stretch.slice(last.from, last.to), before)) continue;
    const isLeading = LEADS_ON.has(last.word);
    if (!isLeading && !(isEnd ? NEVER_LAST : NEVER_LAST_WITHIN).has(last.word)) continue;
    if (isLeading) {
      const upTo = stretch.slice(0, last.to);
      // "The lease was signed by:" leads to what stands below it, or after it.
      if (m[0] === ":" ? !isEnd || isFollowed : !isEnd && all.length < 2) continue;
      if (isEnd && isFollowed && /^\s*:/u.test(text.slice(start + last.to))) continue;
      if (WITH_ITS_OWN.test(upTo) || ((isFree || isAsked) && LED_BEFORE.test(upTo))) continue;
      if (isAsked && /(?<!\p{L})(?:who|whom|whose|what|which|where)(?!\p{L})/iu.test(upTo)) continue;
    }
    found.push({ from: start, to: start + last.to });
  }
  return found;
};

const endsSo: WordLists["endsSo"] = (stretch, source) => {
  const said = wordsOf(plainly(stretch));
  const last = said.at(-1)?.word ?? "";
  const before = said.at(-2)?.word;
  if (before === undefined) return false;
  const isA = last === "a" && /A$/u.test(stretch);
  const its = wordsOf(plainly(source));
  if (!LEADS_ON.has(last) && !isA) {
    const same = said.map(({ word }) => word).join(" ");
    return source.split(/[,;:)]/u).some(
      (one) =>
        wordsOf(plainly(one))
          .map(({ word }) => word)
          .join(" ") === same,
    );
  }
  const { stem, places, be } = ENGLISH_GRAMMAR;
  const isGone = last === "in" || last === "on";
  const done = DONE_BEFORE.exec(plainly(stretch).trimEnd())?.[1];
  // "The clerk sent the form in": that the form was sent in.
  const at = done === undefined || !isGone ? -1 : its.findIndex(({ word }) => stem(word) === stem(before));
  if (at !== -1 && at < its.length - 1 && its.at(-1)?.word === last) return true;
  return its.some(({ word, to }, n) => {
    if (n === 0 || word !== last || stem(its[n - 1]?.word ?? "") !== stem(before)) return false;
    if (isA && source.slice(to - 1, to) !== "A") return false;
    // "The city paid for the roof": that the roof was paid for.
    if (done !== undefined && !its.slice(Math.max(0, n - 3), n - 1).some((one) => be.has(one.word))) return true;
    const next = its[n + 1];
    if (next === undefined) return true;
    const between = source.slice(to, next.from);
    if (/[.;:!?)]/u.test(between)) return true;
    // "He moved in and signed it", where "signed by and for the city" leads on.
    if (/^(?:and|or|but)$/u.test(next.word)) return isGone || isA;
    if (between.includes(",")) return isGone || isA;
    return places.has(next.word) || next.word === "by" || GOES_BY.has(next.word) || /ly$/u.test(next.word);
  });
};

/** Whoever or whatever stands in the place of one that was named. */
const STANDS =
  "(?:he|she|it|they|we|you|i|that|this|these|those|all|both|others?|one|everyone|everybody|someone|somebody)";

/** Words in the form of a verb that names have in them. */
const OF_NAMES = new Set(
  words(
    "united unified consolidated associated incorporated limited combined integrated certified registered advanced plans costs signs ahmed mohammed muhammed hamed khaled majed alfred wilfred fred jared mildred",
  ),
);
/** What stands before somebody's own name and is no part of it. */
const TITLES = new Set([
  ...words(ROLES),
  ...words("mr mrs ms mx dr prof professor rev hon justice governor senator representative congressman congresswoman"),
  ...words("councilman councilwoman alderman trustee sergeant lieutenant detective counsel"),
]);
const AFTER_COMMA = /^(?:\d|§|(?:inc|llc|l\.l\.c|llp|lp|ltd|co|corp|jr|sr|p\.c|pc|n\.a|na)\b)/iu;
/** A comma is part of a name before a number, a company's ending, or in a list: "Parks, Recreation and Culture". */
function nameTells(name: string, { isFinite, isAux, leading, by, turns, joints, denies, adds }: Grammar): boolean {
  const all = wordsOf(plainly(name)).map(({ word }) => word);
  const isTelling = all.some((word, n) => {
    if (OF_NAMES.has(word) || word === "of" || word === "for" || word === "and") return false;
    if (word.endsWith("eed") && !/^(?:agreed|disagreed|decreed|freed)$/u.test(word)) return false;
    // "Will Smith" and "May Street", but not "Mayor Will Resign".
    if (n === 0 && /^(?:will|may|drew|rose)$/u.test(word)) return false;
    if (isAux(word)) return true;
    // "Resolution No. 5"
    if (denies.has(word)) return !/^\d/u.test(all[n + 1] ?? "");
    return isFinite(word) || leading.has(word) || by.has(word) || turns.has(word) || joints.has(word) || adds.has(word);
  });
  const [, ...after] = name.split(/, /u);
  const isList = / (?:and|&) /u.test(after.at(-1) ?? "");
  return isTelling || (!isList && after.some((part) => !AFTER_COMMA.test(part)));
}
const BODY =
  /\b(?:commission|committee|board|bureau|office|department|division|unit|agency|authority|court|code|act|ordinance|law|policy|program|fund|foundation|association)\b/u;
/** A name without the words in it that say nothing of anybody there: "Best Street", and what a body or a paper deals with. */
const namesBare = (low: string): string =>
  (BODY.test(low)
    ? low.replace(/\b(?:fraud|corruption|compliance|misconduct|crimes?|criminal|theft|abuse|waste)\b/gu, " ")
    : low
  ).replace(/\b(?:best|better|good)\b/gu, " ");

export const ENGLISH: WordLists = {
  language: "en",
  grammar: ENGLISH_GRAMMAR,
  less,
  tasks: tasks(KEPT),
  around,
  alike,
  apart,
  breaksOff,
  endsSo,
  reads,
  common: COMMON_SET,
  known,
  joining: new Set(JOINING),
  tying: new Set([...JOINING, ...TYING]),
  acting: new Set(
    words(
      "say says said saying tell tells told ask asks asked agree agrees disagree disagrees contradict contradicts conflict conflicts gave took put holds hold",
    ),
  ),
  beside: BESIDE,
  pointing: new Set([...BESIDE].filter((word) => !TELLS.has(word))),
  looking: new Set(
    words("no not none nothing found find held hold holds record records look looks looked search searches searched"),
  ),
  frame: new RegExp(
    `^(?:(?:and|but|also|then|here|elsewhere),? )?(?:(?:on|at) page \\S+,? )?(?:(?:the|this|that|its|a|another|one|same|other|first|team's|city's) ){0,3}${KIND}(?:,? on page \\S+,?)? (?:also |then |itself )?(?:says?|states?|reads?|notes?|reports?|shows?|records?|adds?|continues?|goes on)(?: (?:that|this))?(?![\\p{L}\\p{N}'])[:,]?|^(?:it|this|they) (?:also |then )?(?:says?|states?|reads?|notes?|reports?|shows?|records?|adds?|continues?)(?: that)?(?![\\p{L}\\p{N}'])[:,]?|^(?:according to|in|on|from|by) (?:(?:the|this|that|its|a) )?${KIND}(?: \\d+)?,|^(?:under |by |in )?(?:(?:the|this|that|state|federal|local|city|california) ){0,3}${LAW}(?: \\S*\\d\\S*)?(?: |,)(?=(?:requires?|allows?|permits?|mandates?|says?|provides?)\\b)(?:(?:says?|provides?) (?:that )?)?|^(?:under|by) (?:(?:the|this|that|state|federal|local|city|california) ){0,3}${LAW}(?: \\S*\\d\\S*)?,|,? (?:according to|says|as) (?:the|this|that) ${KIND}(?: (?:says|states|has it|puts it))?(?=[.\\s]*$)|^(?:on|at) page \\S+,?`,
    "gu",
  ),
  set: any(
    "notices? of violations?",
    "probable cause",
    "good cause",
    "just cause",
    "for cause",
    "show cause",
    "causes? of action",
    "good faith",
    "good standing",
    "good neighbor",
    "goods? and services?",
    "public goods?",
    "best available",
    "better business bureau",
    "best practices?",
    "best value",
    "(?:better|best)-known",
    "in good time",
    "strong mayor",
    "fair market",
    "right[- ]of[- ]way",
    "no later than",
    "no more than",
    "no less than",
    "no fewer than",
    "no longer than",
    "no\\.",
    "whether or not",
    "not only",
    "missing persons?",
    "due to (?:be|begin|start|end|expire|open|close|finish|meet|vote|receive|pay)",
    "contributed to the (?:campaign|fund|committee|budget|account|pension|plan)",
  ),
  act: any(
    `${SELF} (?:(?:has|have|had|is|was) )?${BETWEEN}(?:${DONE}|${DOING})`,
    `${SELF} (?:will|is going to|is about to) ${BETWEEN}${DO}`,
    `your (?:[\\p{L}-]+ ){0,3}(?:has|have) ${BETWEEN}been ${DONE}`,
    `(?:is|are|was|were) (?:now )?(?:in|on|part of|among|with) your (?:[\\p{L}'-]+ )?(?:record|records|project|projects|team|account|list|lists|inbox|drafts?|files?)`,
    `(?:saved|added|sent|moved|copied|attached|filed|posted|recorded|put|placed|stored) (?:in|to|on|into|for|with) (?:you|your [\\p{L}'-]+)`,
    `(?:has|have) ${BETWEEN}been ${DONE} (?:[\\p{L}'-]+ ){0,4}(?:for you|on your behalf|as you asked|at your request|to your (?:record|project|team|account|list|inbox))`,
  ),
  actOfSpeaker: any(
    "(?:i'm|i am|we're|we are) (?:all |now |already )*(?:done|finished|set|on it)",
    `(?:i|we)(?:'ve| have|'d| had) ${BETWEEN}${DONE}`,
    `(?:i|we) ${BETWEEN}${DONE}`,
    "(?:i|we)(?:'ve| have)? (?:just |also |already |now )?(?:did|got|have|had|hold) (?:it|that|this|so|them|these|those|what|all|both|the|your|a|an|everything)",
    "(?:i|we) (?:did|have)(?= *(?:[,.;:!]|$))",
    "(?:i'll|i will|we'll|we will|i'm going to|i am going to|we are going to) (?:now |also |then |just )?(?:do|have|get|handle|take|see to|finish|make|put|bring|give|find|let|tell|work)",
    "(?:i|we) can (?:[\\p{L}]+ ){1,4}?and will",
    `(?:i'm|i am|we're|we are|i was|we were|i've been|i have been|we have been) ${BETWEEN}${DOING}`,
    `(?:i'll|i will|we'll|we will|i'm going to|i am going to|we are going to|let me) ${BETWEEN}${DO}`,
  ),
  actBare: any(
    `(?:has|have) ${BETWEEN}been ${DONE}`,
    `(?:is|are|was|were) (?:now|already) (?:being )?${DONE}`,
    `(?:a |an |the )?(?:requests?|pages?|copy|copies|captures?|drafts?|proposals?|notes?|questions?|messages?|emails?|letters?|searches|steps?|reminders?) (?:(?:is|are|was|were|will be) )?(?:asked for|requested|sent|saved|captured|submitted|filed|added|created|scheduled|started|proposed|made|opened|placed|queued)`,
    "^(?:asked for|requested|sent|saved|captured|submitted|filed|added|recorded|stored|created|updated|deleted|removed|published|shared|emailed|posted|notified|scheduled|proposed|done)",
    "all done",
    "(?:it|this|that|they|these|those|all|everything) (?:is|are|was|were|has been|have been|will be) (?:now |all |already )?(?:done|handled|arranged|taken care of|sent|saved|filed|put|made|placed|kept)",
    "you (?:have|hold|own) (?:a|an|the|your|it|this|that|these|those|all) ?(?:new |full |own )?(?:cop(?:y|ies)|drafts?|notes?|files?|requests?|captures?|lists?|answers?|records?)?(?= *(?:[,.;:!]|$))",
    "(?:it|this|that|they|these|those) (?:is|are|was|were) (?:now |already )?(?:in|on|with|among) (?:the|your|our|its) (?:team's )?(?:records?|files?|project|lists?|log|inbox|queue|folder|drafts?)(?= *(?:[,.;:!]|$))",
    "(?:the|your|our|this) (?:searches|search|list|look|work|task|job|step|request|copy|draft|note|capture|page|file|letter|message|email|summary|answer|question|record|table|check) (?:is|are|was|were) (?:now |all |already )?(?:set|over|done|finished|ready|complete|completed|through|up|out|made|closed|settled|in place)",
    "task complete",
    "(?:it's|it is|that's|that is|this is|everything is|everything's|all is|they're|they are|these are) (?:now |all |already )*(?:done|set|sorted|settled|finished|complete|ready|in place|taken care of|handled|arranged|sent|saved|filed|on its way|on the way|under way|underway)",
    "you (?:now|already) (?:have|hold|own)",
    "you'll (?:get|receive|have|find|hear)",
    "(?:is|are|was|were) (?:now |already )?(?:with|on (?:its|their|the) way to) (?:you|the [\\p{L}]+)(?= *[.,;!]?$)",
    "(?:requests?|copy|copies|notes?|questions?|messages?|emails?|letters?|proposals?|drafts?|captures?) (?:is|are|was|were|has been|have been|went|goes|go|got) (?:now |already |just )*(?:put|out|off|through|given|handed|passed|forwarded|delivered|in|to|made|with)",
    "(?:has|have|got|gets|received) (?:now |already )?your (?:question|request|letter|message|email|note|copy|draft|proposal|answer)s?",
    "(?:is|are|was|were|goes|went) (?:now |already )?(?:in|on|into|part of|among) (?:the|your|our|its) (?:team's )?(?:records?|files?|project|lists?|log|inbox|queue)(?: now| already)",
    "(?:is|are) (?:now|already) (?:in|on|part of|among|with)",
    "now (?:holds?|has|have|contains?|includes?|shows?|lists?)",
    "(?:holds?|has|have|contains?|includes?|shows?|lists?) (?:this|it|that|these|them|those) now",
  ),
  inNames: { titles: TITLES, bodies: new Set(words(BODIES)), tells: nameTells, bare: namesBare },
  verdict: any(
    "(?:in )?violat(?:e|es|ed|ing|ions?|ive)(?: of)?",
    "(?:il|un)lawful(?:ly|ness)?",
    "illegal(?:ly|ity)?",
    "unconstitutional(?:ly)?",
    "corrupt(?:ion|ly|ed)?",
    "frauds?",
    "fraudulent(?:ly)?",
    "defraud(?:ed|ing|s)?",
    "guilty",
    "guilt",
    "innocent",
    "liable",
    "culpable",
    "to blame",
    "at fault",
    "blameless",
    "negligen(?:t|tly|ce)",
    "misconduct",
    "malfeasance",
    "wrongdoing",
    "wrongful(?:ly)?",
    "mismanag(?:e|ed|es|ing|ement)",
    "misus(?:e|ed|es|ing)",
    "mishandl(?:e|ed|es|ing)",
    "squander(?:s|ed|ing)?",
    "botch(?:ed|es|ing)?",
    "bungl(?:e|ed|es|ing)",
    "wasted",
    "a waste",
    "embezzl(?:e|ed|ing|ement)",
    "brib(?:e|es|ed|ery|ing)",
    "kickbacks?",
    "br(?:oke|oken|eaks?|eaking) (?:the |a |its |their |his |her )?(?:law|rules?|promises?|contract|agreement)",
    "breach(?:ed|es|ing)?",
    "improper(?:ly)?",
    "impropriet(?:y|ies)",
    "inappropriate(?:ly)?",
    "unethical(?:ly)?",
    "unfair(?:ly)?",
    "unjust(?:ly|ified)?",
    "conspir(?:acy|ed|e|es|ing)",
    "collu(?:sion|ded|de|des|ding)",
    "cover(?:ed|ing)?[- ]?up",
    "lied",
    "lying",
    "liars?",
    "deceiv(?:e|ed|es|ing)",
    "deceptive(?:ly)?",
    "misle(?:d|ading|ads?)",
    "dishonest(?:y|ly)?",
    "scandal(?:s|ous)?",
    "suspicious(?:ly)?",
    "questionable",
    "troubling",
    "alarming(?:ly)?",
    "disturbing",
    "shocking(?:ly)?",
    "egregious(?:ly)?",
    "outrageous(?:ly)?",
    "unacceptabl[ey]",
    "failed to",
    "fails to",
    "failing to",
    "neglected to",
    "neglect(?:ed|ful)?",
    "should(?:n't| not)? have",
    "ought(?: not)? to have",
    "compl(?:y|ies|ied|iant|iance)(?: with)?",
    "non-?compl(?:iant|iance)",
    "behind schedule",
    "over ?budget",
    "excessive(?:ly)?",
    "unreasonabl[ey]",
    "reasonabl[ey]",
    "justified",
    "adequate(?:ly)?",
    "inadequate(?:ly)?",
    "insufficient(?:ly)?",
    "satisfactory",
    "unsatisfactory",
    "good",
    "bad",
    "badly",
    "poor(?:ly)?",
    "better",
    "worse",
    "best",
    "worst",
    "excellent",
    "terribl[ey]",
    "awful(?:ly)?",
    "impressive",
    "effective(?:ly)? (?:job|work|manag\\p{L}+|govern\\p{L}+)",
    "ineffective(?:ly)?",
    "incompetent(?:ly)?",
    "incompetence",
    "wasteful(?:ly)?",
    "reckless(?:ly)?",
    "credible",
    "untrustworthy",
    "trustworthy",
    "slopp(?:y|ily)",
    "careless(?:ly|ness)?",
    "mistakes?",
    "mistaken(?:ly)?",
    "disast(?:er|ers|rous|rously)",
    "fiasco",
    "debacle",
    "over-?priced",
    "overpaid",
    "suspect",
    "too (?:late|early|long|slow|slowly|much|many|little|few|high|low|expensive|costly)",
    "(?:was|is|were|are) (?:right|wrong|foolish|wise|unwise|smart) to",
    "cheat(?:ed|ing|s)?",
    "bad faith",
    "(?:strong|weak|solid|damning|compelling) (?:evidence|case|proof|support|indication)",
    "smoking gun",
    "red flags?",
  ),
  accuses: any(
    "st(?:ole|olen|eals?|ealing)",
    "th(?:eft|efts|ief|ieves)",
    "rob(?:bed|bery|s)",
    "swindl(?:e|ed|es|er|ing)",
    "loot(?:ed|ing|s)?",
    "launder(?:ed|ing|s)?",
    "crimes?(?! (?:rates?|statistics?|data|reports?|labs?|scenes?|prevention))",
    "crimin(?:al|als|ally)(?! (?:code|courts?|justice|cases?|law|records?|complaints?|investigations?))",
    "crook(?:s|ed|edly)?",
    "shady",
    "sham",
    "scams?",
    "hoax",
    "rigged",
    "abus(?:ed|es|ing|ive)",
    "abuse (?:of|its|their|the|his|her|our|this|that|public)",
    "bilk(?:ed|s|ing)?",
    "rip-?offs?",
    "ripped off",
    "duped",
    "conned",
    "fleec(?:e|ed|es|ing)",
    "ignor(?:e|ed|es|ing) (?:(?:the|its|their|this|that|all|every|a|state|federal|city|local) )*(?:laws?|rules?|ordinances?|charter|code|deadlines?|duty|duties|warnings?|public|residents|requirements?|court|polic(?:y|ies))",
    "flout(?:s|ed|ing)?",
    "defi(?:ed|es|ant|ance)",
    "(?:is|are|was|were|be|been|a|an|complete|total|utter|abject|costly) (?:(?:a|an) )?(?:\\p{L}+ )?failures?(?! (?:of the|rate))",
    "faults?",
    "blame(?:d|s|worthy)?",
    "(?:is|are|was|were|be|been|held|being) (?:\\p{L}+ly )?(?:responsible|answerable|accountable) for (?:the |this |that |these |those |its |their |all |any )*(?:\\p{L}+ )?" +
      OUTCOME,
    "(?:is|are|was|were|be|been|did|does|do) (?:\\p{L}+ly )?wrong",
    "wrong(?:s|ed|doers?)",
    "unfit",
    "unqualified",
    "exorbitant(?:ly)?",
    "extortion(?:ate)?",
    "overcharg(?:e|ed|es|ing)",
    "goug(?:e|ed|es|ing)",
    "inflated",
    "outlandish",
    "ridiculous(?:ly)?",
    "absurd(?:ly)?",
    "shameful(?:ly)?",
    "disgrace(?:ful|fully|d)?",
    "scandalized",
    "horribl[ey]",
    "horrendous",
    "appalling(?:ly)?",
    "pathetic",
    "useless",
    "worthless",
    "dangerous(?:ly)?",
    "irresponsibl[ey]",
    "irresponsibility",
    "self-?dealing",
    "cronyism",
    "nepotism",
    "favoritism",
    "betray(?:s|ed|al|ing)?",
    "deceit(?:ful)?",
    "decept(?:ion|ions)",
    "perjur(?:y|ed)",
    "forg(?:ed|ery|eries)",
    "falsif(?:y|ied|ies|ying)",
    "unscrupulous(?:ly)?",
    "immoral(?:ly)?",
    "heroic(?:ally)?",
    "honest(?:ly)?",
    "admirabl[ey]",
    "outstanding (?:job|work|service)",
    "success(?:ful|fully)?",
  ),
  likelihood: any(
    "(?:most |very |more |less |highly )?(?:un)?likely",
    "likelihood",
    "probab(?:ly|le|ility)",
    "presumably",
    "apparent(?:ly)?",
    "evidently",
    "seem(?:s|ed|ingly)?",
    "appear(?:s|ed)? (?:to|that|as)",
    "suggest(?:s|ing)? (?:that|a|an|the)",
    "indicat(?:es|ing) that",
    "impl(?:ies|ying) that",
    "(?:it is|it's|this is|that is) (?:clear|obvious|certain|evident|plain)",
    "clearly",
    "obviously",
    "undoubtedly",
    "no doubt",
    "without (?:a )?doubt",
    "certainly",
    "definitely",
    "undeniabl[ey]",
    "chances? (?:are|that|of)",
    "odds",
    "must have been",
    "bound to",
    "it (?:looks|sounds) (?:like|as)",
    "looks (?:like|as if)",
    "(?:could|may|might) (?:very )?well",
    "percent (?:chance|probability)",
  ),
  maybe: any(
    "(?:may|might|could)(?:n't| not)?(?: \\p{L}+ly)? have",
    "might",
    "possibl[ey]",
    "possibility",
    "perhaps",
    "maybe",
    "conceivabl[ey]",
    "potentially",
  ),
  wholly: any(
    "possibl[ey]",
    "perhaps",
    "maybe",
    "conceivabl[ey]",
    "potentially",
    "hypothes[ie]s",
    "suppos(?:e|ed|ing)",
    "assum(?:e|ing) that",
  ),
  supposed: any(
    "hypothes[ie]s",
    "suppos(?:e|ed|ing)",
    "assum(?:e|ing) that",
    "if",
    "whether",
    "could",
    "(?<!(?:in|of|since|by|until|on|during|last|this|early|late) )may(?! \\d)",
  ),
  supposing:
    /(?:^|: |[.] )(?:perhaps|maybe|possibly|suppos(?:e|ing)(?: that)?|assum(?:e|ing) that|whether|if|it (?:may|might|could) be that|it is possible that|one possibility is that|(?:a|one|the) hypothesis(?: is)?(?: that)?|hypothesis)(?![\p{L}\p{N}])/gu,
  significance: any(
    "significan(?:t|tly|ce)",
    "insignificant(?:ly)?",
    "statistical(?:ly)?",
    "p-values?",
    "confidence (?:interval|level)s?",
    "margins? of error",
    "correlat(?:e|ed|es|ion|ions|ing)",
    "outliers?",
    "representative of",
    "anomal(?:y|ies|ous)",
    "disproportionate(?:ly)?",
  ),
  population: any(
    `(?:most|all|every|few|many|the majority of|a majority of|a minority of|nearly all|almost all|virtually all|the average|the typical|average|typical|percent of|half of|thirds of|a third of|a quarter of|proportion of|share of)(?: of)?(?: the| its| their| our)?(?: \\p{L}+){0,2}? ${PEOPLE}`,
    `${PEOPLE} (?:tend|generally|usually|typically|often|always|never|mostly|overwhelmingly|feel|believe|want|prefer|support|oppose)`,
    `^(?:${PEOPLE}|\\p{L}+(?: \\p{L}+)?'s ${PEOPLE}) (?:here |there |in \\p{L}+ |of this kind )?(?!named|who|whose|that|in|of|on|from|with|and|or|is|was|were|are)\\p{L}+`,
    `(?<=^|[,;:] |^also |^and |^but )(?:the )?(?:\\p{L}+ )?${PEOPLE} (?:(?:in|of|from|on|near|around|across|with) (?:the |this |that |our )?(?:[\\p{L}'-]+ ){1,3})?(?:now |still |all |also |mostly )?${MIND}`,
    `${MANY} (?:in|out of|of every|in every) ${MANY} (?:of )?(?:the )?(?:\\p{L}+ )?(?:${PEOPLE}|${MIND})`,
    `(?:a|the|a large|a small|the vast|a vast|a clear|a slim) (?:majority|minority|plurality)(?: of (?:the )?${PEOPLE})? ${MIND}`,
    `(?:most|many|few|everybody|everyone|nobody|no one|the city as a whole) (?:in (?:the )?(?:[\\p{L}'-]+ ){1,3})?${MIND}`,
    `(?<=^|[,;:] |^also |^and |^but )${PEOPLE} (?:are|keep|have been) (?:now |still |all |also )?\\p{L}+ing`,
    "tends? to",
    "typically",
    "usually",
    "generally",
    "in general",
    "commonly",
    "routinely",
    "as a rule",
    "across the board",
    "a pattern of",
  ),
  cause: any(
    "because",
    "due to",
    "owing to",
    "thanks to",
    "on account of",
    "as a (?:direct |partial )?(?:result|consequence)(?: of)?",
    "as a (?:result|consequence)",
    "(?:has |have |had )?result(?:s|ed|ing)? (?:in|from)",
    "(?:leads?|led|leading) (?:directly |ultimately |in turn )?to",
    "stem(?:s|med|ming) from",
    "ar(?:ose|ises?|ising) from",
    "attribut(?:ed|able) to",
    "trace(?:d|able) (?:back )?to",
    "trigger(?:s|ed|ing)?",
    "brought (?:about|on)(?: by)?",
    "g(?:ave|ives|iven|iving) rise to",
    `contribut(?:e|es|ed|ing) to (?:\\p{L}+ ){0,3}?${OUTCOME}`,
    "prompted",
    "consequently",
    "therefore",
    "thus",
    "hence",
    "thereby",
    "so(?! (?:far|long|that|much|many|little|few|on|as|called|to))(?! (?:he|she|it|they|we|i|you) (?:did|does|do|is|was|has|had|will|would) *(?:[,.;:!]|$))(?<=[,;] so|(?<!\\p{L})and so)",
    "^so(?! (?:far|long|that|much|many|little|few|on|as|called|to|you|then|what|which|who|when|where|why|how|did|do|does|is|are|was|were|has|have)(?!\\p{L}))(?=,? \\p{L})",
    "(?:that|this|which) (?:is|was) why",
    "that's why",
    "explain(?:s|ed)? (?:why|the|by)",
    "the reasons? (?:for|why|that|is|was|behind)",
    "blam(?:e|ed|es|ing) (?:for|on)",
    `(?:made|makes|making|forced|forcing|drove|driven by|driving|allowed|enabled) (?:\\p{L}+ ){0,3}?${OUTCOME}`,
    "driven by",
    "fueled by",
    "root of",
    "culprit",
    "^since (?:the |a |its |their )?(?:[\\p{L}'-]+ ){1,6}?[\\p{L}-]+(?:ed|es|s|t|w|en|id)\\b[^,]*,",
    "delay(?:s|ed|ing) (?:the|a|an|its|this|that|\\p{L}+'s)",
    "(?:slowed|halted|stalled|stopped) (?:the|its|this) (?:work|project|contract|delivery|construction)",
    `(?:${OUTCOME}|work|change) (?:came|comes|coming|followed|follows|sprang|flowed) from`,
    "ma(?:de|kes|king) (?:the |a |its |this |that )?(?:[\\p{L}'-]+ ){1,3}?(?:late|later|pay|wait|slow|slower|worse|fail|cost|rise|fall|stop|impossible|necessary)",
    `behind (?:the |this |that |its )(?:[\\p{L}'-]+ ){0,2}?${OUTCOME}`,
    "set off",
    "gave way to",
  ),
  causeNamed: any("caus(?:e|es|ed|ing|al|ally|ation)"),
  causeDenied: any("(?:was|were|is|are)(?: not|n't) (?:caused by|due to|because of)", "did(?: not|n't) cause"),
  causeOpen: any(
    "(?:the |a |its |any )?causes?(?: of (?:\\p{L}+ ){1,6}?)? ?(?:(?:is|was|are|were|has|have) )?(?:been )?(?:not|never)(?: yet)?(?: been)? (?:established|known|stated|determined|given|found)",
    "(?:the |a )?causes?(?: of (?:\\p{L}+ ){1,6}?)? ?(?:is |was |are |remains? )?un(?:known|determined|established|stated)",
  ),
  absence: any(
    `(?:there (?:is|are|was|were) )no(?:t any| longer any)? \\p{L}+`,
    `no ${THING}`,
    "nothing",
    "nobody",
    "no one",
    "omit(?:s|ted|ting)?",
    "never",
    "^(?:(?:and|but) )?no (?:[\\p{L}'-]+ ){1,4}(?:is|are|was|were|has|have)",
    "un(?:signed|dated|paid|answered|approved|published|recorded|reported|filed|filled|disclosed|named|explained|documented|authorized)",
    "none (?:is|are|was|were|of)",
    "none",
    "nowhere",
    `(?:not|never)(?: yet| been| currently| anywhere)? ${HELD}`,
    `(?:isn't|aren't|wasn't|weren't|hasn't been|haven't been) ${HELD}`,
    "(?:does|do|did)(?: not|n't) (?:hold|contain|include|mention|say|state|show|give|name|list|have|specify|record|address|explain|appear|exist|refer)",
    "(?:has|have|had|holds?|contains?|gives?|names?|lists?|shows?|states?|mentions?|includes?|says?) no(?:ne|thing)?(?! (?:more|less|fewer|later|longer) than)",
    "(?:is|are|was|were) (?:absent|missing|lacking|silent)",
    "lack(?:s|ed|ing)?",
    "(?:could|can)(?:not| not|n't) (?:be )?(?:find|found|located|established)",
    "without (?:any|a|an|the|its|their|\\p{L}+ing)",
    "came (?:back|up) empty",
    "turned up (?:no|nothing)",
    "never (?:published|answered|replied|responded|recorded|signed|approved|adopted|filed|disclosed|reported|paid|received)",
  ),
  nowhere: any(
    "nowhere",
    "(?:does|do|did)(?: not|n't) exist",
    "never existed",
    "no such \\p{L}+ (?:exists?|existed)",
    "no \\p{L}+ (?:exists?|existed)(?: anywhere)?",
    "never (?:published|answered|replied|responded|recorded|signed|approved|adopted|filed|disclosed|reported|paid|received)",
  ),
  notFound: [
    `(?:no|not one|not a single) ${SOUGHT}(?:is|are|was|were|has been|have been|could be|can be) (?:yet |currently )?${HELD_NOT}${TAIL}`,
    `(?:(?:the|this|that|any|an?|its|their) )?${SOUGHT}(?:is|are|was|were|has been|have been|could|can)(?: not|n't|not) (?:be |yet |currently )?${HELD_NOT}${TAIL}`,
    `(?:nothing|none)(?: (?:on|about|of|for|like) ${SOUGHT}| )(?:is|was|were|has been|could be) ${HELD_NOT}${TAIL}`,
    `(?:the (?:record|files?|documents?)|civicsmith) (?:holds?|has|have|contains?) no ${SOUGHT}${TAIL}`,
    `(?:the (?:records?|files?|documents?)|civicsmith|the team) (?:does|do)(?: not|n't) (?:hold|have) (?:(?:the|any|an?) )?${SOUGHT}${TAIL}`,
    `the team (?:holds?|(?<has>has|have)) no ${SOUGHT}${TAIL}`,
  ].map((like) => new RegExp(`^(?:(?:and|but|so far|also),? )*${like}`, "u")),
  sought: new Set([
    ...KEPT,
    ...words(`
      amendment amendments amount amounts answer answers approval approvals audit audits award awards budget budgets
      calculation calculations comparison date dates decision decisions detail details estimate estimates evidence
      explanation explanations figure figures finding findings grant grants hearing information inspection inspections
      item items meeting mention mentions name names number numbers payment payments price prices reason reasons
      reference references reply replies request requests response responses result results review reviews rule rules
      section sections source sources study studies vote votes word words`).filter(
      (word) => !/^(?:hearing|meeting)$/u.test(word),
    ),
  ]),
  kept: new Set(KEPT),
  had: new Set(
    words(`copy copies correspondence data document documents email emails file files letter letters minutes note notes
      photo photos record records recording recordings report reports transcript transcripts`),
  ),
  lookMade: new RegExp(
    `^(?:the |all (?:the |of the )?)?(?<where>${WHERE})(?:was|were|have been|has been) (?:looked through|searched)[.,;:]*\\s*$`,
    "u",
  ),
  ours: any("held", "on file", "the (?:record|team|files?|documents?)", "civicsmith"),
  web: any("(?:the )?(?:open )?(?:web|internet)", "online"),
  content: any("contents?", "texts?", "words?", "wording", "passages?"),
  meaning: any("meanings?"),
  elsewhere: any(
    "web ?sites?",
    "(?:city's|county's|agency's|department's|council's|vendor's|its|their|official) sites?",
    "(?:held|found|on file|located)(?: anywhere)? (?:in|on|at|by|among) (?:[\\p{L}'-]+ ){0,3}?(?:sites?|news)",
    "web pages?",
    "google",
    "archives?",
    "elsewhere",
    "anywhere",
  ),
  rule: any(
    "must(?: not|n't)?",
    "shall(?: not)?",
    "may not",
    "need(?: not|n't)",
    "(?:is|are|was|were|be) (?:not )?(?:legally )?(?:required|obliged|obligated|prohibited|forbidden|permitted|allowed|entitled|barred)(?: to| from| by)?",
    "requires?(?! (?:more|further) )",
    "required(?= (?:to|by|under))",
    "requirements?",
    "prohibit(?:s|ed|ing)?",
    "forbid(?:s|den)?",
    "mandat(?:e|es|ed|ory)",
    "ha(?:s|ve) (?:the|a) (?:legal )?(?:right|duty|obligation) to",
    "ha(?:s|ve) to",
    "(?:by|under|against) (?:the |state |federal |local |city |california )?(?:law|laws|statute|code|act|charter|ordinance|constitution|regulations?)",
    "(?:the |state |federal |local |city )?(?:law|statute|ordinance|charter|code|rule|regulation|constitution|policy) (?:says?|states?|provides?|gives?|sets?|allows?|lets?|bars?|bans?|limits?|calls?|applies|means?|defines?)",
    "legally",
    "exempt(?:s|ed|ion|ions)?(?: from)?",
    "deadline (?:is|was|of)",
  ),
  ruleAsked: any(
    "must",
    "shall",
    "need",
    "(?:(?:is|are|was|were|be) )?(?:legally )?(?:required|obliged|obligated|prohibited|forbidden|permitted|allowed|entitled|barred)(?: to| from)?",
    "requires?",
    "prohibits?",
    "forbids?",
    "mandates?",
    "ha(?:s|ve) to",
    "(?:law|statute|ordinance|charter|code|rule|regulation|constitution|policy) (?:says?|states?|provides?|gives?|sets?|allows?|lets?|bars?|bans?|limits?|calls?|applies)",
  ),
  asks: /(?:^|[,:;-] *)(?:(?:and|or|but|so|to) )?(?:what|which|who|whose|whom|when|where|why|how|since when|for how|by when|do|does|did|is|are|was|were|has|have|had|can|could|would|will|should|shall|must|may|might)(?:n't)?\b[^?]*\?["')\]\uE000\uE001]*\s*$/u,
  presumes: /^(?:and |but |so )?how could\b/u,
  asksOf:
    /^\W*(?:(?:and|but|so) )?(?:(?:why|how(?: come| much| long| often| far)?)(?= (?:do|does|did|is|are|was|were|has|have|had|the|an?|it|they)\b)|(?:when|where)(?= (?:did|was|were|had) (?!(?:you|it|this|that|they|these|those|i|we)\b)))/u,
  leavesOpen: /\bwhether\b/giu,
  wonders: /^(?:what|why|how|whether|which|who|when|where)\b(?!.*\b(?:is|was|are|were)\b)/u,
  answers: any(
    "(?:yes|yeah|yep|indeed|exactly|correct|absolutely|certainly)",
    "^\\W*(?:no|right|true|sure|of course)(?= *(?:[,.;:!]|$))",
    "(?:answer|reply|response)(?: to (?:it|this|that|your question|the question))? (?:is|was) (?:yes|no|so|that|this|him|her|it|them)",
    `(?<!\\b(?:whether|if|what|how|when|why|where|who|which|as) )${STANDS} (?:is|are|was|were|am|do|does|did|has|have|had|will|would|can|could)(?: (?:not|never|also|all|well|indeed|now|then|just|really|still|already))*(?: (?:it|so|that|this|them|him|her|he|she|they|one|all|known|established|true|settled|there|here|out|up|over|done|both|you|us|me|mine|yours))*(?= *(?:[,.;:!]|$))`,
    "(?:it|this|that) (?:is|was) (?:(?:just|exactly) )?(?:as|what|like) (?:you|he|she|they)",
    "as you (?:say|said|ask|asked|thought|think|know|see|wrote)(?= *(?:[,.;:!]|$))",
    "(?:match|matches|agrees?|same as|like|confirms?|supports?|bears? out|fits) (?:with )?(?:what you|you|your|that|it)",
    "(?:records?|documents?|reports?|sources?|files?|figures?|texts?|passages?) (?:all |both |also )?(?:agrees?|matches|match|confirms?)(?= *(?:[,.;:!]|$))",
    "(?:has|have|holds?|shows?|says?|had|held) (?:it all|all of it|so)",
    "(?:it|this|that) is all(?! (?:about|of))",
    "this matters",
  ),
  speaksOf: new Set(
    words(`
      document documents record records report reports source sources file files page pages passage passages quote quotes
      figure figures amount amounts number numbers date dates total version versions copy copies part parts piece pieces
      point points rest remainder detail details list lists timeline order sequence table question questions contrast
      comparison difference measure baseline baselines cause period day summary note notes account accounts subject topic
      search searches below above following follows follow next first second third last lastly finally then also here now
      turning turn regarding concerning similarly separately together moreover furthermore additionally meanwhile
      otherwise accordingly sum short brief briefly asked asking ask by name names looked look answer`),
  ),
  beyond:
    /(?:,|;)? (?:and|but|so) (?=(?:so |yes|no |the |it |he |she |they |this |that |we |i |his |her |their |a |an ))/u,
  unsettled: new Set(
    words(`
      planned plan due expected requested request asked recommended recommendation estimated estimate projected proposed
      scheduled target maximum max minimum min limit cap ceiling overrun last previous prior former next refused rejected
      denied disputed pending draft forecast budgeted intended anticipated original initial revised tentative average
      median remaining outstanding unpaid owed owing increase decrease before after offered offer quoted claimed alleged
      requires required reversed voided waived canceled cancelled rescinded revoked withdrawn refunded hypothetical`),
  ),
  plain: new Set(
    words(`
      id value result results date day time state status standing outcome decision disposition determination answer text
      claim fact statement currency label name title heading citation what about subject kind description measure note
      actual money sum on at`),
  ),
  speaksToAsker:
    /^(?:so |then |here )?you(?:'re|'ve| are| have)? (?:also |now )?(?:ask|asks|asked|asking|want|wanted|say|said|wrote|mention|mentioned|mean|meant|describe|described|name|named)\b/u,
};
