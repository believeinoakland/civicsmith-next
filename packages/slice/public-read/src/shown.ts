// What may be shown of an edition: where an order withholds a field, that is said where the field would have stood.
// Which finding stands where, and the words themselves, are read from the document as it was signed, and nothing of it
// leaves here but through the order that would withhold its path.
import { ratifyStatement, sha256Hex } from "@civicsmith/found-signatures";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { againstBar, type Bar } from "@civicsmith/slice-basis";
import { type CaseDocument } from "@civicsmith/slice-case-document";
import { readCaseFilePath } from "@civicsmith/slice-case-judging";
import {
  type EditionRef,
  type OrderRef,
  orderOverFiles,
  type PublicDocket,
  type Withholding,
} from "@civicsmith/slice-public-docket";
import {
  editionAsSigned,
  editionsOf,
  type FilePlace,
  type PartSignature,
  type Publication,
  type PublishedEdition,
  publishedEdition,
} from "@civicsmith/slice-publication";
import type {
  BarShown,
  Deleted,
  DocumentTaken,
  EditionShown,
  FindingOpening,
  StrengthShown,
  Withheld,
} from "../contract.ts";
import { must } from "./outcome.ts";

/** Whether a path of a document is another, or stands beneath it. */
const covers = (above: string, path: string): boolean =>
  path.startsWith(above) && (path.length === above.length || path[above.length] === "." || path[above.length] === "[");

/** Whether what an order's part withholds here, naming no field, is the whole text: the edition, or the file that is its
 *  text or its page. Any other such part reaches one of the edition's other files. */
function holdsText(part: Withholding["part"]): boolean {
  const is = part.part === "file" ? readCaseFilePath(part.path)?.is : null;
  return part.part === "edition" || is === "case_document" || is === "complete_edition";
}

/** The order that withholds the whole of an edition's text, or `null`; of several, the one placed first. */
export function wholeWithheldBy({ document, standing }: PublishedEdition): OrderRef | null {
  if (document.shown !== "withheld") return null;
  const whole = standing.withheld.find(({ at, part }) => at === null && holdsText(part));
  if (whole === undefined) throw new Error("public-read: an edition is withheld by no order");
  return whole.by;
}

/** The one placed first of some orders that withhold something of an edition, or `null` for none. */
export const placedFirst = ({ standing }: PublishedEdition, orders: readonly OrderRef[]): OrderRef | null =>
  standing.withheld.find(({ by }) => orders.some((one) => one.case === by.case && one.entry === by.entry))?.by ?? null;

export const withheld = (by: OrderRef): Withheld => ({ withheld: by });

/** What is said of anything of an edition since deleted, or `null` for one that stands. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export const deletedOf = ({ document }: PublishedEdition): Deleted | null =>
  document.shown === "deleted" ? { deleted: document.by } : null;

/** An edition with what is needed to say what of its document may be shown. */
export class Shown {
  readonly edition: PublishedEdition;
  /** The document as it was signed, which says what stands where; `null` where all of it is withheld, or deleted. */
  readonly #signed: CaseDocument | null;

  constructor(publication: Publication, edition: PublishedEdition) {
    this.edition = edition;
    const { document } = edition;
    this.#signed =
      document.shown === "whole"
        ? document.document
        : document.shown === "withheld" || document.shown === "deleted"
          ? null
          : must(editionAsSigned(publication, edition), "an edition as signed").document;
  }

  get #document(): CaseDocument {
    if (this.#signed === null) throw new Error("public-read: a document withheld whole was read");
    return this.#signed;
  }

  /** The order that withholds what stands at any of these paths, or `null`; of several, the one placed first. */
  at(...paths: readonly string[]): OrderRef | null {
    return this.#first((at) => paths.some((path) => covers(at, path)));
  }

  /** The order that withholds any part of what stands at a path, or `null`; of several, the one placed first. */
  within(path: string): OrderRef | null {
    return this.#first((at) => covers(at, path) || covers(path, at));
  }

