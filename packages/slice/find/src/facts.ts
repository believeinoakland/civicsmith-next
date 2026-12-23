// What a call may know of the documents that its answer rests on, each asked of its owner once and many at a time, and
// how a condition on a document stands of one.
import { conditionStands, type Holding, instantHeld, keysHeld, type Stands } from "@civicsmith/found-query";
import { kindsTold, textStatesOf } from "@civicsmith/intake-acquisition";
import { type HeldDocument, heldDocuments, newerDocuments } from "@civicsmith/intake-capture";
import { type FindAsk, type FindItem, findIn } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { contentWhere } from "@civicsmith/slice-content";
import { referencesIn } from "@civicsmith/substrate-entities";
import type { DocumentTold, Lane } from "../contract.ts";
import type { Call } from "./call.ts";
import { fragment } from "./gate.ts";
import type { FieldAsked } from "./plan.ts";
import { DOCUMENT_TYPE, type DocumentHeld, documentFrom, type ItemHeld, isDocumentId } from "./reading.ts";
import { pieceMeets, soughtOf } from "./sought.ts";
import { type TextStands, textStands } from "./standing.ts";
import { DOCUMENT } from "./tables.ts";
import { isShort } from "./text-index.ts";
import { wordsOf } from "./tokens.ts";
import { LaneUnreadable } from "./unreadable.ts";
import { DOCUMENTS_AT_ONCE, inGroups, NARROWED_MAX, written } from "./values.ts";

/** How what is asked stands of several documents: the parts undetermined of each, none of one that meets it; one not in
 *  it does not. */
type Truths = Map<string, readonly string[]>;

/** What is known of the things asked, each kept once read; `null` of one the call does not see. */
class Known<T> {
  readonly #held = new Map<string, T | null>();
  readonly #read: (ids: readonly Id<string>[]) => readonly (T | null)[];

  constructor(read: (ids: readonly Id<string>[]) => readonly (T | null)[]) {
    this.#read = read;
  }

