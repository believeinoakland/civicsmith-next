// What a leg has earned from the record, each fact read from its owner as things stand, and what has become of what the
// leg names. It is read under the context that sees the whole record, so that one question reads alike to everybody:
// nothing here says what a caller may see, only which thing each part would tell of (`tells`), for whoever answers one.
import { extentRelation, readExtent } from "@civicsmith/found-passages";
import { derivationCap } from "@civicsmith/found-text-chain";
import { gradeOf, outOfUseSince } from "@civicsmith/intake-capture";
import { isShownGenuine, restsOf } from "@civicsmith/intake-sources";
import { citedFacts } from "@civicsmith/intake-text";
import { type CitedPassage, neighbours, ownerOf, rederive } from "@civicsmith/kernel-dimension";
import {
  canonicalJson,
  compareInstants,
  type GradeLetter,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  sha256,
  weakerGrade,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { Bound, CreditLevel, Leg, LegFacts, LegTarget } from "@civicsmith/slice-basis";
import { type Content, contentNamed, earnedBy, portionEarns } from "@civicsmith/slice-content";
import { type EditionRef, type Withholding } from "@civicsmith/slice-public-docket";
import { type FindingPublished, findingAt, publishedEdition } from "@civicsmith/slice-publication";
import { gradeFactsOf, staleSince } from "@civicsmith/substrate-analysis";
import { type EntityId, mentionsOf } from "@civicsmith/substrate-entities";
import { normOf, portionOf } from "@civicsmith/substrate-norms";
import { obligationOf, occurrenceAt } from "@civicsmith/substrate-obligations";
import { TIES_PACKAGE } from "@civicsmith/substrate-ties";
import type { ConnectedThrough, LegConditionCode, LegMove, Subject } from "../contract.ts";
import { dayNow } from "./days.ts";
import { type Question, questionOf } from "./question.ts";
import type { InquiryState } from "./state.ts";
import { NOTHING_STOOD, type Stood } from "./stood.ts";
import { isObject, plain } from "./values.ts";

/** A condition with the thing it would tell a caller of, `null` where it tells of nothing but what the leg names. */
export type Condition = {
  readonly what: LegConditionCode;
  readonly since: Instant | null;
  readonly move: LegMove;
  readonly tells: string | null;
};

/** What a leg is given of its own, before its independence is worked out. */
export type LegRead = {
  readonly capture: readonly Bound[];
  readonly connection: readonly Bound[];
  readonly testimony: boolean;
  readonly through: readonly ConnectedThrough[];
  readonly wordsWider: boolean;
  readonly inherits: LegFacts["inherits"];
  /** The version an own question is read at, or the edition's strength, for a leg on a finding. */
  readonly beneath: { readonly question: string; readonly version: string | null } | null;
  readonly credit: CreditLevel | null;
  readonly sourceWithheld: LegFacts["sourceWithheld"];
  readonly conditions: readonly Condition[];
  readonly stood: Stood;
  /** The piece the leg rests on, for a passage held. */
  readonly piece: Content | null;
};

/** How a leg is asked about: for whom, at what credit, and at which version a question beneath is read where that is
 *  not its own conclusion's. */
export type Asked = {
  readonly audience: "team" | "public";
  readonly credit: (target: Extract<LegTarget, { readonly kind: "content" }>) => CreditLevel | null;
  readonly versionOf: (question: Question) => string | null;
};

const NOTHING: LegRead = {
  capture: [],
  connection: [],
  testimony: false,
  through: [],
  wordsWider: false,
  inherits: null,
  beneath: null,
  credit: null,
  sourceWithheld: null,
  conditions: [],
  stood: NOTHING_STOOD,
  piece: null,
};
const UNREAD: Partial<LegRead> = { inherits: { from: "unread" } };

/** One move of one thing: the same while what is given stays, and another after. */
const moved = (what: string, ...stands: readonly (string | number | null)[]): LegMove =>
  sha256(canonicalJson([what, ...stands])).slice(0, 32) as LegMove;

const condition = (
  what: LegConditionCode,
  since: Instant | null,
  stands: readonly (string | number | null)[],
  tells: string | null = null,
): Condition => ({ what, since, move: moved(what, ...stands), tells });

const rank = (letter: GradeLetter | null) => ({ scale: "connection", letter });
/** The stronger of two letters, one untold being weaker than any. */
const stronger = (one: GradeLetter | null, other: GradeLetter | null): GradeLetter | null =>
  weakerGrade(rank(one), rank(other)).letter === one ? other : one;

const stated = (letter: GradeLetter | null): Bound => ({ kind: "stated", letter });
/** What says that nothing is left of what a leg names for a member's word to be about. A document held out of use is not
 *  among them: it is still there. */
const CEASED: ReadonlySet<LegConditionCode> = new Set([
  "account_withdrawn",
  "gone",
  "obligation_withdrawn",
  "underived",
]);

/** A leg's bounds on connection with the letter a member states there, which only ever stands beside one the record sets:
 *  where the record sets none, or cannot tell, a D alone counts, on the member's word, while what it is of is there. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
// canon:55n1ah — Grade D rests on a person's word alone
function connectionBeside(target: LegTarget, read: LegRead, letter: GradeLetter): readonly Bound[] {
  const { connection, inherits, conditions } = read;
  // A finding's strength is its own, which the letter can only lower.
  if (inherits !== null) return [...connection, stated(letter)];
  if (conditions.some(({ what }) => CEASED.has(what)))
    return target.kind === "content" ? connection : [...connection, stated(null)];
  const isUntold = connection.length === 0 || connection.some((bound) => bound.letter === null);
  if (letter === "D" && isUntold) return [stated(letter)];
  return connection.length === 0 ? connection : [...connection, stated(letter)];
}

/** One reading of the record, for one answer. */
export class Reading {
  readonly state: InquiryState;
  readonly ctx: CallContext;
  readonly #questions = new Map<string, Question | null>();

  constructor(state: InquiryState) {
    this.state = state;
    this.ctx = state.given.whole();
  }

  question(id: string): Question | null {
    const known = this.#questions.get(id);
    if (known !== undefined) return known;
    const found = questionOf(this.state, this.ctx, id);
    this.#questions.set(id, found);
    return found;
  }

  /** Reads one leg as it stands now. `was` is how what it names stood when it was written, `null` where that is not
   *  known, as of one being written. */
  async leg(leg: Leg, about: readonly Subject[], was: Stood | null, asked: Asked): Promise<LegRead> {
    const { target } = leg;
    const read = { ...NOTHING, ...(await this.#own(target, about, leg.at, was, asked)) };
    const { capture = null, connection = null } = leg.stated;
    return {
      ...read,
      capture: capture === null || read.capture.length === 0 ? read.capture : [...read.capture, stated(capture)],
      connection: connection === null ? read.connection : connectionBeside(target, read, connection),
    };
  }

  async #own(
    target: LegTarget,
    about: readonly Subject[],
    at: Instant,
    was: Stood | null,
    asked: Asked,
  ): Promise<Partial<LegRead>> {
    switch (target.kind) {
      case "content":
        return this.#content(target, about, asked);
      case "inquiry":
        return this.#inquiry(target, at, was, asked);
      case "published_case":
        return this.#edition(target);
      case "imported_finding":
        return this.#imported(target);
      case "standard":
        return this.#standard(target);
      case "calculation":
        return this.#calculation(target);
      case "occurrence":
        return this.#occurrence(target, was);
      case "derived_connection":
        return this.#connection(target);
    }
  }

  // ---- a passage ----

  // canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
  // canon:2qck6y — A fact the AI found loses no strength for that
  async #content(
    target: Extract<LegTarget, { readonly kind: "content" }>,
    about: readonly Subject[],
    asked: Asked,
  ): Promise<Partial<LegRead>> {
    const { contents, text, record } = this.state.given;
    const { document, address } = target;
    const untold: readonly Bound[] = [{ kind: "document_capture", letter: null }];
    const [piece = null] = contentNamed(contents, this.ctx, [target]);
    const [earned = null] = earnedBy(contents, this.ctx, [target]);
    if (piece === null || earned === null)
      return { capture: untold, conditions: [condition("gone", null, [document, address])] };
    const { wordsWider } = piece;
    if (earned.withdrawn) return { piece, wordsWider, conditions: [condition("account_withdrawn", null, [document])] };
    const conditions: Condition[] = [];
    const held = heldAndVisible(record, this.ctx, document);
    const isOut = held.ok && held.value.held === "bundle" && !held.value.inUse;
    if (isOut) {
      const out = outOfUseSince(this.state.given.capturing, this.ctx, document);
      const since = out.ok ? out.value : null;
      const heldFor = held.value.held === "bundle" ? held.value.heldFor : "";
      conditions.push(condition("out_of_use", since, [document, heldFor, since]));
    }
    if (piece.stale && !piece.current) {
      const read = citedFacts(text, document);
      conditions.push(
        read.ok
          ? condition("read_again", null, [document, read.value.reading])
          : condition("text_cleared", null, [document]),
      );
    }
    const { through, relies } = isOut ? { through: [], relies: [] } : await this.#through(piece, about);
    const best = through.reduce<GradeLetter | null>((so, one) => stronger(so, one.letter), null);
    const cannotTell = isOut || (best === null && through.some((one) => one.why === "undetermined"));
    const edge: readonly Bound[] =
      best !== null ? [{ kind: "edge", letter: best }] : cannotTell ? [{ kind: "edge", letter: null }] : [];
    return {
      piece,
      wordsWider,
      capture: isOut && !earned.testimony ? untold : earned.capture,
      connection: edge,
      testimony: earned.testimony && !isOut,
      through,
      conditions,
      stood: { ...NOTHING_STOOD, through: relies },
      ...this.#source(target, earned, asked),
    };
  }

  /** From whom a passage came, as a published case would tell it: nothing for the team, to whom a source who may not be
   *  named lowers nothing. With no member named, a withheld source's document has the team's word alone behind it; but
   *  one shown to be genuine has what shows it, as `slice/case-document` reads the same facts of a case. */
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
  #source(
    target: Extract<LegTarget, { readonly kind: "content" }>,
    earned: { readonly testimony: boolean; readonly relaysUnnamed: boolean },
    asked: Asked,
  ): Pick<LegRead, "credit" | "sourceWithheld"> {
    const credit = asked.credit(target);
    if (asked.audience === "team") return { credit, sourceWithheld: null };
    if (earned.testimony) return { credit, sourceWithheld: earned.relaysUnnamed ? "account" : null };
    const rests = restsOf(this.state.given.sources, this.ctx, target.document, "public");
    if (rests.ok && rests.value !== "withheld" && rests.value !== "undetermined")
      return { credit, sourceWithheld: null };
    const shown = isShownGenuine(this.state.given.sources, this.ctx, target.document);
    if (!shown.ok || !shown.value) return { credit: credit ?? "team", sourceWithheld: "document" };
    return { credit: credit === "team" || credit === "project" ? null : credit, sourceWithheld: "shown_genuine" };
  }

  /** What a passage's connection to the question is earned through: each thing the question is about, and how. */
  // canon:1y83f5 — A portion's connection grade is answered from the mention inside it
  // canon:4r3bz2 — A connection's grade is the one the record earns from how it was established
  async #through(
    piece: Content,
    about: readonly Subject[],
  ): Promise<{ readonly through: readonly ConnectedThrough[]; readonly relies: readonly Id<string>[] }> {
    const through: ConnectedThrough[] = [];
    const relies = new Set<Id<string>>();
    const links = about.some((one) => "document" in one) ? this.#links(piece.document) : null;
    for (const subject of about) {
      if ("entity" in subject) {
        through.push(this.#mentioned(piece, subject.entity));
        continue;
      }
      const found: ConnectedThrough[] = [];
      if (subject.document === piece.document)
        found.push({ subject, by: "connection", letter: "A", why: "established" });
      for (const { id, other } of links?.found ?? []) {
        if (other !== subject.document) continue;
        const earns = await portionEarns(this.state.given.contents, this.ctx, piece, id);
        if (!earns.ok) continue;
        const { value } = earns;
        const isTold = value.state === "within" && value.grade.letter !== null;
        found.push({
          subject,
          by: "connection",
          letter: isTold ? value.grade.letter : null,
          why: isTold ? "established" : value.state === "outside" ? "outside_the_passage" : "undetermined",
        });
      }
      const [best = { subject, by: "connection", letter: null, why: links?.more ? "undetermined" : "none_held" }] =
        found.sort(byWorth);
      if (best.letter !== null && subject.document !== piece.document) relies.add(subject.document);
      through.push(best);
    }
    return { through, relies: [...relies] };
  }

  /** The strongest mention of an entity inside a piece, by where each stands in the document. */
  // canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
  #mentioned(piece: Content, entity: EntityId): ConnectedThrough {
    const subject = { entity };
    const told = (letter: GradeLetter | null, why: ConnectedThrough["why"]): ConnectedThrough => ({
      subject,
      by: "mention",
      letter,
      why,
    });
    const read = mentionsOf(this.state.given.entities, this.ctx, piece.document as never, entity, MENTIONS, "now");
    if (!read.ok) return told(null, "undetermined");
    const { mentions, more } = read.value;
    if (mentions.length === 0) return told(null, "none_held");
    let isUnplaced = more;
    for (const mention of mentions) {
      const inside = isInside(piece.place, mention.reference.passage.extent);
      if (inside === null || (inside && mention.grade.letter === null)) isUnplaced = true;
      else if (inside) return told(mention.grade.letter, "established");
    }
    return told(null, isUnplaced ? "undetermined" : "outside_the_passage");
  }

  /** The graded connections of a document to others, as every package that keeps some answers them. */
  #links(document: Id<string>): {
    readonly found: readonly { readonly id: string; readonly other: Id<string> }[];
    readonly more: boolean;
  } {
    const found: { id: string; other: Id<string> }[] = [];
    let isCut = false;
    const { dimensions } = this.state.given;
    let after: Parameters<typeof neighbours>[3]["after"] = null;
    for (let page = 0; ; page++) {
      const read = neighbours(dimensions, this.ctx, TIES_PACKAGE.name, {
        node: document,
        kinds: null,
        at: null,
        after,
        limit: 500,
      });
      if (!read.ok) return { found, more: true };
      isCut ||= read.value.hub !== null;
      for (const one of read.value.items) {
        if (one.grounds.grade === null) continue;
        found.push({ id: one.id, other: one.from === document ? one.to : one.from });
      }
      after = read.value.next;
      if (after === null || page === 4) return { found, more: isCut || after !== null };
    }
  }

  // ---- another question ----

  // canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
  // canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
  #inquiry(
    target: Extract<LegTarget, { readonly kind: "inquiry" }>,
    at: Instant,
    was: Stood | null,
    asked: Asked,
  ): Partial<LegRead> {
    const id = target.inquiry;
    const question = this.question(id);
    if (question === null) return { ...UNREAD, conditions: [condition("gone", null, [id])] };
    const { state, extras } = question;
    const version = asked.versionOf(question);
    const conditions: Condition[] = [];
    if (state === "deferred" || state === "dismissed" || state === "divided") {
      const since = lastStateOf(question);
      // The document says when to the second alone, so one of the leg's own second is told of.
      const isSince = since === null || Date.parse(since) >= Math.floor(Date.parse(at) / 1000) * 1000;
      if (isSince) conditions.push(condition("set_aside", since, [id, since]));
    }
    const { reopenedAt, conclusion } = extras;
    const isReopened = state === "open" && reopenedAt !== null && compareInstants(reopenedAt, at) > 0;
    if (isReopened) conditions.push(condition("reopened", reopenedAt, [id, reopenedAt]));
    const stoodAt = was?.concludedAt ?? null;
    if (stoodAt !== null && state === "concluded" && conclusion !== null && conclusion.at !== stoodAt)
      if (conclusion.version !== was?.cited?.version)
        conditions.push(condition("concluded_anew", conclusion.at, [id, conclusion.at]));
    return {
      inherits: { from: "finding", finding: id },
      beneath: { question: id, version },
      conditions,
      stood: { ...NOTHING_STOOD, concludedAt: state === "concluded" ? (conclusion?.at ?? null) : null },
    };
  }

  // ---- a published finding, and another team's ----

  #edition(target: Extract<LegTarget, { readonly kind: "published_case" }>): Partial<LegRead> {
    const { publication } = this.state.given;
    const ref: EditionRef = { case: target.case, edition: target.edition };
    const found = findingAt(publication, ref, target.finding);
    const name = [target.case, target.edition] as const;
    if (!found.ok) return { ...UNREAD, conditions: [condition("gone", null, name)] };
    const { standing, strength } = found.value;
    const stampedAt = (is: string): Instant | null => standing.stamps.find((one) => one.is === is)?.at ?? null;
    // canon:q990ap — A leg on an edition since deleted is undetermined until a member cites something else
    if (standing.deletedBy !== null) {
      const since = stampedAt("deleted");
      return { ...UNREAD, conditions: [condition("edition_deleted", since, [...name, standing.deletedBy.entry])] };
    }
    const conditions: Condition[] = [];
    if (standing.newest !== null && standing.newest > target.edition) {
      const next = publishedEdition(publication, { case: target.case, edition: target.edition + 1 });
      const since = next.ok ? next.value.publishedAt : null;
      conditions.push(condition("superseded", since, [...name, standing.newest]));
    }
    if (standing.withdrawn) conditions.push(condition("edition_withdrawn", stampedAt("withdrawn"), [...name, 1]));
    const places = standing.withheld.length === 0 ? [] : placesOf(publication, found.value);
    const withheld = standing.withheld.filter((one) => concernsFinding(one, places));
    if (withheld.length > 0) {
      const since = standing.stamps.filter((one) => one.is === "ordered").at(-1)?.at ?? null;
      const by = withheld.map((one) => `${one.by.case}/${one.by.entry}/${one.at ?? ""}`).sort();
      conditions.push(condition("edition_withheld", since, [...name, ...by]));
    }
    // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
    if (withheld.some((one) => hidesStrength(one, places))) return { ...UNREAD, conditions };
    return { inherits: { from: "edition", strength }, conditions };
  }

  // canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
  #imported(target: Extract<LegTarget, { readonly kind: "imported_finding" }>): Partial<LegRead> {
    const accepted = this.state.accepted?.(target) ?? null;
    if (accepted?.inForce) return { inherits: { from: "edition", strength: accepted.strength } };
    const since = accepted?.since ?? null;
    const name = [target.imported, target.edition, target.finding, since];
    return { ...UNREAD, conditions: [condition("acceptance_ended", since, name)] };
  }

  // ---- a law, a calculation, an occurrence, a connection ----

  /** The letter the text of a passage is held at: its document's, or its text's derivation where that is weaker;
   *  `null` where either cannot be told. */
  // canon:z92465 — A leg citing content may claim no more than the weaker of the capture grade and the derivation cap
  #passage(passage: CitedPassage): GradeLetter | null {
    const { capturing, text } = this.state.given;
    const grade = gradeOf(capturing, this.ctx, passage.document);
    const extent = readExtent(passage.extent);
    const read = citedFacts(text, passage.document);
    if (!grade.ok || !extent.ok || !read.ok || read.value.chain === null) return null;
    const cap = derivationCap(read.value.chain, extent.extent).letter;
    return cap === null ? null : weakerGrade(rank(cap), rank(grade.value.letter)).letter;
  }

  /** The strongest a thing said by several passages is held at: any of them states it. */
  #passages(passages: readonly CitedPassage[]): GradeLetter | null {
    return passages.reduce<GradeLetter | null>((so, one) => stronger(so, this.#passage(one)), null);
  }

  #standard(target: Extract<LegTarget, { readonly kind: "standard" }>): Partial<LegRead> {
    const { norms } = this.state.given;
    const read = normOf(norms, this.ctx, target.norm);
    const untold: Partial<LegRead> = { capture: [{ kind: "held_text", letter: null }] };
    if (!read.ok) return { ...untold, conditions: [condition("gone", null, [target.norm])] };
    const norm = read.value;
    const conditions: Condition[] = [];
    if (norm.supersededBy !== null) {
      const later = normOf(norms, this.ctx, norm.supersededBy);
      const since = later.ok ? later.value.at : null;
      conditions.push(condition("norm_superseded", since, [norm.id, norm.supersededBy], norm.supersededBy));
    }
    const portion = target.portion === null ? null : portionOf(norms, this.ctx, target.norm, target.portion);
    if (portion !== null && !portion.ok)
      return { ...untold, conditions: [...conditions, condition("gone", null, [target.norm, target.portion])] };
    const passages = portion !== null ? [portion.value.passage] : norm.held.state === "text" ? norm.held.text : [];
    if (passages.length === 0) return { conditions };
    // The whole of a text is held no better than its weakest part.
    const letters = passages.map((one) => this.#passage(plain(one)));
    return {
      capture: letters.map((letter): Bound => ({ kind: "held_text", letter })),
      conditions,
      stood: { ...NOTHING_STOOD, through: documentsIn(passages) },
    };
  }

  #calculation(target: Extract<LegTarget, { readonly kind: "calculation" }>): Partial<LegRead> {
    const { analysis } = this.state.given;
    const read = gradeFactsOf(analysis, this.ctx, target.calculation);
    if (!read.ok)
      return {
        capture: [{ kind: "input", letter: null }],
        conditions: [condition("gone", null, [target.calculation])],
      };
    const { grade, status } = read.value;
    const since = status === "stale" ? this.#staledAt(target.calculation) : null;
    return {
      capture: grade.inputs.map((input): Bound => ({ kind: "input", letter: input.grade.letter })),
      conditions: status === "stale" ? [condition("stale", since, [target.calculation, since])] : [],
    };
  }

  /** When an input of a calculation last changed, or `null` where the feed is too long to be read for it. */
  #staledAt(calculation: string): Instant | null {
    let since: Instant | null = null;
    let after: Parameters<typeof staleSince>[2] = null;
    for (let page = 0; page < STALED_PAGES; page++) {
      const read = staleSince(this.state.given.analysis, this.ctx, after, 500);
      if (!read.ok) return since;
      for (const one of read.value.items) if (one.calculation === calculation) since = one.at;
      if (read.value.items.length < 500 || read.value.next === after) return since;
      after = read.value.next;
    }
    return null;
  }

  async #occurrence(
    target: Extract<LegTarget, { readonly kind: "occurrence" }>,
    was: Stood | null,
  ): Promise<Partial<LegRead>> {
    const { obligations } = this.state.given;
    const { obligation, occurrence } = target;
    const untold: readonly Bound[] = [{ kind: "held_text", letter: null }];
    const duty = obligationOf(obligations, this.ctx, obligation, dayNow(this.state));
    if (!duty.ok) return { capture: untold, conditions: [condition("gone", null, [obligation])] };
    const conditions: Condition[] = [];
    const { withdrawn, version, versions } = duty.value;
    if (withdrawn !== null)
      return { capture: untold, conditions: [condition("obligation_withdrawn", withdrawn.at, [obligation])] };
    const before = was?.obligation ?? null;
    if (before !== null && version !== before.version) {
      const since = versions.find((one) => one.version === version)?.at ?? null;
      conditions.push(condition("obligation_revised", since, [obligation, version]));
    }
    const asOf = instantAt(this.state.now(), "second");
    const read = await occurrenceAt(obligations, this.ctx, { obligation, occurrence, asOf });
    if (!read.ok) {
      if (read.code !== "occurrence_unread") conditions.push(condition("gone", null, [obligation, occurrence]));
      return { capture: untold, conditions, stood: before === null ? NOTHING_STOOD : { ...NOTHING_STOOD, ...was } };
    }
    const { occurrence: now, trigger, source } = read.value;
    if (before !== null && before.state !== null && now.state !== before.state) {
      const since = now.transitions.filter((one) => one.state === now.state).at(-1)?.at ?? null;
      conditions.push(condition("occurrence_moved", since, [obligation, occurrence, now.state]));
    }
    const bound = (kind: Bound["kind"], ground: typeof source): Bound => {
      const stated = ground.passages.length === 0 ? null : this.#passages(ground.passages.map((one) => plain(one)));
      const own = ground.grade.letter;
      if (ground.passages.length === 0) return { kind, letter: own };
      if (stated === null || own === null) return { kind, letter: stated };
      return { kind, letter: weakerGrade(rank(own), rank(stated)).letter };
    };
    const event = now.trigger.ref.startsWith("EVT-") ? (now.trigger.ref as Id<string>) : null;
    const passages = [...source.passages, ...(trigger?.passages ?? [])];
    return {
      capture: [bound("held_text", source), ...(trigger === null ? [] : [bound("trigger", trigger)])],
      conditions,
      stood: {
        ...NOTHING_STOOD,
        obligation: { version, state: now.state },
        event,
        through: [...documentsIn(passages), ...(event === null ? [] : [event])],
      },
    };
  }

  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  #connection(target: Extract<LegTarget, { readonly kind: "derived_connection" }>): Partial<LegRead> {
    const derived = this.derives(target);
    if (derived === null)
      return {
        connection: [{ kind: "assertion", letter: null }],
        conditions: [condition("underived", null, [target.id])],
      };
    const { grade, ends } = derived.grounds;
    return {
      connection: [
        { kind: "assertion", letter: grade?.letter ?? null },
        ...(ends === undefined ? [] : [{ kind: "weaker_end", letter: ends.weaker.letter } as const]),
      ],
    };
  }

  /** The connection a leg names, derived again by its owner; `null` where its method derives none now. */
  derives(target: Extract<LegTarget, { readonly kind: "derived_connection" }>, ctx: CallContext = this.ctx) {
    const { dimensions } = this.state.given;
    const kind = target.relationship as Parameters<typeof ownerOf>[1];
    const owner = ownerOf(dimensions, kind);
    if (owner === null) return null;
    const derivation = { method: target.method, asOf: target.asOf };
    const read = rederive(dimensions, ctx, owner, { kind, from: target.from, to: target.to, derivation });
    return read.ok && read.value !== null && read.value.id === target.id ? read.value : null;
  }
}

