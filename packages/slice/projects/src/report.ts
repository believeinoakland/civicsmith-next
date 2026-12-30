// The draft of a status report: what was done, found, waits and is missing since the last one kept for the same, as
// facts that words are bound to. It is worked out from the record at each asking; no AI makes it, and nothing is kept.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { questionOf, waitsOf } from "@civicsmith/slice-inquiry";
import { milestones, reports } from "@civicsmith/slice-project-journal";
import {
  type ProjectChanged,
  type ProjectPosition,
  type ProjectsPage,
  projectChangedAfter,
  type StanceNow,
  stancesNow,
} from "@civicsmith/slice-project-stances";
import { basesHeld } from "@civicsmith/slice-question-reading";
import { type ProductShown, readStep, type StepListed, type StepLook, stepFinds } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { type Eyes, eyesOf } from "./eyes.ts";
import { type Asked, inPlaces } from "./pages.ts";
import { conditionRead, gapPlace, ofGap } from "./progress.ts";
import type { State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";
import { stepsSeen } from "./work.ts";

type Line = C.ReportLine;
type Paged<T> = { readonly items: readonly T[]; readonly next: string | null };
/** Every page of a read, one after another. */
async function everyPage<P extends Paged<unknown>>(read: (after: string | null) => Promise<P>): Promise<readonly P[]> {
  const pages: P[] = [];
  let after: string | null = null;
  do {
    const page: P = await read(after);
    pages.push(page);
    after = page.next;
  } while (after !== null);
  return pages;
}

/** When the last report on the same thing was kept: the project, or one question. */
async function lastKept({ state, ctx, project }: Eyes, question: Id<string> | null): Promise<Instant | null> {
  let after: string | null = null;
  do {
    const page: ProjectsPage<{ readonly question: Id<string> | null; readonly at: Instant }> = must(
      await state.ask(ctx, reports, { project, question, after, limit: 200 }),
      "the reports of a project",
    );
    const last = page.items.find((report) => report.question === question);
    if (last !== undefined) return last.at;
    after = page.next;
  } while (after !== null);
  return null;
}

/** What the steps brought and came to since, and those that go on or wait. */
async function ofSteps(eyes: Eyes, steps: readonly StepListed[], isNew: (at: Instant) => boolean): Promise<Line[]> {
  const { state, ctx } = eyes;
  const lines: Line[] = [];
  for (const { step, state: stands, doer, waiting, ended } of steps) {
    const by = doer?.by === "member" ? doer.member : null;
    if (stands === "under_way" && !waiting) lines.push({ says: "step_under_way", about: step, by, at: null });
    if ((stands === "under_way" || stands === "planned") && waiting)
      lines.push({ says: "step_waits", about: step, by: null, at: null });
    if (ended !== null && isNew(ended)) {
      const shown = await state.ask(ctx, readStep, { step });
      const says = stands === "set_aside" ? "set_aside" : "step_ended";
      lines.push({ says, about: step, by: shown.ok ? (shown.value.closed?.by ?? null) : null, at: ended });
    }
    // A step nobody has started has brought nothing.
    if (doer === null) continue;
    const finds = await everyPage(async (after): Promise<Paged<StepLook | ProductShown>> => {
      const page = await state.ask(ctx, stepFinds, { step, after, limit: 200 });
      return page.ok ? page.value : { items: [], next: null };
    });
    for (const find of finds.flatMap(({ items }) => items)) {
      if (find.found !== "product") continue;
      const { product, ties } = find;
      const [first] = ties;
      if (first === undefined || !isNew(first.at)) continue;
      const about = "record" in product ? product.record : "piece" in product ? product.piece.document : product.lead;
      lines.push({ says: "found", about, by: first.by, at: first.at });
    }
  }
  return lines;
}

const ASIDE: ReadonlySet<StanceNow["state"]> = new Set(["deferred", "dismissed"]);
/** What the project did with its questions since. */
function ofStances(eyes: Eyes, stances: readonly StanceNow[], isNew: (at: Instant) => boolean): Line[] {
  const about = new Map(stances.map((stance) => [stance.question as Id<string>, stance]));
  const changes = changesIn(eyes);
  // Which of the stances set was the setting aside that stands, the last act on it says.
  const last = new Map(changes.filter(({ did }) => did === "stance_set").map((one) => [one.question, one.position]));
  return changes.flatMap(({ position, did, question, by, at }): Line[] => {
    const stance = question === null ? undefined : about.get(question);
    if (question === null || stance === undefined || !isNew(at)) return [];
    const line = (says: Line["says"]): Line[] => [{ says, about: question, by, at }];
    if (did === "drawn_on") return line("question_drawn_on");
    if (did === "concluded" || did === "withdrawn") return line(did);
    const isAside = did === "stance_set" && ASIDE.has(stance.state) && last.get(question) === position;
    return isAside ? line("set_aside") : [];
  });
}
/** Everything done with the project's questions, in order. */
function changesIn({ state, project }: Eyes): readonly ProjectChanged[] {
  const all: ProjectChanged[] = [];
  let after: ProjectPosition | null = null;
  for (;;) {
    const { changes, next } = projectChangedAfter(state.given.stances, project, after, 500);
    if (changes.length === 0) return all;
    all.push(...changes);
    after = next;
  }
}

/** What was cited to a question since, and what it waits for. */
function ofQuestion(eyes: Eyes, question: Id<string>, isNew: (at: Instant) => boolean): Line[] {
  const { state, ctx } = eyes;
  const lines: Line[] = [];
  const page = basesHeld(state.given.reading, ctx, question, null, 1);
  for (const { at, seen } of page.ok ? page.value.items.flatMap(({ legs }) => legs) : []) {
    // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
    if (!seen) eyes.left.withheld = true;
    else if (isNew(at)) lines.push({ says: "leg_added", about: question, by: null, at });
  }
  const waits = waitsOf(state.given.inquiries, ctx, question);
  if (waits.ok && waits.value.some(({ ended }) => ended === null))
    lines.push({ says: "question_waits", about: question, by: null, at: null });
  return lines;
}

const MILESTONE = { met: "milestone_met", open: "milestone_open", stuck: "milestone_stuck" } as const;
async function ofMilestones(eyes: Eyes, question: Id<string> | null): Promise<Line[]> {
  const { state, ctx, project } = eyes;
  const pages = await everyPage(async (after) =>
    must(await state.ask(ctx, milestones, { project, after, limit: 200 }), "the milestones of a project"),
  );
  if (pages.some(({ withheld }) => withheld)) eyes.left.withheld = true;
  const isSource = pages.some(({ sourceWithheld }) => sourceWithheld);
  if (isSource) eyes.left.sourceWithheld = true;
  return pages
    .flatMap(({ items }) => items)
    .flatMap(({ milestone, stands, waitsFor }): Line[] => {
      const isOn = question === null || waitsFor.some((one) => "question" in one && one.question === question);
      if (!isOn || stands === "taken_off") return [];
      if (stands === "undetermined") {
        if (!isSource) eyes.left.withheld = true;
        return [];
      }
      return [{ says: MILESTONE[stands], about: milestone as string as Id<string>, by: null, at: null }];
    });
}

/** The order of the lines: what was done, then what stands and waits, then what is missing. */
const ORDER: readonly Line["says"][] = [
  ...(["step_ended", "found", "leg_added", "question_drawn_on", "concluded", "withdrawn", "set_aside"] as const),
  ...(["step_under_way", "step_waits", "question_waits"] as const),
  ...(["milestone_met", "milestone_open", "milestone_stuck", "gap"] as const),
];
const placeOf = ({ says, about, at, by }: Line, more = ""): string =>
  [String(ORDER.indexOf(says)).padStart(2, "0"), at ?? "", more, about, by ?? ("" as Actor | "")].join("|");

export type DraftAsked = { readonly project: string; readonly question: string | null } & Asked;
// canon:cqyjbf — The system computes progress and the gaps, and drafts status reports and the case's account
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
export async function draftRun(state: State, ctx: CallContext, asked: DraftAsked) {
  const entry = eyesOf(state, ctx, asked.project);
  if (!entry.ok) return entry;
  const eyes = entry.value;
  const { project } = eyes;
  if (asked.question !== null && !questionOf(state.given.inquiries, ctx, asked.question).ok)
    return refuse("question_unknown", { items: [asked.question as Id<string>] });
  const question = asked.question as Id<string> | null;
  const stances = stancesNow(state.given.stances, project, question === null ? null : [question]).filter(
    (stance) => stance.state !== "left" && eyes.shows([stance.question]),
  );
  if (question !== null && stances.length === 0) return refuse("not_drawn_on", { items: [question] });
  const since = await lastKept(eyes, question);
  const isNew = (at: Instant): boolean => since === null || compareInstants(at, since) > 0;
  const { progress, gaps } = await conditionRead(eyes, "unnoted");
  const placed = (line: Line, names: readonly Id<string>[]) => ({ place: placeOf(line), item: line, names });
  const lines = [
    ...[
      ...(await ofSteps(eyes, await stepsSeen(eyes, question), isNew)),
      ...ofStances(eyes, stances, isNew),
      ...stances.flatMap((stance) => ofQuestion(eyes, stance.question, isNew)),
    ].map((line) => placed(line, [line.about])),
    // A milestone is named by its own key, which is no thing of the record's, and was given to this reader already.
    ...(await ofMilestones(eyes, question)).map((line) => placed(line, [])),
  ];
  const missing = gaps
    .filter(({ gap }) => question === null || (gap.lacks === "evidence" && gap.question === question))
    .map((one) => {
      const line: Line = { says: "gap", about: ofGap(one.gap), by: null, at: null };
      return { place: placeOf(line, gapPlace(progress, one)), item: line, names: [line.about] };
    });
  // The same fact found twice is one line.
  const all = new Map([...lines, ...missing].map((line) => [line.place, line]));
  const page = inPlaces(eyes, [...all.values()], asked, /^\d\d\|.*$/);
  return page.ok ? accept({ since, progress: progress.state, lines: page.value }) : page;
}
