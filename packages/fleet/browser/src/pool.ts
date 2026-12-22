// The objects whose containers belong to no member: those that send plain requests, and those that open pages in no
// one's browser. Each counts what is under way in itself, and passes a request's frames on as they are.

import type { Unanswered } from "../contract.ts";
import { wrongIn } from "./asked.ts";
import { browserLimitsImpl as limits } from "./limits.ts";
import type { Frame, Line } from "./line.ts";
import type { Machine } from "./machine.ts";
import type { Job, SendAsked, VisitAsked } from "./wire.ts";

/** How long a caller who found all taken is told to wait: about as long as the shortest thing under way still takes. */
export const AGAIN_AFTER_MS = 5000;

export type PoolDeps = {
  readonly machine: Machine;
  readonly most: number;
  readonly build: string | null;
  readonly now: () => number;
  readonly setAlarm: (at: number) => void;
  /** Keeps the object from being ended before some work is, which nobody here waits for. */
  readonly later: (work: Promise<unknown>) => void;
};

/** How far a request got before its container was gone: whether it was answered. */
export type Passed = { readonly answered: boolean };

/** Passes frames between a caller and the container until the container is done. `meets` is given each frame of the
 *  container's first, and answers whether it goes on to the caller. */
export async function passing(
  caller: Line,
  container: Line,
  later: (work: Promise<unknown>) => void,
  meets: (frame: Frame) => Promise<boolean> = async () => true,
): Promise<Passed> {
  const onward = async (): Promise<void> => {
    for (let frame = await caller.next(); frame !== null; frame = await caller.next()) await container.pass(frame);
    await container.send({ t: "stop" });
  };
  later(onward());
  let answered = false;
  for (let frame = await container.next(); frame !== null; frame = await container.next()) {
    if (!(await meets(frame))) continue;
    answered ||= frame.head.t === "answer";
    await caller.pass(frame);
  }
  return { answered };
}

export class Pool {
  readonly #deps: PoolDeps;
  #under = 0;

  constructor(deps: PoolDeps) {
    this.#deps = deps;
  }

  /** Takes a place for one request, or answers when to ask again. */
  take(): { readonly leave: () => void } | Extract<Unanswered, { readonly code: "browser-full" }> {
    const { most, now, setAlarm } = this.#deps;
    if (this.#under >= most)
      return { ok: false, code: "browser-full", until: new Date(now() + AGAIN_AFTER_MS).toISOString() };
    this.#under++;
    let left = false;
    return {
      leave: () => {
        if (left) return;
        left = true;
        this.#under--;
        setAlarm(now() + limits.idleMs);
      },
    };
  }

  /** Does what a caller's line asks for. */
  async serve(caller: Line): Promise<void> {
    const { machine, build, later } = this.#deps;
    const say = (answer: Unanswered): Promise<void> => caller.send({ t: "answer", answer });
    const first = await caller.next();
    if (first === null) return;
    const { job, wrong } = jobOf(first);
    if (job === null) return say({ ok: false, code: "request-unknown", field: wrong, build });
    const container = (await machine.up()) ? await machine.line(job, null) : null;
    if (container === null) return say({ ok: false, code: "browser-not-started" });
    const { answered } = await passing(caller, container, later);
    container.close();
    if (!answered) await say({ ok: false, code: "browser-stopped" });
  }

  /** What the object does when its alarm fires. */
  async tick(): Promise<void> {
    if (this.#under > 0) this.#deps.setAlarm(this.#deps.now() + limits.idleMs);
    else await this.#deps.machine.halt();
  }
}

function jobOf({ head }: Frame): { readonly job: Job | null; readonly wrong: string | null } {
  const asked = head as SendAsked | VisitAsked;
  if (asked.t === "send") {
    const wrong = wrongIn.send(asked.request);
    return wrong === null ? { job: asked, wrong } : { job: null, wrong };
  }
  const wrong = asked.t === "visit" ? wrongIn.visit(asked.visit) : null;
  return asked.t === "visit" && wrong === null
    ? { job: { t: "visit", visit: asked.visit, place: null }, wrong }
    : { job: null, wrong };
}