  ready(ids: Iterable<Id<string>>): void {
    const lacking = [...new Set(ids)].filter((id) => !this.#held.has(id));
    for (const group of inGroups(lacking, DOCUMENTS_AT_ONCE)) {
      const read = this.#read(group);
      group.forEach((id, n) => void this.#held.set(id, read[n] ?? null));
    }
  }

  of(id: Id<string>): T | null {
    if (!this.#held.has(id)) this.ready([id]);
    return this.#held.get(id) ?? null;
  }
}

const UNTOLD: Holding = { holds: "undetermined" };
const words = (text: string | null): Holding | null => (text === null ? null : { holds: "text", texts: [text] });

export class DocumentFacts {
  readonly #call: Call;
  /** What the index or the record says of each. */
  readonly rows: Known<DocumentHeld>;
  /** What capture answers of each. */
  readonly held: Known<HeldDocument>;
  readonly texts: Known<ReturnType<typeof textStatesOf>[number] & object>;
  readonly #kinds: Known<NonNullable<ReturnType<typeof kindsTold>[number]>>;
  readonly #usable: Known<true>;
  readonly #newer: Known<"held" | "none" | "untold">;
  readonly #observations: Known<ItemHeld>;
  readonly #owned = new Map<FieldAsked, { readonly asked: Set<string>; readonly truths: Truths }>();

  constructor(call: Call) {
    this.#call = call;
    const { given } = call.state;
    const { ctx } = call;
    this.rows = new Known((ids) => this.#readRows(ids));
    this.held = new Known((ids) => heldDocuments(given.capturing, ctx, ids));
    this.texts = new Known((ids) => textStatesOf(given.acquiring, ctx, ids));
    this.#kinds = new Known((ids) => kindsTold(given.acquiring, ctx, ids));
    this.#usable = new Known((ids) =>
      ids.map((id) => {
        const held = heldAndVisible(given.record, ctx, id);
        return held.ok && held.value.held === "bundle" && held.value.inUse ? true : null;
      }),
    );
    this.#newer = new Known((ids) => {
      const read = newerDocuments(given.capturing);
      const newer = ids.map((id) => read(id));
      this.rows.ready(newer.flatMap((some) => some ?? []));
      // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
      return newer.map((some) =>
        some === null ? "untold" : some.some((id) => this.rows.of(id) !== null) ? "held" : "none",
      );
    });
    this.#observations = new Known((ids) => {
      const items = call.items(ids);
      return ids.map((id) => items.get(id) ?? null);
    });
  }

  #readRows(ids: readonly Id<string>[]): readonly (DocumentHeld | null)[] {
    const named = written(ids);
    const { fresh } = this.#call;
    const found = new Map(
      this.#call
        .documentRows(
          (gate) =>
            fragment`SELECT d.* FROM ${DOCUMENT} AS d WHERE d.told = 1 AND d.document IN (SELECT value FROM json_each(${named})) AND ${gate.documents("d")}`,
        )
        .map((row) => [String(row.document), documentFrom(row)]),
    );
    return ids.map((id) => fresh.documents.get(id) ?? found.get(id) ?? null);
  }

  /** Those of the documents, and of the observations that stand in a document's place, that the call sees. */
  seen(ids: readonly Id<string>[]): readonly Id<string>[] {
    const [documents, others] = [ids.filter(isDocumentId), ids.filter((id) => !isDocumentId(id))];
    this.rows.ready(documents);
    this.#observations.ready(others);
    return ids.filter((id) => (isDocumentId(id) ? this.rows.of(id) : this.#observations.of(id)) !== null);
  }

  /** Asks at once of many documents whether their text may be used. */
  usable(ids: readonly Id<string>[]): void {
    this.#usable.ready(ids);
  }
  /** Whether a document's text may be used now: one put out of use a moment ago may not, though its text is still there. */
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  isUsable(document: Id<string>): boolean {
    return this.#usable.of(document) !== null;
  }

  textOf(document: Id<string>): TextStands | null {
    const told = this.texts.of(document);
    return told === null ? null : textStands(told, () => isShort(this.#call.state, document));
  }

  /** A document an answer names, as it tells it. */
  // canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  told(document: Id<string>): DocumentTold | null {
    const [held, text] = [this.held.of(document), this.texts.of(document)];
    return held === null || text === null ? null : { ...held, text: text.state, releases: text.releases };
  }

  // ---- a condition on a document ----

  /** Reads at once what judging the parts of many documents will ask. */
  ready(parts: readonly FieldAsked[], ids: readonly Id<string>[]): void {
    const documents = this.seen(ids).filter(isDocumentId);
    for (const part of parts) {
      if (part.owner !== null) this.#ask(part, documents);
      else if (part.name === "grade" || part.name === "source") this.held.ready(documents);
      else if (part.name === "text_state" || part.name === "repair") this.texts.ready(documents);
      else if (part.name === "format" || part.name === "document_kind") this.#kinds.ready(documents);
      else if (part.name === "newer") this.#newer.ready(documents);
    }
  }

  /** What of a part is undetermined of a document the call sees, by its name, none where it holds; or `false` where it
   *  does not hold. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  verdict(part: FieldAsked, id: Id<string>): readonly string[] | false {
    if (part.owner !== null) {
      this.#ask(part, [id]);
      return this.#owned.get(part)?.truths.get(id) ?? false;
    }
    return verdictOf(this.#stands(part, id), part);
  }

  #stands({ on, name }: FieldAsked, id: Id<string>): Stands {
    if (on === null) return false;
    if (name === "about" && on.is === "=") return this.concerns(id, String(on.value));
    return conditionStands(this.holding(name, id), on, this.#call.zone);
  }

  /** What a document, or an observation in its place, holds in a field of a document's. */
  holding(name: string, id: Id<string>): Holding | null {
    if (!isDocumentId(id)) return this.#observationHolds(name, id);
    const row = this.rows.of(id);
    if (row === null) return null;
    switch (name) {
      case "type":
        return keysHeld(DOCUMENT_TYPE);
      case "grade": {
        const held = this.held.of(id);
        return held === null ? null : { holds: "grade", letter: held.grade.letter };
      }
      case "source": {
        const held = this.held.of(id);
        return held === null ? null : keysHeld(held.source?.status ?? "not_looked");
      }
      case "newer":
        return keysHeld(this.#newer.of(id));
      case "text_state": {
        const text = this.textOf(id);
        return text === null ? UNTOLD : keysHeld(text.stands);
      }
      case "repair": {
        const text = this.texts.of(id);
        return text === null ? UNTOLD : keysHeld(...(text.better.length === 0 ? ["none"] : text.better));
      }
      case "format":
      case "document_kind":
        return this.#kindHolds(name, id);
      case "about":
        return keysHeld(...this.#concerned(id));
      default:
        return rowHolds(row, name);
    }
  }

  #kindHolds(name: "format" | "document_kind", id: Id<string>): Holding | null {
    const kind = this.#kinds.of(id);
    if (kind === "no_capture") return null;
    if (kind === null || typeof kind === "string") return UNTOLD;
    if (name === "format") {
      const { format, unread } = kind.format;
      return keysHeld(format ?? unread) ?? UNTOLD;
    }
    const { type, also, why } = kind.kind;
    return keysHeld(type, ...also) ?? (why === "text_undetermined" ? UNTOLD : null);
  }

  #observationHolds(name: string, id: Id<string>): Holding | null {
    const item = this.#observations.of(id);
    if (item === null) return null;
    switch (name) {
      case "name":
        return words(item.title);
      case "type":
        return keysHeld(item.type);
      case "state":
        return keysHeld(item.state);
      case "changed":
        return instantHeld(item.changed);
      case "about":
        return keysHeld(...item.about);
      default:
        return null;
    }
  }

  /** The entities a document's references resolve to. */
  #concerned(id: Id<string>): readonly string[] {
    const { entities } = this.#call.state.given;
    return referencesIn(entities, this.#call.ctx, id).flatMap((one) => ("entity" in one ? [one.entity] : []));
  }

  /** Whether a document names or concerns an entity: a reference in it resolves to it, or is written as one of the
   *  names it holds. */
  concerns(id: Id<string>, entity: string): boolean {
    if (!isDocumentId(id)) return this.#observations.of(id)?.about.some((one) => one === entity) ?? false;
    const names = this.#call.namesOf(entity);
    if (names === null) return false;
    const { entities } = this.#call.state.given;
    return referencesIn(entities, this.#call.ctx, id).some((one) => {
      if ("entity" in one && one.entity === entity) return true;
      const { text, name } = one.reference;
      return [text, name].some((said) => said !== null && names.has(wordsOf(said).join(" ")));
    });
  }

  // ---- what only an owner can judge ----

  #ask(part: FieldAsked, documents: readonly Id<string>[]): void {
    const { asked, truths } = this.#owned.get(part) ?? { asked: new Set<string>(), truths: new Map() };
    this.#owned.set(part, { asked, truths });
    const lacking = documents.filter((id) => !asked.has(id));
    if (lacking.length === 0) return;
    for (const id of lacking) asked.add(id);
    for (const [id, names] of restingOn(this.#call, part, lacking)) truths.set(id, names);
  }
}

/** What a document's row holds in a field, `null` for nothing. */
export function rowHolds(row: DocumentHeld, name: string): Holding | null {
  switch (name) {
    case "name":
      return words(row.name);
    case "address":
      return words(row.address);
    case "site":
      return keysHeld(row.site);
    case "authority":
      return words(row.authority) ?? UNTOLD;
    case "state":
      return keysHeld(row.state);
    case "entered":
      return instantHeld(row.entered);
    case "changed":
      return instantHeld(row.changed);
    case "set_aside":
      return keysHeld(row.setAside ? "yes" : "no");
    default:
      return null;
  }
}

// ---- asking an owner of documents ----

/** How a condition stands, turned about where it must fail, as a verdict of its part. */
export const verdictOf = (stands: Stands, { name, not }: FieldAsked): readonly string[] | false =>
  stands === "undetermined" ? [name] : stands !== not ? [] : false;

/** The records of a dimension that meet conditions, page after page, of those resting on one of some documents where
 *  they are given. */
export function* recordsMeeting(
  call: Call,
  lane: Lane,
  ask: Pick<FindAsk, "fields"> & Partial<FindAsk>,
): Generator<FindItem> {
  const owner = call.words.dimensions.get(lane)?.owner;
  if (owner === undefined) throw new TypeError(`find: no package answers for the lane ${lane}`);
  let after: FindAsk["after"] = null;
  do {
    const page = findIn(call.state.given.dimensions, call.ctx, owner, {
      types: null,
      terms: null,
      entities: null,
      documents: null,
      on: null,
      order: null,
      limit: DOCUMENTS_AT_ONCE,
      ...ask,
      after,
    });
    if (!page.ok) throw new LaneUnreadable(lane, page.code);
    yield* page.value.items;
    after = page.value.next;
  } while (after !== null);
}

/** Which of some documents a record or a piece of content rests on that meets a part and those beside it. */
function restingOn(call: Call, part: FieldAsked, documents: readonly Id<string>[]): Truths {
  const truths: Truths = new Map();
  const wanted = new Set<string>(documents);
  for (const { document, undetermined } of documentsOf(call, part, documents))
    if (wanted.has(document) && (truths.get(document)?.length ?? 1) > 0) truths.set(document, undetermined);
  return truths;
}

type Resting = { readonly document: Id<string>; readonly undetermined: readonly string[] };

/** The documents the records rest on that meet an owner's part and those beside it, in the owner's order, a document as
 *  often as a record rests on it; only some documents where they are given. */
export function* documentsOf(call: Call, part: FieldAsked, among: readonly Id<string>[] | null): Generator<Resting> {
  const { owner } = part;
  if (owner === null) throw new TypeError(`find: ${part.name} has no owner to ask`);
  const parts = [part, ...part.beside];
  if (owner === "content") {
    yield* contentDocuments(call, parts, among);
    return;
  }
  const fields = parts.flatMap(({ on }) => (on === null ? [] : [on]));
  for (const group of among === null ? [null] : inGroups(among, NARROWED_MAX))
    for (const item of recordsMeeting(call, owner, { fields, documents: group })) {
      const undetermined = item.undetermined.map((name) => `${owner}.${name}`);
      for (const { document } of item.cites) yield { document, undetermined };
    }
}

function* contentDocuments(
  call: Call,
  parts: readonly FieldAsked[],
  among: readonly Id<string>[] | null,
): Generator<Resting> {
  const sought = soughtOf(parts);
  for (const document of among ?? [null]) {
    let after: string | null = null;
    do {
      const page = contentWhere(call.state.given.contents, call.ctx, { ...sought, document }, after, DOCUMENTS_AT_ONCE);
      if (!page.ok) throw new LaneUnreadable("content", page.code);
      const met = page.value.items.filter(({ piece }) => parts.every((part) => pieceMeets(piece, part)));
      for (const { piece } of met) yield { document: piece.document, undetermined: [] };
      // One piece is enough where a document is asked about.
      after = document !== null && met.length > 0 ? null : page.value.next;
    } while (after !== null);
  }
}