  /** The first order that withholds a field the test takes, or the whole text. */
  #first(reaches: (at: string) => boolean): OrderRef | null {
    const { document, standing } = this.edition;
    const found = standing.withheld.find(({ at, part }) =>
      at === null ? document.shown === "withheld" && holdsText(part) : reaches(at),
    );
    return found?.by ?? null;
  }

  /** What stands at a path, or that it is withheld. */
  #value<T>(path: string, given: (document: CaseDocument) => T): T | Withheld {
    const by = this.at(path);
    return by === null ? given(this.#document) : withheld(by);
  }

  get title(): string | Withheld | Deleted {
    return deletedOf(this.edition) ?? this.#value("title", ({ title }) => title);
  }

  /** The finding at a place among the case's own, with where its chain states it. */
  #finding(place: number) {
    const { findings, chain } = this.#document;
    const finding = findings[place];
    const inChain = chain.findIndex(({ key }) => key === finding?.key);
    const chained = chain[inChain];
    if (finding === undefined || chained === undefined) throw new Error("public-read: a case has no such finding");
    return { finding, chained, at: `findings[${place}]`, chainAt: `chain[${inChain}]` };
  }

  /** The place among the case's findings of the one a question is, or `null` where it is none, or a reader may not be
   *  told that it is. */
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  placeOf(question: Id<"INQ">): number | null {
    if (this.#signed === null) return null;
    const { chain, findings } = this.#signed;
    const key = chain.find(({ inquiry }) => inquiry === question)?.key;
    const place = findings.findIndex((one) => one.key === key);
    return place < 0 || this.#questionBy(place) !== null ? null : place;
  }

  /** The order that keeps a reader from telling which question the finding at a place is of, or `null`. */
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  #questionBy(place: number): OrderRef | null {
    const { at, chainAt } = this.#finding(place);
    return this.at(`${at}.key`, `${chainAt}.key`, `${chainAt}.inquiry`);
  }

  /** The claim of the finding at a place, or that it is withheld, as it is where its key is: the chain gives each claim
   *  beside its key, so the words would tell which finding it is. */
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  claimAt(place: number): string | Withheld {
    const { chained, at, chainAt } = this.#finding(place);
    const by = this.at(`${chainAt}.claim`, `${at}.key`, `${chainAt}.key`);
    return by === null ? chained.claim : withheld(by);
  }

  /** The claim of the first finding the case relies on, in the case's order, or what an order leaves of it: where one
   *  keeps a reader from telling whether an earlier finding is relied on, that is said, and no later one is put first.
   *  `null` for a case that relies on none, and of an edition deleted. */
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  firstReliedOn(): string | Withheld | null {
    if (deletedOf(this.edition) !== null) return null;
    const all = this.openings();
    if (!Array.isArray(all)) return all as Withheld;
    for (const [place, one] of (all as readonly (FindingOpening | Withheld)[]).entries()) {
      if ("withheld" in one) return one;
      if (typeof one.role !== "string") return one.role;
      if (one.role === "relied_on") return this.claimAt(place);
    }
    return null;
  }

  editionAt(place: number): number | Withheld {
    const { finding, at } = this.#finding(place);
    return this.#value(`${at}.edition`, () => finding.edition);
  }

  /** An axis of a bar or of a strength, withheld whole where an order names any part of it. */
  #axes<T, A extends keyof T & string>(
    path: string,
    of: T,
    axes: readonly A[],
  ): { readonly [K in A]: T[K] | Withheld } {
    const shown = axes.map((axis) => {
      const by = this.within(`${path}.${axis}`);
      return [axis, by === null ? of[axis] : withheld(by)] as const;
    });
    return Object.fromEntries(shown) as { readonly [K in A]: T[K] | Withheld };
  }

  /** What the finding at a place opens with. */
  // canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
  // canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  opening(place: number): FindingOpening {
    const { finding, chained, at } = this.#finding(place);
    const { bar } = this.#document;
    const { strength } = finding;
    const questionBy = this.#questionBy(place);
    const orderIn = this.within("bar.capture") ?? this.within("bar.connection") ?? this.within(`${at}.strength`);
    return {
      key: this.#value(`${at}.key`, () => finding.key),
      question: questionBy === null ? chained.inquiry : withheld(questionBy),
      role: this.#value(`${at}.role`, () => finding.role),
      bar: this.#value("bar", () =>
        bar === null ? null : (this.#axes<Bar, keyof Bar>("bar", bar, ["capture", "connection"]) satisfies BarShown),
      ),
      strength: this.#value(
        `${at}.strength`,
        () => this.#axes(`${at}.strength`, strength, ["capture", "connection", "testimony"]) satisfies StrengthShown,
      ),
      against: orderIn === null ? againstBar(bar, strength) : null,
    };
  }

  /** How each finding opens, in the case's order; or that all of them are withheld, or deleted. */
  // canon:m3nb22 — A count is a disclosure
  openings(): readonly (FindingOpening | Withheld)[] | Withheld | Deleted {
    const deleted = deletedOf(this.edition);
    if (deleted !== null) return deleted;
    const all = this.at("findings");
    if (all !== null) return withheld(all);
    const orders = this.#document.findings.map((_, place) => this.at(`findings[${place}]`));
    const standing = orders.filter((by) => by !== null);
    const first = standing.length === orders.length ? placedFirst(this.edition, standing) : null;
    if (first !== null) return withheld(first);
    return orders.map((by, place) => (by === null ? this.opening(place) : withheld(by)));
  }

  /** The paths that state a finding's key, and those that state its question. */
  #statedOf(finding: string): { readonly key: readonly string[]; readonly question: string } {
    const { chain, findings } = this.#document;
    const at = `chain[${chain.findIndex(({ key }) => key === finding)}]`;
    const member = findings.findIndex(({ key }) => key === finding);
    return { key: [`${at}.key`, ...(member < 0 ? [] : [`findings[${member}].key`])], question: `${at}.inquiry` };
  }

  #materialAt(digest: string): string {
    return `materials[${this.#document.materials.findIndex(({ sha256 }) => sha256 === digest)}]`;
  }

  /** The order that withholds what a signature of a part of the case would tell, or `null`: a finding's key or its
   *  question, or a document's digest or id. */
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  signatureBy({ of }: PartSignature): OrderRef | null {
    if ("material" in of) {
      const at = this.#materialAt(of.material);
      return this.at(`${at}.sha256`, `${at}.document`);
    }
    const { key, question } = this.#statedOf(of.finding);
    return this.at(...key, question);
  }

  /** Each document that can't be had from the edition now, by its place. An order may name one by an entry that brings it
   *  too, or by another edition's fingerprint of it, so its own files are asked after, and never the order's parts. */
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  documentsTaken(docket: PublicDocket): readonly DocumentTaken[] {
    if (this.#signed === null || this.at("materials") !== null) return [];
    const { case: of, standing } = this.edition;
    const files = this.#signed.materials.map(({ sha256, travels }): readonly Sha256Hex[] =>
      "copy" in travels ? [sha256, travels.copy] : [sha256],
    );
    const isAnyWithheld = orderOverFiles(docket, files.flat()) !== null;
    return files.flatMap((its, at) => {
      const orders = isAnyWithheld ? its.flatMap((one) => orderOverFiles(docket, [one])?.by ?? []) : [];
      const by = placedFirst(this.edition, orders) ?? orders[0];
      return [
        ...standing.stamps.flatMap((one) =>
          one.is === "document_deleted" && one.material === its[0]
            ? [{ at, deleted: { case: of, entry: one.entry } }]
            : [],
        ),
        ...(by === undefined ? [] : [{ at, withheld: by }]),
      ];
    });
  }

  /** The order that withholds the finding's key or the document's digest that a path of the case file is made with, or
   *  `null`. */
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  pathBy(path: string): OrderRef | null {
    const entry = readCaseFilePath(path);
    if (entry === null || !("finding" in entry || "material" in entry)) return null;
    if (this.#signed === null) return this.at();
    return "finding" in entry
      ? this.at(...this.#statedOf(entry.finding).key)
      : this.at(`${this.#materialAt(entry.material)}.sha256`);
  }
}

/** A judge of the paths that published files are carried at: the order that withholds what a place's path is made with,
 *  or `null`. Each edition is read once, and only where an order withholds something from it. */
export function pathJudge(publication: Publication): (place: FilePlace) => OrderRef | null {
  const cases = new Map<string, ReadonlyMap<number, Shown | null>>();
  const shownAt = (ref: EditionRef): Shown | null => {
    const held =
      cases.get(ref.case) ??
      new Map(
        editionsOf(publication, ref.case).map(({ edition, standing }) => [
          edition,
          standing.withheld.length === 0
            ? null
            : new Shown(publication, must(publishedEdition(publication, { case: ref.case, edition }), "an edition")),
        ]),
      );
    cases.set(ref.case, held);
    return held.get(ref.edition) ?? null;
  };
  return (place) => ("path" in place ? (shownAt(place.at)?.pathBy(place.path) ?? null) : null);
}

/** The edition as a page gives it: its text whole, or the facts that may be shown. */
export function editionShown({ document, ...edition }: PublishedEdition): EditionShown {
  switch (document.shown) {
    case "whole":
      return { ...edition, document: { shown: "whole", text: document.text } };
    case "in_part":
      return { ...edition, document: { shown: "in_part", facts: document.facts } };
    case "withheld":
      return { ...edition, document: { shown: "withheld" } };
    case "deleted":
      return { ...edition, document: { shown: "deleted", by: document.by } };
  }
}

/** The statement a part's signature is over, as text. */
export function partStatement({ id, sha256 }: PartSignature): Uint8Array {
  const digest = sha256Hex(sha256);
  if (digest === null) throw new Error("public-read: a published digest is not one");
  return ratifyStatement(id, digest);
}
