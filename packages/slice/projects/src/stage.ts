// How far a project has come: its stage, and how ready each of its cases is. Both are worked out at each reading, and
// neither is kept.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type DraftListed, drafts } from "@civicsmith/slice-case-drafts";
import { PROJECTS_PAGE_MAX, stancesNow } from "@civicsmith/slice-project-stances";
import { editionsOf, type PublishedCase, publishedCases } from "@civicsmith/slice-publication";
import { basesHeld } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { type Eyes, eyesOf } from "./eyes.ts";
import { lifeShown } from "./life.ts";
import type { Asked } from "./pages.ts";
import type { State } from "./state.ts";
import { accept, limitOf, must, refuse } from "./values.ts";

/** What earns a stage, and since when. */
type Earned = { readonly by: NonNullable<C.StageShown["earnedBy"]>; readonly since: Instant };
const later = (a: Instant, b: Instant): Instant => (compareInstants(a, b) < 0 ? b : a);
const first = (earned: readonly Earned[]): Earned | null =>
  [...earned].sort((a, b) => compareInstants(a.since, b.since))[0] ?? null;

/** Every published case of a project, one since withdrawn or deleted among them, the most recently published first. */
function casesOf(state: State, project: Id<string>): readonly PublishedCase[] {
  const cases: PublishedCase[] = [];
  let after: Parameters<typeof publishedCases>[2] = null;
  do {
    const page = publishedCases(state.given.publication, project, after, 200);
    cases.push(...page.items);
    after = page.next;
  } while (after !== null);
  return cases;
}

/** Since when a question has evidence cited to it that the reader may see, on its live basis or on an accepted version;
 *  `null` for none. A leg on what they may not see is said to be there and no more. */
function evidenceSince(eyes: Eyes, question: Id<string>): Instant | null {
  const { state, ctx } = eyes;
  let since: Instant | null = null;
  let after: string | null = null;
  do {
    const page = basesHeld(state.given.reading, ctx, question, after, 200);
    // A question that was removed since has no basis to read.
    if (!page.ok) return since;
    for (const { at, seen } of page.value.items.flatMap(({ legs }) => legs)) {
      if (!seen) eyes.left.withheld = true;
      else if (since === null || compareInstants(at, since) < 0) since = at;
    }
    after = page.value.next;
  } while (after !== null);
  return since;
}

/** The stage as a reader may tell it. What is withheld from them could decide a stage that nothing they see earns, so
 *  that one is not told, whether or not it was reached. */
// canon:tg3dnr — A project's states
// canon:1j31gn — An abandoned project never reads as a finished one
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export function stageRead(eyes: Eyes): C.StageRead {
  const { state, project } = eyes;
  const evidence: Earned[] = [];
  const concluded: Earned[] = [];
  for (const stance of stancesNow(state.given.stances, project, null)) {
    if (stance.state === "left" || !eyes.shows([stance.question])) continue;
    const since = evidenceSince(eyes, stance.question);
    // A question that had evidence before the project drew on it earns the project nothing until it does.
    if (since !== null) evidence.push({ by: stance.question, since: later(since, stance.since) });
    if (stance.concluded !== null) concluded.push({ by: stance.question, since: stance.concluded.at });
  }
  const published = casesOf(state, project).map((one) => ({ by: one.case, since: one.firstPublishedAt }));
  const withheld = eyes.left.withheld || eyes.left.sourceWithheld;
  const life = lifeShown(eyes);
  const isClosed = life.is === "closed";
  const matured = first([...concluded, ...published]);
  const investigating = first(evidence);
  const shown = (
    stage: C.StageShown["stage"],
    earned: Earned | null,
    isPassed: boolean,
    needs: C.StageNeeds,
  ): C.StageShown => {
    const reached = earned !== null || isPassed ? true : withheld ? null : false;
    return {
      stage,
      reached,
      earnedBy: earned?.by ?? null,
      since: earned?.since ?? null,
      needs: reached === false && !isClosed ? needs : null,
    };
  };
  const stages = [
    { stage: "forming", reached: true, earnedBy: null, since: null, needs: null },
    shown("investigating", investigating, matured !== null, "question_with_evidence"),
    shown("matured", matured, false, "question_concluded_or_case_published"),
  ] as const satisfies readonly C.StageShown[];
  const furthest = stages.findLast(({ reached }) => reached === true)?.stage ?? "forming";
  const isTold = stages.every(({ reached }) => reached !== null);
  const at = isClosed ? "closed" : isTold ? furthest : "undetermined";
  return { stage: at, atLeast: at === "undetermined" ? furthest : null, stages, life, withheld };
}
export function projectStageRun(state: State, ctx: CallContext, asked: { readonly project: string }) {
  const eyes = eyesOf(state, ctx, asked.project);
  return eyes.ok ? accept(stageRead(eyes.value)) : eyes;
}

