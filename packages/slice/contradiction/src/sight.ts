// What a call may see of the sides, and whether each is held. One is made for each call, and one more after each write:
// it remembers what it asked of other packages, since a list names the same few things again and again.
import type { Figure } from "@civicsmith/found-calc";
import { type Extent, extentRelation, readExtent } from "@civicsmith/found-passages";
import { keptFrom, passageParts, passageText } from "@civicsmith/intake-text";
import { isEstablished } from "@civicsmith/kernel-dimension";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { dependentsOf, heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type FreeWords, type MadeBy, proposalsTold } from "@civicsmith/kernel-work";
import { type VersionStanding, versionStanding } from "@civicsmith/slice-citing";
import { type Content, contentNamed, type WordsAbsent } from "@civicsmith/slice-content";
import { projectsDrawing, type Question, type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { type BasisHeld, basesHeld } from "@civicsmith/slice-question-reading";
import { referencesIn } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFact, standingsPlaced } from "@civicsmith/substrate-money";
import { type HeldPortion, normOf, portionOf } from "@civicsmith/substrate-norms";
import type { Side, SideAsked } from "../contract.ts";
import { isGone } from "./given-way.ts";
import {
  amountSide,
  claimSide,
  conclusionSide,
  isTeams,
  passageSide,
  portionRead,
  questionIn,
  ruleSide,
  sideKey,
} from "./sides.ts";
import { type ContradictionState, isSession, isSystem, seesProject } from "./state.ts";
import { CANDIDATE, SIDE } from "./tables.ts";
import { idOf, wordsKey } from "./values.ts";

type Passage = { readonly document: Id<string>; readonly extent: JsonValue };
/** Where an amount was read from: a passage, or the place of the table a row of which it is, `null` for a passage's. */
type ReadFrom = Passage & { readonly table: string | null };
type Place = { readonly document: Id<string>; readonly extent: Extent };
type Drawn = ReturnType<typeof projectsDrawing>;
/** A side's words, or why they cannot be given; and whether more stands at its place than was read, or may. */
export type SideWords = { readonly inPart: boolean } & (
  | { readonly words: string; readonly absent: null }
  | { readonly words: null; readonly absent: WordsAbsent }
);

/** A figure by its digits, for a call that isn't given the text it was read from: after `~` where its source calls it
 *  approximate, as `substrate/money` writes one. */
// canon:y0t5qf — Every amount states its precision: exact, rounded, approximate or a range
function digitsOf(figure: Figure): string {
  const isRange = "low" in figure;
  const isApproximate = isRange ? figure.approximate === true : figure.precision === "approximate";
  const digits = isRange ? `${figure.low}-${figure.high}` : `${figure.sign === "-" ? "-" : ""}${figure.value}`;
  return `${isApproximate ? "~" : ""}${figure.currency === undefined ? "" : `${figure.currency} `}${digits}`;
}

/** How far an amount is followed to the passage it was read from. */
const SOURCES_MOST = 32;

/** Of whether a proposal is there for a call, whatever it says. */
const NO_WORDS: FreeWords = { whole: [], beside: [] };

export class Eyes {
  readonly state: ContradictionState;
  readonly ctx: CallContext;
  readonly #kept = new Map<string, unknown>();
  readonly #forAnyone: boolean;
  readonly #without: ReadonlySet<string>;
  #whole: Eyes | null = null;
  #truth: Eyes | null = null;
  #told: ReturnType<typeof proposalsTold> | null = null;

  /** With `forAnyone`, a text is kept that would be from any caller, though this one is given it. `without` are things
   *  taken for ones that the call may not see. */
  constructor(
    state: ContradictionState,
    ctx: CallContext,
    forAnyone = false,
    without: ReadonlySet<string> = new Set(),
  ) {
    this.state = state;
    this.ctx = ctx;
    this.#forAnyone = forAnyone;
    this.#without = without;
  }
  /** Eyes that see the whole record. What is read with them is told to nobody who may not see it. */
  static whole(state: ContradictionState, without?: ReadonlySet<string>): Eyes {
    return new Eyes(state, state.given.whole(), false, without);
  }
  /** The same, beside this call's own. */
  get whole(): Eyes {
    this.#whole ??= Eyes.whole(this.state);
    return this.#whole;
  }

