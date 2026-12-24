// What a case rests on, read from the record under the sight of whoever asks: each finding the draft names as the
// project concluded it, the chain beneath it, and, of each leg, what it names there and the documents that hold it.
import { type Extent, readExtent } from "@civicsmith/found-passages";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { homesOf } from "@civicsmith/kernel-provenance";
import type { LegFacts, LegTarget } from "@civicsmith/slice-basis";
import type { FindingRole } from "@civicsmith/slice-case-document";
import type { DraftWhole, EntryKey } from "@civicsmith/slice-case-drafts";
import { type Content, contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import { type AcceptedWorkFacts, acceptedWork } from "@civicsmith/slice-import";
import { chainOf, type FindingResolved, type Question, type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import {
  type LookAgain,
  type ProjectReading,
  type StanceListed,
  stanceOf,
  stancesTaken,
} from "@civicsmith/slice-projects";
import { type FindingPublished, findingAt } from "@civicsmith/slice-publication";
import { type CalculationForCase, calculationForCase, readTable } from "@civicsmith/substrate-analysis";
import type { CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import { factOf } from "@civicsmith/substrate-money";
import { type Norm, type NormId, normOf } from "@civicsmith/substrate-norms";
import { type Obligation, type OccurrenceRead, obligationOf, occurrenceAt } from "@civicsmith/substrate-obligations";
import { type Connection, connectionFrom } from "@civicsmith/substrate-ties";
import { dayIn } from "./days.ts";
import type { PreparingState } from "./state.ts";

/** A place in a document that something the case states is held in. */
export type Held = { readonly document: Id<string>; readonly extent: Extent | null };

/** What a leg names, as its owner holds it; `null` where it can't be read or seen now. */
export type LegHeld =
  | { readonly kind: "content"; readonly target: Target<"content">; readonly content: Content | null }
  | { readonly kind: "inquiry"; readonly target: Target<"inquiry"> }
  | { readonly kind: "calculation"; readonly target: Target<"calculation"> }
  | {
      readonly kind: "published_case";
      readonly target: Target<"published_case">;
      readonly published: FindingPublished | null;
    }
  | {
      readonly kind: "imported_finding";
      readonly target: Target<"imported_finding">;
      readonly accepted: AcceptedWorkFacts | null;
    }
  | { readonly kind: "standard"; readonly target: Target<"standard">; readonly norm: Norm | null }
  | {
      readonly kind: "occurrence";
      readonly target: Target<"occurrence">;
      readonly read: { readonly obligation: Obligation; readonly occurrence: OccurrenceRead } | null;
    }
  | {
      readonly kind: "derived_connection";
      readonly target: Target<"derived_connection">;
      readonly connection: Connection | null;
    };
type Target<K extends LegTarget["kind"]> = Extract<LegTarget, { readonly kind: K }>;

/** One finding of the chain: as inquiry resolved it, with the facts its legs are graded by, what each leg names, and the
 *  question itself; whether a finding the case relies on is it or rests on it; and the project's own stance on it,
 *  `null` where it takes none. */
export type FindingIn = {
  readonly id: QuestionId;
  readonly question: Question | null;
  readonly resolved: FindingResolved;
  readonly facts: readonly LegFacts[];
  readonly legs: readonly LegHeld[];
  readonly stance: StanceTold | null;
  readonly relied: boolean;
};
export type StanceTold = {
  readonly stance: StanceListed;
  readonly reading: ProjectReading;
  readonly lookAgain: LookAgain;
};

/** One entry of the draft's findings: whether this caller may see all that it rests on; and, where it can be stated, the
 *  question it is. */
export type EntryIn = {
  readonly entry: EntryKey;
  readonly question: QuestionId;
  readonly role: FindingRole;
  readonly stands: "stated" | "unseen" | "not_concluded" | "unread";
};

export type CalculationIn = {
  readonly id: Id<"CALC">;
  readonly held: CalculationForCase | null;
  /** The documents each input was read from, by its name; `null` where that can't be told. */
  readonly readFrom: ReadonlyMap<string, readonly Id<string>[] | null>;
  readonly vendors: readonly EntityId[];
  readonly relied: boolean;
};

/** A document or observation of the case: whether a finding it relies on rests on it, and the pieces legs cite in it. */
export type DocumentIn = {
  readonly document: Id<string>;
  readonly relied: boolean;
  readonly cited: readonly Content[];
  /** Whether it is there as a member's workbook alone, which a case carries with its calculation. */
  readonly isWorkbook: boolean;
};

export type Gathered = {
  readonly entries: readonly EntryIn[];
  readonly findings: ReadonlyMap<QuestionId, FindingIn>;
  readonly documents: ReadonlyMap<Id<string>, DocumentIn>;
  readonly calculations: ReadonlyMap<Id<"CALC">, CalculationIn>;
};

export const extentOf = (place: unknown): Extent | null => {
  const read = readExtent(place);
  return read.ok ? read.extent : null;
};
const passages = (all: readonly (CitedPassage | null)[]): readonly Held[] =>
  all.flatMap((one) => (one === null ? [] : [{ document: one.document, extent: extentOf(one.extent) }]));

/** The passages a norm's own text is held in, or the one that cites it. */
export const heldText = ({ held }: Norm): readonly Held[] =>
  held.state === "text"
    ? passages(held.text)
    : held.state === "cited"
      ? passages([held.citedBy])
      : passages([held.search.answer]);

/** Where what a leg names is held, for a kind whose words the case takes from its owner. */
export function heldIn(leg: LegHeld): readonly Held[] {
  switch (leg.kind) {
    case "content":
      return [{ document: leg.target.document, extent: null }];
    case "standard":
      return leg.norm === null ? [] : heldText(leg.norm);
    case "occurrence":
      return leg.read === null
        ? []
        : passages([...leg.read.occurrence.source.passages, ...(leg.read.occurrence.trigger?.passages ?? [])]);
    case "derived_connection":
      return leg.connection === null
        ? []
        : [
            ...passages(leg.connection.cites),
            ...[leg.connection.from, leg.connection.to]
              .filter(isDocument)
              .map((document) => ({ document, extent: null })),
          ];
    default:
      return [];
  }
}
const isDocument = (id: Id<string>): boolean => id.startsWith("INFO-") || id.startsWith("OBS-");

export class Gathering {
  readonly #state: PreparingState;
  readonly #ctx: CallContext;
  readonly #project: Id<string>;
  readonly #findings = new Map<QuestionId, FindingIn>();
  readonly #calculations = new Map<Id<"CALC">, CalculationIn>();
  readonly #documents = new Map<Id<string>, DocumentIn>();

  constructor(state: PreparingState, ctx: CallContext, project: Id<string>) {
    this.#state = state;
    this.#ctx = ctx;
    this.#project = project;
  }

  // canon:enk06k — Only a concluded finding may be a member of a case
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  async gather(draft: DraftWhole): Promise<Gathered> {
    const entries: EntryIn[] = [];
    // The findings the case relies on go first, so that what one of them reaches is known to be relied on.
    const named = [...(draft.parts.findings.words ?? [])].sort((a, b) => rank(a.role) - rank(b.role));
    for (const { key, question, role } of named) {
      if (typeof question !== "string") continue;
      const id = question as QuestionId;
      entries.push({ entry: key, question: id, role, stands: await this.#member(id, role === "relied_on") });
    }
    return {
      entries,
      findings: this.#findings,
      documents: this.#documents,
      calculations: this.#calculations,
    };
  }

  async #member(id: QuestionId, relied: boolean): Promise<EntryIn["stands"]> {
    const { given } = this.#state;
    if (!questionOf(given.inquiries, this.#ctx, id).ok) return "unseen";
    const told = await stanceOf(given.projects, this.#ctx, this.#project, id);
    if (!told.ok || told.value.stance.conclusion === null || told.value.stance.state !== "concluded")
      return "not_concluded";
    const stands = stancesTaken(given.projects, this.#ctx, this.#project);
    if (!stands.ok) return "unread";
    const chain = await chainOf(given.inquiries, this.#ctx, {
      question: id,
      version: told.value.stance.conclusion.version,
      stands: stands.value,
      audience: "public",
      credits: [],
    });
    if (!chain.ok) return "unread";
    if (!chain.value.seen) return "unseen";
    if (!chain.value.whole) return "unread";
    for (const [key, resolved] of chain.value.findings) {
      const at = key as QuestionId;
      const held = this.#findings.get(at);
      if (held !== undefined) continue;
      this.#findings.set(
        at,
        await this.#finding(at, resolved, chain.value.facts.get(key) ?? [], stands.value.has(at), relied),
      );
    }
    return "stated";
  }

  async #finding(
    id: QuestionId,
    resolved: FindingResolved,
    facts: readonly LegFacts[],
    hasStance: boolean,
    relied: boolean,
  ): Promise<FindingIn> {
    const { given } = this.#state;
    const question = questionOf(given.inquiries, this.#ctx, id);
    const told = hasStance ? await stanceOf(given.projects, this.#ctx, this.#project, id) : null;
    const legs: LegHeld[] = [];
    for (const { target } of resolved.legs) legs.push(await this.#leg(target, relied));
    return {
      id,
      question: question.ok ? question.value : null,
      resolved,
      facts,
      legs,
      stance: told?.ok === true ? told.value : null,
      relied,
    };
  }

  async #leg(target: LegTarget, relied: boolean): Promise<LegHeld> {
    const held = await this.#heldBy(target, relied);
    for (const { document } of heldIn(held))
      this.#rests(document, relied, held.kind === "content" ? held.content : null);
    return held;
  }

  /** Notes that the case rests on a document, and the piece of it that a leg cites. */
  #rests(document: Id<string>, relied: boolean, piece: Content | null, isWorkbook = false): void {
    const known = this.#documents.get(document);
    const cited = known?.cited ?? [];
    this.#documents.set(document, {
      document,
      relied: relied || known?.relied === true,
      cited: piece === null || cited.some(({ address }) => address === piece.address) ? cited : [...cited, piece],
      isWorkbook: isWorkbook && known?.isWorkbook !== false,
    });
  }

  async #heldBy(target: LegTarget, relied: boolean): Promise<LegHeld> {
    const { given } = this.#state;
    const ctx = this.#ctx;
    switch (target.kind) {
      case "content": {
        const piece: PieceNamed = { document: target.document, address: target.address };
        return { kind: "content", target, content: contentNamed(given.contents, ctx, [piece])[0] ?? null };
      }
      case "inquiry":
        return { kind: "inquiry", target };
      case "calculation":
        await this.#calculation(target.calculation, relied);
        return { kind: "calculation", target };
      case "published_case": {
        const at = findingAt(given.publication, { case: target.case, edition: target.edition }, target.finding);
        return { kind: "published_case", target, published: at.ok ? at.value : null };
      }
      case "imported_finding": {
        const work = await acceptedWork(given.importing, ctx, target as Parameters<typeof acceptedWork>[2]);
        return { kind: "imported_finding", target, accepted: work.ok ? work.value : null };
      }
      case "standard": {
        const norm = normOf(given.norms, ctx, target.norm);
        return { kind: "standard", target, norm: norm.ok ? norm.value : null };
      }
      case "occurrence":
        return { kind: "occurrence", target, read: await this.#occurrence(target) };
      case "derived_connection": {
        const found = connectionFrom(given.ties, ctx, target.id, target.from);
        return { kind: "derived_connection", target, connection: found.ok ? found.value.connection : null };
      }
    }
  }

  async #occurrence({ obligation, occurrence }: Target<"occurrence">) {
    const { given } = this.#state;
    const now = this.#state.instant();
    const held = obligationOf(given.obligations, this.#ctx, obligation, dayIn(this.#state, now));
    const read = await occurrenceAt(given.obligations, this.#ctx, {
      obligation,
      occurrence,
      asOf: asSecond(now),
    });
    return held.ok && read.ok ? { obligation: held.value, occurrence: read.value } : null;
  }

  /** Reads a calculation and every one it takes a result from. */
  // canon:fp4kz9 — What the case file holds
  async #calculation(id: Id<"CALC">, relied: boolean): Promise<void> {
    const known = this.#calculations.get(id);
    if (known !== undefined && (known.relied || !relied)) return;
    const read = calculationForCase(this.#state.given.analysis, this.#ctx, id);
    const held = read.ok ? read.value : null;
    const readFrom = new Map<string, readonly Id<string>[] | null>();
    const vendors = new Set<EntityId>();
    // Noted before what it takes is read, so that a circle ends.
    this.#calculations.set(id, { id, held, readFrom, vendors: [], relied });
    for (const { name, ref } of held?.calculation.inputs ?? []) {
      if ("calculation" in ref) {
        await this.#calculation(ref.calculation, relied);
        const beneath = this.#calculations.get(ref.calculation);
        readFrom.set(name, beneath === undefined ? null : flat([...beneath.readFrom.values()]));
        for (const vendor of beneath?.vendors ?? []) vendors.add(vendor);
      } else if ("figure" in ref) readFrom.set(name, [ref.cites.document]);
      else if ("table" in ref) readFrom.set(name, await this.#tableOf(ref.table));
      else if ("moneyFacts" in ref) {
        const from: (readonly Id<string>[] | null)[] = [];
        for (const fact of ref.moneyFacts) from.push(await this.#money(fact, vendors, new Set()));
        readFrom.set(name, flat(from));
      } else readFrom.set(name, []);
    }
    const threshold = held?.calculation.threshold ?? null;
    if (threshold !== null)
      readFrom.set("threshold", "cites" in threshold ? [threshold.cites.document] : this.#normText(threshold.norm));
    for (const { source } of held?.workbook?.bindings ?? [])
      if (!readFrom.has(source.input))
        readFrom.set(source.input, source.cites === null ? null : [source.cites.document]);
    this.#calculations.set(id, { id, held, readFrom, vendors: [...vendors], relied });
    if (held !== null && held.workbook !== null) this.#rests(held.workbook.document, relied, null, true);
    for (const from of readFrom.values()) for (const document of from ?? []) this.#rests(document, relied, null);
  }
  #normText(norm: NormId): readonly Id<string>[] | null {
    const read = normOf(this.#state.given.norms, this.#ctx, norm);
    return read.ok ? [...new Set(heldText(read.value).map(({ document }) => document))] : null;
  }
  async #tableOf(key: Sha256Hex): Promise<readonly Id<string>[] | null> {
    const table = await call(this.#state.given.ops, this.#ctx, readTable, { table: key, after: null, limit: 1 });
    if (!table.ok) return null;
    const homes = homesOf(this.#state.given.provenance, this.#ctx, table.value.table.capture);
    return homes.home === "held" ? [homes.documents[0]] : null;
  }
  /** The documents a money fact was read from, and who was paid by it. */
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  async #money(id: Id<string>, vendors: Set<EntityId>, seen: Set<string>): Promise<readonly Id<string>[] | null> {
    if (seen.has(id)) return [];
    seen.add(id);
    const read = factOf(this.#state.given.money, this.#ctx, id);
    if (!read.ok) return null;
    const { source, payee } = read.value;
    if (payee.stated && payee.entity !== null) vendors.add(payee.entity);
    if ("passage" in source) return [source.passage.document];
    if ("tableRow" in source) return this.#tableOf(source.tableRow.table);
    return this.#money(source.fact, vendors, seen);
  }
}

const rank = (role: FindingRole): number => (role === "relied_on" ? 0 : 1);
const flat = (all: readonly (readonly Id<string>[] | null)[]): readonly Id<string>[] | null =>
  all.includes(null) ? null : [...new Set(all.flatMap((one) => one ?? []))];
/** An instant to the second, the form a calendar's readers take. */
export const asSecond = (at: Instant): Instant => `${at.slice(0, 19)}Z` as Instant;
