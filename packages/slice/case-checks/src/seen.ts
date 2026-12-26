// Who may see what a case rests on: those who held it open to them as the case was composed, asked again of whoever
// prepared it without a call of theirs, and of any other call. A thing nobody may be told of is unseen, and no more.

import { useOf } from "@civicsmith/intake-file-safety";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { observationsNamed } from "@civicsmith/slice-content";
import { questionOf } from "@civicsmith/slice-inquiry";
import { calculationForCase } from "@civicsmith/substrate-analysis";
import { normOf } from "@civicsmith/substrate-norms";
import { limitedTo, seenOrGone } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type Opens, type Pins, pinsOf } from "./pins.ts";
import { State } from "./state.ts";

export const isObservation = (id: string): boolean => id.startsWith("OBS");
/** Which projects open a document or an observation now, in the sight of a call that sees it. */
export function opensOf(state: State, ctx: CallContext, id: Id<string>): Opens {
  if (!isObservation(id)) return limitedTo(state.given.time, id);
  const [one] = observationsNamed(state.given.contents, ctx, [id]);
  if (one == null) return [[]];
  return one.keptTo === null ? [] : [[one.keptTo]];
}

/** Whether a member may see all that a case states, no call of theirs being asked: a document by having joined a
 *  project that opens it, now and as it was composed; a standard not public by having joined one that keeps it; and a
 *  question, a member's account, or a calculation by the project it was made in, also while that isn't hidden. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export function maySeeAll({ given }: State, member: Actor, pins: Pins): boolean {
  const isJoined = (project: string) => given.joined(project as Id<string>, member);
  const isOpen = (project: string) => isJoined(project) || given.hidden(project as Id<string>)?.hidden === false;
  const everyList = (opens: Opens, is: (project: string) => boolean) => opens.every((projects) => projects.some(is));
  return (
    pins.findings.every(({ opens }) => everyList(opens, isOpen)) &&
    pins.materials.every(({ material, opens }) =>
      isObservation(material)
        ? everyList(opens, isOpen)
        : everyList(opens, isJoined) && everyList(limitedTo(given.time, material as Id<string>), isJoined),
    ) &&
    pins.norms.every((id) => {
      const norm = normOf(given.norms, given.whole(), id as Parameters<typeof normOf>[2]);
      return norm.ok && (norm.value.notPublic === null || norm.value.notPublic.releaseBy.some(isJoined));
    }) &&
    pins.calculations.every(({ calculation }) => {
      const read = calculationForCase(given.analysis, given.whole(), calculation);
      if (!read.ok) return read.code !== "calculation_unknown";
      const { focus } = read.value.calculation;
      return focus === null || isOpen(focus);
    })
  );
}

/** Whether a call may see a document or an observation that is held. */
export function seesMaterial({ given }: State, ctx: CallContext, id: Id<string>): boolean {
  if (isObservation(id)) return observationsNamed(given.contents, ctx, [id])[0] != null;
  const use = useOf(given.safety, ctx, id, null);
  return use.ok || use.code !== "document_unknown";
}
/** Which findings of a prepared case a call may see, and whether anything the case rests on is out of its sight. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function seenOfCase(checking: C.Checking, ctx: CallContext, kept: C.CasePins): ReturnType<typeof C.seenOfCase> {
  const state = State.of(checking);
  const { given } = state;
  const pins = pinsOf(kept);
  if (pins === null) return { findings: [], unseen: true };
  const seen = new Set(
    pins.findings.flatMap(({ question }) => (questionOf(given.inquiries, ctx, question).ok ? [question] : [])),
  );
  const isSeen = ({ material, opens }: Pins["materials"][number]): boolean =>
    isObservation(material)
      ? seesMaterial(state, ctx, material as Id<string>)
      : seenOrGone(given.time, ctx, material as Id<string>, opens as Parameters<typeof seenOrGone>[3]);
  const unseen =
    seen.size < pins.findings.length ||
    !pins.materials.every(isSeen) ||
    !pins.norms.every((norm) => normOf(given.norms, ctx, norm as Parameters<typeof normOf>[2]).ok) ||
    !pins.calculations.every(({ calculation }) => {
      const read = calculationForCase(given.analysis, ctx, calculation);
      return read.ok || read.code !== "calculation_unknown";
    });
  const findings = pins.findings.flatMap(({ question, role }) =>
    role !== null && seen.has(question) ? [question as C.CaseMoved["findings"][number]] : [],
  );
  return { findings, unseen };
}

/** Whether a prepared case states one of these documents, or has one behind what it states; `null` for one that this
 *  program can't read. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function caseStates(
  checking: C.Checking,
  kept: C.CasePins,
  documents: readonly Id<string>[],
): ReturnType<typeof C.caseStates> {
  State.of(checking);
  const pins = pinsOf(kept);
  if (pins === null) return null;
  const reached = new Set(pins.materials.flatMap(({ material, behind }) => [material, ...behind]));
  return documents.some((document) => reached.has(document));
}