/** The most mentions of one entity in a document one leg is judged by, and the most pages of stalings read for one. */
const MENTIONS = 500;
const STALED_PAGES = 10;

/** Whether a mention stands inside a passage, or `null` where that cannot be told. */
function isInside(place: Content["place"], given: unknown): boolean | null {
  if (place.kind === "document") return true;
  const extent = readExtent(given);
  if (!extent.ok) return null;
  const relation = extentRelation(place, extent.extent);
  if (relation === "same" || relation === "narrower") return true;
  return relation === "disjoint" ? false : null;
}

const LETTERS: readonly (GradeLetter | null)[] = ["A", "B", "C", "D", null];
const WHYS: readonly ConnectedThrough["why"][] = ["established", "undetermined", "outside_the_passage", "none_held"];
const byWorth = (one: ConnectedThrough, other: ConnectedThrough): number =>
  LETTERS.indexOf(one.letter) - LETTERS.indexOf(other.letter) || WHYS.indexOf(one.why) - WHYS.indexOf(other.why);

const documentsIn = (passages: readonly { readonly document: string }[]): readonly Id<string>[] => [
  ...new Set(passages.map((one) => one.document as Id<string>)),
];

/** When a question came to stand where it does, as its document's own history says. */
const lastStateOf = (question: Question): Instant | null => {
  const history = question.view.fields.state_history;
  const last = Array.isArray(history) ? (history.at(-1) as { readonly at?: JsonValue } | undefined) : undefined;
  return typeof last?.at === "string" ? (last.at as Instant) : null;
};

