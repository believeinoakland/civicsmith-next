// What a call may see of the records here and of what they name. One is made for each call, and remembers what it asked
// of other packages, since a page names the same few things again and again.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { type Content, contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import { type Question, type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import type { ActId } from "@civicsmith/slice-projects";
import { type Event, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type Determination, determinationHeld, pieceKey, type Slot } from "./held.ts";
import { type DeterminationsState, isSession, seesProject } from "./state.ts";
import { WORDS } from "./tables.ts";

export class Eyes {
  readonly state: DeterminationsState;
  readonly ctx: CallContext;
  #whole: Eyes | null = null;
  readonly #things = new Map<string, boolean>();
  readonly #pieces = new Map<string, Content | null>();
  readonly #events = new Map<string, Event | null>();
  readonly #questions = new Map<string, Question | null>();
  readonly #words = new Map<string, ReadonlyMap<string, string>>();

  constructor(state: DeterminationsState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }

  /** The same record as nobody's sight narrows it, by which what moved is known before it is asked who may be told. */
  get whole(): Eyes {
    this.#whole ??= new Eyes(this.state, this.state.given.whole());
    return this.#whole;
  }

  /** Whether the record holds a thing that the call may see. */
  thing(id: string): boolean {
    return remembered(this.#things, id, () => heldAndVisible(this.state.given.record, this.ctx, id as Id<string>).ok);
  }
  piece(piece: PieceNamed): Content | null {
    return remembered(this.#pieces, pieceKey(piece), () =>
      this.thing(piece.document) ? (contentNamed(this.state.given.contents, this.ctx, [piece])[0] ?? null) : null,
    );
  }
  event(id: string): Event | null {
    return remembered(this.#events, id, () => {
      const read = eventOf(this.state.given.time, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }
  question(id: string): Question | null {
    return remembered(this.#questions, id, () => {
      const read = questionOf(this.state.given.inquiries, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }
  words(slot: Slot): string | null {
    const texts = remembered(
      this.#words,
      slot.act,
      () =>
        new Map(
          this.state
            .rows(sql`SELECT place, words FROM ${WORDS} WHERE act = ${slot.act}`)
            .map((row) => [String(row.place), String(row.words)]),
        ),
    );
    return texts.get(slot.place) ?? null;
  }

  /** How the call sees a project's records: as one who may see its thinking, as one it was opened to, or not at all. */
  // canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
  // canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
  sees(project: string): "inside" | "opened" | null {
    if (seesProject(this.ctx, project)) return "inside";
    if (!isSession(this.ctx)) return null;
    const to = this.state.opened?.(project as Id<string>)?.to ?? "closed";
    return to === "closed" ? null : "opened";
  }
  determination(id: string): Determination | null {
    const held = determinationHeld(this.state, id);
    return held !== null && this.sees(held.project) !== null ? held : null;
  }
  view(project: string): View {
    return new View(this, project);
  }
}

function remembered<T>(held: Map<string, T>, key: string, ask: () => T): T {
  const known = held.get(key);
  if (known !== undefined) return known;
  const found = ask();
  held.set(key, found);
  return found;
}

/** One record as a call reads it. Whatever it leaves out, since the call may not see it or it would tell of a source,
 *  sets `withheld`, which is all that is said of it. */
// canon:m3nb22 — A count is a disclosure
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export class View {
  readonly eyes: Eyes;
  readonly #tells: (what: string) => boolean;
  withheld = false;

  constructor(eyes: Eyes, project: string) {
    this.eyes = eyes;
    const opened = eyes.sees(project) === "opened" ? eyes.state.opened?.(project as Id<string>) : null;
    this.#tells = opened == null ? () => false : (what) => opened.tellsOfSource(what as ActId | Id<string>, []);
  }

  /** Whether a thing would tell of a source, and so is withheld from this call. */
  covers(id: string): boolean {
    return this.#tells(id);
  }
  /** The value where the call may see it, and otherwise `null`, saying so. */
  shown<T>(value: T, seen: boolean): T | null {
    if (seen) return value;
    this.withheld = true;
    return null;
  }
  thing<T extends string>(id: T): T | null {
    return this.shown(id, !this.#tells(id) && this.eyes.thing(id));
  }
  event(id: string): Event | null {
    const event = this.#tells(id) ? null : this.eyes.event(id);
    return this.shown(event, event !== null);
  }
  /** An entity is under no project, and is withheld only where it would tell of a source. */
  entity<T extends string>(id: T): T | null {
    return this.shown(id, !this.#tells(id));
  }
  determination<T extends string>(id: T): T | null {
    return this.shown(id, !this.#tells(id) && this.eyes.determination(id) !== null);
  }
  piece(piece: PieceNamed): PieceNamed | null {
    return this.shown(piece, !this.#tells(piece.document) && this.eyes.piece(piece) !== null);
  }
  pieces(pieces: readonly PieceNamed[]): readonly PieceNamed[] {
    return pieces.filter((piece) => this.piece(piece) !== null);
  }
  question(id: QuestionId): QuestionId | null {
    return this.shown(id, !this.#tells(id) && this.eyes.question(id) !== null);
  }
  evidence(shown: readonly C.Evidence[]): readonly C.Evidence[] {
    return shown.filter((one) => ("piece" in one ? this.piece(one.piece) : this.question(one.question)) !== null);
  }
  written(slot: Slot): C.Written {
    const { act, drafted } = slot;
    if (this.#tells(act)) {
      this.withheld = true;
      return { act, words: null, drafted: null };
    }
    return { act, words: this.eyes.words(slot), drafted };
  }
  writtenOrNull(slot: Slot | null): C.Written | null {
    return slot === null ? null : this.written(slot);
  }
}
