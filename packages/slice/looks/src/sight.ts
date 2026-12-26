// What one call may see: the things a row of the log names, the acts looks were made under, and leads. One is made for
// each call and remembers what it asked, since a page of the log names the same few things again and again.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { registeredHomes } from "@civicsmith/kernel-provenance";
import { bundleHistory, heldAndVisible, purgedBundle } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { ActAuthorityKind, KeptReader } from "../contract.ts";
import type { Named } from "./rows.ts";
import type { LooksState } from "./state.ts";
import { LEAD, LEAD_SHARE, LEAD_WORDS } from "./tables.ts";

/** How a thing a row names stands to the call: seen; purged since, which only a call with no member behind it is told;
 *  or hidden, which a thing never held is too. */
export type Standing = "seen" | "purged" | "hidden";

/** Whether what a row names by an id was purged. */
export const purgedNow = (state: LooksState, id: string): boolean => purgedBundle(state.record, id as Id<string>);

/** The documents the register names as a capture's homes now, whoever may see each; none where it names none. */
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
export function homesNow(state: LooksState, capture: string): readonly string[] {
  const found = registeredHomes(state.provenance, capture as Sha256Hex);
  return found.home === "held" ? found.documents : [];
}

/** The homes a row's capture is judged by: those it had when the row was recorded, or, where it had none then, those
 *  held now. */
export const homesJudged = (state: LooksState, capture: string, homes: readonly string[]): readonly string[] =>
  homes.length > 0 ? homes : homesNow(state, capture);

/** What whoever sees a row must see: one of the things in each set. A capture is seen by any of its homes; one that has
 *  none is seen by nobody yet, and stands for itself. */
const needsOf = (
  state: LooksState,
  { ids, entities, records, act, captures }: Named,
): readonly (readonly string[])[] => [
  ...[...ids, ...entities, ...records].map((id) => [id]),
  ...(act === null ? [] : [[act]]),
  ...captures.map(({ capture, homes }) => {
    const judged = homesJudged(state, capture, homes);
    return judged.length > 0 ? judged : [capture];
  }),
];
/** Whether whoever sees one row sees the other too, by what each names. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export function seenWith(state: LooksState, one: Named, other: Named): boolean {
  const seen = needsOf(state, one);
  return needsOf(state, other).every((need) => seen.some((had) => had.every((thing) => need.includes(thing))));
}

/** The leads a call may read: those it wrote, and those shared with these projects. */
export type Reach = { readonly author: string | null; readonly projects: readonly string[] };

/** The ids of the registry of entities. */
const ENTITY = /^ENT-/;
export const isEntity = (id: string): boolean => ENTITY.test(id);

export class Viewer {
  readonly state: LooksState;
  readonly ctx: CallContext;
  readonly #things = new Map<string, Standing>();
  readonly #inUse = new Map<string, boolean>();
  readonly #entities = new Map<string, Standing>();
  readonly #acts = new Map<string, boolean>();
  readonly #purged = new Map<string, boolean>();
  readonly #leads = new Map<string, Row | null>();
  readonly #kept = new Map<string, boolean>();
  #keptFrom: ReturnType<KeptReader> | null = null;
  #reach: Reach | null = null;

  constructor(state: LooksState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }

  /** Whether no member is behind the call, so that it is told what was purged. The assistant is not such a call:
   *  members read what it writes. */
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  get unattended(): boolean {
    return this.ctx.class === "scheduler" || this.ctx.class === "operator";
  }

  /** How a document, or anything else the record holds by its id, stands to the call. One a gated deletion removed is
   *  seen by a call that may see its history. An entity is none of these, though the record answers one to every call:
   *  `entity` judges it. */
  thing(id: string): Standing {
    if (isEntity(id)) return "hidden";
    const known = this.#things.get(id);
    if (known !== undefined) return known;
    const { record } = this.state;
    const named = id as Id<string>;
    const standing =
      heldAndVisible(record, this.ctx, named).ok || bundleHistory(record, this.ctx, named, 0, 1).ok
        ? "seen"
        : this.unattended && this.purged(id)
          ? "purged"
          : "hidden";
    this.#things.set(id, standing);
    return standing;
  }

  /** Whether a document is held and released for use now: words taken from one that is not are told to no call. */
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  inUse(id: string): boolean {
    const known = this.#inUse.get(id);
    if (known !== undefined) return known;
    const held = heldAndVisible(this.state.record, this.ctx, id as Id<string>);
    const inUse = held.ok && (held.value.held !== "bundle" || held.value.inUse);
    this.#inUse.set(id, inUse);
    return inUse;
  }

