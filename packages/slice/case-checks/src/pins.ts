// What a case keeps of what it rests on, made as each part is composed: of each thing what will tell that it moved, a
// feed's position, the act or the mark by which it stood, or how it stood; and never what it says. It holds no words,
// no name and no source, and no digest of a file but what only the project's secret reads, since it leaves with the
// team's record and stays once a document is expunged. Only this package reads it.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { ConflictStated, RuleOf, Waiting } from "@civicsmith/slice-case-check-forms";
import type * as C from "../contract.ts";
import type { SetRunning } from "./ended.ts";
import { keyNow } from "./event-keys.ts";
import type { Heads } from "./feeds.ts";
import type { AgainstMark, SaidMark } from "./left-out.ts";
import { asJson, isObject } from "./values.ts";

/** Who may see a thing: whoever has joined a project of each of these lists, so everybody where there is none. */
export type Opens = readonly (readonly string[])[];
/** A side that a finding of the case holds, by which a conflict is known to bear on it: a version's claim, the project's
 *  conclusion, or what a leg names, in the form `slice/contradiction` gives a side. */
export type SideHeld = { readonly finding: string; readonly side: string; readonly document: string | null };

/** One finding the case states, or one beneath it. `entry` and `role` are `null` for one beneath. `origins` is the mark
 *  of which of its legs share an origin, as the project's own sight has what bears on that, `null` where it couldn't be
 *  told at once, or a case of the form before was read, which had it by the whole record. */
export type FindingPin = {
  readonly question: string;
  readonly version: string;
  /** The digest of that version, by which it is known from a later one of its name. */
  readonly digest: Sha256Hex | null;
  readonly entry: string | null;
  readonly role: "relied_on" | "supporting" | null;
  readonly key: string;
  readonly opens: Opens;
  readonly origins: string | null;
  /** The offices whose acts the case's determinations on it are of, as they are read (`Pins.offices`). */
  readonly offices: readonly string[];
};
export type MaterialPin = {
  readonly material: string;
  readonly behind: readonly string[];
  readonly opens: Opens;
  /** What its own files are held as, where it is an archive that would go along: none for any other, and `null` where
   *  one isn't told. */
  readonly inside: readonly string[] | null;
  /** The archive that travels with it unless a file there holds a text not free to publish, with the documents that its
   *  files are held as; `null` for none. */
  readonly archive: { readonly document: string; readonly files: readonly string[] } | null;
  /** Which of it, those files and that archive are archives whose files were listed. */
  readonly opened: readonly string[];
  /** What of it goes along: its own file, a copy, or `null` for nothing in which a text could stand. */
  readonly goes: "itself" | "copy" | null;
  /** Whether the case tells of who gave it, names them or withholds them: a change of that is a cause. */
  readonly tells: boolean;
};
/** What tells whose legs share an origin where no mark can: each document the case reaches with the digest of its
 *  capture, veiled by the project's secret (`State.veiled`); each body that issued a law which a leg names, `null` in a
 *  case of the form before, which doesn't say; and a mark over who issued each document and the lines above these bodies
 *  (`groundsMark`). */
