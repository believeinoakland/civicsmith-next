// A project's stage, worked out from the questions it draws on and what it has published; and how ready its cases are.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { compareInstants } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { drafts } from "@civicsmith/slice-case-drafts";
import { readQuestion } from "@civicsmith/slice-inquiry";
import { editionsOf, type PublishedCase, publishedCases } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { lifeOf } from "./life.ts";
import { accept } from "./outcome.ts";
import { pageOf } from "./positions.ts";
import type { ReadOf, RunOf } from "./runs.ts";
import { type Reading, readAs } from "./sight.ts";

/** Every case the project has published, the first published first. */
export function casesOf({ state, project }: Reading): readonly PublishedCase[] {
  const cases: PublishedCase[] = [];
  let after: Parameters<typeof publishedCases>[2] = null;
  do {
    const page = publishedCases(state.given.publication, project, after, 200);
    cases.push(...page.items);
    after = page.next;
  } while (after !== null);
  return cases.sort((a, b) => compareInstants(a.firstPublishedAt, b.firstPublishedAt));
}

type Earned = { readonly by: C.StageShown["earnedBy"]; readonly since: Instant };

const byTime = (one: Earned, other: Earned): number => compareInstants(one.since, other.since);

/** The question the project draws on that had evidence cited to it first, of those the call may see; and whether it
 *  cannot be told that another has. */
async function evidenced(reading: Reading): Promise<{ readonly earned: Earned | null; readonly untold: boolean }> {
  const { state, ctx, eyes } = reading;
  let untold = false;
  const all: Earned[] = [];
  for (const { stance } of reading.stances()) {
    // canon:srvcd5 — The three ladders members see, and a closed project's
    if (stance.state === "left") continue;
    if (eyes.question(stance.question) === null) {
      untold = true;
      continue;
    }
    const asked = await call(state.given.ops, ctx, readQuestion, { question: stance.question });
    const legs = asked.ok ? asked.value.basis.legs : [];
    if (legs.length === 0) {
      if (!asked.ok || asked.value.basis.withheld) untold = true;
      continue;
    }
    const cited = legs.reduce((first, { at }) => (compareInstants(at, first) < 0 ? at : first), legs[0]?.at as Instant);
    const since = compareInstants(cited, stance.drawn.at) < 0 ? stance.drawn.at : cited;
    all.push({ by: stance.question, since });
  }
  all.sort(byTime);
  return { earned: all[0] ?? null, untold };
}

/** What a stage was matured by: the conclusion or the case that did so first, of those that stand. */
function matured(reading: Reading): { readonly earned: Earned | null; readonly untold: boolean } {
  const { eyes } = reading;
  const [first] = casesOf(reading);
  const all: Earned[] = first === undefined ? [] : [{ by: first.case, since: first.firstPublishedAt }];
  let untold = false;
  for (const { stance } of reading.stances()) {
    if (stance.state === "left") continue;
    if (eyes.question(stance.question) === null) untold = true;
    else if (stance.conclusion !== null) all.push({ by: stance.question, since: stance.conclusion.at });
  }
  all.sort(byTime);
  return { earned: all[0] ?? null, untold };
}

// canon:tg3dnr — A project's states
// canon:e7r034 — Project
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export async function stageOf(reading: Reading): Promise<C.StageRead> {
  const life = await lifeOf(reading);
  const isClosed = life.is === "closed";
  const [investigating, done] = [await evidenced(reading), matured(reading)];
  const reachedBy = (earned: Earned | null, isLater: boolean, untold: boolean): boolean | null =>
    earned !== null || isLater ? true : untold ? null : false;
  const isMature = reachedBy(done.earned, false, done.untold);
  const isUnderWay = reachedBy(investigating.earned, isMature === true, investigating.untold);
  const [oldest] = reading.stances();
  const shown = (
    stage: C.StageShown["stage"],
    reached: boolean | null,
    earned: Earned | null,
    needs: C.StageNeeds,
  ): C.StageShown => ({
    stage,
    reached,
    earnedBy: earned?.by ?? null,
    since: earned?.since ?? null,
    needs: reached === false && !isClosed ? needs : null,
  });
  const furthest = isMature === true ? "matured" : isUnderWay === true ? "investigating" : "forming";
  const isTold = isMature !== null && (isMature || isUnderWay !== null);
  return {
    stage: isClosed ? "closed" : isTold ? furthest : "undetermined",
    atLeast: furthest,
    stages: [
      { stage: "forming", reached: true, earnedBy: null, since: oldest?.stance.drawn.at ?? null, needs: null },
      shown("investigating", isUnderWay, investigating.earned, "question_with_evidence"),
      shown("matured", isMature, done.earned, "question_concluded_or_case_published"),
    ],
    life,
    withheld: investigating.untold || done.untold,
  };
}

export const stageRun: RunOf<typeof C.projectStage> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  return read.ok ? accept(await stageOf(read.value)) : read;
};

// ---- how ready its cases are ----

const RUNGS: readonly C.Readiness[] = ["absent", "draft", "internally_checked", "externally_compliant", "distributed"];

// canon:dcwvjr — A work product's readiness
export const readinessRun: RunOf<typeof C.caseReadiness> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const rowOf = (draft: C.CaseReadiness["draft"], of: Id<"CASE"> | null, editions: number): C.CaseReadiness => {
    const found = state.evaluations?.(ctx, reading.project, { draft, case: of }) ?? null;
    const { internal, external } = found ?? { internal: "not_yet_evaluated", external: "not_yet_evaluated" };
    const readiness =
      editions > 0
        ? "distributed"
        : external === "passed" && internal === "passed"
          ? "externally_compliant"
          : internal === "passed"
            ? "internally_checked"
            : "draft";
    return { draft, case: of, readiness, internal, external, editions };
  };
  const cases = new Map(
    casesOf(reading).map((one) => [one.case, editionsOf(state.given.publication, one.case).length]),
  );
  const rows: C.CaseReadiness[] = [];
  // canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
  let draftsUnread = false;
  let after: string | null = null;
  do {
    const page: ReadOf<typeof drafts> = await call(state.given.ops, ctx, drafts, {
      project: args.project,
      after,
      limit: 200,
    });
    if (!page.ok) {
      draftsUnread = true;
      break;
    }
    for (const { draft, stands, aside } of page.value.items) {
      const of = stands.as === "new_case" ? null : stands.case;
      if (aside || (of !== null && rows.some((row) => row.case === of))) continue;
      rows.push(rowOf(draft, of, of === null ? 0 : (cases.get(of) ?? 0)));
    }
    after = page.value.next;
  } while (after !== null);
  for (const [of, editions] of cases) if (!rows.some((row) => row.case === of)) rows.push(rowOf(null, of, editions));
  const furthest = rows.reduce<C.Readiness>(
    (most, { readiness }) => (RUNGS.indexOf(readiness) > RUNGS.indexOf(most) ? readiness : most),
    "absent",
  );
  const page = pageOf(["cases", args.project], rows, ({ draft, case: of }) => [draft, of], args.after, args.limit);
  if (!page.ok) return page;
  return accept({ furthest, cases: { ...page.value, withheld: false, sourceWithheld: false }, draftsUnread });
};
