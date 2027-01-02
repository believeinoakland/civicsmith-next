// One call as it is answered: whose it is, when, the zone its days are read in, what a query may name, and what it may
// see that the index has not caught up with. It is made anew for every call and outlives none.
import { keptFrom } from "@civicsmith/intake-text";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, projectedBundle } from "@civicsmith/kernel-record";
import type { Row } from "@civicsmith/kernel-store";
import { entityOf } from "@civicsmith/substrate-entities";
import { DocumentFacts } from "./facts.ts";
import { type Fresh, freshFor } from "./fresh.ts";
import { type Fragment, fragment, type Gate, gated, holdsLimited, holdsProject } from "./gate.ts";
import { type ItemHeld, isDocumentId, itemFrom, placeOf, projectPlaces } from "./reading.ts";
import type { FindState } from "./state.ts";
import { ITEM } from "./tables.ts";
import { wordsOf } from "./tokens.ts";
import { idOf } from "./values.ts";
import { type Words, wordsOfAll } from "./vocabulary.ts";

export class Call {
  readonly state: FindState;
  readonly ctx: CallContext;
  readonly at: Instant;
  readonly zone: string | null;
  readonly words: Words;
  readonly facts: DocumentFacts;
  #fresh: Fresh | null = null;
  #kept: ReturnType<typeof keptFrom> | null = null;

  constructor(state: FindState, ctx: CallContext) {
    state.isServing = true;
    this.state = state;
    this.ctx = ctx;
    this.at = state.instant();
    this.zone = state.zone();
    this.words = wordsOfAll(state);
    this.facts = new DocumentFacts(this);
  }

  get fresh(): Fresh {
    this.#fresh ??= freshFor(this.state, this.ctx);
    return this.#fresh;
  }

  /** Where the words of a document are kept from the call, being of a text kept inside the team: `null` for nowhere, else
   *  a test of a place in it. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  keptIn(document: Id<string>): ReturnType<ReturnType<typeof keptFrom>> {
    this.#kept ??= keptFrom(this.state.given.text, this.ctx);
    return this.#kept(document);
  }

  /** Rows of the index's documents, through the call's sight, but for those that changed since. */
  documentRows(build: (gate: Gate) => Fragment): readonly Row[] {
    return gated(this.state, this.ctx, { ...this.fresh.ofDocuments, opened: "[]" }, build);
  }
  /** Rows of documents' text, through the call's sight as it stands now: the text of one that changed since is as it
   *  was, whoever may see it. */
  textRows(build: (gate: Gate) => Fragment): readonly Row[] {
    return gated(this.state, this.ctx, this.fresh.ofDocuments, build);
  }
  /** Rows of the index's items, through the call's sight, but for those that changed since. */
  itemRows(build: (gate: Gate) => Fragment): readonly Row[] {
    return gated(this.state, this.ctx, this.fresh.ofItems, build);
  }

  /** Whether the call sees a project in full. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  seesProject(project: string): boolean {
    const { projects } = this.ctx.sight;
    return projects === "all"
      ? this.state.given.everyProject().some((one) => one === project)
      : projects.some((one) => one === project);
  }

  /** The items named that the call sees, as the record or the index holds them now. */
  items(ids: readonly Id<string>[]): ReadonlyMap<string, ItemHeld> {
    const found = new Map<string, ItemHeld>();
    const named = JSON.stringify(ids);
    for (const row of this.itemRows(
      (gate) =>
        fragment`SELECT i.* FROM ${ITEM} AS i WHERE i.item IN (SELECT value FROM json_each(${named})) AND ${gate.items("i")}`,
    ))
      found.set(String(row.item), itemFrom(this.state, row));
    for (const id of ids) {
      const fresh = this.fresh.items.get(id);
      if (fresh !== undefined) found.set(id, fresh);
    }
    return found;
  }

  readonly #names = new Map<string, ReadonlySet<string> | null>();
  /** Every name an entity holds, its words as compared; `null` where there is no such entity. */
  namesOf(entity: string): ReadonlySet<string> | null {
    const held = this.#names.get(entity);
    if (held !== undefined) return held;
    const read = entityOf(this.state.given.entities, this.ctx, entity);
    const names = read.ok
      ? new Set([read.value.label, ...read.value.aliases].map((name) => wordsOf(name).join(" ")))
      : null;
    this.#names.set(entity, names);
    return names;
  }

  /** Whether anything of an id is held and the call sees it now: a document, any bundle of the team's or of a project
   *  the call sees, a subject, or a record. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  sees(id: Id<string>): boolean {
    const { entities, record } = this.state.given;
    if (heldAndVisible(record, this.ctx, id).ok || entityOf(entities, this.ctx, id).ok) return true;
    return !isDocumentId(id) && this.bundleSeen(id) !== null;
  }

  /** The version of a bundle held in a project the call sees, or `null`. */
  bundleSeen(id: Id<string>): string | null {
    const { sight } = this.ctx;
    for (const place of projectPlaces(this.state)) {
      if (!holdsProject(sight, idOf(place))) continue;
      const read = projectedBundle(this.state.given.projector, placeOf(place), id);
      if (read.ok && holdsLimited(this.state, this.ctx, id, read.value.restrictedTo)) return read.value.version;
    }
    return null;
  }
}