// ---- how ready its cases are ----

const NOT_YET = { internal: "not_yet_evaluated", external: "not_yet_evaluated" } as const;
/** The steps in order, each with what alone shows that it was met. */
// canon:dcwvjr — A work product's readiness
const readinessOf = (editions: number, { internal, external }: Pick<C.CaseReadiness, "internal" | "external">) => {
  if (editions > 0) return "distributed";
  if (external === "passed") return "externally_compliant";
  return internal === "passed" ? "internally_checked" : "draft";
};
const ORDER: readonly C.Readiness[] = ["absent", "draft", "internally_checked", "externally_compliant", "distributed"];

/** Every draft of the project that isn't set aside, the last changed first; `null` where the caller isn't told. */
async function draftsOf(eyes: Eyes): Promise<readonly DraftListed[] | null> {
  // canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
  if (eyes.gate.reads !== "part") return null;
  const listed: DraftListed[] = [];
  let after: string | null = null;
  do {
    const asked = { project: eyes.project, after, limit: 200 };
    const answer: { readonly items: readonly DraftListed[]; readonly next: string | null } = must(
      await eyes.state.ask(eyes.ctx, drafts, asked),
      "the drafts of a project by one who has joined it",
    );
    listed.push(...answer.items);
    after = answer.next;
  } while (after !== null);
  return listed.filter(({ aside }) => !aside);
}

export async function caseReadinessRun(state: State, ctx: CallContext, asked: { readonly project: string } & Asked) {
  const eyes = eyesOf(state, ctx, asked.project);
  if (!eyes.ok) return eyes;
  const { project } = eyes.value;
  const written = await draftsOf(eyes.value);
  const caseOf = ({ stands }: DraftListed) => (stands.as === "new_case" ? null : stands.case);
  const published = casesOf(state, project).map((one) => one.case);
  const readinessIs = (draft: C.CaseReadiness["draft"], of: C.CaseReadiness["case"]): C.CaseReadiness => {
    const its = of === null ? [] : editionsOf(state.given.publication, of);
    const editions = its.length;
    const withdrawn = its.flatMap(({ edition, standing }) => (standing.withdrawn ? [edition] : []));
    const { internal, external } = state.evaluations?.(ctx, project, { draft, case: of }) ?? NOT_YET;
    const readiness = readinessOf(editions, { internal, external });
    return {
      ...{ draft, case: of, readiness, internal, external, editions },
      ...(withdrawn.length > 0 && { withdrawn }),
    };
  };
  const all = [
    ...published.map((one) => readinessIs(written?.find((draft) => caseOf(draft) === one)?.draft ?? null, one)),
    ...(written ?? []).filter((draft) => caseOf(draft) === null).map(({ draft }) => readinessIs(draft, null)),
  ];
  // Those published first, then those written, each by its id. A place is the id of the last one given.
  const placeOf = (one: C.CaseReadiness): string => `${one.case === null ? "d" : "c"}:${one.case ?? one.draft}`;
  if (asked.after !== null && !/^[cd]:[A-Z]+-[\w-]+$/.test(asked.after)) return refuse("position_malformed");
  const left = all
    .filter((one) => asked.after === null || placeOf(one) > asked.after)
    .sort((a, b) => (placeOf(a) < placeOf(b) ? -1 : 1));
  const items = left.slice(0, limitOf(asked.limit, PROJECTS_PAGE_MAX));
  const last = items.at(-1);
  const furthest = all.reduce<C.Readiness>(
    (most, { readiness }) => (ORDER.indexOf(readiness) > ORDER.indexOf(most) ? readiness : most),
    "absent",
  );
  return accept({
    furthest,
    cases: {
      items,
      next: left.length > items.length && last !== undefined ? placeOf(last) : null,
      withheld: false,
      sourceWithheld: false,
    },
    draftsUnread: written === null,
  });
}