export type Grounds = {
  readonly documents: readonly { readonly document: string; readonly veiled: Sha256Hex }[];
  readonly bodies: readonly string[] | null;
  readonly mark: Sha256Hex | null;
};
export type Pins = {
  /** 2 since each finding has its `offices`, and `concerned` stands; 3 since `measured` and `officeAct` do; 4 since
   *  `heldBack`, `judgedAlone`, `givenAlone`, `rules`, `named`, `rowed` and `namedTexts` do; 5 since `actsBy` does, and
   *  `measured` has what leads up from the body; 6 since `against`, `out` and `said` do; 7 since `eventsOut` does, and each
   *  of `derived` says whether its duty had ended, by a mark that only the project's secret makes; 8 since the `norms` of
   *  `measured` name the acts of adoption too, and what displaces the section of one or of a law; 9 since `rulesStood`
   *  does; 10 since that says by which days the case tells a rule, `actsStood` and `eventsStood` do, `derived` says what of a duty a record
   *  not shown tells otherwise, `calculations` how each read to the project, and `measured` goes by the project's own
   *  sight. One of form 9 is read still (`pinsOf`). */
  readonly form: 10;
  /** The form of the text and the checks it was judged by: another program's case is void. */
  readonly format: string;
  readonly checks: string;
  readonly by: string;
  readonly project: string;
  readonly draft: string;
  readonly case: string | null;
  readonly heads: Heads;
  readonly stands: readonly (readonly [string, string])[];
  readonly findings: readonly FindingPin[];
  /** The rules that its owners had put into the draft as it was prepared, by which it is judged whatever the draft says since. */
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  readonly rules: readonly RuleOf[];
  /** The same of the events that they had left out of the timeline, by their ids alone. */
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  readonly eventsOut: readonly string[];
  /** `null` where each finding has a mark of its own. */
  readonly grounds: Grounds | null;
  readonly materials: readonly MaterialPin[];
  /** Each document held back from a rule, and whether a member had limited it to named projects. The case says nothing of
   *  one that nothing else brings: what moves it is never told as a cause, and may let the case state more. */
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  readonly heldBack: readonly { readonly document: string; readonly limited: boolean }[];
  /** Each document that was judged, may go and isn't carried: what shows how a rule stood, of which bodies the office is
   *  part, a rule's words, or the act. An outcome may rest on it. */
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  readonly judgedAlone: readonly string[];
  /** Those of them whose words the case gives all the same, as a rule's own: removed for good, they stay in no text of it. */
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  readonly givenAlone: readonly string[];
  /** The mark of which texts not known to be free its documents and archives hold, or may, and of the members' words on
   *  what can't be told (`textsMark`), `null` where that couldn't be told. */
  readonly texts: Sha256Hex | null;
  /** How what the project holds against each of its claims stood, `null` where that couldn't be told (`left-out.ts`). */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  readonly against: readonly AgainstMark[] | null;
  /** The documents and rules that it names, or whose words it may give, only as left out or set aside, and the papers by
   *  which it says that a law ended and that it doesn't carry: none was limited by a member; and each suggestion set aside whose words it gives, with a mark of them. */
  readonly out: readonly string[];
  readonly said: readonly SaidMark[];
  readonly sides: readonly SideHeld[];
  /** The conflicts that bear on the case, a duty, a rule or an act of which something not open to all the project tells
   *  otherwise among them (`endKey`, `ruleOfKey`), each with its finding, by which acknowledgment the case states it, what it
   *  says of it, whether the other side is out of the owner's sight, and whether more may stand in a side than was read. */
  readonly conflicts: readonly {
    readonly candidate: string;
    readonly finding: string;
    readonly act: number | null;
    readonly stated: ConflictStated;
    readonly unseen: boolean;
    readonly readInPart: boolean;
  }[];
  readonly acknowledged: readonly number[];
  /** `mark`: how it stood by the whole record; `stale`: an input read otherwise to its owner already as the case was
   *  composed; `here`, the mark of how it read by what is open to all the project, by which alone it is asked after
   *  (`calculationHere`), `null` where that has no such calculation, or a case of the form before doesn't say. */
  readonly calculations: readonly {
    readonly calculation: string;
    readonly mark: string | null;
    readonly stale: boolean;
    readonly here: Sha256Hex | null;
  }[];
  /** Each connection and each occurrence that a leg names, whether the law or order of that had ended first, and the mark
   *  by which it stood (`derivedMark`), `null` where that couldn't be told. And of an occurrence what set it running, as
   *  the project's own papers have it, and the mark of what something not open to all the project then told
   *  otherwise of it (`dutyApart`); `null` for a connection, and where a case of the form before doesn't say. And of a
   *  connection whether the project's own papers didn't have it (`beyond`), so that it rests on a paper of the case that not
   *  all the project may see. */
  readonly derived: readonly {
    readonly question: string;
    readonly leg: number;
    readonly target: Extract<LegTarget, { readonly kind: "derived_connection" | "occurrence" }>;
    readonly ended: boolean;
    readonly mark: Sha256Hex | null;
    readonly by: SetRunning | null;
    readonly apart: Sha256Hex | null;
    readonly beyond?: true;
  }[];
  /** Each body or office it names from the record, with the one read in its place (`readAs` of `making.ts`): itself, but
   *  for an office that an administrator corrected. */
  readonly offices: readonly { readonly named: string; readonly read: string }[];
  /** Each body measured against a standard it states, as it is read, by what is open to all the project (`measured.ts`). */
  readonly measured: readonly {
    readonly body: string;
    readonly norm: string;
    /** Those on whose account the standard may bind any (`bodiesBound`). */
    readonly by: readonly string[];
    /** The standard, each that leads to it for this body, each law that imposes one of them on it, each act by which one was
     *  adopted for it, and each norm that displaces the section by which one of these says so. */
    readonly norms: readonly string[];
    /** What it is part of, on whatever day, and the bodies all of whose rules it or one of these is outside of, as each is
     *  read. */
    readonly above: readonly string[];
    readonly outside: readonly string[];
    /** Each office read as the body or as one it is part of, by the lines of which it is part of these. */
    readonly from: readonly string[];
    /** The mark of all that leads up from it (`measuredMark`), `null` where that couldn't be told, or was told by the whole
     *  record, as in the form before. */
    readonly mark: Sha256Hex | null;
  }[];
  /** Each rule, or portion of one, that a finding of the case is measured by or an act is judged by, beside the office: by
   *  which acts, or on which day, it is told there; the act of which an outcome is stated by its list, `null` for none; and
   *  whether something not open to all the project told it otherwise then (`isRuleApart`), `null` where that couldn't be
   *  told. The days of an act are asked for anew, so that none is kept once the paper that gives it is expunged. A case of
   *  the form before has neither the days nor the finding, and names none. */
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  readonly rulesStood: readonly {
    readonly finding: string | null;
    readonly norm: string;
    readonly body: string;
    readonly path: string | null;
    readonly on: { readonly events: readonly string[] } | { readonly day: string } | null;
    readonly outcomeOf: string | null;
    readonly apart: boolean | null;
  }[];
  /** The same of each act of which the case tells the day, or states an outcome: whether something not open to all the
   *  project told otherwise when it was, or that it took place (`isActApart`). */
  readonly actsStood: readonly {
    readonly finding: string;
    readonly determination: string;
    readonly event: string;
    readonly apart: boolean;
  }[];
  /** The same of each event that the case tells of by itself: one of its timeline, with the finding beside which a conflict
   *  would stand, and that of each connection which a finding of it cites (`isEventApart`). */
  readonly eventsStood: readonly { readonly finding: string; readonly event: string; readonly apart: boolean }[];
  /** The place of the last act on any office by then (`lastOfficeAct`). */
  readonly officeAct: number;
  /** Every office whose act a determination of the case is of, on a finding of it or not, as it is read; `null` where
   *  that couldn't be told, when whom the case concerns isn't either. */
  readonly concerned: readonly string[] | null;
  /** Each standard it states, and each that makes one of them bind. */
  readonly norms: readonly string[];
  /** The bias sets it states, in force or not. */
  readonly sets: readonly string[];
  /** Each row of a register it states, by the document and the place that keep it, with the ids by which its register's
   *  feed names it: neither is ever stated in a case or told. */
  readonly rows: readonly {
    readonly material: string;
    readonly address: string;
    readonly row: string;
    readonly register: string;
  }[];
  readonly imported: readonly {
    readonly imported: string;
    readonly edition: number;
    readonly finding: string;
  }[];
  /** The editions it states, that before it among them. */
  readonly editions: readonly { readonly case: string; readonly edition: number }[];
  /** The mark of the ties disclosed to the project, and one over those that whoever prepared the case declared to anybody
   *  it concerns, `null` where they can't be read. */
  readonly ties: string | null;
  readonly declared: Sha256Hex | null;
  /** The stakes as their owners hold them (`stakesMark`), `null` where they can't be read. */
  readonly stakes: Sha256Hex | null;
  /** Each person named, the draft's own basis and cites digested. */
  readonly people: readonly { readonly key: string; readonly stood: Sha256Hex }[];
  /** The readers' comments it carries, and the grants by which it names a reader, of a comment or an acknowledgment. */
  readonly comments: readonly string[];
  readonly grants: readonly string[];
  readonly acts: readonly string[];
  readonly determinations: readonly string[];
  /** The rules it names as left out though they point the other way, each by its determination, which it states no more of
   *  and rests on all the same. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  readonly named: readonly RuleOf[];
  /** Those of its rules beside which rows stand, since they have no list, and with them what shows each row. */
  // canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
  readonly rowed: readonly RuleOf[];
  /** The mark of which texts not known to be free the papers in `judgedAlone` hold, or may (`textsOfNamed`), since a rule
   *  with one that might go only in passages isn't named; `null` where the case names none, or that couldn't be told. */
  readonly namedTexts: Sha256Hex | null;
  /** Those of the determinations it states with their cause, whose words may be removed. */
  readonly causes: readonly string[];
  /** Of each determination stated, the zone in which the case tells its act's days, and whether what it tells of the act
   *  fitted another too. */
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  readonly actsBy: readonly {
    readonly determination: string;
    readonly zone: string | null;
    readonly fitted: boolean;
  }[];
  readonly carried: readonly string[];
  /** What the case leaves out, which its owners alone are told (`CaseNotice`): how many events of its timeline; the
   *  searches that its sentences cite and that would give words of a text not known to be free (`looksNamed`); the
   *  determinations that read undetermined, the outcomes that hold no more, and what waits for a publication, each only
   *  as far as whoever prepared it may see it. None of it is wanted. */
  readonly leftOut: {
    readonly events: number;
    readonly looks: readonly string[];
    readonly undetermined: readonly string[];
    readonly ended: readonly string[];
    readonly waiting: readonly Waiting[];
  };
};

