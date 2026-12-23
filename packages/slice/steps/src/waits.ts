// What a step waits for. A wait holds nothing back: it says why a step has not moved, to whoever may see what is
// awaited, and how it stands is worked out at each read.

import { classifyReference, normalizeAddress } from "@civicsmith/found-html-capture";
import { heldAt } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ActRefused, act } from "./acting.ts";
import { dayNow, isDayAhead } from "./days.ts";
import { stepId } from "./ids.ts";
import { STEP_TEXT_MAX, STEP_WAITS_MAX } from "./limits.ts";
import { type Answer, accept, refuse, refuseOf } from "./outcome.ts";
import { shownOf } from "./shown.ts";
import type { Eyes } from "./sight.ts";
import { positionRefused, runIn, type StepsState } from "./state.ts";
import { type Step, stepHeld, written } from "./step.ts";
import { WAIT, WAIT_IN } from "./tables.ts";
import { bit, idOf, lineOf, textOrNull } from "./values.ts";
import { asMember, keepAct, newAct } from "./write.ts";

/** What a wait's row names, as the call reads it. */
export function awaitedOf(state: StepsState, row: Row): C.Awaited {
  const awaited = String(row.awaited);
  switch (row.kind) {
    case "step":
      return { on: "step", step: awaited as C.StepId };
    case "document":
      return {
        on: "document",
        what: written(state, String(row.wait) as C.StepActId),
        address: textOrNull(row.awaited),
      };
    case "action":
      return { on: "action", action: idOf(awaited) };
    default:
      return { on: "day", day: awaited };
  }
}

/** Whether the call may see what a wait awaits. */
// canon:m3nb22 — A count is a disclosure
export const seesAwaited = (eyes: Eyes, row: Row): boolean =>
  row.kind === "step"
    ? eyes.step(String(row.awaited)) !== null
    : row.kind === "action"
      ? eyes.action(String(row.awaited))
      : true;

/** The waits of a step that the call may see, oldest first: those nobody ended, and those for a document that a member
 *  said had come. */
export const waitsSeen = (eyes: Eyes, step: string): readonly Row[] =>
  eyes.state
    .rows(sql`SELECT * FROM ${WAIT} WHERE step = ${step} AND (over = 0 OR came = 1) ORDER BY n`)
    .filter((row) => seesAwaited(eyes, row));

/** The steps from one to another, each waiting for the next by a wait nobody ended and the call may see, both ends
 *  included; `null` where there is no such path. `through` says which steps a path may pass by. */
function pathTo(eyes: Eyes, from: string, to: string, through: (step: Step) => boolean): readonly string[] | null {
  const seen = new Set<string>();
  const walk = (at: string): readonly string[] | null => {
    if (at === to) return [at];
    if (seen.has(at)) return null;
    seen.add(at);
    const step = stepHeld(eyes.state, at);
    if (step === null || !through(step)) return null;
    for (const row of waitsSeen(eyes, at)) {
      const rest = row.kind === "step" ? walk(String(row.awaited)) : null;
      if (rest !== null) return [at, ...rest];
    }
    return null;
  };
  return walk(from);
}

// canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
function stepAwaited(eyes: Eyes, waiting: string, awaited: string): C.StepWaitState {
  const step = eyes.step(awaited);
  if (step?.state === "ended") return "met";
  if (step === null || step.state === "set_aside") return "stuck";
  // What ended is waited for no longer, so no circle goes through it.
  return pathTo(eyes, awaited, waiting, (one) => one.state !== "ended") === null ? "waiting" : "stuck";
}

/** Whether a document came from an address since an instant, as the call may see it. An archive's copy says when the
 *  archive took it, and not when it came here, so one taken before leaves that untold. */
async function cameFrom({ state, ctx }: Eyes, address: string, since: string): Promise<C.StepWaitState> {
  const read = await call(state.given.ops, ctx, heldAt, { at: { address }, after: null, limit: 200 });
  if (!read.ok) return "undetermined";
  const { items } = read.value;
  if (items.some((one) => Date.parse(one.last) >= Date.parse(since))) return "met";
  return items.some((one) => one.by === "archive") ? "undetermined" : "waiting";
}

function answered({ state }: Eyes, action: string): C.StepWaitState {
  let came: boolean | null;
  try {
    came = state.actions?.answered(action as Id<string>) ?? null;
  } catch {
    came = null;
  }
  return came === true ? "met" : came === false ? "waiting" : "undetermined";
}

/** How a wait stands now. */
export async function waitStands(eyes: Eyes, row: Row): Promise<C.StepWaitState> {
  if (bit(row.came)) return "met";
  const awaited = String(row.awaited);
  switch (row.kind) {
    case "step":
      return stepAwaited(eyes, String(row.step), awaited);
    case "document":
      return row.awaited === null ? "waiting" : cameFrom(eyes, awaited, String(row.at));
    case "action":
      return answered(eyes, awaited);
    default:
      return awaited <= dayNow(eyes.state) ? "met" : "waiting";
  }
}

