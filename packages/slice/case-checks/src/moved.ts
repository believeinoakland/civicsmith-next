// What moved for a prepared case since it was composed or last dealt with, answered at once and asked of no caller. It
// goes by what the case keeps of what it rests on (`pins.ts`): the feeds from where they stood, each thing's mark, and
// how what no feed tells stands now. Each movement is found as the check that it voids, with the cause: the table's own
// (`CHECKED` of `slice/case-check-forms`).

import type { QuotedGone } from "@civicsmith/intake-withholding";
import { canonicalJson, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  type CHECKED,
  FORESEEN_VOIDS,
  type MovedCause,
  type RuleMoved,
  type RuleMovement,
} from "@civicsmith/slice-case-check-forms";
import { CASE_FORMAT, type CaseDocument, CHECKS_VERSION, readCaseDocument } from "@civicsmith/slice-case-document";
import { draftHeld } from "@civicsmith/slice-case-drafts";
import { type EvidenceLapsed, evidenceStill, materialBehind } from "@civicsmith/slice-case-evidence";
import { passagesNow, tensionsOn } from "@civicsmith/slice-contradiction";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { projectChangesSeen } from "@civicsmith/slice-project-stances";
import { unlawfulOver } from "@civicsmith/slice-public-docket";
import { editionsOfFinding } from "@civicsmith/slice-publication";
import { flagOf, originsMark, questionMarkable } from "@civicsmith/slice-question-reading";
import { standingMark } from "@civicsmith/substrate-analysis";
import type { EntityId } from "@civicsmith/substrate-entities";
import { bindingChangesSeen } from "@civicsmith/substrate-norm-binding";
import { normChangesSeen } from "@civicsmith/substrate-norms";
import { lastOfficeAct, officeReadings, tiesMark } from "@civicsmith/substrate-organisations";
import { eventListed } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { calculationHere } from "./calculations.ts";
import { counselIn, type Found, filesOutdated, OF_THE_TEXT, peopleMoved, saidGone } from "./checks.ts";
import { derivedMark, derivedMoveTold } from "./cited.ts";
import { ruleKey, sideKey } from "./conflicts.ts";
import { apartInNothing, dutyApart, endKey } from "./ended.ts";
import { isActApart, isEventApart } from "./event-apart.ts";
import { eventKey, keyNow } from "./event-keys.ts";
import { type EntryOf, type FeedName, type Heads, type Kept, lastAct, readOn, slotMoved } from "./feeds.ts";
import { foresee } from "./foreseen.ts";
import { groundsMark } from "./grounds.ts";
import { againstMarks, outReached, saidHeld } from "./left-out.ts";
import { bearsOnMeasured, isTurned, isVersionOf, measuredMark } from "./measured.ts";
import { observedOf } from "./observed.ts";
import { contactsObserved, contactsTold, factStood } from "./person-facts.ts";
import { type Pins, pinsOf } from "./pins.ts";
import { isRuleApart, isRuleEverApart, ruleOfKey } from "./rule-apart.ts";
import { isLimited, maySeeAll, ownSightOfRules, versionHeld } from "./seen.ts";
import { acknowledgedAct } from "./standing.ts";
import { State } from "./state.ts";
import { ACKNOWLEDGED } from "./tables.ts";
import { personStood, stakesMark } from "./team.ts";
import { Telling } from "./told-as.ts";
import { bearsOnText, textsMark, textsOfNamed } from "./unfree.ts";
import { asJson, isObject } from "./values.ts";

type Checked = keyof typeof CHECKED;
/** Something that moved: the check it voids, `null` where no check can be asked of the text any more; the cause; where
 *  in the case it is; and what the published record would refuse it for. */
export type Movement = Found & { readonly check: Checked | null; readonly cause: MovedCause };
/** A case as it is looked at: one prepared, or one composed and about to be recorded. */
export type Looked = Pick<C.CaseKept, "draft" | "opens" | "evidencePins"> & {
  readonly pins: Pins;
  readonly text: string | null;
  readonly document: CaseDocument;
  readonly isNew: boolean;
  /** When it was prepared. */
  readonly at: Instant;
};
export type Look = {
  readonly movements: readonly Movement[];
  readonly findings: readonly QuestionId[];
  /** Which of what `determination_changed` stands for it was, each once. */
  readonly rules: readonly RuleMovement[];
  readonly untold: boolean;
  readonly expunged: boolean;
  readonly mark: C.MovedMark;
  /** What the published record would refuse it for that voids nothing, and is `untold`. */
  readonly refused: readonly Found[];
  /** Whether the published record was asked everything (`Foreseen`). */
  readonly foreseen: boolean;
};
/** How far everything was dealt with: each feed's position, and each mark that the case couldn't be given as it was
 *  composed, or that couldn't be told since, as it stood then. */
type Mark = { readonly form: 1; readonly heads: Heads; readonly marks: Readonly<Record<string, string | null>> };
const markOf = (mark: C.MovedMark | null): Mark | null => {
  const value: unknown = mark;
  return isObject(value) && value.form === 1 ? (value as unknown as Mark) : null;
};