/** The file of a case that is its signed text, as `slice/case-judging` lays a case file out. */
const SIGNED_TEXT = "case.md";
/** Whether a path of an edition's document holds another, or is it. */
const covers = (outer: string, inner: string): boolean =>
  inner === outer || inner.startsWith(`${outer}.`) || inner.startsWith(`${outer}[`);

/** Whether an order withholds the whole edition or its text. */
const isWhole = ({ at, part }: Withholding): boolean =>
  at === null && (part.part === "edition" || (part.part === "file" && part.path === SIGNED_TEXT));

/** Where an edition's document speaks of a finding, by its key; every finding where the key itself is withheld, so that
 *  what an order hides is never taken for another's. */
function placesOf(publication: InquiryState["given"]["publication"], { at, key }: FindingPublished): readonly string[] {
  const edition = publishedEdition(publication, at);
  if (!edition.ok) return ["findings", "chain"];
  const { document } = edition.value;
  const facts = document.shown === "whole" ? document.document : document.shown === "in_part" ? document.facts : null;
  return ["findings", "chain"].map((list) => {
    const rows = (facts as { readonly [list: string]: unknown } | null)?.[list];
    const i = Array.isArray(rows) ? rows.findIndex((row) => isObject(row) && row.key === key) : -1;
    return i === -1 ? list : `${list}[${i}]`;
  });
}
/** Whether an order withholds something an edition says of a finding. */
const concernsFinding = (one: Withholding, places: readonly string[]): boolean =>
  isWhole(one) ||
  (one.at !== null && places.some((place) => covers(place, one.at ?? "") || covers(one.at ?? "", place)));
/** Whether it withholds the edition, its text, that finding, or its strength. */
const hidesStrength = (one: Withholding, places: readonly string[]): boolean =>
  isWhole(one) ||
  places.some((place) =>
    [place, `${place}.key`, `${place}.strength`].some((inner) => covers(one.at ?? "\u0000", inner)),
  );
