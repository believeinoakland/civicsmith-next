// What a call may see of steps and of what stands on them. One is made for each call, and remembers what it asked of
// other packages, since a page names the same few things again and again.
import { heldAt } from "@civicsmith/intake-review";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { INQUIRY_ID, type QuestionId, questionOf, questionSeen } from "@civicsmith/slice-inquiry";
import { type Look, type LookId, readLead, readLook } from "@civicsmith/slice-looks";
import { ENTITY_ID, entitySeen } from "@civicsmith/substrate-entities";
import type { Product } from "../contract.ts";
import { type StepsState, seesProject } from "./state.ts";
import { type Step, servedBy, stepHeld } from "./step.ts";
import { FOUND, LOOK } from "./tables.ts";

const isEntity = (id: string): boolean => parseId(ENTITY_ID, id).ok;

export class Eyes {
  readonly state: StepsState;
  readonly ctx: CallContext;
  readonly #things = new Map<string, boolean>();
  readonly #entities = new Map<string, boolean>();
  readonly #named = new Map<string, boolean>();
  readonly #looks = new Map<string, Look | null>();
  readonly #laters = new Map<string, { readonly row: Row; readonly found: Look } | null>();
  readonly #actions = new Map<string, boolean>();
  readonly #leads = new Map<string, boolean>();

  constructor(state: StepsState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }

  /** Whether nothing of a document is ever kept from the call: a member's, signed in or away, and the scheduler's own,
   *  which answers nobody. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  get isGivenAll(): boolean {
    const { class: is, session, away } = this.ctx;
    return away || is === "scheduler" || (is === "interface" && session !== null);
  }

  /** Whether the record holds a thing, a question among them, that the call may see. An entity is none, though the record
   *  answers one to every call: `entity` judges it. */
  thing(id: string): boolean {
    if (isEntity(id)) return false;
    // A question that stands in an AI's words is there only for whoever may be told them, which the record can't say.
    return remembered(this.#things, id, () =>
      parseId(INQUIRY_ID, id).ok
        ? questionSeen(this.state.given.inquiries, this.ctx, id)
        : heldAndVisible(this.state.given.record, this.ctx, id as Id<string>).ok,
    );
  }

  /** Whether an id names an entity the call may be told a look was for, as the log judges it too. Asked only of what a look names as one, or found by its id alone:
   *  never of a document or a question. */
  entity(id: string): boolean {
    return remembered(this.#entities, id, () => entitySeen(this.state.given.entities, this.ctx, id));
  }

  /** Whether an id names anything a look or a step may have found by it that the call may be told was found. An entity
   *  is judged by the registry alone, since a find tells that somebody looked into it. */
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  record(id: string): boolean {
    return isEntity(id) ? this.entity(id) : this.thing(id);
  }

  /** Whether the call may see a step, by where it was taken alone. */
  // canon:emcsgr — Who sees a step on questions, a step in a project, and a step for the team
  // canon:ccqk4y — A step is seen wherever it is taken, and one in a hidden project names no project
  sees(step: Step): boolean {
    if (this.ctx.class === "stranger") return false;
    if (step.place === "team") return true;
    if (step.place === "project") return step.bundle !== null && seesProject(this.ctx, step.bundle);
    return servedBy(this.state, step.id).some((question) => this.thing(question));
  }
  /** The step of an id, `null` where none is held that the call may see. */
  step(id: string): Step | null {
    const step = stepHeld(this.state, id);
    return step !== null && this.sees(step) ? step : null;
  }

  /** The questions a step serves that the call may see. */
  // canon:m3nb22 — A count is a disclosure
  questions(step: string): readonly QuestionId[] {
    return servedBy(this.state, step).filter((question) => this.thing(question));
  }

  /** A project that something was done in, where it may be named: a hidden one is named to nobody, its own members
   *  among them, and one kept from the assistant not to it. */
  // canon:1249ha — Questions and some notices name the discoverable projects that draw on them
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  named(project: Id<string> | null): Id<string> | null {
    if (project === null) return null;
    const { hidden, fence } = this.state.given;
    const may = remembered(
      this.#named,
      project,
      () => hidden(project)?.hidden === false && fence(this.ctx, project) === "open",
    );
    return may ? project : null;
  }

  /** A look as the log answers it to the call, `null` where it withholds it. */
  look(id: string): Look | null {
    return remembered(this.#looks, id, () => {
      const read = readLook(this.state.given.looks, this.ctx, id as LookId);
      return read.ok ? read.value : null;
    });
  }

  /** The first of the later looks that found what a look of a step's had not that the call may see, with the row that
   *  brought it. None is told of a look at a reference whose words are kept from the call: a run could tell by it whether
   *  words that it guessed stand in the text. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
  later(look: string): { readonly row: Row; readonly found: Look } | null {
    return remembered(this.#laters, look, () => {
      if (!this.isGivenAll && this.#isAtKept(look)) return null;
      for (const row of this.state.rows(sql`SELECT * FROM ${FOUND} WHERE look = ${look} ORDER BY n`)) {
        const found = this.look(String(row.found));
        if (found !== null) return { row, found };
      }
      return null;
    });
  }

  /** Whether a look of a step's was at a reference whose words are kept from the call, as the log says it. */
  #isAtKept(look: string): boolean {
    const held = this.state.row(sql`SELECT logged FROM ${LOOK} WHERE look = ${look}`);
    const subject = held?.logged == null ? undefined : this.look(String(held.logged))?.subject;
    return subject?.kind === "reference" && subject.membersOnly === true;
  }

  /** Whether the call may see an action: none while no reader is registered, nor where the reader fails. */
  action(id: string): boolean {
    return remembered(this.#actions, id, () => {
      try {
        return this.state.actions?.seen(this.ctx, id as Id<string>) === true;
      } catch {
        return false;
      }
    });
  }

  async lead(id: string): Promise<boolean> {
    const known = this.#leads.get(id);
    if (known !== undefined) return known;
    const read = await call(this.state.given.ops, this.ctx, readLead, { lead: id, after: null, limit: 1 });
    this.#leads.set(id, read.ok);
    return read.ok;
  }

  /** Whether the call may see something a step brought. A piece is seen with its document. */
  async product(product: Product): Promise<boolean> {
    if ("lead" in product) return this.lead(product.lead);
    return "record" in product ? this.record(product.record) : this.thing(product.piece.document);
  }

  /** Whether the call may see a capture, by any document it is held as. */
  async capture(digest: string): Promise<boolean> {
    const asked = { at: { capture: digest }, after: null, limit: 1 };
    const read = await call(this.state.given.ops, this.ctx, heldAt, asked);
    return read.ok && read.value.items.length > 0;
  }
}

function remembered<T>(held: Map<string, T>, key: string, ask: () => T): T {
  const known = held.get(key);
  if (known !== undefined) return known;
  const found = ask();
  held.set(key, found);
  return found;
}

/** The projects a question is limited to, as the call may see them; `null` for one that is the team's. */
export function limitedTo(state: StepsState, ctx: CallContext, question: string): readonly string[] | null {
  const read = questionOf(state.given.inquiries, ctx, question);
  return read.ok ? read.value.limitedTo : null;
}

/** Whether somebody outside all of these projects sees a step, whoever is asking. */
export function isSeenOutside(state: StepsState, step: Step, within: readonly string[]): boolean {
  if (step.place === "team") return true;
  if (step.place === "project") return step.bundle === null || !within.includes(step.bundle);
  return servedBy(state, step.id).some((question) => {
    const limits = wholeRestriction(state.given.record, question);
    return limits === null || !limits.every((project) => within.includes(project));
  });
}
