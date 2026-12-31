// Who may read a project's own thinking and who may act in it, and how far a published case opened it. Nothing else in
// this package or above it judges either.
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { Joining, State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** What the gate knows of a caller. `place` is their position as participation; `sees`, whether their sight holds the
 *  project in full; `opened`, whether a published case opened it to the team. */
type Caller = {
  readonly held: boolean;
  readonly class: CallContext["class"];
  readonly inSession: boolean;
  readonly place: "uninvited" | "invited" | "joined" | "owner" | null;
  readonly sees: boolean;
  readonly opened: boolean;
};
type Why = Extract<C.ProjectGate["acts"], { readonly may: false }>["why"];
type Row = {
  readonly fits: (caller: Caller) => boolean;
  readonly reads: C.ProjectGate["reads"] | C.NotForYou;
  /** Why they may not act; `null` where they may. A member with no session of their own has that for the reason. */
  readonly why: Why | null;
};
const isMember = (caller: Caller): boolean => caller.class === "interface";
const hasJoined = ({ place }: Caller): boolean => place === "joined" || place === "owner";

/** The table of the contract's section, whose first line that fits answers. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
// canon:pf47py — An invited member who tries a joined member's act is told only joined members may, and to accept the invitation to proceed
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:9vkpjy — Every act on a project checks the actor's own position
export const GATE: readonly Row[] = [
  { fits: ({ held }) => !held, reads: "project_absent", why: null },
  { fits: (caller) => caller.class === "scheduler", reads: "sees", why: "not_a_session" },
  { fits: (caller) => caller.class === "assistant" && hasJoined(caller), reads: "part", why: "not_a_session" },
  // The assistant in any other run, the operator, and a caller with no credential.
  { fits: (caller) => !isMember(caller), reads: "project_absent", why: null },
  { fits: hasJoined, reads: "part", why: null },
  { fits: ({ sees, place }) => sees && place === "invited", reads: "sees", why: "not_joined" },
  { fits: ({ sees }) => sees, reads: "sees", why: "not_a_participant" },
  { fits: ({ opened, place }) => opened && place === "invited", reads: "opened", why: "not_joined" },
  { fits: ({ opened }) => opened, reads: "opened", why: "not_a_participant" },
  { fits: ({ place }) => place === "invited", reads: "not_joined", why: null },
  { fits: ({ place }) => place === "uninvited", reads: "not_a_participant", why: null },
  { fits: () => true, reads: "project_absent", why: null },
];
const isRefusal = (reads: Row["reads"]): reads is C.NotForYou =>
  reads === "project_absent" || reads === "not_a_participant" || reads === "not_joined";

/** What the slot says of a project; `null` where nothing fills it or it can't be read, which is taken as closed. */
const openedOf = (state: State, project: Id<string>): ReturnType<C.OpenedReader> => state.opened?.(project) ?? null;

export const gate: typeof C.gate = (stances, ctx, project) => {
  const state = State.of(stances);
  const { given } = state;
  const named = (typeof project === "string" ? project : "") as Id<string>;
  const { sight } = ctx;
  // Of a name that is no project's nothing more is asked: whoever tells what a case opened would open its scope.
  const held = given.owners(named) !== null;
  const to = (held ? openedOf(state, named)?.to : null) ?? "closed";
  const caller: Caller = {
    held,
    class: ctx.class,
    inSession: ctx.session !== null && !ctx.away,
    place: given.position(ctx, named),
    sees: sight.projects === "all" || sight.projects.includes(named),
    opened: to !== "closed",
  };
  const row = GATE.find((one) => one.fits(caller));
  if (row === undefined) return refuse("project_absent");
  const { reads } = row;
  if (isRefusal(reads)) return refuse(reads);
  const why = caller.inSession ? row.why : "not_a_session";
  return accept({
    project: named,
    reads,
    acts: why === null ? { may: true, owns: caller.place === "owner" } : { may: false, why },
  });
};

type ActRefusal = C.NotForYou | Why | "not_an_owner" | "capability_missing";
/** The project a member's act is in, or why they may not do it: an owner's asks for ownership alone, and any other for
 *  having joined and for the capability to contribute. Asked again in the transaction that writes. */
// canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
// canon:y7gep2 — Authority over a project belongs to its owners
export function actingIn(
  state: State,
  ctx: CallContext,
  project: unknown,
  by: "owner",
): Outcome<Id<string>, Exclude<ActRefusal, "capability_missing">>;
export function actingIn(
  state: State,
  ctx: CallContext,
  project: unknown,
  by: "member",
): Outcome<Id<string>, Exclude<ActRefusal, "not_an_owner">>;
export function actingIn(
  state: State,
  ctx: CallContext,
  project: unknown,
  by: "owner" | "member",
): Outcome<Id<string>, ActRefusal> {
  const judged = gate(state as unknown as C.ProjectStances, ctx, project);
  if (!judged.ok) return judged;
  const { acts } = judged.value;
  if (!acts.may) return refuse(acts.why);
  if (by === "owner") return acts.owns ? accept(judged.value.project) : refuse("not_an_owner");
  return state.given.contribute(ctx) ? accept(judged.value.project) : refuse("capability_missing");
}

/** Who reads, and what is kept from them besides: only a caller whom a published case alone let in is kept from what
 *  would tell of a source that the case withholds. */
export type Eyes = {
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly reads: C.ProjectGate["reads"];
  /** Whether what is read goes to the public, so that nothing limited to anybody is told. */
  readonly everybodys: boolean;
  /** Whether anything is kept from this reader for a source's sake at all. */
  readonly keepsSources: boolean;
  /** Whether an act's words, or a thing the record holds, are kept from this reader for a source's sake. */
  readonly tells: (what: string) => boolean;
};
export function eyesOf(state: State, ctx: CallContext, project: unknown): Outcome<Eyes, C.NotForYou> {
  const judged = gate(state as unknown as C.ProjectStances, ctx, project);
  if (!judged.ok) return judged;
  const { project: named, reads } = judged.value;
  const keepsSources = reads === "opened";
  return accept({
    ...{ ctx, project: named, reads, everybodys: false, keepsSources },
    tells: (what) => keepsSources && tells(state, named, what, []),
  });
}

const tells = (state: State, project: Id<string>, what: string, composing: readonly Sha256Hex[]): boolean =>
  openedOf(state, project)?.tellsOfSource(what, composing) ?? true;
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const tellsOfSource: typeof C.tellsOfSource = (stances, project, what, composing) =>
  tells(State.of(stances), project, what, composing);

export const registerOpened: typeof C.registerOpened = (stances, reader) => {
  const state = State.of(stances);
  if (state.opened !== null) return refuse("slot_filled");
  state.opened = reader;
  return accept(true);
};
export const registerLife: typeof C.registerLife = (joining, reader) => {
  const state = Joining.of(joining);
  if (state.life !== null) return refuse("slot_filled");
  state.life = reader;
  return accept(true);
};
export const lifeOf: typeof C.lifeOf = (stances, project) => State.of(stances).life?.(project) ?? null;
