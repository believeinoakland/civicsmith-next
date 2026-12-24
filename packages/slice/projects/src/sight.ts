// Who reaches a project's work, and what one call may see of what that work names.
import type { NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, heldAndVisible } from "@civicsmith/kernel-record";
import type { Actor } from "@civicsmith/kernel-store";
import { type Question, questionOf } from "@civicsmith/slice-inquiry";
import { stepOf } from "@civicsmith/slice-steps";
import { type Entity, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { Act } from "./acts.ts";
import { type Book, bookOf, booksOf } from "./books.ts";
import { accept, type Judged, refuse, remembered } from "./outcome.ts";
import { foldStance, type Stance } from "./stance.ts";
import type { ProjectsState, Shelf } from "./state.ts";
import { idOf } from "./values.ts";
import { Said, wordRows } from "./words.ts";
import { foldWork, type Work } from "./work.ts";

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Whether the call sees the project in full. */
export const seesInFull = ({ sight }: CallContext, project: string): boolean =>
  sight.projects === "all" || sight.projects.some((one) => one === project);

/** Whether a project is held at all: an id is asked of its owners' reader, which knows each. */
const isHeld = (state: ProjectsState, project: string): boolean =>
  project !== "" && state.given.owners(idOf(project)) !== null;

/** Why a call is let read no project's thinking. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
// canon:pf47py — An invited member who tries a joined member's act is told only joined members may, and to accept the invitation to proceed
function shutTo(state: ProjectsState, ctx: CallContext, project: string): C.NotForYou {
  switch (state.given.position(ctx, idOf(project))) {
    case null:
      return "project_absent";
    case "invited":
      return "not_joined";
    default:
      return "not_a_participant";
  }
}

export type StanceHeld = { readonly book: Book; readonly stance: Stance };

/** A project's work as one call reads it. */
export class Reading {
  readonly state: ProjectsState;
  readonly shelf: Shelf;
  readonly ctx: CallContext;
  readonly eyes: Eyes;
  /** Judges what a published case keeps back, for a reader who takes no part in the project; `null` for one who does. */
  readonly #tells: ((what: string) => boolean) | null;
  #stances: readonly StanceHeld[] | null = null;
  #work: { readonly book: Book | null; readonly work: Work } | null = null;

  constructor(shelf: Shelf, ctx: CallContext, tells: ((what: string) => boolean) | null) {
    this.state = shelf.state;
    this.shelf = shelf;
    this.ctx = ctx;
    this.eyes = new Eyes(shelf, ctx);
    this.#tells = tells;
  }

  get project(): Id<string> {
    return this.shelf.project;
  }
  /** Whether a thing, or an act, would tell of a source that a published case withholds. */
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  tellsOfSource(what: string): boolean {
    return this.#tells?.(what) ?? false;
  }
  /** What the project holds on each question it ever drew on, read once for the call. */
  stances(): readonly StanceHeld[] {
    this.#stances ??= booksOf(this.shelf, "stance").map((book) => ({ book, stance: foldStance(book.acts) }));
    return this.#stances;
  }
  stance(question: string): StanceHeld | null {
    return this.stances().find(({ stance }) => stance.question === question) ?? null;
  }
  work(): { readonly book: Book | null; readonly work: Work } {
    if (this.#work === null) {
      const book = bookOf(this.shelf, "work");
      this.#work = { book, work: foldWork(book?.acts ?? []) };
    }
    return this.#work;
  }
  /** The project as this package reads it itself: by it a thing that is gone is told from one that is withheld. */
  asWhole(): Reading {
    return new Reading(this.shelf, this.shelf.whole, null);
  }
  /** The project as the same call reads it after a write. */
  again(): Reading {
    return new Reading(this.shelf, this.ctx, this.#tells);
  }

  /** The words of the project, or of one bundle of it. */
  said(bundle: string | null = null, withdrawn: ReadonlySet<string> = new Set()): Said {
    return new Said(wordRows(this.shelf, bundle), withdrawn, (act) => this.tellsOfSource(act));
  }
}

/** A project's work, for a call that may read it: one that sees the project in full, the assistant in a run over it
 *  among them, or any member's session once the project's thinking was opened to the team. */
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export function readAs(state: ProjectsState, ctx: CallContext, project: string): Judged<Reading, C.NotForYou> {
  if (!isHeld(state, project)) return refuse("project_absent");
  const id = idOf(project);
  const position = state.given.position(ctx, id);
  const takesPart = position === "joined" || position === "owner";
  const opened = takesPart || !isSession(ctx) ? null : (state.opened?.(id) ?? null);
  const isOpened = opened !== null && opened.to !== "closed";
  if (!takesPart && !seesInFull(ctx, project) && !isOpened) return refuse(shutTo(state, ctx, project));
  const tells = isOpened ? (what: string) => opened.tellsOfSource(idOf(what), []) : null;
  return accept(new Reading(state.shelf(id), ctx, tells));
}

export type ActCodes = NotASession | "capability_missing" | C.NotForYou;
export type OwnerCodes = NotASession | C.NotForYou | NotAnOwner;

/** A project's work, for a member who has joined it and acts in their own session. */
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
export function joinedAs(
  state: ProjectsState,
  ctx: CallContext,
  project: string,
): Judged<Reading, NotASession | C.NotForYou> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const position = isHeld(state, project) ? state.given.position(ctx, idOf(project)) : null;
  if (position !== "joined" && position !== "owner")
    return refuse(position === null ? "project_absent" : shutTo(state, ctx, project));
  return accept(new Reading(state.shelf(idOf(project)), ctx, null));
}
/** As `joinedAs`, for an act that needs the contribute capability too. */
export function actsAs(state: ProjectsState, ctx: CallContext, project: string): Judged<Reading, ActCodes> {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  return joinedAs(state, ctx, project);
}
/** As `joinedAs`, for an owner's act, which needs no capability besides. */
// canon:y7gep2 — Authority over a project belongs to its owners
export function ownsAs(state: ProjectsState, ctx: CallContext, project: string): Judged<Reading, OwnerCodes> {
  const reading = joinedAs(state, ctx, project);
  if (!reading.ok) return reading;
  return state.given.position(ctx, idOf(project)) === "owner" ? reading : refuse("not_an_owner");
}

/** What one call may see of what a project's work names, each thing asked of its owner once. */
export class Eyes {
  readonly shelf: Shelf;
  readonly ctx: CallContext;
  readonly #questions = new Map<string, Question | null>();
  readonly #things = new Map<string, boolean>();
  readonly #entities = new Map<string, Entity | null>();
  readonly #steps = new Map<string, ReturnType<typeof stepRead>>();

  constructor(shelf: Shelf, ctx: CallContext) {
    this.shelf = shelf;
    this.ctx = ctx;
  }

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  question(id: string): Question | null {
    return remembered(this.#questions, id, () => {
      const read = questionOf(this.shelf.state.given.inquiries, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }
  step(id: string) {
    return remembered(this.#steps, id, () => stepRead(this.shelf, this.ctx, id));
  }
  entity(id: string): Entity | null {
    return remembered(this.#entities, id, () => {
      const read = entityOf(this.shelf.state.given.entities, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }
  /** Whether the record, or the registry of entities, holds a thing the call may see. */
  thing(id: string): boolean {
    return remembered(
      this.#things,
      id,
      () => heldAndVisible(this.shelf.record, this.ctx, idOf(id)).ok || this.entity(id) !== null,
    );
  }
  /** As `thing`, or something the record held once, whose history the call may still see. */
  everSeen(id: string): boolean {
    return this.thing(id) || bundleHistory(this.shelf.record, this.ctx, idOf(id), 0, 1).ok;
  }
  selected(one: C.Selected): boolean {
    return this.thing("record" in one ? one.record : one.piece.document);
  }
  waited(one: C.WaitsFor): boolean {
    return "question" in one ? this.question(one.question) !== null : this.step(one.step) !== null;
  }
}
const stepRead = (shelf: Shelf, ctx: CallContext, id: string) => {
  const read = stepOf(shelf.state.given.steps, ctx, id);
  return read.ok ? read.value : null;
};

/** What the record holds, whoever may see it: by it a thing that is gone is told from one that is withheld. */
export const wholeEyes = (shelf: Shelf): Eyes => new Eyes(shelf, shelf.whole);

/** Whether a member has joined the project and is still on the team. */
export const isStillIn = ({ state, project }: Shelf, member: Actor): boolean =>
  state.given.activeMember(member) && state.given.joined(project, member);

export const whoAndWhen = ({ by, at }: Act): Pick<Act, "by" | "at"> => ({ by, at });
