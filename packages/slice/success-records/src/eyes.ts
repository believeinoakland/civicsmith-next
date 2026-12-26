// Whose eyes a record is read by. `gate` of `slice/project-stances` says who reads a project's records and who acts in
// it; to anybody else a record is as one never made. What a record names is shown by `Showing` alone, which remembers
// whether something of it was withheld.
import type {
  CapabilityMissing,
  NotAParticipant,
  NotASession,
  NotJoined,
  ProjectAbsent,
} from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Evidence } from "@civicsmith/slice-determinations";
import { gate, type ProjectGate, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import type { State } from "./state.ts";
import { type Refusal, refuse } from "./values.ts";

/** How the call reads a project's records, or `null` where it may not. */
export function readsProject(state: State, ctx: CallContext, project: unknown): ProjectGate["reads"] | null {
  const read = gate(state.given.stances, ctx, project);
  return read.ok ? read.value.reads : null;
}

/** Why a call is no member's act at all, whatever it is on. */
export function actRefused(state: State, ctx: CallContext): Refusal<NotASession | CapabilityMissing> | null {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return refuse("not_a_session");
  return state.given.contribute(ctx) ? null : refuse("capability_missing");
}
/** Why a member may not act in a project, or `null`. */
// canon:6yerxn — A member takes every act that commits the team
export function mayAct(
  state: State,
  ctx: CallContext,
  project: unknown,
): Refusal<NotASession | CapabilityMissing | ProjectAbsent | NotAParticipant | NotJoined> | null {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refused;
  const let_in = gate(state.given.stances, ctx, project);
  if (!let_in.ok) return refuse(let_in.code);
  const { acts } = let_in.value;
  return acts.may ? null : refuse(acts.why);
}

/** What a call that reads a project's records may see of the things one names. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export class Showing {
  readonly state: State;
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly reads: ProjectGate["reads"];
  /** Whether anything asked of this one so far is withheld. */
  withheld = false;
  constructor(state: State, ctx: CallContext, project: Id<string>, reads: ProjectGate["reads"]) {
    this.state = state;
    this.ctx = ctx;
    this.project = project;
    this.reads = reads;
  }
  /** Whether a thing, or an act's words, would tell this call of a source. */
  tells(what: string): boolean {
    return this.reads === "opened" && tellsOfSource(this.state.given.stances, this.project, what, []);
  }
  /** Whether the call may be told of each, in the order given. */
  sees(things: readonly Id<string>[]): readonly boolean[] {
    const seen = thingsSeen(this.state.given.stances, this.ctx, things).map(
      (one, n) => (one === "seen" || one === "gone") && !this.tells(things[n] as string),
    );
    if (seen.includes(false)) this.withheld = true;
    return seen;
  }
  /** What of the evidence the call may be told of. */
  evidence(of: readonly Evidence[]): readonly Evidence[] {
    const seen = this.sees(of.map(thingOf));
    return of.filter((_, n) => seen[n]);
  }
}

/** The thing that a piece of evidence is taken from: its document, or the question. */
export const thingOf = (one: Evidence): Id<string> => ("piece" in one ? one.piece.document : one.question);
