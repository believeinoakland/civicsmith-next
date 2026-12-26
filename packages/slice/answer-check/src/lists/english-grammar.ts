// How an English sentence is put together, as far as it takes to tell whether another says the same.

import type { Grammar } from "./lists.ts";

const words = (text: string): string[] => text.split(/\s+/u).filter((word) => word !== "");
const set = (text: string): ReadonlySet<string> => new Set(words(text));

/** Verbs whose forms share no beginning by which they are known for one. */
const FORMS: ReadonlyMap<string, string> = new Map(
  words(`
    paid=pay took=take taken=take gave=give given=give held=hold found=find wrote=write written=write said=say told=say
    met=meet left=leave led=lead kept=keep sent=send built=build bought=buy sold=sell spent=spend lost=lose made=make
    went=go gone=go came=come saw=see seen=see knew=know known=know grew=grow grown=grow rose=rise risen=rise fell=fall
    fallen=fall began=begin begun=begin chose=choose chosen=choose broke=break broken=break drew=draw drawn=draw
    drove=drive driven=drive stole=steal stolen=steal hid=hide hidden=hide spoke=speak spoken=speak brought=bring tell=say tells=say stated=say
    thought=think meant=mean heard=hear won=win ran=run shown=show withdrew=withdraw withdrawn=withdraw stood=stand
    did=do done=do does=do had=have has=have
    me=i us=we him=he her=she them=they
    children=child people=person men=man women=woman feet=foot`).map((pair) => pair.split("=") as [string, string]),
);

function stem(word: string): string {
  let left = FORMS.get(word) ?? word;
  if (left.length <= 3 || /\d/u.test(left)) return left;
  left = left.replace(/(?:ies|ied)$/u, "y");
  if (/[^su]s$/u.test(left)) left = left.slice(0, -1);
  if (left.length > 5) left = left.replace(/(?<=[aeiouy].*)(?:ing|ed)$/u, "").replace(/([^aeiouls])\1$/u, "$1");
  else if (left.length > 4) left = left.replace(/(?<=[aeiouy].*)ed$/u, "");
  if (left.length > 6) left = left.replace(/(?:ment|al)$/u, "");
  return left.length > 3 ? left.replace(/e$/u, "") : left;
}

/** Forms of those that tell of what is, or of more than one, and not of what was. */
const NOT_PAST =
  set(`me us him her them tells has does children people men women feet proceed exceed succeed need feed speed
  seed deed weed hundred indeed embed shed`);
/** Forms that tell what was, and go with no "was" or "has". */
const ONLY_PAST = set(`
  took gave wrote went came saw knew grew rose fell began chose broke drew drove stole hid spoke withdrew ran`);
/** Verbs in the form of what is, beside those that a noun is written like: "names", "permits". */
const NOW = set(`
  says tells takes gives pays holds knows wants goes comes gets makes shows asks owns owes hides steals lies spends keeps
  finds signs sells buys sends brings leaves lets hears sees thinks believes expires begins becomes belongs decides
  denies approves refuses serves sits stands lives costs plans agrees includes contains provides requires allows`);
const isPast = (word: string): boolean => !NOT_PAST.has(word) && (FORMS.has(word) || /(?<=[aeiouy].*)ed$/u.test(word));

/** Words by which a stretch says something, whatever verb it has. */
const IS = set(`is are was were am isn't aren't wasn't weren't has have had does do did must shall may can could might
  will would should cannot`);

const of = <T extends string>(as: T, text: string): [string, T][] => words(text).map((word) => [word, as]);
const DONE_TO =
  /(?:ed|wn|en)$|^(?:cut|put|set|built|made|paid|sent|held|told|found|read|spent|lost|met|kept|left|led|brought|bought|sold|won|hid|said|begun|heard|run|done)$/u;

