// What a call may know of the documents that its answer rests on, each asked of its owner once and many at a time, and
// how a condition on a document stands of one.

import { readExtent } from "@civicsmith/found-passages";
import { conditionStands, type Holding, instantHeld, keysHeld, type Stands } from "@civicsmith/found-query";
import { textStatesOf } from "@civicsmith/intake-acquisition";
import { kindsTold, laterAmong, type StatesOfData, statesOfDocuments } from "@civicsmith/intake-interpretation";
import { type HeldDocument, heldDocuments, newerDocuments, reasonsBroughtIn } from "@civicsmith/intake-review";
import { unitsCounted } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { referencesIn } from "@civicsmith/substrate-entities";
import type { DataTold, DocumentTold, Lane } from "../contract.ts";
import type { Call } from "./call.ts";
import { type Fragment, fragment } from "./gate.ts";
import { type Narrowed, type NarrowedFrom, narrowedBy, restingOn } from "./narrowing.ts";
import { idsAsked } from "./offices.ts";
import type { FieldAsked } from "./plan.ts";
import { DOCUMENT_TYPE, type DocumentHeld, documentFrom, type ItemHeld, isDocumentId } from "./reading.ts";
import { type TextStands, textStands } from "./standing.ts";
import { DOCUMENT, UNIT } from "./tables.ts";
import { wordsOf } from "./tokens.ts";
import { DOCUMENTS_AT_ONCE, inGroups, written } from "./values.ts";

/** How an owner's part stands of the documents asked about: the parts undetermined of each, none of one that meets it;
 *  one asked about and not in `truths` does not. */
type Owned = { readonly asked: Set<string>; readonly truths: Map<string, readonly string[]> };

/** What is told of a document's data, and which others were found to hold the same. */
type DataKnown = { readonly told: DataTold; readonly states: StatesOfData["states"] };

/** The references read in a document that the call is given, and whether a text of it is kept from the call, which may
 *  hold others. */
