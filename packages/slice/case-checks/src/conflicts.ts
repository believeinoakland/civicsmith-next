// The conflicts in the record that bear on what the case finds, as it discloses each; and the sides its findings hold,
// by which a change told later is known to bear on it. How a conflict stands is `slice/contradiction`'s to say.

import type { Id } from "@civicsmith/kernel-grammar";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { ConflictStated } from "@civicsmith/slice-case-check-forms";
import type { CarriedSide, Cite } from "@civicsmith/slice-case-document";
import type { WordsAbsent } from "@civicsmith/slice-content";
import { contentNamed } from "@civicsmith/slice-content";
import {
  conflictsToDisclose,
  passagesNow,
  type Side,
  type SideShown,
  type ToDisclose,
} from "@civicsmith/slice-contradiction";
import type { FindingResolved } from "@civicsmith/slice-question-reading";
import type { CopyContradiction } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";
import type { ChainMade } from "./chain.ts";
import type { EndApart, LawApart } from "./ended.ts";
import { keyBefore } from "./event-keys.ts";
import { type Making, thingKey } from "./making.ts";
import type { FindingPin } from "./pins.ts";
import { asCarried } from "./quoted.ts";
import { COVERED_SIDE, LISTED_SIDE, WORDLESS } from "./said.ts";
import { type AcknowledgedAct, standingOf } from "./standing.ts";
import type { How } from "./state.ts";

type AnySide = SideShown["side"] | Side;
/** A side by what it is, one spelling for each. A project's conclusion is told by its question and version. */
export function sideKey(side: AnySide): string {
  if ("claim" in side) return JSON.stringify(["claim", side.claim.question, side.claim.version]);
  if ("conclusion" in side) {
    const { question, project, version } = side.conclusion;
    return JSON.stringify(["conclusion", question, project, version]);
  }
  if ("passage" in side) return JSON.stringify(["passage", side.passage.document, side.passage.address]);
  if ("rule" in side) return ruleKey(side.rule.norm, side.rule.portion);
  return JSON.stringify(["amount", side.amount]);
}
/** The side a leg on a standard holds: with no portion, any of that standard's. */
export const ruleKey = (norm: unknown, portion: unknown): string => JSON.stringify(["rule", norm, portion]);

const resolved = (making: Making, question: unknown): FindingResolved | null => {
  for (const chain of making.reach.chains.values()) {
    const one = chain.findings.get(String(question));
    if (one !== undefined) return one;
  }
  return null;
};
/** Every side that a finding of the case holds: its claim, the project's conclusion on it, and what each of its legs
 *  names; of a leg on another question that one's claim and conclusion, and no deeper. */
export function sidesHeld(making: Making, chain: ChainMade): void {
  for (const { question: finding, version, role } of chain.pins) {
    if (role === null) continue;
    const hold = (side: string, document: string | null = null) => making.rests.sides.push({ finding, side, document });
    const holdClaim = (question: string, at: string) => {
      hold(JSON.stringify(["claim", question, at]));
      hold(JSON.stringify(["conclusion", question, making.project, at]));
    };
    holdClaim(finding, version);
    for (const { target } of resolved(making, finding)?.legs ?? []) {
      if (target.kind === "content")
        hold(JSON.stringify(["passage", target.document, target.address]), target.document);
      if (target.kind === "standard") hold(ruleKey(target.norm, target.portion));
      const beneath = target.kind === "inquiry" ? resolved(making, target.inquiry) : null;
      if (beneath?.version != null) holdClaim(beneath.question, beneath.version);
    }
  }
}

