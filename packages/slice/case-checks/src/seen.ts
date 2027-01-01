// Who may see what a case rests on: those who held it open to them as the case was composed, asked again of whoever
// prepared it without a call of theirs, and of any other call. A thing nobody may be told of is unseen, and no more.

import { useOf } from "@civicsmith/intake-file-safety";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type { DraftCite } from "@civicsmith/slice-case-drafts";
import { observationsNamed } from "@civicsmith/slice-content";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { type BasisHeld, basesHeld } from "@civicsmith/slice-question-reading";
import { normOf } from "@civicsmith/substrate-norms";
import { eventIdsSeen, eventListed, knownBy, limitedTo, seenOrGone } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { calculationIn } from "./once.ts";
import { type Opens, type Pins, pinsOf } from "./pins.ts";
import { State } from "./state.ts";
import { orElse } from "./values.ts";

export const isObservation = (id: string): boolean => id.startsWith("OBS");
/** Which projects open a document or an observation now, in the sight of a call that sees it. */
export function opensOf(state: State, ctx: CallContext, id: Id<string>): Opens {
  if (!isObservation(id)) return limitedTo(state.given.time, id);
  const [one] = observationsNamed(state.given.contents, ctx, [id]);
  if (one == null) return [[]];
  return one.keptTo === null ? [] : [[one.keptTo]];
}

/** The sight of a project itself, which is no caller's: what is limited to nobody, or to this project, and nothing that
 *  whoever asks sees besides, as an administrator or by a place of theirs in another project. As nobody's call it serves
 *  `left-out.ts` alone, for what `slice/citing` tells of a project: to the scheduler's call, that a project is hidden keeps
 *  nothing back there. Of norms, duties and whom they bind the sight below is asked. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const ownSight = ({ given }: State, project: Id<string>): CallContext =>
  ({
    ...given.whole(),
    class: "interface",
    sight: { projects: [project], skeleton: [], administers: false },
  }) as unknown as CallContext;

/** The same sight as norms, whom they bind and the duties under them are asked with. It stays the scheduler's call, since of a text kept inside the
 *  team only that call and a member's own are told of the portions, the overrides and what says that it was known to be in
 *  force: by the sight above a rule of such a text would read as though a paper were hidden. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const ownSightOfRules = ({ given }: State, project: Id<string>): CallContext =>
  ({
    ...given.whole(),
    sight: { projects: [project], skeleton: [], administers: false },
  }) as unknown as CallContext;

/** Whether a member limited a document to named projects, whoever asks. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const isLimited = ({ given }: State, document: string): boolean =>
  limitedTo(given.time, document as Id<string>).length > 0;

/** Whether a member may see all that a case states, no call of theirs being asked: a document by having joined a
 *  project that opens it, now and as it was composed; a standard not public by having joined one that keeps it; and a
 *  question, a member's account, or a calculation by the project it was made in, also while that isn't hidden. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export function maySeeAll(state: State, member: Actor, pins: Pins): boolean {
  const { given } = state;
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
      const read = calculationIn(state, { wholeWithin: null }, calculation);
      if (!read.ok) return read.code !== "calculation_unknown";
      const { focus } = read.value.calculation;
      return focus === null || isOpen(focus);
    })
  );
}

/** The same of a prepared case as it is kept, `null` where that can't be told: so it is of one that states an act, a
 *  determination or an outcome and holds nothing else out of their sight, since who may be told of those is judged by
 *  a member's own call alone (`slotSees`). */
// canon:8ghvb1 — Undetermined is a first-class answer
export function maySeeCase(checking: C.Checking, member: Actor, kept: C.CasePins): ReturnType<typeof C.maySeeCase> {
  const state = State.of(checking);
  const pins = pinsOf(kept);
  if (pins === null) return null;
  const isSeen = orElse<boolean | null>(() => maySeeAll(state, member, pins), null);
  return isSeen === true && givenBySlots(pins).length > 0 ? null : isSeen;
}

/** Whether a call may see a document or an observation that is held. */
export function seesMaterial({ given }: State, ctx: CallContext, id: Id<string>): boolean {
  if (isObservation(id)) return observationsNamed(given.contents, ctx, [id])[0] != null;
  const use = useOf(given.safety, ctx, id, null);
  return use.ok || use.code !== "document_unknown";
}
/** Whether a sight that sees an event by this id, which something kept of it, knew it by that before any joining, and not as
 *  another that it had lost by then. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const knowsEvent = ({ given }: State, sight: CallContext, event: string): boolean =>
  knownBy(given.time, sight, event as Id<string>, null).length > 0;
/** Whether nothing was left to a sight of the event that it knew by this id, every paper of it removed or withdrawn, as that
 *  was joined to another that it sees: what was kept by the id tells it nothing of the other then, or it would learn that
 *  somebody sees more. Not so of one that it lost later, nor of one that it never knew, which whoever sees both may say it
 *  of. Where the id is the other's now, time answers both alike, so the papers are asked, of which a purged one tells no more
 *  whom it was limited to. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function eventLost({ given: { time, whole } }: State, sight: CallContext, event: string): boolean {
  const id = event as Id<string>;
  const now = eventListed(time, whole(), id)?.id ?? id;
  if (eventListed(time, sight, now) === null || knownBy(time, sight, id, null, now).length > 0) return false;
  // An id that isn't the other's names nothing to the sight then, and one that it never knew names the other.
  if (now !== id) return eventListed(time, sight, id) === null;
  const joined = eventIdsSeen(time, sight, now).find((one) => one.id === id)?.since ?? null;
  const mayHaveSeen = (one: Id<string>): boolean => seenOrGone(time, sight, one, limitedTo(time, one));
  return joined !== null && knownBy(time, whole(), id, joined).some((papers) => papers.every(mayHaveSeen));
}
/** Every account of a question that is held: its live basis, and each accepted version. */
export function basesOf({ given }: State, ctx: CallContext, question: string): readonly BasisHeld[] | null {
  const all: BasisHeld[] = [];
  for (let after: string | null = null; ; ) {
    const page = basesHeld(given.reading, ctx, question as Id<string>, after, 200);
    if (!page.ok) return null;
    all.push(...page.value.items);
    if (page.value.next === null) return all;
    after = page.value.next;
  }
}
/** The digest of a version as it is held; `null` for one that isn't, or that can't be read. */
export const versionHeld = (state: State, ctx: CallContext, question: string, version: string): Sha256Hex | null =>
  basesOf(state, ctx, question)?.find((one) => one.version === version)?.digest ?? null;

