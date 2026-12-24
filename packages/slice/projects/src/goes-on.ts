// What goes on in a project: steps open, things awaited, fetches that run, and since when the work is quiet; and whether
// its sources are watched.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { readQuestion } from "@civicsmith/slice-inquiry";
import { namedRequests, sweeps, watches } from "@civicsmith/slice-operations";
import { readStep, type StepId, type StepState, type StepsOf, steps, workLeft } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { measure } from "./measure.ts";
import { sourcesShown } from "./objective.ts";
import type { ReadOf } from "./runs.ts";
import type { Reading } from "./sight.ts";
import { sourcesOf } from "./watches.ts";

/** The questions the project draws on and has not left. */
export const drawnOn = (reading: Reading): readonly Id<string>[] =>
  reading.stances().flatMap(({ stance: { question, state } }) => (state === "left" ? [] : [question]));

/** Every step of the project's and of the questions named, that the call may see. */
async function* stepsIn({ state, ctx, project }: Reading, questions: readonly Id<string>[]) {
  const places: readonly StepsOf[] = [
    { of: "project", project },
    ...questions.map((question) => ({ of: "question", question }) as const),
  ];
  for (const which of places) {
    let after: string | null = null;
    do {
      const page: ReadOf<typeof steps> = await call(state.given.ops, ctx, steps, {
        which,
        states: null,
        after,
        limit: 200,
      });
      if (!page.ok) break;
      yield* page.value.items;
      after = page.value.next;
    } while (after !== null);
  }
}

/** Whether a watch, a named request or a sweep of the project's runs, `null` where that cannot be read. */
async function fetchesIn({ state, ctx, project }: Reading): Promise<boolean | null> {
  const { ops } = state.given;
  const paged = { project, after: null, limit: 1 } as const;
  const [watched, asked, swept] = [
    await call(ops, ctx, watches, { which: "running", address: null, document: null, ...paged }),
    await call(ops, ctx, namedRequests, { which: "running", ...paged }),
    await call(ops, ctx, sweeps, { which: "in_force", ...paged }),
  ];
  const isOne = [watched, asked, swept].some((read) => read.ok && read.value.items.length > 0);
  return isOne ? true : watched.ok && asked.ok && swept.ok ? false : null;
}

/** Since when nothing is left to do, `null` where no step was ever taken. */
// canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
async function endedLast(reading: Reading, questions: readonly Id<string>[]): Promise<Instant | null> {
  const seen = new Set<StepId>();
  let last: Instant | null = null;
  for await (const { step, state: stands } of stepsIn(reading, questions)) {
    const isClosed: Readonly<Record<StepState, boolean>> = {
      planned: false,
      under_way: false,
      ended: true,
      set_aside: true,
    };
    if (seen.has(step) || !isClosed[stands]) continue;
    seen.add(step);
    const read = await call(reading.state.given.ops, reading.ctx, readStep, { step });
    const at = read.ok ? (read.value.closed?.at ?? null) : null;
    if (at !== null && (last === null || Date.parse(at) > Date.parse(last))) last = at;
  }
  return last;
}

// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export async function goesOn(reading: Reading): Promise<C.WorkGoesOn> {
  const { state, ctx, project, eyes } = reading;
  const questions = drawnOn(reading);
  const seen = questions.filter((question) => eyes.question(question) !== null);
  const { milestones } = reading.work().work;
  const waited = [...milestones.values()].flatMap(({ off, waitsFor }) => (off === null ? waitsFor : []));
  const withheld = seen.length < questions.length || waited.some((one) => !eyes.waited(one));
  const { open, awaited: isStepAwaited } = await workLeft(state.given.steps, ctx, project, seen);
  let awaited = isStepAwaited;
  for (const question of seen) {
    if (awaited) break;
    const read = await call(state.given.ops, ctx, readQuestion, { question });
    awaited = read.ok && read.value.waits.some(({ state: stands }) => WAITING.includes(stands));
  }
  const isQuiet = !open && !awaited && !withheld;
  return {
    open,
    awaited,
    fetches: await fetchesIn(reading),
    quietSince: isQuiet ? await endedLast(reading, seen) : null,
    withheld,
  };
}
const WAITING: readonly string[] = ["waiting", "due"];

/** Whether the project's work is watched, with each source its condition names now. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export async function watchedShown(reading: Reading): Promise<C.Watched | null> {
  const { watched } = reading.work().work;
  if (watched === null) return null;
  const { act, sources } = watched;
  const known = new Set(sources.map(({ document }) => document));
  const now = sourcesOf(reading, await measure(reading, reading.work().work)).filter(
    (document) => !known.has(document as never),
  );
  const all: C.Watched["sources"] = [
    ...sourcesShown(reading, sources),
    ...now.map((document) => ({ document, why: "not_yet" as const })),
  ];
  return { by: act.by, at: act.at, sources: all.slice(0, SOURCES_SHOWN), more: all.length > SOURCES_SHOWN };
}
const SOURCES_SHOWN = 200;