/** Every conflict that a finding of the case must disclose, once for each finding it bears on, since an owner
 *  acknowledges it for each; `null` where one could not be read. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:kz6rn4 — The disclosure is stated and attributed
export async function contradictionsStated(
  making: Making,
  chain: ChainMade,
): Promise<readonly CopyContradiction[] | null> {
  sidesHeld(making, chain);
  const { contradictions } = making.state.given;
  const chosen = chain.pins.filter(({ role }) => role !== null);
  // Of a finding that has no version here nothing can be asked.
  let isWhole = chosen.length === making.reach.findings.filter(({ entry }) => entry !== null).length;
  const stated: CopyContradiction[] = [];
  for (const pin of chosen) {
    const removed: RemovedNote[] = [];
    const finding = { project: making.project, question: pin.question as Id<string>, version: pin.version };
    for (let after: string | null = null; ; ) {
      const page = await conflictsToDisclose(contradictions, making.ctx, finding, after);
      if (!page.ok) return null;
      if (!page.value.whole) isWhole = false;
      removed.push(...(page.value.removed ?? []));
      for (const one of page.value.items) {
        const made = conflictStated(making, pin, one);
        if (made === null) isWhole = false;
        else {
          const place = JSON.stringify(["contradiction", one.candidate]);
          if (!making.places.has(place)) making.places.set(place, { to: "contradiction", item: stated.length });
          stated.push(made);
        }
      }
      if (page.value.next === null) break;
      after = page.value.next;
    }
    making.restsOnLeft({ conflictsOn: pin.question as C.CaseMoved["findings"][number] }, removed);
    for (const one of making.endsApart)
      if (one.question === pin.question) stated.push(endApartStated(making, pin, one));
  }
  return isWhole ? stated : null;
}

/** That something not open to all the project tells otherwise whether, or when, the law behind a duty that a finding cites
 *  had ended: as a conflict with a record not shown, by the duty as its leg states it. How it stands, which an owner
 *  acknowledges, is the same whatever that something says and whoever asks. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function endApartStated(making: Making, pin: FindingPin, one: EndApart): CopyContradiction {
  const { leg, duty } = one;
  const howOf = (named: string) =>
    making.state.how(making.project, "conflict", [pin.question, pin.version, leg, named]);
  return lawApartStated(making, pin, one, { at: { to: "leg", finding: pin.key, leg }, says: duty }, howOf);
}
/** The same of anything that the case says of a law: by the side that says it, and nothing of what tells otherwise. `howOf`
 *  tells how it stands by its name, which is a part of that. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export function lawApartStated(
  making: Making,
  pin: FindingPin,
  { key, unseen, end }: LawApart,
  side: CarriedSide,
  howOf: (key: string) => How,
): CopyContradiction {
  const stated = "record_not_shown";
  const finding = pin.question as C.CaseMoved["findings"][number];
  const [how, before] = [howOf(key), keyBefore(key)];
  const act = acknowledgedBy(
    making,
    key,
    pin.question,
    how,
    before === null ? null : { key: before, how: howOf(before) },
  );
  if (act === null)
    making.want({ want: "conflict_acknowledged", finding, conflict: key, end, stated, unseen, shown: how.shown });
  making.rests.conflicts.push({
    ...{ candidate: key, finding: pin.question, act: act?.act ?? null },
    ...{ stated, unseen, readInPart: false },
  });
  return {
    findings: [pin.key],
    acknowledged: act === null ? null : { by: making.creditOf(act.by), at: making.moment(act.at) },
    publisherSays: null,
    standing: "not_shown",
    sides: [side],
  };
}
/** The act by which an owner acknowledged a conflict for a finding, as it stands (`how`); `null` for none. Where none was
 *  kept by its name, one kept by the name that it had `before` counts, as it stood by that. */
function acknowledgedBy(
  making: Making,
  conflict: string,
  finding: string,
  how: How,
  before: { readonly key: string; readonly how: How } | null = null,
): AcknowledgedAct | null {
  const of = { kind: "conflict", thing: conflict, finding } as const;
  const standingAs = (thing: string, its: How) =>
    standingOf(making.state, making.project, making.asked.draft.draft, { ...of, thing }, its);
  const now = standingAs(conflict, how);
  const standing = now.is === "none" && before !== null ? standingAs(before.key, before.how) : now;
  making.acknowledgeable.set(thingKey(of), { ...how, asked: true });
  if (standing.is !== "stands") return null;
  making.rests.acknowledged.push(standing.of.act);
  return standing.of;
}

function conflictStated(making: Making, pin: FindingPin, one: ToDisclose): CopyContradiction | null {
  const { candidate, held } = one;
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  const other = one.standing === "unseen" || one.otherLimited ? null : one.other;
  const stated: ConflictStated = one.standing === "unseen" || one.otherLimited ? "record_not_shown" : one.standing;
  const finding = pin.question as C.CaseMoved["findings"][number];
  // One that a member only explained, with nothing that shows it, is a duty still.
  // canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
  if (one.standing !== "unseen") making.standing.push({ finding: pin.question, other: one.other });

  const how = making.state.how(making.project, "conflict", [pin.question, pin.version, one]);
  const act = acknowledgedBy(making, candidate, pin.question, how);
  if (act === null) {
    const unseen = one.standing === "unseen";
    making.want({ want: "conflict_acknowledged", finding, conflict: candidate, stated, unseen, shown: how.shown });
  }
  making.rests.conflicts.push({
    candidate,
    finding: pin.question,
    act: act?.act ?? null,
    stated,
    unseen: one.standing === "unseen",
    readInPart: held.side.readInPart || (one.standing !== "unseen" && one.other.readInPart),
  });

  const at: Cite | null =
    held.leg === null
      ? { to: "finding", finding: pin.key }
      : (making.places.get(JSON.stringify(["leg", pin.question, held.leg])) ?? null);
  const carried = wordsCarried(making, held.side);
  const covered = carried === null ? unquoted(making, held.side) : null;
  const its = covered === null ? carried : ({ says: covered, noWords: true } as const);
  if (at === null || its === null) return null;
  const own: CarriedSide = { at, ...its, ...enteredOnly(held.side, its.says) };
  const alike = {
    findings: [pin.key],
    acknowledged: act === null ? null : { by: making.creditOf(act.by), at: making.moment(act.at) },
    publisherSays: publisherSays(making, candidate),
  };
  if (other === null || stated === "record_not_shown") return { ...alike, standing: "not_shown", sides: [own] };
  return { ...alike, standing: stated, sides: [own, otherStated(making, other)] };
}
/** The publisher's own words on a conflict, as the draft has them. */
const publisherSays = (making: Making, candidate: string): string | null =>
  making.asked.draft.parts.disclosures.words?.find(({ of }) => "contradiction" in of && of.contradiction === candidate)
    ?.says ?? null;

