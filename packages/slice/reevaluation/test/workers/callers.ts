// Who calls in a world of the docket, by name, what each of them sees, and the projects they work in.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallerRun, ResolvedCaller, RunId, SessionId, Sight } from "@civicsmith/kernel-ops";
import { parseActor } from "@civicsmith/kernel-store";

/** What an outcome holds; a refusal fails the test and shows itself whole. */
export function value<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code} ${JSON.stringify(outcome)}`);
  return outcome.value;
}

export const actor = (name: string) => value(parseActor(name));
export const id = (text: string) => text as Id<string>;
export const at = (ms: number) => new Date(ms).toISOString() as Instant;
export const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);

const session = (name: string): ResolvedCaller => ({
  caller: actor(name),
  class: "interface",
  actsFor: actor(name),
  session: `s-${name}` as SessionId,
});

/** Three projects: ann works in all of them; bo in the first, which he owns, cy in the second alone, which she owns; dee
 *  in none. The first two can be found by anybody; the third is ann's, hidden, and joined by nobody else. */
export const TIPS = id("PROJ-2026-aaaaaaaaaaaaaaaa");
export const DUES = id("PROJ-2026-bbbbbbbbbbbbbbbb");
export const MINE = id("PROJ-2026-cccccccccccccccc");
export const PROJECTS: readonly Id<string>[] = [TIPS, DUES, MINE];
/** What each member sees, but for a project they have left. */
export const SIGHTS: Readonly<Record<string, Sight>> = {
  ann: { projects: PROJECTS, skeleton: [], administers: true },
  bo: { projects: [TIPS], skeleton: [DUES], administers: false },
  cy: { projects: [DUES], skeleton: [TIPS], administers: false },
  dee: { projects: [], skeleton: [TIPS, DUES], administers: false },
};
/** The assistant in a run a member started, over a project, a question or the team's record. */
export const run = (named: string, context: CallerRun["context"], member = "ann"): ResolvedCaller => ({
  caller: actor("ai-1"),
  class: "assistant",
  actsFor: actor(member),
  session: null,
  run: { id: named as RunId, context },
});
/** The callers known by name. A member acts in a session of their own. */
export const CALLERS: Readonly<Record<string, ResolvedCaller>> = {
  ann: session("ann"),
  bo: session("bo"),
  cy: session("cy"),
  dee: session("dee"),
  /** The assistant, in a run ann started in the first project; in her hidden one; and over the team's record. */
  run: run("RUN-1", { kind: "project", item: TIPS }),
  hidden: run("RUN-2", { kind: "project", item: MINE }),
  team: run("RUN-3", { kind: "record" }),
  /** The assistant in a run bo started, which sees no more than he does. */
  helper: run("RUN-5", { kind: "project", item: TIPS }, "bo"),
  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },
  /** Ann by something other than a session she signed in to. */
  unsigned: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null },
  /** Somebody with no account, and another from elsewhere. */
  stranger: { caller: actor("stranger"), class: "stranger", actsFor: null, session: null },
  scheduler: { caller: actor("scheduler"), class: "scheduler", actsFor: null, session: null },
};
/** Who a test may name: `guest-1` and so on are people outside the team, each another; `asking` is the assistant in a run
 *  over the question that the world's `here` names. */
export type CallerName =
  | "stranger"
  | `guest-${number}`
  | "ann"
  | "bo"
  | "cy"
  | "dee"
  | "asking"
  | "run"
  | "hidden"
  | "team"
  | "helper"
  | "away"
  | "unsigned"
  | "scheduler";
