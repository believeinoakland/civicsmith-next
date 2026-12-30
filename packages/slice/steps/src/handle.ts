// What the packages above ask of steps by the handle, the readers the composition root hands on, and the slots others
// fill.
import type { RestingReader } from "@civicsmith/intake-withholding";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ActReader } from "@civicsmith/kernel-provenance";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type QuestionId, questionOf, type WorkOrder } from "@civicsmith/slice-inquiry";
import type { TimelineItem, TimelineSource } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { asWhen, dayOf } from "./days.ts";
import { stepId } from "./ids.ts";
import { FEED_MOST } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { listedAtOnce } from "./shown.ts";
import { Eyes, isSeenOutside } from "./sight.ts";
import { StepsState, seesProject } from "./state.ts";
import { stepHeld } from "./step.ts";
import { ACT, CHANGED, CHANGED_ON, PRODUCT, REFERENCE, STEP } from "./tables.ts";
import { bit, idOf, limitOf, textOrNull } from "./values.ts";
import { isWaiting } from "./waits.ts";

export function stepOf(
  steps: C.Steps,
  ctx: CallContext,
  given: unknown,
): Outcome<Omit<C.StepListed, "waiting">, C.StepUnknown> {
  const eyes = new Eyes(StepsState.of(steps), ctx);
  const id = stepId(given);
  const step = id === null ? null : eyes.step(id);
  return step === null ? refuse("step_unknown") : accept(listedAtOnce(eyes, step));
}

// canon:m3nb22 — A count is a disclosure
export async function workLeft(
  steps: C.Steps,
  ctx: CallContext,
  project: Id<string>,
  questions: readonly Id<string>[],
): Promise<C.WorkLeft> {
  const state = StepsState.of(steps);
  const eyes = new Eyes(state, ctx);
  const seen = JSON.stringify(questions.filter((question) => eyes.thing(question)));
  const own = seesProject(ctx, project) ? project : null;
  const rows = state.rows(
    sql`SELECT s.step FROM ${STEP} s WHERE s.state IN ('planned', 'under_way') AND (s.bundle = ${own} OR EXISTS (SELECT 1 FROM ${REFERENCE} r WHERE r.step = s.step AND r.question IN (SELECT value FROM json_each(${seen}))))`,
  );
  const open = rows.filter((row) => eyes.step(String(row.step)) !== null);
  for (const row of open) if (await isWaiting(eyes, String(row.step))) return { open: true, awaited: true };
  return { open: open.length > 0, awaited: false };
}

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export function stepsChangedAfter(steps: C.Steps, after: C.StepPosition | null, limit: number) {
  const state = StepsState.of(steps);
  const rows = state.rows(
    sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const positions = JSON.stringify(rows.map((row) => Number(row.position)));
  const names = state.rows(
    sql`SELECT * FROM ${CHANGED_ON} WHERE position IN (SELECT value FROM json_each(${positions})) ORDER BY n`,
  );
  const namedAt = (row: Row, kind: "project" | "question"): readonly string[] =>
    names.filter((one) => one.position === row.position && one.kind === kind).map((one) => String(one.named));
  const changes = rows.map(
    (row): C.StepChanged => ({
      position: Number(row.position) as C.StepPosition,
      step: String(row.step) as C.StepId,
      did: String(row.did) as C.StepChanged["did"],
      by: textOrNull<Actor>(row.by_actor),
      byMember: bit(row.by_member),
      at: String(row.at) as Instant,
      state: String(row.state) as C.StepState,
      project: namedAt(row, "project").map(idOf)[0] ?? null,
      questions: namedAt(row, "question") as readonly QuestionId[],
    }),
  );
  return { changes, next: changes.at(-1)?.position ?? after };
}

// ---- the slots ----

export function registerActionReader(steps: C.Steps, reader: C.ActionReader): Outcome<true, C.ActionReaderRegistered> {
  const state = StepsState.of(steps);
  if (state.actions !== null) return refuse("action_reader_registered");
  state.actions = reader;
  return accept(true);
}

export function registerStepOrder(steps: C.Steps, order: WorkOrder): Outcome<true, C.StepOrderRegistered> {
  const state = StepsState.of(steps);
  if (state.order !== null) return refuse("step_order_registered");
  state.order = order;
  return accept(true);
}

// ---- the readers others ask for ----

// canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
export const stepReader = (steps: C.Steps): ActReader => {
  const state = StepsState.of(steps);
  return (ctx, act) => new Eyes(state, ctx).step(act) !== null;
};

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const restingReader = (steps: C.Steps): RestingReader => {
  const state = StepsState.of(steps);
  return (documents, within) =>
    state
      .rows(
        sql`SELECT DISTINCT step FROM ${PRODUCT} WHERE kind <> 'lead' AND target IN (SELECT value FROM json_each(${JSON.stringify(documents)})) AND EXISTS (SELECT 1 FROM json_each(ties) t WHERE json_extract(t.value, '$.mark') IS NULL) ORDER BY step`,
      )
      .map((row) => idOf(row.step))
      .filter((id) => {
        const step = stepHeld(state, id);
        return step !== null && isSeenOutside(state, step, within);
      });
};

// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
export const stepTimeline = (steps: C.Steps): TimelineSource => {
  const state = StepsState.of(steps);
  return (ctx, { over, from, to }) => {
    const eyes = new Eyes(state, ctx);
    const concerns = new Map<string, Set<Id<string>>>();
    for (const { question = null } of state.rows(sql`SELECT DISTINCT question FROM ${REFERENCE}`)) {
      const read = eyes.thing(String(question)) ? questionOf(state.given.inquiries, ctx, question) : null;
      const about = read?.ok === true ? read.value.about : [];
      const met = about.flatMap((one) => ("entity" in one && over.includes(one.entity) ? [one.entity] : []));
      if (met.length === 0) continue;
      for (const row of state.rows(sql`SELECT step FROM ${REFERENCE} WHERE question = ${question}`)) {
        const step = String(row.step);
        concerns.set(step, new Set([...(concerns.get(step) ?? []), ...met]));
      }
    }
    const items: TimelineItem[] = [];
    for (const [step, entities] of concerns)
      for (const row of state.rows(
        sql`SELECT did, at FROM ${ACT} WHERE step = ${step} AND did IN ('started', 'handed_to_run', 'ended') ORDER BY n`,
      )) {
        const day = dayOf(state, String(row.at));
        if ((from !== null && day < from) || (to !== null && day > to)) continue;
        items.push({
          id: step as Id<string>,
          lane: "what_we_did",
          kind: row.did === "ended" ? "step_ended" : "step_started",
          when: asWhen(state, day),
          cites: [],
          concerns: [...entities].sort(),
          source: "steps",
        });
      }
    return accept(items);
  };
};
