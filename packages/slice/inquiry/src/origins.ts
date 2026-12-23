// Where the evidence of a leg comes from, upstream: what two sets of reasons may both rest on, and whose word a passage
// is. Each is only ever compared, here; no answer names one.
import { documentFacts } from "@civicsmith/intake-capture";
import { restsOf, sameGiver } from "@civicsmith/intake-sources";
import { type CitedPassage, dimensions, findIn, neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { EvidenceSources, LegTarget, Origin, OriginKind, Origins } from "@civicsmith/slice-basis";
import { earnedBy } from "@civicsmith/slice-content";
import { calculationForCase } from "@civicsmith/substrate-analysis";
import { entityOf } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import { ORGANISATIONS_PACKAGE } from "@civicsmith/substrate-organisations";
import type { LegRead, Reading } from "./earned.ts";
import { plain } from "./values.ts";

/** The most of one kind read for one leg; past it the list is not whole, and shows no independence. */
const MOST = 200;
/** How many of an issuer's lines are read, and how far up: one body it is part of, or acts for. */
const LINES = 500;
const ISSUING = ["issuance", "publication"];

/** A list of origins as it is gathered, each with the thing of the record a caller would learn of from it. */
class Found {
  readonly #by = new Map<string, Origin>();
  complete = true;

  add(kind: OriginKind, ref: string, undetermined = false): void {
    const key = `${kind} ${ref}`;
    const had = this.#by.get(key);
    // What is certain once is not made uncertain by another way to it.
    if (had === undefined || (had.undetermined && !undetermined)) this.#by.set(key, { kind, ref, undetermined });
  }
  join(other: Origins): void {
    for (const one of other.found) this.add(one.kind, one.ref, one.undetermined);
    if (!other.complete) this.complete = false;
  }
  get origins(): Origins {
    return { found: [...this.#by.values()], complete: this.complete };
  }
}

export class Upstream {
  readonly #reading: Reading;
  readonly #documents = new Map<string, Origins>();

  constructor(reading: Reading) {
    this.#reading = reading;
  }

  /** What a leg's evidence comes from. `beneath` gives the origins of a question of this team's the leg rests on. */
  // canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
  of(target: LegTarget, read: LegRead, beneath: (question: string) => Origins): Origins {
    const found = new Found();
    switch (target.kind) {
      case "content":
        found.join(this.#document(target.document));
        if (read.piece !== null) found.add("capture", read.piece.capture);
        break;
      case "inquiry":
        return beneath(target.inquiry);
      case "published_case":
      case "imported_finding":
        // What a signed edition rests on is that edition's to say, and is not read here.
        found.complete = false;
        break;
      case "standard":
        this.#norm(found, target.norm);
        break;
      case "calculation":
        this.#calculation(found, target.calculation, new Set());
        break;
      case "occurrence":
        found.add("obligation", target.obligation);
        for (const id of read.stood.through) this.#named(found, id);
        break;
      case "derived_connection":
        for (const id of [target.from, target.to]) this.#named(found, id);
        break;
    }
    return found.origins;
  }

  #named(found: Found, id: Id<string>): void {
    if (id.startsWith("EVT-")) found.add("event", id);
    else if (id.startsWith("ENT-")) this.#entity(found, id);
    else found.join(this.#document(id));
  }

  #entity(found: Found, id: string): void {
    const entity = entityOf(this.#reading.state.given.entities, this.#reading.ctx, id);
    if (entity.ok && entity.value.kind === "person") found.add("person", id);
  }

  #norm(found: Found, norm: Id<"STD">): void {
    found.add("standard", norm);
    const read = normOf(this.#reading.state.given.norms, this.#reading.ctx, norm);
    if (!read.ok) found.complete = false;
    else if (read.value.held.state === "text") this.#passages(found, plain(read.value.held.text));
  }

  #passages(found: Found, passages: readonly CitedPassage[]): void {
    for (const document of new Set(passages.map((one) => one.document))) found.join(this.#document(document));
  }

  /** What a calculation was made over: its tables, the figures it was given and the calculations beneath it. Money
   *  facts are of documents this package cannot follow them to, so that where there are any the list is not whole. */
  #calculation(found: Found, id: string, passed: Set<string>): void {
    if (passed.has(id)) return;
    passed.add(id);
    found.add("calculation", id);
    const read = calculationForCase(this.#reading.state.given.analysis, this.#reading.ctx, id);
    if (!read.ok) {
      found.complete = false;
      return;
    }
    for (const { ref } of read.value.calculation.inputs) {
      if ("table" in ref) found.add("table", ref.table);
      else if ("calculation" in ref) this.#calculation(found, ref.calculation, passed);
      else if ("figure" in ref) this.#passages(found, [plain(ref.cites)]);
      else found.complete = false;
    }
  }

  /** A document, the address it is of, and the events it attests, with the persons who took part and who issued it. */
  #document(id: Id<string>): Origins {
    const known = this.#documents.get(id);
    if (known !== undefined) return known;
    const found = new Found();
    found.add("document", id);
    const [facts = null] = documentFacts(this.#reading.state.given.capturing, [id]);
    if (facts?.address != null) found.add("address", facts.address, facts.addressCut);
    this.#events(found, id);
    this.#documents.set(id, found.origins);
    return found.origins;
  }

  #events(found: Found, document: Id<string>): void {
    const { dimensions: reader } = this.#reading.state.given;
    for (const { owner, recordTypes, find } of dimensions(reader)) {
      const types = recordTypes.filter((type) => type === "event");
      if (types.length === 0 || find === null) continue;
      const read = findIn(reader, this.#reading.ctx, owner, {
        types,
        terms: null,
        entities: null,
        documents: [document],
        fields: [],
        on: null,
        order: null,
        after: null,
        limit: MOST,
      });
      if (!read.ok || read.value.next !== null || read.value.scanned === "bounded") found.complete = false;
      for (const event of read.ok ? read.value.items : []) {
        found.add("event", event.record);
        const isIssued = event.shown.some((one) => one.part === "kind" && ISSUING.includes(String(one.value)));
        for (const entity of event.concerns) {
          this.#entity(found, entity);
          if (isIssued) this.#issuer(found, entity);
        }
      }
    }
  }

  /** An office or body that issued a document, with what it is part of or acts for; undetermined where the record
   *  cannot tell that it was so then. */
  #issuer(found: Found, id: string): void {
    const { entities, dimensions: reader } = this.#reading.state.given;
    const entity = entityOf(entities, this.#reading.ctx, id);
    if (!entity.ok || (entity.value.kind !== "office" && entity.value.kind !== "body")) return;
    found.add("issuer", id);
    const read = neighbours(reader, this.#reading.ctx, ORGANISATIONS_PACKAGE.name, {
      node: id as Id<string>,
      kinds: null,
      at: null,
      after: null,
      limit: LINES,
    });
    if (!read.ok) return;
    if (read.value.next !== null || read.value.hub !== null) found.complete = false;
    for (const line of read.value.items)
      if (line.from === id && /(^|_)(part_of|acts_for)$/.test(line.kind)) {
        // The line's own days are not set against the document's, so what it joins is never said for certain.
        found.add("issuer", line.to, line.timeless !== true);
      }
  }

  /** Whose word each leg's evidence is, and what it is taken from, by which one leg may bear out another. A document
   *  that came from no person is its publisher's word, and has no speaker; one a source gave has that source, whoever
   *  it is. Only a passage bears anything out, so no other leg has its sources read. */
  // canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
  sources(legs: readonly { readonly target: LegTarget; readonly read: LegRead }[]): readonly EvidenceSources[] {
    const { contents, sources } = this.#reading.state.given;
    const documents = [...new Set(legs.flatMap(({ target }) => (target.kind === "content" ? [target.document] : [])))];
    const pairs = sameGiver(sources, documents);
    return legs.map(({ target, read }) => {
      if (target.kind !== "content" || read.piece === null) return { found: [], complete: false };
      const { document } = target;
      const own = [
        { kind: "document" as const, ref: document as string, undetermined: false },
        { kind: "capture" as const, ref: read.piece.capture as string, undetermined: false },
      ];
      const [earned = null] = earnedBy(contents, this.#reading.ctx, [target]);
      if (earned?.author != null)
        return {
          found: [...own, { kind: "speaker", ref: earned.author, undetermined: false }],
          complete: !earned.relaysUnnamed,
        };
      const address = this.#document(document).found.filter((one) => one.kind === "address");
      const given = pairs.flatMap(([one, other]) =>
        one === document || other === document
          ? [{ kind: "speaker" as const, ref: [one, other].sort().join(" "), undetermined: false }]
          : [],
      );
      const rests = restsOf(sources, this.#reading.ctx, document, "team");
      return {
        found: [
          ...own,
          ...address.map(({ ref, undetermined }) => ({ kind: "address" as const, ref, undetermined })),
          ...given,
        ],
        complete: rests.ok && rests.value !== "undetermined",
      };
    });
  }
}

/** The thing of the record an origin would tell a caller of, `null` for one that names none. */
export const toldBy = (origin: Origin): string | null =>
  origin.kind === "capture" || origin.kind === "address" || origin.kind === "table" ? null : origin.ref;