  #once<T>(of: string, key: string, ask: () => T): T {
    const name = `${of} ${key}`;
    if (this.#kept.has(name)) return this.#kept.get(name) as T;
    const found = ask();
    this.#kept.set(name, found);
    return found;
  }

  // ---- things of the record ----

  #held(id: string) {
    return this.#once("held", id, () => {
      if (this.#without.has(id)) return null;
      const read = heldAndVisible(this.state.given.record, this.ctx, id as Id<string>);
      return read.ok ? read.value : null;
    });
  }
  /** Whether the record holds a thing that the call may see. */
  thing(id: string): boolean {
    return this.#held(id) !== null;
  }
  /** Why a document the call may see is out of use, or `null`. */
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  heldFor(document: string): string | null {
    const held = this.#held(document);
    return held?.held === "bundle" ? held.heldFor : null;
  }
  /** Whether a document is held that the call may see and that is in use. */
  inUse(document: string): boolean {
    const held = this.#held(document);
    return held !== null && (held.held !== "bundle" || held.inUse);
  }
  /** Whether the call reads a project's own thinking. */
  reads(project: string): boolean {
    return seesProject(this.ctx, project);
  }
  /** Whether the call may learn that a project is there. */
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  learnsOf(project: string): boolean {
    return this.#once("fence", project, () => this.state.given.fence(this.ctx, project as Id<string>) === "open");
  }
  /** Whether the caller takes part in a project. */
  takesPart(project: string): boolean {
    return this.#once("part", project, () => {
      const held = this.state.given.position(this.ctx, project as Id<string>);
      return held === "joined" || held === "owner";
    });
  }

  /** Whether what was proposed so, and nobody took up or set aside, is there for the call. */
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  isTold(made: MadeBy): boolean {
    this.#told ??= proposalsTold(this.state.given.work, this.ctx, NO_WORDS);
    return this.#told(made, { proposal: null }) !== null;
  }

  question(id: string): Question | null {
    return this.#once("question", id, () => {
      if (this.#without.has(id)) return null;
      const read = questionOf(this.state.given.inquiries, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }
  version(question: string, version: string): VersionStanding | null {
    return this.#once("version", JSON.stringify([question, version]), () => {
      const read = versionStanding(this.state.given.citing, this.ctx, question as Id<string>, version);
      return read.ok ? read.value : null;
    });
  }
  /** What every project makes of a question. It applies no sight: what it names is told to nobody by itself. */
  drawings(question: string): Drawn {
    return this.#once("drawings", question, () => projectsDrawing(this.state.given.inquiries, question as Id<string>));
  }
  /** The questions whose own documents name a thing, by id. */
  dependents(thing: string): readonly QuestionId[] {
    return this.#once("dependents", thing, () => {
      const read = dependentsOf(this.state.given.record, this.ctx, thing as Id<string>);
      const from = new Set<string>(read.ok ? read.value.map((one) => one.from) : []);
      return [...from].sort().flatMap((id) => this.question(id)?.id ?? []);
    });
  }
  /** Every basis a question holds: its live one and every accepted version. */
  bases(question: string): readonly BasisHeld[] {
    return this.#once("bases", question, () => {
      const all: BasisHeld[] = [];
      for (let after: string | null = null; ; ) {
        const page = basesHeld(this.state.given.reading, this.ctx, question as Id<string>, after, 200);
        if (!page.ok) return all;
        all.push(...page.value.items);
        after = page.value.next;
        if (after === null) return all;
      }
    });
  }
  #keptOf: ReturnType<typeof keptFrom> | null = null;
  /** What tells which places of a document hold a text kept from the call, `null` where none does. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  keptIn(document: string): ReturnType<ReturnType<typeof keptFrom>> {
    return this.#once("kept in", document, () => {
      this.#keptOf ??= keptFrom(this.state.given.text, this.ctx, this.#forAnyone ? "anyone" : undefined);
      return this.#keptOf(document);
    });
  }
  /** Whether nothing is kept from the call, told without asking of any document: of a member's own session and of the
   *  system's call. Where it is `false`, `keptIn` tells. */
  get isToldAll(): boolean {
    return !this.#forAnyone && (isSession(this.ctx) || isSystem(this.ctx));
  }
  /** The entities a document names by a resolution that is established and that nobody disputes, but for those named in
   *  a text kept from the call. */
  // canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  concerned(document: string): readonly Id<string>[] {
    return this.#once("concerned", document, () => {
      const isKept = this.keptIn(document);
      const isGiven = (extent: JsonValue): boolean => {
        if (isKept === null) return true;
        const place = readExtent(extent);
        return place.ok && !isKept(place.extent);
      };
      const found = referencesIn(this.state.given.entities, this.ctx, document as Id<string>).flatMap((one) =>
        "entity" in one &&
        one.stale === undefined &&
        one.disputed === null &&
        isEstablished(one.grade) &&
        isGiven(one.reference.passage.extent)
          ? [one.entity as string as Id<string>]
          : [],
      );
      return [...new Set(found)].sort();
    });
  }
  piece(document: string, address: string): Content | null {
    return this.#once("piece", `${document} ${address}`, () => {
      const [found = null] = contentNamed(this.state.given.contents, this.ctx, [{ document, address } as never]);
      return found;
    });
  }
  fact(id: string): MoneyFact | null {
    return this.#once("fact", id, () => {
      const read = factOf(this.state.given.money, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }
  portion(norm: string, path: string): HeldPortion | null {
    return this.#once("portion", `${norm} ${path}`, () => {
      const { norms } = this.state.given;
      if (!normOf(norms, this.ctx, norm as never).ok) return null;
      const read = portionOf(norms, this.ctx, norm as never, path as never);
      return read.ok ? read.value : null;
    });
  }

  /** What an amount was read from, `null` where that is nothing the call may see. Of a table's row it is the document
   *  that the table's binding names, as money goes by it. */
  #readFrom(fact: string): ReadFrom | null {
    return this.#once("read from", fact, () => {
      let at = this.fact(fact);
      for (let i = 0; i < SOURCES_MOST && at !== null; i += 1) {
        const { source } = at;
        if ("passage" in source) return { ...(source.passage as unknown as Passage), table: null };
        if ("tableRow" in source) {
          const { table, binding } = source.tableRow;
          const bound = this.state.given.bindings(this.ctx, table, binding);
          const passage = bound.ok ? bound.value?.passage : undefined;
          return passage === undefined ? null : { ...(passage as unknown as Passage), table };
        }
        at = this.fact(source.fact);
      }
      return null;
    });
  }

  /** The letter that an amount or a rule was read in which its owner answers no more, its file having given way since;
   *  `null` for any other side. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  #wentWith(side: Side): Id<string> | null {
    if (!("amount" in side || "rule" in side)) return null;
    return this.#once("went", sideKey(side), () => {
      const { whole } = this;
      const answered = "amount" in side ? whole.fact(side.amount) : whole.portion(side.rule.norm, side.rule.portion);
      if (answered !== null) return null;
      const held = this.state
        .rows(
          sql`SELECT s.document, c.at FROM ${SIDE} s JOIN ${CANDIDATE} c ON c.candidate = s.candidate WHERE s.side_key = ${sideKey(side)} AND s.document IS NOT NULL ORDER BY c.n`,
        )
        .find((row) => isGone(this.state, String(row.document), String(row.at)));
      return held === undefined ? null : idOf(held.document);
    });
  }
  /** Whether the call sees the letter that such a side was read in. */
  #seesWent(side: Side): boolean {
    const letter = this.#wentWith(side);
    return letter !== null && this.thing(letter);
  }

  // ---- a side ----

  /** The place in a document that a side's words stand at, `null` for a side in none, and for an amount in a table's
   *  row, whose own place nothing tells. */
  placeOf(side: Side): Place | null {
    if ("passage" in side) {
      const piece = this.piece(side.passage.document, side.passage.address);
      return piece === null ? null : { document: piece.document, extent: piece.place };
    }
    if ("rule" in side) return this.#placed(this.portion(side.rule.norm, side.rule.portion)?.passage ?? null);
    const from = "amount" in side ? this.#readFrom(side.amount) : null;
    return from === null || from.table !== null ? null : this.#placed(from);
  }
  #placed(passage: Passage | null): Place | null {
    const read = passage === null ? null : readExtent(passage.extent);
    return passage !== null && read?.ok === true ? { document: passage.document, extent: read.extent } : null;
  }
  /** The document a side is in, or was read in where it went with the file of a letter; `null` for a claim, a conclusion,
   *  and an amount from none that the call may see. */
  documentOf(side: Side): Id<string> | null {
    if ("passage" in side) return side.passage.document;
    if ("rule" in side)
      return this.portion(side.rule.norm, side.rule.portion)?.passage.document ?? this.#wentWith(side);
    return "amount" in side ? (this.#readFrom(side.amount)?.document ?? this.#wentWith(side)) : null;
  }
  /** The document that says how settled an amount is, where that is another than those it is in; none for any other side. */
  settledIn(side: Side): readonly Id<string>[] {
    if (!("amount" in side)) return [];
    const document = standingsPlaced(this.state.given.money, this.ctx, idOf(side.amount))[0]?.document ?? null;
    return document === null || this.documentsOf(side).includes(document) ? [] : [document];
  }
  /** The table a row of which an amount is, `null` for any other side. */
  tableOf(side: Side): string | null {
    return "amount" in side ? (this.#readFrom(side.amount)?.table ?? null) : null;
  }
  /** What that table is kept by here, since its key is a digest of its cells and may not stay once it is expunged. */
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  tableKeptBy(side: Side): string | null {
    const table = this.tableOf(side);
    return table === null ? null : (this.state.given.tables(null, table as never)[0]?.standIn ?? table);
  }
  /** Every place that a side in a table's row was read from, by the declarations of the table the call sees; none for
   *  any other side. */
  #tablePlaces(side: Side): readonly Passage[] {
    const table = this.tableOf(side);
    if (table === null) return this.#tableWent(side);
    return this.#once("table", table, () =>
      this.state.given.tables(this.ctx, table as never).map(({ passage }) => passage as unknown as Passage),
    );
  }
  /** Of an amount that went with a letter's file, the other places its table was read from, by what is kept of the table. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  #tableWent(side: Side): readonly Passage[] {
    if (this.#wentWith(side) === null) return [];
    const kept = this.state.row(
      sql`SELECT data_table FROM ${SIDE} WHERE side_key = ${sideKey(side)} AND data_table IS NOT NULL LIMIT 1`,
    );
    return kept === null
      ? []
      : this.state.given
          .tables(null, String(kept.data_table) as never)
          .map(({ passage }) => passage as unknown as Passage)
          .filter(({ document }) => this.thing(document));
  }
  /** Every document a side is in: more than one for an amount in a row of a table declared from several. */
  documentsOf(side: Side): readonly Id<string>[] {
    const [one, others] = [this.documentOf(side), this.#tablePlaces(side).map(({ document }) => document)];
    return [...new Set(one === null ? others : [one, ...others])];
  }

  /** Whether a document that a side is in holds a text kept from the call, as the call may be told: it sees both. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  isInKept(side: Side): boolean {
    if (this.isToldAll || !this.sees(side)) return false;
    return this.documentsOf(side).some((one) => this.thing(one) && this.keptIn(one) !== null);
  }
  /** Whether a side is a rule whose own words are kept from the call. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  isKeptRule(side: Side): boolean {
    if (this.isToldAll || !("rule" in side)) return false;
    const at = this.placeOf(side);
    return at !== null && this.keptIn(at.document)?.(at.extent) === true;
  }
  /** Whether two claims both rest on a passage, that the call sees, of a document that does, by the bases of the versions
   *  they are of; none of any other two sides. They may be judged on that passage's words beside their own. */
  // canon:8qveea — Six rules bring two assertions together to be compared
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  #shareKept(a: Side, b: Side): boolean {
    if (!("claim" in a) || !("claim" in b)) return false;
    const [one = [], other = []] = [a, b].map(({ claim }) => {
      const legs = this.bases(claim.question).find(({ version }) => version === claim.version)?.legs ?? [];
      return legs.flatMap(({ target, hunch, seen }) => (target.kind === "content" && !hunch && seen ? [target] : []));
    });
    return one.some(
      ({ document, address }) =>
        this.keptIn(document) !== null && other.some((each) => each.document === document && each.address === address),
    );
  }
  #areInKept(a: Side, b: Side): boolean {
    return this.isInKept(a) || this.isInKept(b) || this.#shareKept(a, b);
  }
  /** By what, if anything, whatever is kept of two sides is for members alone: a document that either is in holds a text
   *  kept from the call, or, of two claims, the document of a passage both rest on. `seen` where the call sees such a
   *  one, so that it may be told; `unseen` where one is only as the whole record has it, of which the call is told
   *  nothing; `null` where none is. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  keptOver(a: Side, b: Side): "seen" | "unseen" | null {
    if (this.isToldAll) return null;
    if (this.#areInKept(a, b)) return "seen";
    this.#truth ??= new Eyes(this.state, this.state.given.whole(), true);
    return this.#truth.#areInKept(a, b) ? "unseen" : null;
  }

  /** Whether the call may see a side, held or not. A conclusion is its project's thinking. */
  // canon:gmn2hs — A candidate is shown only to a member who may see both sides
  sees(side: Side): boolean {
    if (this.ctx.class === "stranger") return false;
    return this.#once("sees", sideKey(side), () => {
      if ("claim" in side) return this.thing(side.claim.question);
      if ("conclusion" in side) return this.reads(side.conclusion.project) && this.thing(side.conclusion.question);
      if ("passage" in side) return this.thing(side.passage.document);
      if ("amount" in side) return this.fact(side.amount) !== null || this.#seesWent(side);
      const portion = this.portion(side.rule.norm, side.rule.portion);
      if (portion !== null) return this.thing(portion.passage.document);
      return this.#seesWent(side) && normOf(this.state.given.norms, this.ctx, side.rule.norm).ok;
    });
  }

  /** The conclusion a project stands on now, `null` where it stands on none that states a claim. */
  concluded(question: string, project: string) {
    const found = this.drawings(question).find((one) => one.project === project)?.drawing ?? null;
    const { stands = null, concluded = null } = found ?? {};
    return stands === null || concluded === null ? null : { ...stands, ...concluded };
  }

  /** Whether a side the call sees is held still as it is named. Hiding a version changes nothing here. */
  // canon:7mtpmt — What is never compared
  isHeld(side: Side): boolean {
    if (!this.sees(side)) return false;
    return this.#once("isHeld", sideKey(side), () => {
      if ("claim" in side) {
        const version = this.version(side.claim.question, side.claim.version);
        return version?.state === "accepted" && version.claim !== null;
      }
      if ("conclusion" in side) {
        const { question, project, version, digest } = side.conclusion;
        const now = this.concluded(question, project);
        return now !== null && now.claim !== null && now.version === version && now.digest === digest;
      }
      if ("passage" in side) {
        const { document, address } = side.passage;
        const piece = this.piece(document, address);
        return piece !== null && !piece.withdrawn && this.inUse(document);
      }
      if ("amount" in side) {
        const from = this.documentOf(side);
        return this.fact(side.amount)?.withdrawn === null && (from === null || this.inUse(from));
      }
      const portion = this.portion(side.rule.norm, side.rule.portion);
      return portion !== null && this.inUse(portion.passage.document);
    });
  }

  /** A side's words exactly as held, or why they cannot be given. */
  // canon:bt5wc0 — A member sees both sides in the record's own words, never a machine verdict
  words(side: Side): SideWords {
    return this.#once("words", sideKey(side), (): SideWords => {
      const given = (words: string | null, absent: WordsAbsent = "not_kept", inPart = false): SideWords =>
        words === null ? { words: null, absent, inPart } : { words, absent: null, inPart };
      if (!this.sees(side)) return given(null, "held");
      if ("claim" in side) return given(this.version(side.claim.question, side.claim.version)?.claim ?? null);
      if ("conclusion" in side) {
        const { question, project, version, digest } = side.conclusion;
        const now = this.concluded(question, project);
        if (now !== null && now.version === version && now.digest === digest) return given(now.claim);
        const stood = this.version(question, version);
        return given(stood !== null && stood.digest === digest ? stood.claim : null);
      }
      if ("passage" in side) {
        const { document, address } = side.passage;
        const piece = this.piece(document, address);
        if (piece === null || !this.inUse(document)) return given(null, "held");
        const { text, readInPart } = piece;
        // Of a piece longer than one answer holds, more stands there than is given.
        if (text.words === null) return given(null, text.why, readInPart || "membersOnly" in text);
        return given(text.words, undefined, readInPart || !text.whole);
      }
      if ("amount" in side) {
        const fact = this.fact(side.amount);
        if (fact === null) return given(null, "held");
        const figure = fact.figure as Figure;
        return given(figure.asRead ?? digitsOf(figure));
      }
      const place = this.placeOf(side);
      if (place === null || !this.inUse(place.document)) return given(null, "held");
      const text = passageText(this.state.given.text, this.ctx, place.document, place.extent);
      if (!text.ok) return this.#notGiven(place, text.code);
      const { parts, read } = text.value;
      // canon:8ghvb1 — Undetermined is a first-class answer
      if (parts.length === 0) return given(null, read === "whole" ? "no_text" : "not_read", read !== "whole");
      return given(parts.map((part) => part.text).join("\n"), undefined, read !== "whole");
    });
  }

  /** Whether more stands at the place of either side than was read, or may. */
  areInPart(a: Side, b: Side): boolean {
    return this.words(a).inPart || this.words(b).inPart;
  }

  /** Why the words of a rule cannot be given, by the code `passageText` refused them with. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  #notGiven(place: { readonly document: Id<string>; readonly extent: Extent }, code: string): SideWords {
    const absent = (why: WordsAbsent, inPart = false): SideWords => ({ words: null, absent: why, inPart });
    switch (code) {
      case "passage_over": {
        const all = passageParts(this.state.given.text, this.ctx, place.document, place.extent);
        return absent("not_kept", !all.ok || all.value.read !== "whole");
      }
      case "document_unknown":
      case "document_not_in_use":
        return absent("held");
      // It is in a text kept inside the team: more stands there than this call is given.
      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      case "not_a_session":
        return absent("held", true);
      case "place_outside":
        return absent("no_text");
      case "place_not_text":
        return place.extent.kind === "image" && place.extent.citedAs !== "text"
          ? absent("cited_as_itself")
          : absent("not_read", true);
      default:
        return absent("not_read", true);
    }
  }

  /** The member whose words a claim or a conclusion is, `null` where that is no member or cannot be told. */
  holderOf(side: Side): Actor | null {
    if ("claim" in side) {
      const by = this.version(side.claim.question, side.claim.version)?.by;
      return by?.by === "member" ? (by.member as Actor) : null;
    }
    if (!("conclusion" in side) || !this.isHeld(side)) return null;
    return this.concluded(side.conclusion.question, side.conclusion.project)?.by ?? null;
  }

  /** The projects a side is limited to, `null` where every member may see it. */
  limitedTo(side: Side): readonly Id<string>[] | null {
    return this.#once("limited", sideKey(side), () => {
      const { record } = this.state.given;
      if ("conclusion" in side) return [side.conclusion.project];
      if ("claim" in side) return wholeRestriction(record, side.claim.question);
      const document = this.documentOf(side);
      const limits = [
        document === null ? null : wholeRestriction(record, document),
        "rule" in side ? wholeRestriction(record, side.rule.norm as string as Id<string>) : null,
      ].flatMap((one) => one ?? []);
      return limits.length === 0 ? null : [...new Set(limits)];
    });
  }

  /** The side an op was given, whether or not it is held: `null` where it names nothing the call may see. */
  named(asked: SideAsked): Side | null {
    const side = this.#sideOf(asked);
    return side !== null && this.sees(side) ? side : null;
  }
  #sideOf(asked: SideAsked): Side | null {
    if ("claim" in asked) return claimSide(asked.claim.question, asked.claim.version);
    if ("conclusion" in asked) {
      const { question, project } = asked.conclusion;
      if (!this.reads(project)) return null;
      const now = this.concluded(question, project);
      return now === null ? null : conclusionSide(question, project, now.version, now.digest);
    }
    if ("passage" in asked) return passageSide(asked.passage.document, asked.passage.address);
    if ("amount" in asked) return amountSide(asked.amount);
    const portion = portionRead(asked.rule.portion);
    return portion === null ? null : ruleSide(asked.rule.norm, portion);
  }

  /** Whether a place takes in another of the same document. */
  #covers(one: Place | null, other: Place | null): boolean {
    if (one === null || other === null || one.document !== other.document) return false;
    return ["same", "narrower"].includes(extentRelation(one.extent, other.extent));
  }
  /** Whether one of two passages lies inside the other. */
  isWithin(one: Side, other: Side): boolean {
    const [a, b] = [this.placeOf(one), this.placeOf(other)];
    return this.#covers(a, b) || this.#covers(b, a);
  }
  /** Whether what rests on a passage rests on a side: one of the two lies in the other; or, for an amount in a table's
   *  row, the passage takes in the whole table, since of less nothing tells whether the row is in it. */
  restsOn(passage: Side, side: Side): boolean {
    if (this.tableOf(side) === null) return this.isWithin(passage, side);
    return this.#tablePlaces(side).some((place) => this.#covers(this.placeOf(passage), this.#placed(place)));
  }

  /** Whether two sides are one thing said once. */
  // canon:qbpers — A contradiction is conditional: two assertions conflict only if they cannot both hold in the same respect
  areOne(a: Side, b: Side): boolean {
    if (sideKey(a) === sideKey(b)) return true;
    if (isTeams(a) && isTeams(b)) {
      const versions = [a, b].map((one) => ("claim" in one ? one.claim.version : one.conclusion.version));
      const isBoth = "claim" in a === "claim" in b;
      if (!isBoth && questionIn(a) === questionIn(b) && versions[0] === versions[1]) return true;
      const [one, other] = [this.words(a).words, this.words(b).words];
      return one !== null && other !== null && wordsKey(one) === wordsKey(other);
    }
    if (isTeams(a) || isTeams(b)) return false;
    const isPassage = "passage" in a || "passage" in b;
    return isPassage && this.isWithin(a, b);
  }
}
