// What a call may see. One is made for each call: it remembers what it asked of other packages, since a list names the
// same few things again and again.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import { projectsDrawing, type Question, questionOf } from "@civicsmith/slice-inquiry";
import { type Entity, entityOf } from "@civicsmith/substrate-entities";
import type { Matter, MatterAsked } from "../contract.ts";
import { hypothesisId } from "./ids.ts";
import type { UnderstandingState } from "./state.ts";
import { ASPIRATION, HYPOTHESIS, NAMED } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** What a hypothesis is never about, by the prefix of its id: another hypothesis, a conflict, an aspiration, a goal. */
const NEVER_A_MATTER = /^(HYP|CTD|ASP|GOAL)-/;

export class Eyes {
  readonly state: UnderstandingState;
  readonly ctx: CallContext;
  readonly #kept = new Map<string, unknown>();
  #whole: Eyes | null = null;

  constructor(state: UnderstandingState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }
  /** Eyes that see the whole record. What is read with them is told to nobody who may not see it. */
  get whole(): Eyes {
    this.#whole ??= new Eyes(this.state, this.state.given.whole());
    return this.#whole;
  }
  /** What was asked once, asked no more by this call. */
  once<T>(of: string, key: string, ask: () => T): T {
    const name = `${of} ${key}`;
    if (this.#kept.has(name)) return this.#kept.get(name) as T;
    const found = ask();
    this.#kept.set(name, found);
    return found;
  }

  // ---- things of the record ----

  /** Whether the record holds a thing that the call may see. */
  thing(id: string): boolean {
    return this.once("thing", id, () => heldAndVisible(this.state.given.record, this.ctx, id as Id<string>).ok);
  }
  entity(id: string): Entity | null {
    return this.once("entity", id, () => {
      const read = entityOf(this.state.given.entities, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }
  piece({ document, address }: { readonly document: string; readonly address: string }): boolean {
    return this.once("piece", `${document} ${address}`, () => {
      const [found = null] = contentNamed(this.state.given.contents, this.ctx, [{ document, address } as PieceNamed]);
      return found !== null;
    });
  }
  /** Whether what an id names is held, by the record or in the registry, and the call may see it. */
  held(id: string): boolean {
    if (id.startsWith("ENT-")) return this.entity(id) !== null;
    return id.startsWith("INQ-") ? this.question(id) !== null : this.thing(id);
  }
  /** Whether the call may see what a leg names. */
  target(target: LegTarget): boolean {
    switch (target.kind) {
      case "content":
        return this.piece(target);
      case "inquiry":
        return this.question(target.inquiry) !== null;
      case "standard":
        return this.thing(target.norm);
      case "calculation":
        return this.thing(target.calculation);
      case "occurrence":
        return this.thing(target.obligation);
      case "derived_connection":
        return this.held(target.from) && this.held(target.to);
      default:
        // What is published, by this team or another, every member may read.
        return true;
    }
  }
  matter(matter: Matter): boolean {
    return "record" in matter ? this.held(matter.record) : this.piece(matter.piece);
  }
  /** What an act names, read, or `null` for what is not held, may not be seen, or is nothing a hypothesis is about. */
  // canon:7rr71v — A hypothesis is never a leg, and a chain through one is a lead
  matterAsked(asked: MatterAsked): Matter | null {
    if ("record" in asked && NEVER_A_MATTER.test(asked.record)) return null;
    const matter = asked as Matter;
    return this.matter(matter) ? matter : null;
  }

  // ---- questions and projects ----

  question(id: string): Question | null {
    return this.once("question", id, () => {
      const read = questionOf(this.state.given.inquiries, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }
  /** What every project makes of a question. It applies no sight: what it names is told to nobody by itself. */
  drawings(question: string): ReturnType<typeof projectsDrawing> {
    return this.once("drawings", question, () => projectsDrawing(this.state.given.inquiries, question as Id<string>));
  }
  /** Whether the call reads a project's own thinking. */
  reads(project: string): boolean {
    const { projects } = this.ctx.sight;
    return projects === "all" || (projects as readonly string[]).includes(project);
  }
  /** Whether the call may learn that a project is there. */
  learnsOf(project: string): boolean {
    return this.once("fence", project, () => this.state.given.fence(this.ctx, project as Id<string>) === "open");
  }
  /** Whether the caller takes part in a project. */
  takesPart(project: string): boolean {
    return this.once("part", project, () => {
      const held = this.state.given.position(this.ctx, project as Id<string>);
      return held === "joined" || held === "owner";
    });
  }
  /** Whether a project is hidden now; one that is gone hides what was its for good. */
  hides(project: string): boolean {
    return this.once("hidden", project, () => this.state.given.hidden(project as Id<string>)?.hidden ?? true);
  }
  /** Whether the call may see what was made for a project: while that is hidden, as whoever sees its thinking does;
   *  else as whoever may learn of it does, and once it was purged nobody. */
  // canon:wtjztg — The evidence stays shared, with named exceptions
  madeFor(project: string | null): boolean {
    if (project === null) return true;
    if (this.state.given.hidden(project as Id<string>) === null) return false;
    return this.reads(project) || (!this.hides(project) && this.learnsOf(project));
  }
  /** The project something is kept to because that is hidden now, `null` for none. */
  keptTo(project: string | null): Id<string> | null {
    return project !== null && this.hides(project) ? (project as Id<string>) : null;
  }

  // ---- what is kept here ----

  /** Whether the call may see everything any form of a hypothesis or a proposal named. */
  namedBy(holder: string): boolean {
    return this.once("named", holder, () =>
      this.state
        .rows(sql`SELECT named, address FROM ${NAMED} WHERE holder = ${holder}`)
        .every(({ named, address }) =>
          address === "" ? this.held(String(named)) : this.piece({ document: String(named), address: String(address) }),
        ),
    );
  }
  /** Whether the call may see what stands in a question for a project, or for none, and names what it names. */
  standsSeen(row: Row, holder: string): boolean {
    return (
      this.madeFor(textOrNull(row.project)) && this.question(String(row.question)) !== null && this.namedBy(holder)
    );
  }
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  hypothesis(value: unknown): Row | null {
    const id = hypothesisId(value);
    if (id === null) return null;
    const row = this.state.row(sql`SELECT * FROM ${HYPOTHESIS} WHERE hypothesis = ${id}`);
    return row !== null && this.standsSeen(row, id) ? row : null;
  }
  aspiration(id: string): Row | null {
    return this.once("aspiration", id, () => {
      const row = this.state.row(sql`SELECT * FROM ${ASPIRATION} WHERE aspiration = ${id}`);
      const project = textOrNull(row?.project);
      return row !== null && (project === null || this.learnsOf(project)) ? row : null;
    });
  }
}
