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
    children=child people=person men=man women=woman feet=foot`).map((pair) => pair.split("=") as [string, string]),
);

const STEMS = new Map<string, string>();
function stemOf(word: string): string {
  let left = FORMS.get(word) ?? word;
  if (left.length <= 3 || /\d/u.test(left)) return left;
  left = left.replace(/(?:ies|ied)$/u, "y");
  if (/[^su]s$/u.test(left)) left = left.slice(0, -1);
  if (left.length > 5) left = left.replace(/(?<=[aeiouy].*)(?:ing|ed)$/u, "").replace(/([^aeiouls])\1$/u, "$1");
  else if (left.length > 4) left = left.replace(/(?<=[aeiouy].*)ed$/u, "");
  if (left.length > 6) left = left.replace(/(?:ment|al)$/u, "");
  return left.length > 3 ? left.replace(/e$/u, "") : left;
}
function stem(word: string): string {
  const known = STEMS.get(word) ?? stemOf(word);
  // Kept for the words of every text, and begun anew before they could fill the memory.
  if (STEMS.size > 50_000) STEMS.clear();
  STEMS.set(word, known);
  return known;
}

const of = (as: string, text: string): [string, string][] => words(text).map((word) => [word, as]);
const DONE_TO =
  /(?:ed|wn|en)$|^(?:cut|put|set|built|made|paid|sent|held|told|found|read|spent|lost|met|kept|left|led|brought|bought|sold|won|hid|said|begun|heard|run|done)$/u;

export const ENGLISH_GRAMMAR: Grammar = {
  stem,
  denies: set("no not never nor none neither without cannot nothing nobody nowhere"),
  telling: set(`
    before after until till since during under over above below against from more less most least only all every each both
    first last next another again still already same other very too beside besides beyond`),
  modals: new Map([
    ...of("must", "must shall required requires require requirement obliged obligated mandates mandated mandatory"),
    ...of("may", "may can permitted permits permit allowed allows allow entitled authorized authorizes cannot"),
    ...of("will", "will would"),
    ...of("might", "might could should ought"),
    ...of("need", "need needs needed"),
  ]),
  demands: set("required requires require requirement obliged obligated mandated mandatory need needs needed"),
  turns: new Map([
    ...of(
      "if",
      "if whether unless provided assuming suppose supposed supposing hypothetical hypothesis hypotheses perhaps maybe",
    ),
    ...of("asks", "ask asks asked asking questioned inquired wondered"),
    ...of(
      "said",
      `say says said stated states tell tells told claimed argued alleged alleges believed believes claim claims maintains maintained contends contended asserts
      asserted insists insisted suggests suggested suspects suspected think thinks thought fears feared assumes assumed
      accuses accused accusing accusation accusations according reported testified wrote`,
    ),
    ...of("part", "almost nearly partly partially barely hardly scarcely"),
    ...of(
      "tried",
      "try tried tries attempted seek sought seeks want wanted wants intend intended intends planned propose proposed proposes expect expected expects considered considers threatened promised hope hoped hopes",
    ),
    ...of(
      "refused",
      "against refuse refused refuses decline declined declines reject rejected rejects deny denied denies fail failed fails stopped rescind rescinded withdrew withdrawn revoke revoked repeal repealed canceled cancelled delayed postponed prevented prevents avoided avoids blocked halted veto vetoed oppose opposed opposes",
    ),
    ...of("false", "false falsely untrue incorrect incorrectly mistaken mistakenly wrongly erroneous erroneously"),
    ...of("motion", "motion recommend recommended recommends requested urge urged urges"),
    ...of(
      "pending",
      "pending conditional conditionally tentative tentatively subject contingent instead unlike contrary except excluding apart rather",
    ),
  ]),
  joints: set(
    "and but or that which who whom whose whether because if while when where although though so than as nor yet unless",
  ),
  adds: set("and but while whereas although though yet"),
  begins: set(`
    the a an it its he she they this that these those no nobody nothing there here his her their our your civicsmith i we`),
  excepts: set("but"),
  be: set("is are was were be been being isn't aren't wasn't weren't"),
  has: set("has have had did does do will must shall may"),
  by: set("by"),
  of: set("of"),
  where: set("in on at during"),
  places: set(
    "on in at for with to from after before under during against as over above below since until till between among",
  ),
  measures: set("time length period amount figure number sum count total value"),
  persons: set("i we me us my our you your he she him his her hers they them their"),
  others:
    set(`former wrong invalid ex deputy vice assistant acting interim draft proposed unsigned unapproved uncertified would-be
    alleged so-called fake forged estimated projected budgeted maximum minimum average median preliminary provisional initial`),
  bounds:
    /(?:^|\s)((?:one|two|three|four|five|six|seven|eight|nine|ten|[$]?[\d,.]+|half|some|most|none|any) of|up to|at least|at most|as (?:much|many) as|(?:no )?(?:more|less|fewer|later|earlier) than|over|under|above|below|about|around|approximately|roughly|some|nearly|almost|a (?:maximum|minimum) of|before|after|until|till|since|by|within)\s+(?:the )?[$]?$/u,
  rates: /^\s*(?:a|an|per|each|every)\s+(year|month|week|day|hour|quarter|person|household|unit|foot|acre)\b/u,
  named: set("permit permits"),
  some: set("one some any many most few several part portion percent share member"),
  stands: set("appearing listed contained included located situated"),
  asides: set("who whom which that"),
  shows: set("shows show finds notes concludes confirms provides reports states says requires indicates confirm find"),
  does: set("do does did have has had"),
  whole: set("all every each everybody everyone"),
  acts: /(?:al|ment|ion|ing|ance)$/u,
  participle: (word) => DONE_TO.test(word),
};