export const pinned = (pins: Pins): C.CasePins => asJson(pins) as C.CasePins;
/** What a case keeps, read back; `null` for a form this program doesn't read. */
export function pinsOf(kept: C.CasePins): Pins | null {
  const value: unknown = kept;
  if (!isObject(value)) return null;
  if (value.form === 10) return named(value as unknown as Pins);
  return value.form === 9 ? named(fromBefore(value as unknown as Before)) : null;
}
/** One whose conflicts have the names by which they are told now. */
const named = (kept: Pins): Pins => ({
  ...kept,
  conflicts: kept.conflicts.map((one) => ({ ...one, candidate: keyNow(one.candidate) })),
});
type Without<List extends readonly unknown[], Key extends string> = readonly Omit<List[number], Key>[];
type Before = Omit<
  Pins,
  "form" | "calculations" | "derived" | "grounds" | "rulesStood" | "actsStood" | "eventsStood"
> & {
  readonly grounds: Omit<Grounds, "bodies"> | null;
  readonly calculations: Without<Pins["calculations"], "here">;
  readonly derived: Without<Pins["derived"], "by" | "apart">;
  readonly rulesStood: readonly (Pick<Pins["rulesStood"][number], "norm" | "body" | "path"> & object)[];
};
/** One of the form before, with `null` for what it doesn't keep: that is asked once as something that can't be told, so that
 *  the case is judged again whole, and from then on by how it stood at that look. */
// canon:8ghvb1 — Undetermined is a first-class answer
const fromBefore = (kept: Before): Pins => ({
  ...kept,
  form: 10,
  findings: kept.findings.map((one) => ({ ...one, origins: null })),
  calculations: kept.calculations.map((one) => ({ ...one, here: null })),
  // How a connection stood was told by the whole record.
  derived: kept.derived.map((one) => ({
    ...{ ...one, by: null, apart: null },
    mark: one.target.kind === "occurrence" ? one.mark : null,
  })),
  grounds: kept.grounds === null ? null : { ...kept.grounds, bodies: null, mark: null },
  measured: kept.measured.map((one) => ({ ...one, mark: null })),
  rulesStood: kept.rulesStood.map(({ norm, body, path }) => ({
    ...{ finding: null, norm, body, path, on: null, outcomeOf: null, apart: null },
  })),
  actsStood: [],
  eventsStood: [],
});