/** One look, and what it finds. */
class Looking {
  readonly movements: Movement[] = [];
  readonly refused: Found[] = [];
  readonly findings = new Set<string>();
  readonly rules = new Map<string, RuleMovement>();
  readonly marks: Record<string, string | null> = {};
  untold = false;
  /** Whether something the case states or quotes was removed for good; and whether words kept beside its evidence were,
   *  which bears on it only where a level or a word it states lapsed by that. */
  expunged = false;
  isEvidenceExpunged = false;
  /** Of what a slot gave, each thing that was removed for good and by which act; and whether one told of something that it
   *  didn't name. */
  readonly slotGone: QuotedGone[] = [];
  isOfSlot = false;
  /** Whether it is asked only what was removed for good (`goneSince`), to which a finding that moved is nothing. */
  isOfGone = false;
  #behind: ReadonlySet<string> | null = null;
  readonly #keyOf: ReadonlyMap<string, string>;
  readonly #stated: ReadonlyMap<string | null, CaseDocument["materials"][number]["sha256"]>;
  constructor(pins: Pins, document: CaseDocument) {
    this.#keyOf = new Map(pins.findings.map(({ question, key }) => [question, key]));
    this.#stated = new Map(document.materials.map((one) => [one.document, one.sha256]));
  }
  move(check: Checked | null, cause: MovedCause, at: Found = {}): void {
    this.movements.push({ ...at, check, cause });
  }
  /** Something that moved for a finding, by its question. */
  moveOf(check: Checked, cause: MovedCause, question: string): void {
    this.findings.add(question);
    this.move(check, cause, { finding: this.#keyOf.get(question) ?? null });
  }
  /** Something that moved of a rule's statement or of an outcome: which, and of which determination of the case. */
  moveRule(what: RuleMoved, determination: RuleMovement["determination"] = null, at: Found = {}): void {
    this.rules.set(JSON.stringify([what, determination]), { what, determination });
    this.move("determination_misstated", "determination_changed", at);
  }
  /** Something that moved for a document or an observation, whatever finding rests on it. */
  moveAt(check: Checked, cause: MovedCause, material: string | null): void {
    this.move(check, cause, { material: this.#stated.get(material) ?? null });
  }
  /** What stands behind each document that the case doesn't carry, though it was judged as it was composed. */
  behindJudged({ given }: State, { heldBack, judgedAlone }: Pins): ReadonlySet<string> {
    const all = [...judgedAlone, ...heldBack.map(({ document }) => document)];
    this.#behind ??= new Set(all.flatMap((one) => materialBehind(given.evidencing, one as Id<string>)));
    return this.#behind;
  }
  /** Asks one thing; what throws can't be told. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  ask<T>(ask: () => T, orElse: T): T {
    try {
      return ask();
    } catch {
      this.untold = true;
      return orElse;
    }
  }
}

/** Whether a document, or one that stands behind it, was deleted from what is public as unlawful to hold. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
const isUnlawful = ({ given }: State, id: string): boolean =>
  [id as Id<string>, ...materialBehind(given.evidencing, id as Id<string>)].some(
    (one) => unlawfulOver(given.docket, one) !== null,
  );

// ---- the feeds ----

type Told = {
  readonly [F in FeedName]: (looking: Looking, of: Looked, entry: EntryOf<F>, state: State) => void;
};
const rests = ({ pins }: Looked, question: string | null): question is string =>
  pins.findings.some((one) => one.question === question);
const states = ({ pins }: Looked, id: string): boolean => pins.materials.some(({ material }) => material === id);
/** Which thing the case states a document is, or stands behind; `null` for neither. */
const statedBy = ({ pins }: Looked, id: string) =>
  pins.materials.find(({ material }) => material === id) ??
  pins.materials.find(({ behind }) => behind.includes(id)) ??
  null;

/** Something of a document that the case doesn't carry, though it was judged as it was composed. One held back from a rule
 *  may let the case state more now, and an outcome may rest on one that was only judged, so either is settled by judging
 *  the case again. Of the first nothing is ever a cause, nor told as removed: the case says nothing of it. Of the second
 *  it is one that it went, or went out of use. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function judgedMoved(looking: Looking, state: State, { pins }: Looked, id: string, isGone = false): void {
  const isAlone = pins.judgedAlone.includes(id);
  if (isAlone || pins.heldBack.some(({ document }) => document === id)) looking.untold = true;
  // One that stands behind it, as the letter it came in, tells of its source, or was deleted for cause with it.
  else looking.untold ||= looking.behindJudged(state, pins).has(id);
  // Whether whoever asks may see that document nobody here knows, so nothing is told beside the cause.
  if (isAlone && isGone) looking.move("determination_misstated", "determination_changed");
}
/** The same of one that the case names only as left out, or gives a suggestion's words of: whether it may still name that is
 *  told by judging it again, and one that is gone it may not. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function outMoved(looking: Looking, state: State, { pins }: Looked, id: string, isGone = false): void {
  if (pins.out.length === 0 || !outReached(state, pins).has(id)) return;
  if (isGone && pins.out.includes(id)) {
    looking.expunged = true;
    looking.move("left_out_misstated", "left_out_changed");
  } else looking.untold = true;
}
/** Whether a version of a finding that was expunged is the one the case states: another is nothing to it. Where the name
 *  went too, whether the one it states is held yet tells which it was. */
export const isItsVersion = (state: State, pins: Pins, { question, version }: EntryOf<"questions">): boolean =>
  pins.findings.some(
    (one) =>
      one.question === question &&
      (version === null
        ? one.digest === null || versionHeld(state, state.given.whole(), question, one.version) !== one.digest
        : one.version === version),
  );
/** What each entry of each feed is to a case. One that names something the case states is a cause, without comparing
 *  whether it reads the same again: what was changed and changed back was changed. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
const TOLD: Told = {
  // That somebody looked again at what only another project may see is told to nobody, and may have changed nothing.
  stances: (looking, of, { did, question, position }, state) => {
    if (did === "expunged") looking.expunged ||= question === null || rests(of, question) || of.opens === "public";
    if (did === "bar_declared") looking.move("finding_moved", "bar_changed");
    else if (question !== null && rests(of, question)) {
      const { project } = of.draft;
      const [seen] = projectChangesSeen(state.given.stances, ownSightOfRules(state, project), project, [position]);
      if (seen === "seen") looking.moveOf("finding_moved", "finding_moved", question);
      else looking.untold ||= !looking.isOfGone;
    }
    // Why a bar was declared goes with no question, and the case states it. What the case opened of the project's other
    // thinking is stated by no finding of it.
    else if (did === "expunged" && question === null) looking.move("finding_moved", "bar_changed");
    else if (did === "expunged" && of.opens === "public") looking.move("material_not_in_use", "material_removed");
  },
  questions: (looking, of, entry, state) => {
    const { question, what, version } = entry;
    if (!rests(of, question)) return;
    if (what === "version_expunged") {
      if (!isItsVersion(state, of.pins, entry)) return;
      looking.expunged = true;
      looking.moveOf("material_not_in_use", "material_removed", question);
    } else if (!looking.isOfGone) {
      const is = questionMoveTold(state, of, entry);
      if (is === "told") looking.moveOf("finding_moved", "finding_moved", question);
      else looking.untold ||= is === "untold";
    }
  },
  conflicts: conflictMoved,
  imports: (looking, { pins }, { edition, findings, happened }) => {
    const isStated = pins.imported.some(
      ({ imported, finding }) => imported === edition && (findings?.includes(finding as never) ?? true),
    );
    if (!isStated) return;
    looking.expunged ||= happened === "expunged";
    looking.move("acceptance_lapsed", "acceptance_lapsed");
  },
  // Who gave a document may be told otherwise. Of one whose source the case tells or withholds, that is a cause; of
  // another, only whoever prepared the case can be told whether it came to have one.
  sources: (looking, of, { document }, state) => {
    judgedMoved(looking, state, of, document);
    outMoved(looking, state, of, document);
    const one = statedBy(of, document);
    if (one?.tells) looking.moveAt("source_not_consented", "source_lapsed", one.material);
    else if (one !== null) looking.untold = true;
  },
  file_use: (looking, of, { document, use }, state) => {
    judgedMoved(looking, state, of, document, use === "withdrawn");
    outMoved(looking, state, of, document);
    const one = statedBy(of, document);
    // What stands behind a document is not stated: that it came into use is nothing to the case.
    if (one !== null && (one.material === document || use === "withdrawn"))
      looking.moveAt("material_not_in_use", "material_removed", one.material);
  },
  documents_gone: (looking, of, { document }, state) => {
    looking.expunged ||= of.pins.givenAlone.includes(document);
    judgedMoved(looking, state, of, document, true);
    outMoved(looking, state, of, document, true);
    const one = statedBy(of, document);
    if (one === null) return;
    looking.expunged = true;
    looking.moveAt("material_not_in_use", "material_removed", one.material);
  },
  observations: (looking, of, { observation, did }) => {
    if (!states(of, observation)) return;
    looking.expunged ||= did === "expunged";
    looking.moveAt("material_not_in_use", "material_removed", observation);
  },
  // What is told of no row is told of its register once. That a row was removed here, or that the document its file came
  // in was expunged or its address cut back, takes from the record what the case quotes.
  rows: (looking, { pins }, { row, register, did }) => {
    for (const one of pins.rows) {
      if (row === null ? one.register !== register : one.row !== row) continue;
      looking.expunged ||= did === "removed" || did === "origin_changed";
      looking.moveAt("extract_misstated", "register_changed", one.material);
    }
  },
  // A standard that the case doesn't name bears on it where its text lies in what the case brings. One that took the
  // place of another is a standard too, and is told of as declared. What the project's own sight isn't told of is no cause
  // (`hiddenMoved`).
  norms: (looking, { pins, draft }, entry, state) => {
    const named = "norm" in entry ? [entry.norm] : entry.norms;
    const isNamed = named.some(
      (norm) => pins.norms.includes(norm) || pins.measured.some(({ norms }) => norms.includes(norm)),
    );
    const [declared = null] = "norm" in entry && entry.did === "declared" ? [entry.norm] : [];
    const isVersion =
      declared !== null &&
      !isNamed &&
      pins.measured.some(({ norm, norms }) =>
        isVersionOf(
          state,
          declared,
          norms.filter((one) => one !== norm),
        ),
      );
    const isTexts = !isNamed && declared !== null && bearsOnText(state, declared, pins);
    const isOut = named.some((norm) => pins.out.includes(norm));
    if (isNamed || isVersion || isTexts === true || isOut) {
      const own = ownSightOfRules(state, draft.project);
      if (normChangesSeen(state.given.norms, own, [entry.position])[0] !== "seen")
        hiddenMoved(looking, pins, isTexts === true);
      else {
        if (isNamed || isVersion || isTexts === true) looking.move("standard_misstated", "standard_changed");
        looking.untold ||= isOut;
      }
    }
    looking.untold ||= isTexts === null;
  },
  bindings: (looking, { pins, draft }, entry, state) => {
    const isNamed = entry.norms.some((norm) => pins.norms.includes(norm));
    if (!isNamed && !pins.measured.some((one) => bearsOnMeasured(state, one, entry))) return;
    const own = ownSightOfRules(state, draft.project);
    if (bindingChangesSeen(state.given.bindings, own, [entry.position])[0] === "seen")
      looking.move("standard_misstated", "standard_changed");
    else hiddenMoved(looking, pins);
  },
  // From a position that was purged the feed begins again, and tells of acts that the case was composed after.
  lens: (looking, { pins, draft, at }, entry) => {
    if (Date.parse(entry.at) < Math.floor(Date.parse(at) / 1000) * 1000) return;
    const isHere =
      "project" in entry
        ? entry.project === null || entry.project === draft.project
        : pins.sets.includes(entry.set as string);
    if (isHere) looking.move("lens_misstated", "lens_changed");
  },
  published: (looking, of, entry, { given }) => {
    const { pins, document } = of;
    const isStated = (edition: number) =>
      pins.editions.some((one) => one.case === entry.case && one.edition === edition);
    if (entry.happened === "withdrawn") {
      if (isStated(entry.edition)) looking.move("edition_misstated", "edition_overtaken");
    } else if (entry.happened === "published") {
      const isOwn = entry.case === (pins.case ?? document.case);
      if (isOwn || (entry.supersedes !== null && isStated(entry.supersedes)))
        looking.move("edition_misstated", "edition_overtaken");
      if (isOwn) return;
      // Another case that published a version of a finding this one states: its edition of that finding is another now.
      for (const { question, role } of pins.findings) {
        if (role === null) continue;
        for (let after: Parameters<typeof editionsOfFinding>[3] = null; ; ) {
          const page = editionsOfFinding(given.publication, question as Id<"INQ">, null, after, 200);
          if (page.items.some(({ at }) => at.case === entry.case && at.edition === entry.edition))
            looking.moveOf("not_publishable", "edition_overtaken", question);
          if (page.next === null || page.items.length === 0) break;
          after = page.next;
        }
      }
    }
    // That a document was deleted from an edition, an entry placed, a link added or an archive written moves none: a
    // case is judged by its own documents.
  },
  evidence: (looking, of, { draft: on, did, material }, state) => {
    const { pins, draft } = of;
    if (on !== draft.draft) return;
    if (material !== null && did !== "asked") judgedMoved(looking, state, of, material);
    looking.isEvidenceExpunged ||= did === "expunged";
    // A level chosen for no document names nobody's contribution, and `evidenceStill` tells whether it is one the case
    // shows, by the act; so it does of what was expunged. That something was asked for bears on no case.
    if (did === "asked" || did === "expunged" || material === null) return;
    if (!pins.materials.some((one) => one.material === material)) return;
    const [check, cause] = EVIDENCE[did];
    looking.moveAt(check, cause, material);
  },
};
/** Something recorded of a norm of the case, or of one that it names as left out, by what not all the project may see. Whether that makes a
 *  difference to what the case says is asked by itself (`apartMoved`): of a rule by which the case measures or judges, on
 *  the days by which it tells it, and of the law of a cited duty; of any other norm the case doesn't say whether it was in
 *  force. Where it makes none nobody is told that it came. Of a norm whose text the case has, whether that may go, and in a
 *  case of the form before, which doesn't say by which days, only judging the case again tells. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:4v8k5m — A held check is void as soon as anything it covered changes
function hiddenMoved(looking: Looking, pins: Pins, isTexts = false): void {
  looking.untold ||= isTexts || pins.rulesStood.some(({ on }) => on === null);
}
/** Whether what the feed of questions says of a finding may be told to all who read the case: what its flag was set by, or an
 *  act on what it rests on or is about, by the project's own sight. Else it is a cause to nobody, and only judging the case
 *  again tells what it makes of it; but for an event of which the case keeps how it stood, by that sight and beside the
 *  whole record, and for one of a finding beneath its own: of these whatever makes a difference is asked by itself
 *  (`derivedMark`, `apartMoved`), and that something came which makes none is told to nobody. Not so of an event withdrawn, or
 *  linked to one that was, which the case keeps nothing of: it is to be judged again. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:4v8k5m — A held check is void as soon as anything it covered changes
function questionMoveTold(
  state: State,
  { pins, draft, at }: Looked,
  { question, what, at: told }: EntryOf<"questions">,
): "told" | "untold" | "nothing" {
  const { reading } = state.given;
  const own = ownSightOfRules(state, draft.project);
  if (what === "basis" || what === "subjects") {
    const before = instantAt(Date.parse(told) - 1, "millisecond");
    const acts = questionMarkable(reading).changes(own, question, before);
    return acts.some((act) => act.at === told) ? "told" : "untold";
  }
  if (what !== "flagged") return "told";
  const flag = flagOf(reading, own, question);
  // What stood under the flag as the case was composed is in it, and what came after this entry has one of its own. Where
  // nothing is between, it was looked at and cleared since, and nobody knows any more by what it had been set.
  const second = (instant: string): number => Math.floor(Date.parse(instant) / 1000);
  const isMeant = (one: { readonly at: string }) => second(one.at) >= second(at) && second(one.at) <= second(told);
  const events = (flag.ok ? (flag.value?.events ?? []) : []).filter(isMeant);
  if (events.some(({ seen }) => seen)) return "told";
  const isBeneath = pins.findings.every((one) => one.question !== question || one.role === null);
  // By the one id that two events have that were joined since.
  const now = (event: string): string => eventListed(state.given.time, own, event as Id<string>)?.id ?? event;
  const kept = new Set(pins.eventsStood.flatMap(({ finding, event }) => (finding === question ? [now(event)] : [])));
  const isAsked = ({ cause, source }: (typeof events)[number]) =>
    (cause === "date_moved" || cause === "participant_corrected") && (isBeneath || kept.has(now(source)));
  return events.length > 0 && events.every(isAsked) ? "nothing" : "untold";
}
const EVIDENCE = {
  credit: ["person_without_basis", "credit_changed"],
  cover: ["home_details_unchecked", "copy_lapsed"],
  left_out: ["copy_outdated", "copy_lapsed"],
  how_they_know: ["withheld_source_unexplained", "source_lapsed"],
} as const satisfies Readonly<Record<string, readonly [Checked, MovedCause]>>;

/** A conflict that the case states is a cause. So is a duty that isn't resolved, or any held irreconcilable, where one of
 *  its sides is one that a finding of the case holds; one resolved otherwise is stated in no case. Where a side stands
 *  elsewhere in a document that a leg cites, or in another portion of a standard, it isn't told whether it bears: only
 *  `conflictsToDisclose` tells that. */
function conflictMoved(looking: Looking, { pins }: Looked, entry: EntryOf<"conflicts">, state: State): void {
  const stated = pins.conflicts.filter(({ candidate }) => candidate === entry.candidate);
  for (const { finding } of stated) looking.moveOf("contradiction_undisclosed", "conflict_moved", finding);
  if (stated.length > 0 || entry.stale !== null) return;
  // One with what isn't the team's own word, as a passage, is no duty, and is owed all the same once it can't be settled.
  if (entry.weight !== "duty" && entry.state !== "resolved") return;
  const bears = new Set<string>();
  let isNear = false;
  for (const side of ["a", "b"] as const) {
    const of = entry[side];
    const keys = new Set([sideKey(of), ...("rule" in of ? [ruleKey(of.rule.norm, null)] : [])]);
    const documents = "passage" in of ? [of.passage.document as string] : (entry.readFrom[side] as readonly string[]);
    for (const { finding, side: held, document } of pins.sides) {
      if (namesOf(state, held, documents).some((name) => keys.has(name))) bears.add(finding);
      isNear ||= document !== null && documents.includes(document);
      isNear ||= "rule" in of && isOfNorm(held, of.rule.norm);
    }
    isNear ||= bearsBeneath(pins, of, documents);
  }
  if (bears.size === 0 && !isNear) return;
  const isStated = entry.state !== "resolved" || isIrreconcilable(state, entry);
  if (isStated === null) looking.untold = true;
  else if (!isStated) return;
  else if (bears.size === 0) looking.untold ||= isNear;
  else for (const finding of bears) looking.moveOf("contradiction_undisclosed", "conflict_moved", finding);
}
/** Whether a side may be one that a finding beneath the case's own holds. The case discloses no conflict of that one, but
 *  is refused where it is with something left out, which only judging it again tells. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function bearsBeneath(pins: Pins, side: EntryOf<"conflicts">["a"], documents: readonly string[]): boolean {
  const beneath = pins.findings.filter(({ role }) => role === null);
  if (beneath.length === 0) return false;
  if ("rule" in side) return pins.norms.includes(side.rule.norm);
  const of = "claim" in side ? side.claim : "conclusion" in side ? side.conclusion : null;
  if (of !== null) return beneath.some(({ question }) => question === of.question);
  return documents.some((id) => pins.materials.some(({ material }) => material === id));
}
/** Every name by which a side that a finding holds is told of now, if it is a passage of one of these documents: the
 *  case has the address its leg cites, and a letter's old passage goes by another since. */
function namesOf({ given }: State, held: string, documents: readonly string[]): readonly string[] {
  const [kind, document, address] = JSON.parse(held) as readonly [string, string, string];
  if (kind !== "passage" || !documents.includes(document)) return [held];
  return passagesNow(given.contradictions, { document, address } as never).map((passage) => sideKey({ passage }));
}
/** Whether a conflict that is resolved is held irreconcilable, by its marks on its sides; `null` where a side has more
 *  marks than are told. */
function isIrreconcilable({ given }: State, { candidate, a, b }: EntryOf<"conflicts">): boolean | null {
  const sides = tensionsOn(given.contradictions, given.whole(), [a, b]);
  const isHeld = sides.some(({ marks }) =>
    marks.some((one) => one.candidate === candidate && one.mark === "held_irreconcilable"),
  );
  return isHeld || (sides.every(({ more }) => more) ? null : false);
}
const isOfNorm = (side: string, norm: string): boolean => {
  const [kind, of] = JSON.parse(side) as readonly unknown[];
  return kind === "rule" && of === norm;
};

// ---- the marks, and how things stand now ----

/** What each thing that `evidenceStill` tells is to a case. */
export const LAPSED: Readonly<Record<EvidenceLapsed, readonly [Checked, MovedCause]>> = {
  consent_lacking: ["source_not_consented", "source_lapsed"],
  withdrawal_waits: ["withdrawal_waiting", "source_lapsed"],
  source_changed: ["withheld_source_misstated", "source_lapsed"],
  copy_changed: ["copy_outdated", "copy_lapsed"],
  cover_changed: ["home_details_unchecked", "copy_lapsed"],
  credit_changed: ["person_without_basis", "credit_changed"],
  material_removed: ["material_not_in_use", "material_removed"],
};

/** Whether a thing's mark is the one the case was composed from. Where the case was given none, it is held to the mark
 *  it had when the case was last dealt with; and where none can be told now, that is told at every look. */
// canon:8ghvb1 — Undetermined is a first-class answer
function markStands(looking: Looking, after: Mark | null, key: string, pinned: string | null, now: string | null) {
  looking.marks[key] = now;
  const was = pinned ?? after?.marks[key] ?? null;
  if (was !== null && now !== null) return was === now;
  looking.untold = true;
  return true;
}
const ACKNOWLEDGED_AS = {
  conflict: ["contradiction_undisclosed", "conflict_moved"],
  self_attested: ["self_attested_misstated", "check_fails"],
  own_matter: ["person_without_basis", "check_fails"],
  person_facts: ["person_fact_unsaid", "check_fails"],
  // No case pins this one (`markingAsked`).
  marking: ["marking_unconfirmed", "check_fails"],
} as const satisfies Readonly<Record<string, readonly [Checked, MovedCause]>>;

/** Whether the words of an act that a case quotes were removed for good. */
export const isAcknowledgedGone = (state: State, project: string, act: number): boolean =>
  state.rows(project, sql`SELECT 1 FROM ${ACKNOWLEDGED} WHERE project = ${project} AND act = ${act} AND gone = 1`)
    .length > 0;
/** What owners acknowledged since, in the place of an act the case quotes; and each act it quotes whose words went. */
function acknowledgedMoved(looking: Looking, state: State, { pins, draft }: Looked, after: number): void {
  const { project } = draft;
  for (const act of pins.acknowledged) {
    const one = acknowledgedAct(state, project, act);
    const [row] = state.rows(
      project,
      sql`SELECT a.gone, (SELECT count(*) FROM ${ACKNOWLEDGED} b WHERE b.project = a.project AND b.draft = a.draft AND b.kind = a.kind AND b.thing IN (a.thing, ${keyNow(one?.thing ?? "")}) AND b.finding = a.finding AND b.act > a.act AND b.act > ${after}) AS later FROM ${ACKNOWLEDGED} a WHERE a.project = ${project} AND a.act = ${act}`,
    );
    if (row === undefined || one === null) {
      looking.move("self_attested_misstated", "check_fails");
      continue;
    }
    looking.expunged ||= Number(row.gone) === 1;
    if (Number(row.gone) !== 1 && Number(row.later) === 0) continue;
    const [check, cause] = ACKNOWLEDGED_AS[one.kind];
    if (one.kind === "conflict") looking.moveOf(check, cause, one.finding);
    else looking.moveAt(check, cause, one.thing === "" ? null : one.thing);
  }
}

type Moved = NonNullable<C.SlotMoved>;
type OfSlots = Pick<Heads, "outward_acts" | "determinations">;
/** Reads both slots on from where they stood. One that can't tell from there, or at all, is told of as untold. */
function slotsMoved(
  looking: Looking,
  state: State,
  { pins, draft, document }: Looked,
  from: OfSlots,
  within?: CallContext,
): OfSlots {
  const { project } = draft;
  const asked = {
    draft: draft.draft,
    case: pins.case as Id<"CASE"> | null,
    findings: pins.findings.flatMap(({ question, role }) => (role === null ? [] : [question as QuestionId])),
    rules: pins.rules,
  };
  const words = [
    ...pins.causes.map((determination) => ({ determination: determination as Id<string> })),
    ...pins.carried.map((carried) => ({ carried })),
  ];
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  const acts = (document.determinations ?? []).flatMap(({ determination, act }) =>
    pins.actsBy
      .filter((one) => one.determination === determination)
      .map(({ zone, fitted }) => ({ determination, told: act.named, zone, fitted })),
  );
  const told = (was: string | null, moved: (after: string | null) => C.SlotMoved, onMove: (one: Moved) => void) => {
    const one = slotMoved(() => moved(was));
    if (one === null || was === null) looking.untold = true;
    else {
      if (one.moved) onMove(one);
      looking.expunged ||= one.expunged;
      const { gone = [] } = one;
      looking.isOfSlot ||= one.expunged && gone.length === 0;
      looking.slotGone.push(...gone);
      looking.untold ||= one.again === true && !looking.isOfGone;
    }
    return one?.next ?? was;
  };
  return {
    outward_acts: told(
      from.outward_acts,
      (was) => state.outwardActs?.movedAfter(project, asked, was) ?? null,
      () => looking.move("actions_misstated", "actions_changed"),
    ),
    determinations: told(
      from.determinations,
      (was) => state.determinations?.movedAfter(project, { ...asked, words, acts }, was, within) ?? null,
      ({ rules = [] }) => {
        for (const { what, determination } of rules) looking.moveRule(what, determination);
        if (rules.length === 0) looking.move("determination_misstated", "determination_changed");
      },
    ),
  };
}

/** The feeds that tell of something removed for good. */
const REMOVING = ["stances", "questions", "imports", "documents_gone", "observations", "rows"] as const;
/** Whether something that a copy of a draft states or quotes was removed for good since it was composed; whether any of
 *  that can't be told; and of what a slot tells of, each thing that it names, and whether it named nothing. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function goneOf(state: State, of: Pick<Looked, "draft" | "opens" | "evidencePins" | "pins" | "at">) {
  const document = { materials: [] } as unknown as CaseDocument;
  // A copy says nothing of what was held back, and none falls for what befalls that.
  const looked: Looked = { ...of, pins: { ...of.pins, heldBack: [] }, document, text: null, isNew: false };
  const looking = new Looking(of.pins, document);
  looking.isOfGone = true;
  const { heads } = of.pins;
  slotsMoved(looking, state, looked, heads);
  for (const feed of REMOVING) readFeed(looking, state, looked, feed, heads.feeds[feed]);
  acknowledgedMoved(looking, state, looked, heads.acknowledged);
  looking.expunged ||= looking.ask(() => saidGone(state, of.draft.project, of.pins), false);
  return { isGone: looking.expunged, isUntold: looking.untold, isOfSlot: looking.isOfSlot, slotGone: looking.slotGone };
}
/** The same in one word, `null` where it can't be told. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function goneSince(...asked: Parameters<typeof goneOf>): boolean | null {
  const { isGone, isUntold } = goneOf(...asked);
  return isGone || (isUntold ? null : false);
}

/** The findings beside which a prepared case states such a conflict of an event that it states of another too, where the
 *  two were joined since: composed now it says that once, at a finding's legs (`eventApartKept`) and on the timeline, where
 *  an act or a leg says it already (`rulesApartStated`). */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
function saidTwice({ given }: State, { actsStood, eventsStood, conflicts }: Pins): readonly string[] {
  const now = (event: string): string => eventListed(given.time, given.whole(), event as Id<string>)?.id ?? event;
  const acts = actsStood.filter(({ apart }) => apart);
  const events = eventsStood.filter(({ apart }) => apart);
  return events.flatMap(({ finding, event }, at) => {
    const isOfTimeline = conflicts.some((one) => one.finding === finding && one.candidate === eventKey(event));
    const before = events.slice(0, at);
    const others = isOfTimeline ? [...acts, ...before] : before.filter((one) => one.finding === finding);
    return others.some((one) => one.event !== event && now(one.event) === now(event)) ? [finding] : [];
  });
}

/** That something not open to all the project tells otherwise of a duty, a rule or an act than the case does no feed tells,
 *  since none is to tell of such a thing. A rule, an act or an event of which it is another now than it was: the case states a
 *  conflict that is none, or doesn't state one. Of a duty that is known only of one that is none any more; whether another
 *  came to be, only the session of whoever prepared the case can read. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:g2hjvc — The disclosure reaches one level, and says so
function apartMoved(
  looking: Looking,
  state: State,
  { pins, draft: { project }, document }: Looked,
  after: Mark | null,
): void {
  const today = instantAt(state.given.clock.now(), "second").slice(0, 10);
  const moved = (finding: string) => looking.moveOf("contradiction_undisclosed", "conflict_moved", finding);
  /** What can't be compared with how it stood is dealt with once, by how it stands now. */
  const compared = (key: string, was: string | null, now: string): void => {
    looking.marks[key] = now;
    looking.untold ||= now !== (after?.marks[key] ?? was);
  };
  for (const { question, leg, target, by, apart } of pins.derived) {
    if (target.kind !== "occurrence") continue;
    const { key: finding = null, role = null } = pins.findings.find((one) => one.question === question) ?? {};
    // The case states no conflict of a finding beneath its own, so whatever is told otherwise of its duty is told to nobody.
    if (role === null) continue;
    const stated = document.chain.find((one) => one.key === finding)?.legs[leg];
    const due = stated !== undefined && "occurrence" in stated ? stated.occurrence.due : null;
    const now = looking.ask(() => dutyApart(state, project, { ...target, by, due }, today), null);
    if (now === null) continue;
    const key = endKey(target);
    const isSaid = pins.conflicts.some((one) => one.candidate === key && one.finding === question);
    compared(`apart ${question} ${leg}`, apart, now);
    // Of a conflict that none of the four told as the case was prepared, only judging it again tells.
    const none = apartInNothing(state, project, target);
    if (isSaid && apart !== none && now === none) moved(question);
  }
  const whole = state.given.whole();
  const carried = new Set<string>(pins.materials.map(({ material }) => material));
  for (const { finding, event, apart } of pins.actsStood)
    if (looking.ask(() => isActApart(state, whole, project, event, carried), apart) !== apart) moved(finding);
  for (const { finding, event, apart } of pins.eventsStood)
    if (looking.ask(() => isEventApart(state, whole, project, event, carried), apart) !== apart) moved(finding);
  for (const finding of looking.ask(() => saidTwice(state, pins), [])) moved(finding);
  for (const [place, { finding, on, apart, ...rule }] of pins.rulesStood.entries()) {
    const now = looking.ask(
      () => (on === null ? isRuleEverApart(state, project, rule) : isRuleApart(state, project, rule, on)),
      null,
    );
    if (now === null) continue;
    if (finding === null || on === null || apart === null) compared(`rule ${place}`, null, String(now));
    else if (now !== apart) moved(finding);
  }
  if (!pins.rulesStood.some(({ on }) => on === null)) return;
  // One prepared in the form before names no rule beside a finding but in the conflicts that it states.
  for (const { candidate, finding } of pins.conflicts) {
    const rule = ruleOfKey(candidate);
    if (rule !== null && !looking.ask(() => isRuleEverApart(state, project, rule), true)) moved(finding);
  }
}

/** What of a case has moved, over every feed, mark and state it rests on. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function lookAt(state: State, of: Looked, last: C.MovedMark | null, within?: CallContext): Look {
  const { given } = state;
  const { pins, document, draft } = of;
  const { project } = draft;
  const after = markOf(last);
  const from = after?.heads ?? pins.heads;
  const looking = new Looking(pins, document);

  const feeds = Object.fromEntries(
    (Object.keys(TOLD) as FeedName[]).map((feed) => [feed, readFeed(looking, state, of, feed, from.feeds[feed])]),
  ) as Heads["feeds"];

  const slots = slotsMoved(looking, state, of, from, within);
  const acknowledged = lastAct(state, project, draft.draft);
  acknowledgedMoved(looking, state, of, from.acknowledged);

  // By the act or the mark.
  const stands = new Map(pins.stands.map(([question, version]) => [question as Id<string>, version]));
  const own = ownSightOfRules(state, project);
  for (const { question, version, origins } of pins.findings) {
    // No mark could be made of this one: what it turns on is asked of the whole case, below.
    if (origins === null && pins.grounds !== null) continue;
    const now = looking.ask(
      () => originsMark(given.reading, { question: question as QuestionId, version, stands }, own),
      null,
    );
    if (!markStands(looking, after, `origins ${question}`, origins, now))
      looking.moveOf("independence_misstated", "check_fails", question);
  }
  if (pins.grounds !== null) {
    const { mark, ...of } = pins.grounds;
    const now = looking.ask(() => groundsMark(state, project, of), null);
    // That something they turn on changed may have changed nothing: only judging the case again tells.
    looking.untold ||= now === null || now !== (after?.marks.grounds ?? mark);
    looking.marks.grounds = now;
  }
  for (const { calculation, mark, here } of pins.calculations) {
    const key = `calculation ${calculation}`;
    const now = looking.ask(
      () =>
        here === null
          ? standingMark(given.analysis, calculation as Id<"CALC">)
          : calculationHere(state, project, calculation),
      null,
    );
    // Of one that the project's own sight has no more only judging the case again tells.
    if (!markStands(looking, after, key, here ?? mark, now))
      looking.move("calculation_misstated", "calculation_changed", { calculation: calculation as Id<"CALC"> });
  }
  for (const one of pins.derived) {
    const { question, leg, mark } = one;
    const key = `derived ${question} ${leg}`;
    const now = looking.ask(() => derivedMark(state, project, one), null);
    if (markStands(looking, after, key, mark, now)) continue;
    if (looking.ask(() => derivedMoveTold(state, of, one), false))
      looking.moveOf("finding_moved", "finding_moved", question);
    // That a paper moved it which not all may see is a cause to nobody: the case is judged again, once.
    else looking.untold ||= now !== after?.marks[key];
  }
  apartMoved(looking, state, of, after);
  // An office corrected since, or whose correction was taken back, is another than the case names, though that was undone
  // since; and so may whether a standard binds the body measured be (`isTurned`).
  const isCorrected = looking.ask(() => lastOfficeAct(given.organisations) !== pins.officeAct, true);
  const readings = (office: string): readonly string[] =>
    looking.ask(() => {
      const all = officeReadings(given.organisations, office as EntityId);
      return all.slice(all.findLastIndex(({ act }) => act <= pins.officeAct)).map((one) => one.office);
    }, []);
  if (
    isCorrected &&
    pins.measured.some((one) => looking.ask(() => isTurned(state, one, pins.officeAct, readings), false))
  )
    looking.move("finding_moved", "finding_moved");
  for (const { named, read } of isCorrected ? pins.offices : []) {
    if (readings(named).length < 2) continue;
    const on = pins.findings.filter(({ offices }) => offices.includes(read));
    if (on.length === 0) looking.move("finding_moved", "finding_moved");
    for (const { question } of on) looking.moveOf("finding_moved", "finding_moved", question);
  }
  // What a body measured is part of, and the days by which that and the standard hold.
  for (const one of pins.measured) {
    const now = looking.ask(() => measuredMark(state, project, one), null);
    if (!markStands(looking, after, `measured ${one.norm} ${one.body}`, one.mark, now))
      looking.move("standard_misstated", "standard_changed");
  }
  const texts = looking.ask(() => textsMark(state, pins), null);
  if (!markStands(looking, after, "texts", pins.texts, texts)) looking.move("standard_misstated", "standard_changed");
  const ties = looking.ask(() => tiesMark(given.organisations, project), null);
  if (ties !== null && ties !== pins.ties) looking.move("tie_undisclosed", "check_fails");

  // As things stand now. What stands against its claims, and is suggested against them, no feed tells.
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  const against = looking.ask(() => againstMarks(state, project, pins.findings), null);
  const isSaidHeld = looking.ask(() => saidHeld(state, project, pins), true);
  looking.expunged ||= !isSaidHeld;
  const isAgainstMoved =
    against !== null && pins.against !== null && canonicalJson(asJson(against)) !== canonicalJson(asJson(pins.against));
  const isOut = (id: string): boolean => isLimited(state, id) || isUnlawful(state, id);
  if (isAgainstMoved || !isSaidHeld || looking.ask(() => pins.out.some(isOut), false))
    looking.move("left_out_misstated", "left_out_changed");
  for (const one of looking.ask(() => pins.judgedAlone.filter((id) => isLimited(state, id)), []))
    judgedMoved(looking, state, of, one, true);
  // One deleted for cause from another published case holds an outcome back, and no feed tells of that either.
  for (const one of looking.ask(() => pins.judgedAlone.filter((id) => isUnlawful(state, id)), []))
    judgedMoved(looking, state, of, one, true);
  // That a member limited one held back, or opened it since, no feed tells.
  const limitedIn = (is: (one: Pins["heldBack"][number]) => boolean) => JSON.stringify(pins.heldBack.map(is));
  const limited = looking.ask(() => limitedIn((one) => isLimited(state, one.document)), null);
  looking.untold ||= limited !== (after?.marks.limited ?? limitedIn((one) => one.limited));
  looking.marks.limited = limited;
  // A paper of a rule that it names as left out may be found to hold a text that is sold: only judging the case again
  // tells whether the rule may still be named.
  const named = looking.ask(() => textsOfNamed(state, pins), null);
  looking.untold ||= pins.named.length > 0 && (named === null || named !== (after?.marks.named ?? pins.namedTexts));
  looking.marks.named = named;
  for (const outdated of looking.ask(() => filesOutdated(document), []))
    looking.moveRule("list", document.determinations[outdated.determination ?? -1]?.determination ?? null, outdated);
  const stakes = looking.ask(() => stakesMark(state, project), null);
  if (stakes === null) looking.untold = true;
  else if (stakes !== pins.stakes) looking.move("stake_misstated", "stake_changed");
  for (const { finding } of looking.ask(() => counselIn(state, project, pins), []))
    looking.move("counsel_matter", "counsel_matter", { finding: finding ?? null });
  const by = pins.by as Parameters<typeof maySeeAll>[1];
  const isOwner = looking.ask(() => given.owners(project)?.owners.includes(by) === true, true);
  if (!isOwner || !looking.ask(() => maySeeAll(state, by, pins), true))
    looking.move("chain_incomplete", "preparer_changed");
  const held = looking.ask(() => draftHeld(given.caseDrafts, project, draft.draft), null);
  if (held === null) looking.untold = true;
  else {
    const people = [
      ...(held.parts.people.words ?? []).map((one) => ({ key: one.key as string, stood: personStood(one) })),
      ...(held.parts.person_facts.words ?? []).map(factStood),
    ];
    for (const found of peopleMoved(pins.people, people, document))
      looking.move("person_without_basis", "check_fails", found);
    // One that a member takes off the list of offices is held to be somebody's own again.
    const offices = held.parts.offices.words ?? [];
    const contacts = [
      ...looking.ask(() => contactsTold(given.jurisdiction().view, document, offices), []),
      ...looking.ask(() => contactsObserved(state, given.whole(), observedOf(document), offices), []),
    ];
    for (const found of contacts) {
      // One that is gone is told of by the feed of observations.
      if (found.isUnmade === true) looking.untold ||= !looking.expunged;
      else looking.move("home_detail_told", "check_fails", found);
    }
  }
  // The names the record holds of a person may be kept since, and so may that this is a member's own matter.
  const telling = new Telling(state, held?.parts.people.words ?? null);
  const judging = { state, ctx: given.whole(), project, document, telling };
  for (const found of looking.ask(() => OF_THE_TEXT.person_without_basis(judging), [])) {
    // An observation that is gone is told of by its feed, as above.
    if (found.isUnmade === true) looking.untold ||= !looking.expunged;
    else looking.move("person_without_basis", "check_fails", found);
  }
  const isSaid = pins.acknowledged.some((act) => acknowledgedAct(state, project, act)?.kind === "own_matter");
  if (!isSaid && looking.ask(() => given.ownMatter(project), false))
    looking.move("person_without_basis", "check_fails");
  if (looking.ask(() => saidGone(state, project, pins), false)) {
    looking.expunged = true;
    looking.move("material_not_in_use", "material_removed");
  }
  const foreseen = looking.ask(
    () => foresee({ state, document, reached: pins.materials, statedAs: () => null, signer: by }, of.text, of.isNew),
    null,
  );
  // What it states of its rules or in its members' words may be refused by a later release alone, which no feed tells.
  if (foreseen?.unread != null || (foreseen?.stated ?? []).length > 0) looking.move(null, "check_fails");
  for (const refused of foreseen?.refused ?? []) {
    const cause = refused.why === undefined ? null : FORESEEN_VOIDS[refused.why];
    if (cause === null) {
      looking.untold = true;
      looking.refused.push(refused);
    } else looking.move("not_publishable", cause, refused);
  }
  // Last, what may be told of a source; whoever asks in a member's session asks it once more in that.
  const still = looking.ask(() => evidenceStill(given.evidencing, null, draft, of.evidencePins), null);
  looking.untold ||= still?.untold === true;
  for (const { why, material } of still?.lapsed ?? []) {
    looking.moveAt(...LAPSED[why], material);
    looking.expunged ||= looking.isEvidenceExpunged && (why === "credit_changed" || why === "source_changed");
  }

  const mark: Mark = {
    form: 1,
    heads: { feeds, ...slots, acknowledged },
    marks: looking.marks,
  };
  return {
    movements: looking.movements,
    findings: [...looking.findings] as unknown as QuestionId[],
    rules: [...looking.rules.values()],
    untold: looking.untold,
    expunged: looking.expunged,
    mark: asJson(mark) as C.MovedMark,
    refused: looking.refused,
    foreseen: foreseen?.foreseen === true,
  };
}
/** Reads a feed on from a position; one that throws is told as untold, and is read from there again. */
function readFeed<F extends FeedName>(looking: Looking, state: State, of: Looked, feed: F, from: Kept): Kept {
  const told = TOLD[feed] as (looking: Looking, of: Looked, entry: EntryOf<F>, state: State) => void;
  return looking.ask(
    () => readOn(state, feed, of.draft.project, from, (entry) => told(looking, of, entry, state)),
    from,
  );
}

/** A prepared case as it is looked at, or `null` where it was prepared for a form or by checks that this program writes
 *  no more. */
export function lookedOf({ draft, text, opens, pins: kept, evidencePins, at }: C.CaseKept): Looked | null {
  const [pins, read] = [pinsOf(kept), readCaseDocument(text)];
  if (pins === null || !read.ok || pins.format !== CASE_FORMAT || pins.checks !== CHECKS_VERSION) return null;
  return { draft, opens, evidencePins, pins, text, document: read.value, isNew: false, at };
}
export const movedOf = ({ movements, findings, rules, untold, expunged, mark }: Look): C.CaseMoved => ({
  causes: [...new Set(movements.map(({ cause }) => cause))],
  findings,
  ...(rules.length > 0 && { rules }),
  untold,
  expunged,
  mark,
});
/** What is told of a case that this program can't judge: nothing it covers could be asked, and it is void for good. */
export const UNREADABLE = (after: C.MovedMark | null): C.CaseMoved => ({
  causes: ["check_fails"],
  findings: [],
  untold: false,
  expunged: false,
  mark: after ?? (asJson({ form: 0 }) as C.MovedMark),
});

export const whatMoved: typeof C.whatMoved = (checking, of, after) => {
  const state = State.of(checking);
  const looked = lookedOf(of);
  return looked === null ? UNREADABLE(after) : movedOf(lookAt(state, looked, after));
};