/** Why nothing is quoted of the document a side stands in, in the case's voice; `null` where that isn't known. */
function unquoted(making: Making, side: SideShown): string | null {
  if (!isCovered(making, side)) return null;
  const isList = side.document !== null && making.stated(side.document.id)?.travels.as === "private_list";
  return isList ? LISTED_SIDE : COVERED_SIDE;
}
/** Whether something is covered in the document a side stands in, or nothing of it may be told. */
function isCovered(making: Making, { document }: Pick<SideShown, "document">): boolean {
  const travels = document === null ? undefined : making.stated(document.id)?.travels;
  return (
    travels?.as === "private_list" ||
    travels?.as === "covered_copy" ||
    (travels !== undefined && "is" in travels && travels.is === "covered")
  );
}
type SideSaid = Pick<CarriedSide, "says" | "noWords">;
/** What a side says, in its own words as they travel; or, of one that has none, why, in the case's voice. `null` where
 *  the case may not quote them. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
function wordsCarried(making: Making, { side, words, wordsAbsent, document }: SideShown): SideSaid | null {
  if (words === null) return { says: WORDLESS[(wordsAbsent ?? "not_kept") as WordsAbsent], noWords: true };
  if (document === null) return { says: words };
  const one = making.stated(document.id);
  if (one === null) return null;
  // In what is covered no amount and no rule is looked for, so none of it is quoted.
  if (!("passage" in side)) return isCovered(making, { document }) ? null : { says: words };
  const [piece] = contentNamed(making.state.given.contents, making.ctx, [side.passage as never]);
  if (piece == null) return null;
  making.quote({ document: document.id, address: piece.address });
  const passage = {
    capture: one.stated,
    extent: piece.place,
    chain: piece.chain,
    quoted: words,
    address: piece.address,
  };
  const quoted = asCarried(making, one, passage)?.quoted;
  return quoted === undefined ? null : { says: quoted };
}

/** The other side, which every member may see: where the case has it and what it says, or that it is not carried. */
function otherStated(making: Making, shown: SideShown): CarriedSide | { readonly notCarried: true } {
  const at = placeOf(making, shown);
  const its = at === null ? null : wordsCarried(making, shown);
  return at === null || its === null ? { notCarried: true } : { at, ...its, ...enteredOnly(shown, its.says) };
}
/** That a side's words are an amount that its passage was found not to have, or that rests on a figure whose passage was, where
 *  the case gives them. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
const enteredOnly = (
  { words, notInText, beneathNotInText }: SideShown,
  says: string,
): Pick<CarriedSide, "notInText"> | Pick<CarriedSide, "beneathNotInText"> => {
  if (says !== words) return {};
  return notInText === true ? { notInText } : beneathNotInText === true ? { beneathNotInText } : {};
};
/** The document of a case that travels with its words, so that any passage of it may be quoted. */
const WITH_WORDS: ReadonlySet<string> = new Set(["whole", "covered_copy"]);
function placeOf(making: Making, { side, document }: SideShown): Cite | null {
  if ("claim" in side || "conclusion" in side) {
    const { question, version } = "claim" in side ? side.claim : side.conclusion;
    if ("conclusion" in side && side.conclusion.project !== making.project) return null;
    if (resolved(making, question)?.version !== version) return null;
    return making.places.get(JSON.stringify(["finding", question])) ?? null;
  }
  const key = sideKey(side);
  for (const chain of making.reach.chains.values())
    for (const { question, legs } of chain.findings.values()) {
      const leg = legs.find(
        ({ target }) =>
          (target.kind === "content" &&
            passagesNow(making.state.given.contradictions, target as never).some(
              (passage) => sideKey({ passage }) === key,
            )) ||
          (target.kind === "standard" && ruleKey(target.norm, target.portion) === key),
      );
      const place = leg === undefined ? undefined : making.places.get(JSON.stringify(["leg", question, leg.leg]));
      if (place !== undefined) return place;
    }
  const travels = document === null ? undefined : making.travelling.get(document.id);
  const one = document === null ? null : making.stated(document.id);
  return one !== null && travels !== undefined && WITH_WORDS.has(travels.as)
    ? { to: "material", material: one.stated }
    : null;
}
