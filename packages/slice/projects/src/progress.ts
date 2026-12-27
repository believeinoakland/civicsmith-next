// How far the record has come toward a condition, and what is missing: worked out anew at each reading, under the
// reader's own sight, from the record alone. Nothing here is kept and nothing kept is asked: `project-gaps` reads by
// this too, with sight of everything, for the order of work.
import { canonicalJson, type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import type { FrozenStrength } from "@civicsmith/slice-basis";
import { PROJECTS_PAGE_MAX, readingOf } from "@civicsmith/slice-project-stances";
import { strengthOf } from "@civicsmith/slice-question-reading";
import { adoptedInto } from "@civicsmith/slice-understanding";
import type * as C from "../contract.ts";
import { type NeedHeld, namedByGap, namedByNeed } from "./acts.ts";
import { oneEach } from "./amounts.ts";
import { type Eyes, eyesOf } from "./eyes.ts";
import { type InstanceJudged, instancesRead, isFlow, shareRead } from "./instances.ts";
import { needsHeld, objectiveHeld } from "./objective.ts";
import { type Asked, inPlaces } from "./pages.ts";
import { chainRead, namedByLeg } from "./sources.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** A gap; its place among those of one instance; and what it is of, by which work over it is told to serve one. */
export type GapFound = { readonly gap: C.Gap; readonly nth: number; readonly over: readonly Id<string>[] };
type EvidenceNeed = Extract<NeedHeld, { readonly needs: "evidence" }>;
type NeedJudged = {
  readonly progress: C.NeedProgress;
  readonly gaps: readonly GapFound[];
  /** Every id the reading was made from. */
  readonly from: readonly Id<string>[];
};

/** The name of a gap, of what is missing and never of the need, so that two needs that ask for the same thing name one
 *  gap. A letter asked for is part of what is missing. */
const keyOf = (missing: Readonly<Record<string, JsonValue>>): C.GapKey =>
  `gap-${sha256(canonicalJson(missing)).slice(0, 24)}` as C.GapKey;

// ---- one need ----

const NOTHING_READ = { state: "undetermined", letter: null } as const;
const UNREAD: FrozenStrength = { capture: NOTHING_READ, connection: NOTHING_READ, testimony: NOTHING_READ };
/** Every id that the letters of a question were worked out from: they count all that it rests on, whoever may see it. */
async function restsOn(state: State, ctx: CallContext, project: Id<string>, question: Id<string>) {
  const chain = await chainRead(state, ctx, project, question);
  const beneath = [...(chain?.findings.values() ?? [])].flatMap((finding) => {
    const { parent, siblings } = finding.dividedFrom ?? { parent: null, siblings: [] };
    const divided = parent === null ? [] : [parent, ...siblings];
    return [finding.question, ...divided, ...finding.legs.flatMap(({ target }) => namedByLeg(target))];
  });
  return [question, ...beneath];
}
/** What the reader is told went of what a question's letters are read through, asked only where a file ever gave way. */
// canon:tnxf4b — The removal of cited material is never silent
async function evidenceGone(eyes: Eyes, question: Id<string>, version: string | null): Promise<readonly RemovedNote[]> {
  const { state, ctx } = eyes;
  if (bundlesGaveWay(state.given.record, ctx).size === 0) return [];
  const read = await state.ask(ctx, strengthOf, { question, version, asPublished: false });
  return read.ok ? read.value.removed.filter(({ document }) => eyes.tells([document])) : [];
}
/** What a condition is read for: to be told whole to one call; to be kept, by which a later reader is judged, so that all
 *  it rests on is read too; or for how it stands and what it lacks alone. The first alone has notes of what went, which
 *  are told to one call and cost readings of their own. */
type ReadAs = "told" | "kept" | "unnoted";
async function evidenceRead(eyes: Eyes, need: EvidenceNeed, as: ReadAs): Promise<NeedJudged> {
  const { state, ctx, project } = eyes;
  const { key, question, capture, connection } = need;
  const reading = await readingOf(state.given.stances, ctx, project, question);
  const strength = reading.ok ? reading.value.strength : UNREAD;
  const asked = [
    { axis: "capture", wanted: capture },
    { axis: "connection", wanted: connection },
  ] as const;
  const stands = asked.flatMap(({ axis, wanted }) => {
    if (wanted === null) return [];
    const { state: read, letter } = strength[axis];
    // The letters run from A down to D. An axis that nothing was graded on falls short of any.
    const isShort = read === "undetermined" ? null : letter === null || letter > wanted;
    return [{ axis, isShort }];
  });
  const isWhole = reading.ok && reading.value.whole;
  const shortOn = isWhole ? stands.filter(({ isShort }) => isShort === true).map(({ axis }) => axis) : [];
  const isTold = isWhole && stands.every(({ isShort }) => isShort !== null);
  const progress: C.NeedProgress = {
    key,
    state: shortOn.length > 0 ? "not_met" : isTold ? "met" : "undetermined",
    needs: "evidence",
    question,
    strength,
    shortOn,
    withheld: reading.ok && reading.value.withheld,
    removed: as !== "told" || !reading.ok ? [] : await evidenceGone(eyes, question, reading.value.version),
  };
  const gap = (): C.Gap => ({
    gap: keyOf({ lacks: "evidence", question, capture, connection }),
    need: key,
    lacks: "evidence",
    question,
    on: shortOn,
  });
  const gaps = shortOn.length === 0 ? [] : [{ gap: gap(), nth: 0, over: [question] }];
  return { progress, gaps, from: as === "kept" ? await restsOn(state, ctx, project, question) : [question] };
}

/** What an instance lacks, each thing a gap of its own: every stage, and its connections. */
// canon:erj0js — Gap
function gapsIn(need: NeedHeld & { readonly needs: "flow" }, { read, isWeak, from }: InstanceJudged): GapFound[] {
  const { key, progression, letter: wanted } = need;
  const { of, lacks, letter: has, weakest } = read;
  const about = { need: key, progression, of } as const;
  const gaps: C.Gap[] = lacks.map((stage) => ({
    gap: keyOf({ lacks: "stage", progression, of, stage: stage.stage }),
    lacks: "stage",
    ...about,
    stage,
  }));
  if (isWeak && wanted !== null)
    gaps.push({
      gap: keyOf({ lacks: "connection", progression, of, wanted }),
      lacks: "connection",
      ...about,
      has,
      wanted,
      weakest,
    });
  return gaps.map((gap, nth) => ({ gap, nth, over: from }));
}
async function flowJudged(eyes: Eyes, need: NeedHeld & { readonly needs: "flow" }, as: ReadAs): Promise<NeedJudged> {
  const { key, progression, of, through, ofKind, amount, share } = need;
  const { instances, cut, from, removed } = await instancesRead(
    eyes.state,
    eyes.ctx,
    need,
    (read) => eyes.tells(read),
    as === "told",
  );
  const stands = shareRead(
    instances.map(({ read }) => read.state),
    share,
    cut,
  );
  const none: C.Gap = {
    gap: keyOf({ lacks: "any_instance", progression, of, through, ofKind, amount }),
    need: key,
    lacks: "any_instance",
    progression,
    of,
  };
  // Where more are held than were read, that none is asked for can't be told.
  const isNone = instances.length === 0 && !cut;
  return {
    progress: { key, needs: "flow", ...stands, removed },
    gaps: isNone ? [{ gap: none, nth: 0, over: [of] }] : instances.flatMap((one) => gapsIn(need, one)),
    from: [of, ...from],
  };
}

// ---- the condition ----

/** What was read of a condition: how it stands; what is missing, each thing once; what each need lacks (`lacking`), one
 *  that two needs lack under both; and every id it was read from, whole where the reading is to be kept. */
export type ConditionRead = {
  readonly progress: C.Progress;
  readonly gaps: readonly GapFound[];
  readonly lacking: readonly GapFound[];
  readonly from: readonly Id<string>[];
};
const whyOpen = (needs: readonly C.NeedProgress[]): C.ProgressWhy =>
  needs.some((need) => need.needs === "flow" && need.why === "cut_short") ? "cut_short" : "some_undetermined";

/** The condition as it stands for the reader. A need withheld from them decides nothing that they are told: where no
 *  need they see is unmet, whether the condition is met is not told, however that need stands. */
// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
// canon:07h1b2 — The objective is the measure throughout, and the evidence decides it
export async function conditionRead(eyes: Eyes, as: ReadAs = "told"): Promise<ConditionRead> {
  const { state, project } = eyes;
  const at = state.instant();
  const cannot = (why: C.ProgressWhy): ConditionRead => ({
    progress: { state: "cannot_be_computed", why, needs: [], at },
    gaps: [],
    lacking: [],
    from: [],
  });
  if (objectiveHeld(state, project) === null) return cannot("no_objective");
  const held = needsHeld(state, project);
  if (held.length === 0) return cannot("no_condition");
  const seen = held.filter((need) => eyes.shows([namedByNeed(need)]));
  const read: NeedJudged[] = [];
  for (const need of seen)
    read.push(isFlow(need) ? await flowJudged(eyes, need, as) : await evidenceRead(eyes, need, as));
  const needs = read.map(({ progress }) => progress);
  const isAny = (one: C.NeedProgress["state"]) => needs.some(({ state: stands }) => stands === one);
  const found = read.flatMap(({ gaps }) => gaps).filter(({ gap }) => eyes.tells(namedByGap(gap)));
  // Two needs may lack the same thing: it is told once, under the first of them.
  const gaps = [...new Map(found.map((one) => [one.gap.gap, one] as const).reverse()).values()].reverse();
  const from = [...new Set(read.flatMap((one) => one.from))];
  const progress = (stands: C.ProgressState, why: C.ProgressWhy | null) => ({
    progress: { state: stands, why, needs, at },
    gaps,
    lacking: found,
    from,
  });
  if (isAny("not_met")) return progress("not_met", null);
  if (seen.length < held.length) return progress("undetermined", "withheld");
  return isAny("undetermined") ? progress("undetermined", whyOpen(needs)) : progress("met", null);
}

// ---- the reads ----

export async function progressRun(state: State, ctx: CallContext, asked: { readonly project: string }) {
  const eyes = eyesOf(state, ctx, asked.project);
  return eyes.ok ? accept((await conditionRead(eyes.value)).progress) : eyes;
}

const FIRST_SHORT = { short: 0, undetermined: 1, meets: 2 } as const;
export type InstancesAsked = {
  readonly project: string;
  readonly need: string;
  readonly state: C.InstanceRead["state"] | null;
} & Asked;
export async function instancesRun(state: State, ctx: CallContext, asked: InstancesAsked) {
  const entry = eyesOf(state, ctx, asked.project);
  if (!entry.ok) return entry;
  const eyes = entry.value;
  const need = needsHeld(state, eyes.project).find(({ key }) => key === asked.need);
  // Of a need withheld from the reader nothing is told, not even that it has this name.
  if (need === undefined || !isFlow(need) || eyes.of(namedByNeed(need)) !== "seen") return refuse("need_unknown");
  const { instances } = await instancesRead(state, ctx, need, (read) => eyes.tells(read), true);
  return inPlaces(
    eyes,
    instances
      .filter(({ read }) => asked.state === null || read.state === asked.state)
      .map(({ read, from }) => ({ place: `${FIRST_SHORT[read.state]}:${read.of}`, item: read, names: from })),
    asked,
    /^[012]:\S+$/,
  );
}

/** What members adopted into the objective, for whoever has joined; `null` for anybody else. */
async function adoptedFor({ state, ctx, project, gate }: Eyes) {
  if (gate.reads !== "part") return null;
  const page = await adoptedInto(state.given.understanding, ctx, project, null, PROJECTS_PAGE_MAX);
  return page.ok ? { findings: page.value.items, more: page.value.next !== null } : null;
}
export async function gapsRun(state: State, ctx: CallContext, asked: { readonly project: string } & Asked) {
  const entry = eyesOf(state, ctx, asked.project);
  if (!entry.ok) return entry;
  const eyes = entry.value;
  const { progress, gaps } = await conditionRead(eyes);
  const placed = gaps.map((one) => ({ place: gapPlace(progress, one), item: one.gap, names: [] }));
  const page = inPlaces(eyes, placed, asked, /^\d\d:\S+$/);
  if (!page.ok) return page;
  const adopted = asked.after === null ? await adoptedFor(eyes) : null;
  // canon:tnxf4b — The removal of cited material is never silent
  const removed = oneEach(progress.needs.flatMap((need) => need.removed));
  return accept({ progress: progress.state, gaps: page.value, adopted, removed });
}
/** Where a gap stands among them: by the needs the reader sees, in their order, then by whose it is. */
export function gapPlace({ needs }: C.Progress, { gap, nth }: GapFound): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(needs.findIndex(({ key }) => key === gap.need))}:${ofGap(gap)}:${two(nth)}`;
}
/** Whose or what a gap is of. */
export const ofGap = (gap: C.Gap): Id<string> => (gap.lacks === "evidence" ? gap.question : gap.of);