export async function waitShown(eyes: Eyes, row: Row): Promise<C.StepWaitShown> {
  const wait = String(row.wait);
  const setIn = eyes.state.row(sql`SELECT project FROM ${WAIT_IN} WHERE wait = ${wait}`);
  return {
    wait: wait as C.StepActId,
    awaited: awaitedOf(eyes.state, row),
    state: await waitStands(eyes, row),
    setBy: String(row.by_actor) as Actor,
    setIn: setIn === null ? null : eyes.named(idOf(setIn.project)),
    at: String(row.at) as Instant,
  };
}

/** Whether any wait of a step that the call may see is not met. */
export async function isWaiting(eyes: Eyes, step: string): Promise<boolean> {
  for (const row of waitsSeen(eyes, step)) if ((await waitStands(eyes, row)) !== "met") return true;
  return false;
}

/** An address in the form documents are held under, `null` for a text that is none. */
function addressOf(given: string): string | null {
  const read = classifyReference(given.trim(), given.trim(), () => true);
  return given.length <= 4000 && /^https?:/i.test(given.trim()) && read.ok ? normalizeAddress(read.url) : null;
}

type WaitGiven = { readonly kind: string; readonly awaited: string | null; readonly what: string | null };
type WaitRefused = C.AwaitedUnknown | C.DayMalformed | C.TextMalformed | C.WaitCircle;

function judged(eyes: Eyes, waiting: Step, given: C.AwaitedAsked) {
  const { state } = eyes;
  const made = (kind: string, awaited: string | null, what: string | null = null) =>
    accept<WaitGiven>({ kind, awaited, what });
  switch (given.on) {
    case "step": {
      const id = stepId(given.step);
      if (id === null || eyes.step(id) === null) return refuse<WaitRefused>("awaited_unknown");
      const path = pathTo(eyes, id, waiting.id, () => true);
      return path === null
        ? made("step", id)
        : refuseOf<WaitRefused>("wait_circle", [waiting.id, ...path.slice(0, -1)]);
    }
    case "document": {
      const what = lineOf(given.what, STEP_TEXT_MAX.what);
      if (what === null) return refuse<WaitRefused>("text_malformed");
      const address = given.address === null ? null : addressOf(given.address);
      if (given.address !== null && address === null) return refuse<WaitRefused>("awaited_unknown");
      return made("document", address, what);
    }
    case "action":
      return eyes.action(given.action) ? made("action", given.action) : refuse<WaitRefused>("awaited_unknown");
    case "day":
      return isDayAhead(state, given.day) ? made("day", given.day) : refuse<WaitRefused>("day_malformed");
  }
}

// canon:981gac — A step may wait on another step, a document arriving or a date, and a loop is refused
export async function setRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly awaited: C.AwaitedAsked; readonly project: string | null },
): Answer<{ readonly step: C.StepShown }, ActRefused | C.StepClosed | C.WaitsOver | WaitRefused> {
  const done = await act(state, ctx, args.step, (tx, step, eyes) => {
    const position = positionRefused(state, ctx, args.project);
    if (position !== null) return refuse(position);
    if (step.state === "ended" || step.state === "set_aside") return refuse("step_closed");
    if (waitsSeen(eyes, step.id).length >= STEP_WAITS_MAX) return refuse("waits_over");
    const read = judged(eyes, step, args.awaited);
    if (!read.ok) return read;
    const { kind, awaited, what } = read.value;
    const wait = newAct(state);
    runIn(
      tx,
      sql`INSERT INTO ${WAIT} (wait, step, bundle, kind, awaited, by_actor, at, over, came) VALUES (${wait}, ${step.id}, ${step.bundle}, ${kind}, ${awaited}, ${ctx.caller}, ${state.instant()}, 0, 0)`,
    );
    if (args.project !== null)
      runIn(tx, sql`INSERT INTO ${WAIT_IN} (wait, step, project) VALUES (${wait}, ${step.id}, ${args.project})`);
    keepAct(state, tx, step, { did: "wait_set", doing: asMember(ctx), act: wait, wrote: what, said: { wait } });
    return accept(step.id);
  });
  return done.ok ? accept({ step: await shownOf(state, ctx, done.value) }) : done;
}

/** Ends a wait: what a member says came stays, as met, where nothing else tells it, and any other is waited for no
 *  longer. */
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
export async function endRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly wait: string; readonly came: boolean },
): Answer<{ readonly step: C.StepShown }, ActRefused | C.StepWaitUnknown> {
  const done = await act(state, ctx, args.step, (tx, step, eyes) => {
    const row = waitsSeen(eyes, step.id).find((one) => one.wait === args.wait);
    if (row === undefined) return refuse("step_wait_unknown");
    const { came, wait } = args;
    // Said already, it ends nothing anew.
    if (came && bit(row.came)) return accept(step.id);
    const isMet = came && row.kind === "document";
    runIn(tx, sql`UPDATE ${WAIT} SET over = 1, came = ${isMet ? 1 : 0} WHERE wait = ${wait}`);
    keepAct(state, tx, step, { did: "wait_ended", doing: asMember(ctx), said: { wait, came } });
    return accept(step.id);
  });
  return done.ok ? accept({ step: await shownOf(state, ctx, done.value) }) : done;
}