type ReferencesGiven = { readonly given: ReturnType<typeof referencesIn>; readonly isInPart: boolean };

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
  /** Whether the index holds less than all of a text that was read. */
  readonly #short: Known<boolean>;
  readonly data: Known<DataKnown>;
  readonly #kinds: Known<NonNullable<ReturnType<typeof kindsTold>[number]>>;
  readonly #usable: Known<true>;
  readonly #newer: Known<"held" | "none" | "untold">;
  readonly #observations: Known<ItemHeld>;
  readonly #references = new Map<string, ReferencesGiven>();
  readonly #owned = new Map<FieldAsked, Owned>();
  readonly #narrowed = new Map<FieldAsked, Map<string, Narrowed>>();
  /** The lanes whose owners had more to go through than was read to say how what is asked stands of a document. */
  readonly cutBy = new Set<Lane>();

  constructor(call: Call) {
    this.#call = call;
    const { given } = call.state;
    const { ctx } = call;
    this.rows = new Known((ids) => this.#readRows(ids));
    this.held = new Known((ids) => heldDocuments(given.reviewing, ctx, ids));
    this.texts = new Known((ids) => textStatesOf(given.acquiring, ctx, ids));
    this.#short = new Known((ids) => this.#readShort(ids));
    this.data = new Known((ids) => this.#readData(ids));
    this.#kinds = new Known((ids) => kindsTold(given.interpreting, ctx, ids));
    this.#usable = new Known((ids) =>
      ids.map((id) => {
        const held = heldAndVisible(given.record, ctx, id);
        return held.ok && held.value.held === "bundle" && held.value.inUse ? true : null;
      }),
    );
    this.#newer = new Known((ids) => {
      const read = newerDocuments(given.reviewing);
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

  /** What each document's data is, `null` for one that the call does not see. The data of all the
   *  documents is asked for together, since many of them may hold the same, and once: why each was brought in is told
   *  from that. */
  // canon:56px7a — No test depends on load, and load on a copy never causes an error
  // canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
  #readData(ids: readonly Id<string>[]): readonly (DataKnown | null)[] {
    const { ctx, state } = this.#call;
    const { interpreting, reviewing } = state.given;
    const data = statesOfDocuments(interpreting, ctx, ids).map((one) => (one.ok ? one.value : null));
    const later = data.map((one) => (one === null ? null : laterAmong(one.states)));
    const reasons = reasonsBroughtIn(reviewing, ctx, ids, later);
    return ids.map((_, n) => {
      const brought = reasons[n];
      if (brought === null || brought === undefined) return null;
      const { standing = null, states = [] } = data[n] ?? {};
      return { told: { standing, brought }, states: states.flatMap((one) => one.states) };
    });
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
  /** Whether a document's text may be used now: one put out of use a moment ago may not, though its text is still
   *  there. */
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  isUsable(document: Id<string>): boolean {
    return this.#usable.of(document) !== null;
  }

  textOf(document: Id<string>): TextStands | null {
    const told = this.texts.of(document);
    if (told === null) return null;
    return textStands(told, () => this.#short.of(document) !== false);
  }
  /** Reads at once what saying how the text of many documents stands will ask. */
  textsReady(ids: readonly Id<string>[]): void {
    this.texts.ready(ids);
    this.#short.ready(ids.filter((id) => this.texts.of(id)?.state.text === "read"));
  }
  /** Whether the index holds fewer units of each document's text than `intake/text` does, or that reading is there no
   *  more: it is being made again. `null` of a document with no reading. */
  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  #readShort(ids: readonly Id<string>[]): readonly (boolean | null)[] {
    const readings = new Map(
      ids.flatMap((id) => {
        const reading = this.texts.of(id)?.reading?.reading;
        return reading === undefined ? [] : [[id, reading] as const];
      }),
    );
    const counted = unitsCounted(this.#call.state.given.text, [...readings.values()]);
    const held = new Map([...readings.values()].map((reading, n) => [reading, counted[n] ?? null]));
    const named = written([...readings.keys()]);
    const indexed = new Map(
      this.#call
        .textRows(
          (gate) =>
            fragment`SELECT u.document, u.reading, COUNT(*) AS n FROM ${UNIT} AS u JOIN ${DOCUMENT} AS d ON d.document = u.document WHERE u.document IN (SELECT value FROM json_each(${named})) AND ${gate.documents("d")} GROUP BY u.document, u.reading`,
        )
        .map((row) => [`${row.document} ${row.reading}`, Number(row.n)]),
    );
    return ids.map((id) => {
      const reading = readings.get(id);
      if (reading === undefined) return null;
      const all = held.get(reading) ?? null;
      return all === null || (indexed.get(`${id} ${reading}`) ?? 0) < all;
    });
  }
  /** How many units the index holds of a document that the call sees. */
  #unitsOf(document: Id<string>, which: Fragment): number {
    const [row] = this.#call.textRows(
      (gate) =>
        fragment`SELECT COUNT(*) AS n FROM ${UNIT} AS u JOIN ${DOCUMENT} AS d ON d.document = u.document WHERE u.document = ${document} AND ${which} AND ${gate.documents("d")}`,
    );
    return Number(row?.n ?? 0);
  }
  /** Whether any of a document's text stands in a table or a sheet. */
  hasTables(document: Id<string>): boolean {
    return this.#unitsOf(document, fragment`u.reading = d.reading AND u.kind IN ('table-cell', 'sheet-rows')`) > 0;
  }

  /** A document an answer names, as it tells it. */
  // canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  told(document: Id<string>): DocumentTold | null {
    const [held, text, data] = [this.held.of(document), this.texts.of(document), this.data.of(document)];
    if (held === null || text === null || data === null) return null;
    return { ...held, text: text.state, releases: text.releases, data: data.told };
  }

  // ---- a condition on a document ----

  /** Reads at once what judging the parts of many documents will ask. */
  ready(parts: readonly FieldAsked[], ids: readonly Id<string>[]): void {
    const documents = this.seen(ids).filter(isDocumentId);
    for (const part of parts) {
      if (part.owner !== null) this.#ask(part, documents);
      else if (part.name === "grade" || part.name === "source") this.held.ready(documents);
      else if (part.name === "text_state") this.textsReady(documents);
      else if (part.name === "repair") this.texts.ready(documents);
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
    if (name === "about" && on.is === "=") return this.concerns(id, idsAsked(on));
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
        return this.#concerned(id);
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

  /** The references of a document, but for those that stand in a text kept from the call. One that a later reading no
   *  longer gives is left out wherever any text of the document is kept, since nothing tells where it would stand now.
   *  Whether something may be left out is said by the document alone, never by what was. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  references(document: Id<string>): ReferencesGiven {
    const read = this.#references.get(document) ?? this.#referencesOf(document);
    this.#references.set(document, read);
    return read;
  }
  #referencesOf(document: Id<string>): ReferencesGiven {
    const all = referencesIn(this.#call.state.given.entities, this.#call.ctx, document);
    const isKept = this.#call.keptIn(document);
    if (isKept === null) return { given: all, isInPart: false };
    const given = all.filter(({ reference, stale }) => {
      const place = readExtent(reference.passage.extent);
      return stale === undefined && place.ok && !isKept(place.extent);
    });
    return { given, isInPart: true };
  }

  /** The entities a document's references resolve to; undetermined where none does and a text of it is kept from the
   *  call. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  #concerned(id: Id<string>): Holding | null {
    const { given, isInPart } = this.references(id);
    const held = keysHeld(...given.flatMap((one) => ("entity" in one ? [one.entity] : [])));
    return held === null && isInPart ? UNTOLD : held;
  }

  /** Whether a document names or concerns one of some entities: a reference in it resolves to it, or is written as one
   *  of the names it holds. Undetermined where none does and a text of the document is kept from the call. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  concerns(id: Id<string>, entities: readonly string[]): Stands {
    if (!isDocumentId(id)) return this.#observations.of(id)?.about.some((one) => entities.includes(one)) ?? false;
    const names = entities.flatMap((one) => this.#call.namesOf(one) ?? []);
    if (names.length === 0) return false;
    const { given, isInPart } = this.references(id);
    const isNamed = given.some((one) => {
      if ("entity" in one && entities.includes(one.entity)) return true;
      const { text, name } = one.reference;
      return [text, name].some((said) => said !== null && names.some((of) => of.has(wordsOf(said).join(" "))));
    });
    return isNamed || (isInPart ? "undetermined" : false);
  }

  // ---- what only an owner can judge ----

  /** The next documents to look in, that an owner's records rest on which meet a part. */
  narrowed(part: FieldAsked, from: NarrowedFrom | null): Narrowed {
    const held = this.#narrowed.get(part) ?? new Map<string, Narrowed>();
    this.#narrowed.set(part, held);
    const key = written(from);
    const read = held.get(key) ?? narrowedBy(this.#call, part, from);
    held.set(key, read);
    return read;
  }
  /** Notes that a document is known to meet an owner's part. */
  learn(part: FieldAsked, document: Id<string>): void {
    const { asked, truths } = this.#ownedOf(part);
    asked.add(document);
    truths.set(document, []);
  }

  #ownedOf(part: FieldAsked): Owned {
    const owned = this.#owned.get(part) ?? { asked: new Set(), truths: new Map() };
    this.#owned.set(part, owned);
    return owned;
  }
  #ask(part: FieldAsked, documents: readonly Id<string>[]): void {
    const { asked, truths } = this.#ownedOf(part);
    const lacking = documents.filter((id) => !asked.has(id));
    if (lacking.length === 0 || part.owner === null) return;
    const read = restingOn(this.#call, part, lacking);
    if (read.isCut) this.cutBy.add(part.owner);
    for (const id of lacking) asked.add(id);
    for (const [id, names] of read.truths) truths.set(id, names);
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

/** How a condition stands, turned about where it must fail, as a verdict of its part. */
export const verdictOf = (stands: Stands, { name, not }: FieldAsked): readonly string[] | false =>
  stands === "undetermined" ? [name] : stands !== not ? [] : false;