/** Each finding whose claim a case states, at the version pinned; `null` of a case that this program can't read. */
export const claimsOf: typeof C.claimsOf = (kept) =>
  pinsOf(kept)?.findings.map(({ question, version }) => ({ question: question as QuestionId, version })) ?? null;

/** What the packages that fill the slots say of one act, determination or outcome; no where the slot is empty. `had`, what
 *  a prepared case has of its rules, or `null` for a cite, of which all that it rests on is asked. */
export const slotSees = (
  state: State,
  ctx: CallContext,
  project: Id<string>,
  cite: DraftCite,
  had: C.RulesHad | null = null,
): boolean => {
  if (cite.to === "action") return state.outwardActs?.sees(ctx, project, [cite.action])[0] === true;
  const { determinations } = state;
  if (cite.to === "determination") return determinations?.sees(ctx, project, [cite], had)[0] === true;
  return cite.to === "outcome" && determinations?.sees(ctx, project, [cite], had)[0] === true;
};
/** What a case states that the slots gave, as a draft would cite each, a determination among it of which it only names a
 *  rule as left out. */
export const givenBySlots = ({ acts, determinations, named, carried }: Pins): readonly DraftCite[] =>
  [
    ...acts.map((action) => ({ to: "action", action })),
    ...[...new Set([...determinations, ...named.map((one) => one.determination)])].map((determination) => ({
      to: "determination",
      determination,
    })),
    ...carried.map((one) => ({ to: "outcome", carried: one })),
  ] as unknown as readonly DraftCite[];
/** Which findings of a prepared case a call may see, and whether anything the case rests on is out of its sight. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function seenOfCase(checking: C.Checking, ctx: CallContext, kept: C.CasePins): ReturnType<typeof C.seenOfCase> {
  const state = State.of(checking);
  const { given } = state;
  const pins = pinsOf(kept);
  if (pins === null) return { findings: [], beneath: [], unseen: true };
  const seen = new Set(
    pins.findings.flatMap(({ question }) => (questionOf(given.inquiries, ctx, question).ok ? [question] : [])),
  );
  const isSeen = ({ material, opens }: Pins["materials"][number]): boolean =>
    isObservation(material)
      ? seesMaterial(state, ctx, material as Id<string>)
      : seenOrGone(given.time, ctx, material as Id<string>, opens as Parameters<typeof seenOrGone>[3]);
  const had: C.RulesHad = {
    rules: [...pins.rules, ...pins.named],
    ...{ rows: pins.rowed, causes: pins.causes as C.RulesHad["causes"] },
  };
  const unseen =
    seen.size < pins.findings.length ||
    !pins.materials.every(isSeen) ||
    !pins.norms.every((norm) => normOf(given.norms, ctx, norm as Parameters<typeof normOf>[2]).ok) ||
    !pins.calculations.every(({ calculation }) => {
      const read = calculationIn(state, { of: ctx }, calculation);
      return read.ok || read.code !== "calculation_unknown";
    }) ||
    !givenBySlots(pins).every((cite) =>
      orElse(() => slotSees(state, ctx, pins.project as Id<string>, cite, had), false),
    );
  const findings = pins.findings.flatMap(({ question, role }) =>
    role !== null && seen.has(question) ? [question as C.CaseMoved["findings"][number]] : [],
  );
  const beneath = pins.findings.flatMap(({ question, role, version }) =>
    role === null && seen.has(question) ? [{ finding: question as QuestionId, version }] : [],
  );
  return { findings, beneath, unseen };
}

/** Whether a prepared case states one of these documents, has one behind what it states, or rests on one that it doesn't
 *  carry (`Pins.judgedAlone`); `null` for one that this program can't read. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function caseStates(
  checking: C.Checking,
  kept: C.CasePins,
  documents: readonly Id<string>[],
): ReturnType<typeof C.caseStates> {
  State.of(checking);
  const pins = pinsOf(kept);
  if (pins === null) return null;
  const reached = new Set(pins.materials.flatMap(({ material, behind }) => [material, ...behind]));
  for (const document of pins.judgedAlone) reached.add(document);
  return documents.some((document) => reached.has(document));
}