export const ENGLISH_GRAMMAR: Grammar = {
  stem,
  denies: set("no not never nor none neither without cannot nothing nobody nowhere"),
  telling: set(`
    before after until till since during under over above below against from more less most least only all every each both
    first last next another again still already same other very too beside besides beyond off down out up away back even just
    now yet then`),
  standing: set(
    "it itself this that these those others here there either which who whom what someone somebody anyone everyone ones both",
  ),
  determines: set("this that these those which either both"),
  before: set("it its he she they them him his her their theirs this that these those"),
  underway: set("being"),
  modals: new Map<string, string>([
    ...of("must", "must shall required requires require requirement obliged obligated mandates mandated mandatory"),
    ...of("may", "may can permitted permits permit allowed allows allow entitled authorized authorizes cannot"),
    ...of("will", "will would"),
    ...of("might", "might could should ought"),
    ...of("need", "need needs needed"),
  ]),
  demands: set("required requires require requirement obliged obligated mandated mandatory need needs needed"),
  turns: new Map<string, string>([
    ...of(
      "if",
      "if whether unless provided assuming suppose supposes supposed supposing hypothetical hypothesis hypotheses perhaps maybe",
    ),
    ...of("asks", "ask asks asked asking questioned inquired wondered"),
    ...of(
      "said",
      `say says said stated states tell tells told claimed argued alleged alleges believed believes claim claims maintains maintained contends contended asserts
      asserted insists insisted suggests suggested suspects suspected think thinks thought fears feared assumes assumed
      accuses accused accusing accusation accusations according reported testified wrote
      heard rumor rumors rumored allegation allegations hearsay gossip view opinion`,
    ),
    ...of("part", "almost nearly partly partially barely hardly scarcely"),
    ...of(
      "tried",
      "try tried tries attempted seek sought seeks want wanted wants intend intended intends planned propose proposed proposes expect expected expects considered considers threatened promised hope hoped hopes",
    ),
    ...of(
      "refused",
      "against refuse refused refuses decline declined declines reject rejected rejects deny denied denies fail failed fails stopped rescind rescinded withdrew withdrawn revoke revoked repeal repealed canceled cancelled delayed postponed prevented prevents avoided avoids blocked halted veto vetoed oppose opposed opposes cleared acquitted exonerated absolved pretended pretends forgot forgotten neglected missed",
    ),
    ...of("false", "false falsely untrue myth incorrect incorrectly mistaken mistakenly wrongly erroneous erroneously"),
    ...of("motion", "motion recommend recommended recommends requested urge urged urges"),
    ...of(
      "pending",
      "pending due slated scheduled condition conditions conditional conditionally tentative tentatively subject contingent instead unlike contrary except excluding apart rather",
    ),
  ]),
  tellsWhich:
    /(?<=(?<!\p{L})(?:the|an?|its|their|his|her) (?:[\p{L}-]+ ){1,2}?)(?:that |which )?(?:he|she|they|it|we|you|i) (?:had )?asked for(?=\s*(?:[.!]|$)| (?:in|on) (?:\d|january|february|march|april|may|june|july|august|september|october|november|december))/giu,
  ledLast:
    /^\W*(?:the )?[\p{L}-]+ (?:was|were|is|are|has been|have been) (?:\p{L}+ly )?(?:paid|bargained|voted|applied|cared) (for)(?=\W*$| (?:by|in|on) )/iu,
  joints: set(
    "and but or that which who whom whose whether because if while when where although though so than as nor yet unless",
  ),
  adds: set("and but while whereas although though yet"),
  begins: set(`
    the a an it its he she they this that these those no nobody nothing there here his her their our your civicsmith i we`),
  alternatives: set("or"),
  excepts: set("but"),
  be: set("is are was were be been being isn't aren't wasn't weren't"),
  has: set("has have had did does do will must shall may"),
  by: set("by"),
  of: set("of"),
  where: set("in on at during"),
  slight: set("to in of by"),
  reaching: set("to"),
  places: set(
    "on in at for with to from after before under during against as over above below since until till between among",
  ),
  leading: set(
    "of about on in at for with to from after before under during against as over above below since until till between among",
  ),
  wasDone: "was",
  measures: set("time length period term duration amount figure number sum count total value"),
  units: set("days weeks months years hours minutes percent dollars cents miles feet acres tons units"),
  persons: set("i we me us my our you your he she him his her hers they them their"),
  some: set("one some any many most few several part portion percent share member"),
  counts: set("one some few several many most half certain another enough"),
  limited: set("closed open limited restricted available free valid eligible"),
  others:
    set(`former wrong invalid ex deputy vice assistant acting interim draft proposed unsigned unapproved uncertified would-be
    alleged so-called fake forged estimated projected budgeted maximum minimum average median preliminary provisional initial`),
  bounds:
    /(?:^|\s)((?:one|two|three|four|five|six|seven|eight|nine|ten|[$]?[\d,.]+|half|some|most|none|any) of|up to|at least|at most|as (?:much|many|few|little) as|(?:no )?(?:more|less|fewer|later|earlier) than|over|under|above|below|about|around|approximately|roughly|some|nearly|almost|only|between|between \S+(?: \S+)? and|\S+ or|an? (?:maximum|minimum|average|median|mean) of|before|after|until|till|since|by|within)\s+(?:the )?[$]?$/u,
  bounding: set("least most more less only"),
  rates:
    /^\s*(?:(?:a|an) (year|month|week|day|hour|quarter|person|household|unit|foot|acre)\b|(?:per|each|every) ([\p{L}-]+)|\/ ?([\p{L}-]+)|(monthly|yearly|annually|weekly|daily|hourly|quarterly|biweekly|each|apiece|or|plus|more|fewer|less|over|under|above|below|short|too|late|early|behind|ahead|off|extra|additional|and up)\b)/u,
  named: set("permit permits"),
  stands: set("appearing listed contained included located situated"),
  asides: set("who whom which that"),
  shows: set(
    "shows show finds notes concludes confirms provides reports states says requires indicates confirm find found showed noted concluded confirmed",
  ),
  headings: set(
    "item agenda decision decisions action actions background summary finding findings result results conclusion conclusions discussion outcome section minutes fact facts",
  ),
  does: set("do does did have has had"),
  whole: set("all every each everybody everyone"),
  conditions:
    /\b(?:(?:as|so) long as|in (?:case|the event|exchange for|theory|principle))\b|^\W*(?:had|were|should) (?:the|a|an|it|its|he|she|they|this|that|these|those|no|there|his|her|their|our|your|i|we|you)\b(?!.*\?)/u,
  isPast,
  clauses: set(
    "how when where why what whether if because since while although though after before until unless once and but",
  ),
  whoever: set("who which whose"),
  opens: set("whether if"),
  minds: set("know mean think suppose imagine say sure aware true possible"),
  speakers: set("i we you"),
  pointers: set("here next below above following first turning"),
  pointing: set("this that it these those there"),
  isAux: (word) => IS.has(word) || word === "be" || word === "been" || word === "being",
  needsWhat: set(
    "approved adopted bought built repaired hired sued appointed awarded inspected audited reviewed published rejected",
  ),
  goesWith: (aux, word) =>
    /^(?:is|are|was|were|be|been|being|has|have|had|isn't|aren't|wasn't|weren't)$/u.test(aux) && !ONLY_PAST.has(word),
  isFinite: (word) => isPast(word) || NOW.has(word) || IS.has(word),
  now: NOW,
  tenses: new Map<string, "present" | "past" | "perfect">([
    ...of("present", "is are isn't aren't am do does don't doesn't"),
    ...of("past", "was were wasn't weren't did didn't had hadn't"),
    ...of("perfect", "has have hasn't haven't"),
  ]),
  leads: set("also and but then moreover however so far"),
  acts: /(?:al|ment|ion|ing|ance)$/u,
  participle: (word) => DONE_TO.test(word),
};