  /** Whether any of a document's words are kept from the call, since they lie in a text kept inside the team. Nothing is
   *  from a member, signed in or away, or from the scheduler's own call, which answers nobody; from any other, all is
   *  while nobody says, or where the reader fails. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  keeps(document: string): boolean {
    const { class: is, session, away } = this.ctx;
    if (away || is === "scheduler" || (is === "interface" && session !== null)) return false;
    const known = this.#kept.get(document);
    if (known !== undefined) return known;
    let isKept = true;
    try {
      this.#keptFrom ??= this.state.kept?.(this.ctx) ?? null;
      isKept = this.#keptFrom?.(document as Id<string>) !== false;
    } catch {
      // A reader that throws keeps the words, and its error goes no further.
    }
    this.#kept.set(document, isKept);
    return isKept;
  }

  /** How an entity stands to the call, as the registry answers it; hidden while nobody answers for it. Asked only of what
   *  a row names as an entity, or found by its id alone: never of a document or a question. */
  entity(id: string): Standing {
    const known = this.#entities.get(id);
    if (known !== undefined) return known;
    let standing: Standing = "hidden";
    try {
      if (this.state.entities?.(this.ctx, id as Id<string>) === true) standing = "seen";
    } catch {
      // A reader that throws withholds the look, and its error goes no further.
    }
    this.#entities.set(id, standing);
    return standing;
  }

  /** How what a look found by its id stands to the call, which may be anything held for the whole team. An entity's id
   *  is judged by the registry's reader alone, since the row tells that somebody looked into it. */
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  record(id: string): Standing {
    return isEntity(id) ? this.entity(id) : this.thing(id);
  }

  /** Whether what a row names by an id was purged, whoever may see it. */
  purged(id: string): boolean {
    const known = this.#purged.get(id) ?? purgedNow(this.state, id);
    this.#purged.set(id, known);
    return known;
  }

  /** How a capture stands to the call: seen where any of its homes is, since the homes the call may not see are never
   *  told of; purged only where all of them were. */
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  capture(capture: string, homes: readonly string[]): Standing {
    const standings = homesJudged(this.state, capture, homes).map((home) => this.thing(home));
    if (standings.includes("seen")) return "seen";
    return standings.length > 0 && standings.every((standing) => standing === "purged") ? "purged" : "hidden";
  }

  /** Whether the call may see an act of the kind, as the package that keeps such acts answers. */
  act(kind: ActAuthorityKind, id: string): boolean {
    const key = `${kind} ${id}`;
    const known = this.#acts.get(key);
    if (known !== undefined) return known;
    let seen = false;
    try {
      seen = this.state.acts.get(kind)?.(this.ctx, id as Id<string>) === true;
    } catch {
      // A reader that throws withholds the look, and its error goes no further.
    }
    this.#acts.set(key, seen);
    return seen;
  }

  /** Whether the call's sight holds a project, never as a skeleton. */
  project(id: string): boolean {
    const { projects } = this.ctx.sight;
    return projects === "all" || (projects as readonly string[]).includes(id);
  }

  /** The leads the call may read. A member's own session reaches those they wrote and those shared with a project they
   *  have joined, by their position in it and never by what they see; an assistant's reaches those shared with the
   *  project its run is over; no other call reaches any. */
  // canon:cntv9f — A lead is readable by its author and those it was shared with
  // canon:86wenk — An AI credential sees no more than the one it acts for
  reach(): Reach {
    this.#reach ??= this.#reached();
    return this.#reach;
  }

  #reached(): Reach {
    const { ctx, state } = this;
    if (ctx.class === "interface") {
      const shared = state.rows(sql`SELECT DISTINCT project FROM ${LEAD_SHARE}`).map((row) => String(row.project));
      return {
        author: ctx.caller,
        projects: shared.filter((project) => state.joined(ctx, project as Id<string>) === true),
      };
    }
    if (ctx.class !== "assistant" || ctx.run === null || ctx.run.context.kind !== "project")
      return { author: null, projects: [] };
    const project = ctx.run.context.item;
    return { author: null, projects: this.project(project) ? [project] : [] };
  }

  /** The lead of that id with its words, or `null` where none is held or the call may not read it. */
  // canon:nyx5qk — At the internet level, everyone outside a lead's reach is answered as for a lead that does not exist
  lead(id: string): Row | null {
    const known = this.#leads.get(id);
    if (known !== undefined) return known;
    const { author, projects } = this.reach();
    const [row = null] = this.state.rows(
      sql`SELECT l.*, w.words, w.locator FROM ${LEAD} AS l LEFT JOIN ${LEAD_WORDS} AS w ON w.lead = l.id WHERE l.id = ${id} AND (l.author = ${author} OR EXISTS (SELECT 1 FROM ${LEAD_SHARE} AS s WHERE s.lead = l.id AND s.project IN (SELECT value FROM json_each(${JSON.stringify(projects)}))))`,
    );
    this.#leads.set(id, row);
    return row;
  }
}
